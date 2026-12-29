/**
 * Judge0 Code Execution Service
 * Handles code submission, polling, normalization, and status mapping for Judge0 API
 */

const DEFAULT_REQUEST_TIMEOUT_MS = Number(process.env.JUDGE0_REQUEST_TIMEOUT_MS) || 10000;
const SUBMIT_MAX_ATTEMPTS = 3;
const RETRYABLE_POST_STATUSES = new Set([429, 502, 503]);
const RETRYABLE_GET_STATUSES = new Set([429, 502, 503, 504]);
const SAFE_CONNECT_ERROR_CODES = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN']);

const UNAVAILABLE_MESSAGE = 'Code execution service is temporarily unavailable. Please try again.';
const RATE_LIMIT_MESSAGE = 'Code execution service is busy. Please wait a moment and try again.';

// Custom error for missing Judge0 configuration
class Judge0ConfigError extends Error {
  constructor(message) {
    super(message || 'Judge0 API is not configured. Please set JUDGE0_API_URL in environment variables.');
    this.name = 'Judge0ConfigError';
    this.code = 'JUDGE0_NOT_CONFIGURED';
    this.statusCode = 503;
    this.isInfraError = true;
  }
}

// Custom error for Judge0 execution/queue polling timeout or request timeout
class Judge0TimeoutError extends Error {
  constructor(attempts, durationMs, message) {
    super(message || UNAVAILABLE_MESSAGE);
    this.name = 'Judge0TimeoutError';
    this.code = 'JUDGE0_TIMEOUT';
    this.isTimeout = true;
    this.isInfraError = true;
    this.statusCode = 504;
    this.attempts = attempts;
    this.durationMs = durationMs;
  }
}

// Custom error for Judge0 HTTP response errors (e.g. 429, 500, 502, 503, 504)
class Judge0HttpError extends Error {
  constructor(status, message, code) {
    super(message || UNAVAILABLE_MESSAGE);
    this.name = 'Judge0HttpError';
    this.status = status;
    this.code = code || (status === 429 ? 'JUDGE0_RATE_LIMITED' : 'JUDGE0_UNAVAILABLE');
    this.statusCode = status === 429 ? 429 : status === 504 ? 504 : status >= 500 ? 503 : status;
    this.isInfraError = status === 429 || status >= 500;
  }
}

// Custom error for Judge0 network/connectivity failures
class Judge0ConnectionError extends Error {
  constructor(message, originalError) {
    super(message || UNAVAILABLE_MESSAGE);
    this.name = 'Judge0ConnectionError';
    this.code = 'JUDGE0_UNAVAILABLE';
    this.statusCode = 503;
    this.isInfraError = true;
    this.originalError = originalError;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function sanitizeGatewayText(raw) {
  if (!raw) return '';
  return String(raw).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
}

function getRetryDelayMs(attempt, retryAfterHeader) {
  if (retryAfterHeader) {
    const seconds = Number(retryAfterHeader);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(5000, Math.round(seconds * 1000));
    }
  }
  const jitter = Math.floor(Math.random() * 250);
  return 1000 * attempt + jitter;
}

function createTimeoutController(timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer)
  };
}

function isAbortOrTimeoutError(err) {
  return Boolean(err && (err.name === 'AbortError' || err.name === 'TimeoutError'));
}

function isSafeConnectError(err) {
  const code = err?.code || err?.cause?.code;
  return Boolean(code && SAFE_CONNECT_ERROR_CODES.has(code));
}

/**
 * Checks whether Judge0 configuration exists in environment variables
 * @returns {boolean}
 */
function isJudge0Configured() {
  const apiUrl = process.env.JUDGE0_API_URL;
  return Boolean(apiUrl && String(apiUrl).trim() !== '');
}

/**
 * Normalizes output strings for robust comparison
 * Handles line ending variations (\r\n vs \n) and trailing whitespace
 * @param {string} str - Raw output string
 * @returns {string} Normalized string
 */
function normalizeOutput(str) {
  if (str === null || str === undefined) return '';
  let cleaned = String(str)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .trim();

  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    cleaned = cleaned.slice(1, -1).replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
  } else {
    cleaned = cleaned.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return cleaned;
}

/**
 * Returns HTTP headers for Judge0 API requests
 * @returns {Object} Request headers
 */
function getJudge0Headers() {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  if (process.env.JUDGE0_API_KEY) {
    headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
  }
  if (process.env.JUDGE0_API_HOST) {
    headers['X-RapidAPI-Host'] = process.env.JUDGE0_API_HOST;
  }

  return headers;
}

/**
 * Maps Judge0 Status ID to CampusCode SubmissionStatus Prisma Enum
 * @param {number} statusId - Judge0 status ID
 * @param {string} [description] - Judge0 status description
 * @param {string} [message] - Judge0 error message
 * @returns {string} SubmissionStatus Enum value
 */
function mapJudge0StatusToPrisma(statusId, description = '', message = '') {
  const descStr = `${String(description || '')} ${String(message || '')}`;
  if (/memory\s+limit/i.test(descStr) || statusId === 17) {
    return 'MEMORY_LIMIT_EXCEEDED';
  }
  switch (statusId) {
    case 1: // In Queue
      return 'IN_QUEUE';
    case 2: // Processing
      return 'RUNNING';
    case 3: // Accepted
      return 'ACCEPTED';
    case 4: // Wrong Answer
      return 'WRONG_ANSWER';
    case 5: // Time Limit Exceeded
      return 'TIME_LIMIT_EXCEEDED';
    case 6: // Compilation Error
      return 'COMPILATION_ERROR';
    case 7: // Runtime Error (SIGSEGV)
    case 8: // Runtime Error (SIGXFSZ)
    case 9: // Runtime Error (SIGFPE)
    case 10: // Runtime Error (ABRT)
    case 11: // Runtime Error (NZEC)
    case 12: // Runtime Error (Other)
      return 'RUNTIME_ERROR';
    case 13: // Internal Error
    case 14: // Exec Format Error
    default:
      return 'INTERNAL_ERROR';
  }
}

/**
 * Submits source code to Judge0 for execution.
 * Only retries statuses/errors where the upstream service has not enqueued a submission
 * (429, 502, 503, and pre-connect network failures) to avoid duplicate submissions.
 * Does NOT retry 504 or post-send request timeouts.
 * @param {Object} options - Submission details
 * @returns {Promise<string>} Submission token
 */
async function submitCode({ sourceCode, languageId, stdin = '', expectedOutput = '', cpuTimeLimit = 2000, memoryLimit = 256 }) {
  if (!isJudge0Configured()) {
    throw new Judge0ConfigError();
  }

  const baseUrl = process.env.JUDGE0_API_URL.replace(/\/$/, '');
  const url = `${baseUrl}/submissions?base64_encoded=true&wait=false`;

  const bodyData = {
    source_code: Buffer.from(sourceCode || '').toString('base64'),
    language_id: languageId,
    stdin: Buffer.from(stdin || '').toString('base64'),
    expected_output: expectedOutput ? Buffer.from(expectedOutput || '').toString('base64') : undefined,
    cpu_time_limit: Math.max(1, Math.min(10, Math.ceil((cpuTimeLimit || 1000) / 1000))),
    memory_limit: (memoryLimit || 256) * 1024 // Convert MB to KB
  };

  let response;
  for (let attempt = 1; attempt <= SUBMIT_MAX_ATTEMPTS; attempt++) {
    const { signal, cleanup } = createTimeoutController(DEFAULT_REQUEST_TIMEOUT_MS);
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: getJudge0Headers(),
        body: JSON.stringify(bodyData),
        signal
      });
    } catch (netErr) {
      if (isAbortOrTimeoutError(netErr)) {
        console.error(`[Judge0] POST /submissions timed out on attempt ${attempt} (${DEFAULT_REQUEST_TIMEOUT_MS}ms); not retrying to avoid duplicate submission.`);
        throw new Judge0TimeoutError(attempt, DEFAULT_REQUEST_TIMEOUT_MS, UNAVAILABLE_MESSAGE);
      }

      const canRetry = isSafeConnectError(netErr) && attempt < SUBMIT_MAX_ATTEMPTS;
      console.error(`[Judge0] POST /submissions network error on attempt ${attempt}/${SUBMIT_MAX_ATTEMPTS}: ${netErr.message}`);
      if (canRetry) {
        await sleep(getRetryDelayMs(attempt));
        continue;
      }
      throw new Judge0ConnectionError(UNAVAILABLE_MESSAGE, netErr);
    } finally {
      cleanup();
    }

    if (response.ok) {
      break;
    }

    const errText = sanitizeGatewayText(await response.text().catch(() => ''));
    console.error(`[Judge0] POST /submissions failed with HTTP ${response.status} on attempt ${attempt}/${SUBMIT_MAX_ATTEMPTS}${errText ? `: ${errText}` : ''}`);

    // Do NOT retry 504 on POST to prevent duplicate upstream submissions
    if (RETRYABLE_POST_STATUSES.has(response.status) && attempt < SUBMIT_MAX_ATTEMPTS) {
      await sleep(getRetryDelayMs(attempt, response.headers?.get?.('retry-after')));
      continue;
    }

    if (response.status === 429) {
      throw new Judge0HttpError(429, RATE_LIMIT_MESSAGE, 'JUDGE0_RATE_LIMITED');
    }
    if (response.status === 504) {
      throw new Judge0HttpError(504, UNAVAILABLE_MESSAGE, 'JUDGE0_TIMEOUT');
    }
    if (response.status >= 500) {
      throw new Judge0HttpError(response.status, UNAVAILABLE_MESSAGE, 'JUDGE0_UNAVAILABLE');
    }
    throw new Judge0HttpError(response.status, `Code execution request rejected (HTTP ${response.status}).`, 'JUDGE0_REQUEST_ERROR');
  }

  let result;
  try {
    result = await response.json();
  } catch (parseErr) {
    console.error(`[Judge0] Invalid JSON response from POST /submissions: ${parseErr.message}`);
    throw new Judge0HttpError(502, UNAVAILABLE_MESSAGE, 'JUDGE0_UNAVAILABLE');
  }

  if (!result || !result.token) {
    console.error('[Judge0] POST /submissions response missing submission token');
    throw new Judge0HttpError(502, UNAVAILABLE_MESSAGE, 'JUDGE0_UNAVAILABLE');
  }

  return result.token;
}

/**
 * Gets submission result from Judge0 by token (idempotent GET with request timeout)
 * @param {string} token - Judge0 submission token
 * @returns {Promise<Object>} Execution result object
 */
async function getSubmissionResult(token) {
  if (!isJudge0Configured()) {
    throw new Judge0ConfigError();
  }

  const baseUrl = process.env.JUDGE0_API_URL.replace(/\/$/, '');
  const url = `${baseUrl}/submissions/${token}?base64_encoded=true&fields=token,stdout,stderr,status,time,memory,compile_output,message`;

  const { signal, cleanup } = createTimeoutController(DEFAULT_REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: getJudge0Headers(),
      signal
    });
  } catch (netErr) {
    if (isAbortOrTimeoutError(netErr)) {
      throw new Judge0TimeoutError(1, DEFAULT_REQUEST_TIMEOUT_MS, UNAVAILABLE_MESSAGE);
    }
    throw new Judge0ConnectionError(UNAVAILABLE_MESSAGE, netErr);
  } finally {
    cleanup();
  }

  if (!response.ok) {
    const errText = sanitizeGatewayText(await response.text().catch(() => ''));
    console.error(`[Judge0] GET /submissions/${token} failed with HTTP ${response.status}${errText ? `: ${errText}` : ''}`);
    if (response.status === 429) {
      throw new Judge0HttpError(429, RATE_LIMIT_MESSAGE, 'JUDGE0_RATE_LIMITED');
    }
    if (response.status === 504) {
      throw new Judge0HttpError(504, UNAVAILABLE_MESSAGE, 'JUDGE0_TIMEOUT');
    }
    if (response.status >= 500) {
      throw new Judge0HttpError(response.status, UNAVAILABLE_MESSAGE, 'JUDGE0_UNAVAILABLE');
    }
    throw new Judge0HttpError(response.status, `Failed to fetch execution result (HTTP ${response.status}).`, 'JUDGE0_REQUEST_ERROR');
  }

  let data;
  try {
    data = await response.json();
  } catch (parseErr) {
    console.error(`[Judge0] Invalid JSON response from GET /submissions/${token}: ${parseErr.message}`);
    throw new Judge0HttpError(502, UNAVAILABLE_MESSAGE, 'JUDGE0_UNAVAILABLE');
  }

  // Decode Base64 fields
  const decode = (str) => (str ? Buffer.from(str, 'base64').toString('utf-8') : '');

  return {
    token: data.token,
    status: data.status, // { id, description }
    stdout: decode(data.stdout),
    stderr: decode(data.stderr),
    compileOutput: decode(data.compile_output),
    message: decode(data.message),
    time: data.time ? parseFloat(data.time) * 1000 : 0, // Convert seconds to ms
    memory: data.memory ? Math.round(data.memory / 1024) : 0 // Convert KB to MB
  };
}

/**
 * Polls Judge0 until submission execution completes or times out.
 * Retries transient 429/502/503/504/network/timeout errors on the same token (no duplicate submissions).
 * @param {string} token - Submission token
 * @param {number} maxAttempts - Maximum polling attempts (default 45)
 * @param {number} intervalMs - Polling interval in ms (default 1000)
 * @returns {Promise<Object>} Polled submission result
 */
async function waitForSubmissionResult(token, maxAttempts = 45, intervalMs = 1000) {
  const startTime = Date.now();
  let transientFailures = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let result;
    try {
      result = await getSubmissionResult(token);
      transientFailures = 0;
    } catch (err) {
      const isRetryable =
        err instanceof Judge0ConnectionError ||
        err instanceof Judge0TimeoutError ||
        (err instanceof Judge0HttpError && RETRYABLE_GET_STATUSES.has(err.status));

      if (isRetryable && attempt < maxAttempts) {
        transientFailures++;
        if (transientFailures >= 5) {
          throw err;
        }
        await sleep(Math.min(4000, intervalMs * transientFailures));
        continue;
      }
      throw err;
    }

    // Judge0 status IDs: 1 = In Queue, 2 = Processing
    if (result.status && result.status.id > 2) {
      return result;
    }

    if (attempt < maxAttempts) {
      await sleep(intervalMs);
    }
  }

  const durationMs = Date.now() - startTime;
  throw new Judge0TimeoutError(maxAttempts, durationMs, UNAVAILABLE_MESSAGE);
}

module.exports = {
  Judge0ConfigError,
  Judge0TimeoutError,
  Judge0HttpError,
  Judge0ConnectionError,
  UNAVAILABLE_MESSAGE,
  RATE_LIMIT_MESSAGE,
  isJudge0Configured,
  normalizeOutput,
  mapJudge0StatusToPrisma,
  submitCode,
  getSubmissionResult,
  waitForSubmissionResult
};
