const crypto = require('crypto');
const prisma = require('../lib/prisma');
const {
  isJudge0Configured,
  normalizeOutput,
  mapJudge0StatusToPrisma,
  submitCode: submitToJudge0,
  waitForSubmissionResult,
  Judge0ConfigError,
  Judge0TimeoutError,
  Judge0HttpError,
  Judge0ConnectionError,
  UNAVAILABLE_MESSAGE,
  RATE_LIMIT_MESSAGE
} = require('../services/judge0Service');
const { getJudge0LanguageId: getLangId, SUPPORTED_LANGUAGES } = require('../config/judge0Languages');
const { buildSubmissionCode } = require('../services/driverService');
const { getProblemMetadata } = require('../services/problemRegistry');

/**
 * Sanitize error messages to prevent leakage of credentials or internal driver details
 * @param {string|null} msg 
 * @returns {string|null}
 */
function sanitizeErrorMessage(msg) {
  if (!msg) return null;
  let str = String(msg);
  str = str
    .replace(/_campuscode_driver/g, 'driver')
    .replace(/\b(?:postgres|postgresql):\/\/[^\s]+/gi, '[redacted_db_url]');
  return str.trim();
}

/**
 * Classifies judging execution errors into meaningful status, error code, HTTP status, and friendly message.
 * Cleanly separates Judge0 infrastructure failures from user compilation/runtime/TLE errors.
 * @param {Error} err
 * @returns {{ status: string, message: string, errorCode: string, httpStatus: number, isInfraError: boolean }}
 */
function classifyJudgingError(err) {
  if (err instanceof Judge0ConfigError || err.name === 'Judge0ConfigError') {
    return {
      status: 'INTERNAL_ERROR',
      message: 'Code execution service is not configured. Please set JUDGE0_API_URL.',
      errorCode: 'JUDGE0_NOT_CONFIGURED',
      httpStatus: 503,
      isInfraError: true
    };
  }

  if (err.isTimeout || err instanceof Judge0TimeoutError || (err.message && err.message.toLowerCase().includes('timed out'))) {
    return {
      status: 'INTERNAL_ERROR',
      message: UNAVAILABLE_MESSAGE,
      errorCode: 'JUDGE0_TIMEOUT',
      httpStatus: 504,
      isInfraError: true
    };
  }

  if (err instanceof Judge0HttpError || err.name === 'Judge0HttpError') {
    if (err.status === 429) {
      return {
        status: 'INTERNAL_ERROR',
        message: RATE_LIMIT_MESSAGE,
        errorCode: 'JUDGE0_RATE_LIMITED',
        httpStatus: 429,
        isInfraError: true
      };
    }
    if (err.status === 504) {
      return {
        status: 'INTERNAL_ERROR',
        message: UNAVAILABLE_MESSAGE,
        errorCode: 'JUDGE0_TIMEOUT',
        httpStatus: 504,
        isInfraError: true
      };
    }
    if (err.status >= 500) {
      return {
        status: 'INTERNAL_ERROR',
        message: UNAVAILABLE_MESSAGE,
        errorCode: 'JUDGE0_UNAVAILABLE',
        httpStatus: 503,
        isInfraError: true
      };
    }
    return {
      status: 'INTERNAL_ERROR',
      message: err.message || 'Code execution request failed.',
      errorCode: err.code || 'JUDGE0_REQUEST_ERROR',
      httpStatus: err.statusCode || 502,
      isInfraError: Boolean(err.isInfraError)
    };
  }

  if (err instanceof Judge0ConnectionError || err.name === 'Judge0ConnectionError' || err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    return {
      status: 'INTERNAL_ERROR',
      message: UNAVAILABLE_MESSAGE,
      errorCode: 'JUDGE0_UNAVAILABLE',
      httpStatus: 503,
      isInfraError: true
    };
  }

  return {
    status: 'INTERNAL_ERROR',
    message: UNAVAILABLE_MESSAGE,
    errorCode: 'JUDGE0_UNAVAILABLE',
    httpStatus: 503,
    isInfraError: true
  };
}

/**
 * Submit source code for execution & evaluation
 * POST /api/submissions
 */
async function submitCode(req, res, next) {
  try {
    const userId = req.user.id; // User ID ALWAYS from authenticated token
    const { problemId, language, contestId } = req.body;
    const sourceCode = req.body.sourceCode || req.body.code;

    // 1. Validate required fields & types
    if (!problemId || typeof problemId !== 'string' || problemId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'problemId is required and must be a valid string'
      });
    }

    if (!language || typeof language !== 'string' || language.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'language is required and must be a valid string'
      });
    }

    if (!sourceCode || typeof sourceCode !== 'string' || sourceCode.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'sourceCode is required and cannot be empty'
      });
    }

    // Limit maximum submission size to 64KB (65,536 characters)
    if (sourceCode.length > 65536) {
      return res.status(400).json({
        success: false,
        message: 'sourceCode exceeds maximum allowed size of 64KB'
      });
    }

    // 2. Validate supported language
    const upperLanguage = String(language).trim().toUpperCase();
    let languageId;
    try {
      languageId = getLangId(upperLanguage);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    // 3. Find problem & verify existence and published status
    const problem = await prisma.problem.findFirst({
      where: {
        OR: [
          { id: String(problemId) },
          { slug: String(problemId) }
        ]
      }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    if (!problem.isPublished && req.user.role === 'STUDENT') {
      return res.status(403).json({
        success: false,
        message: 'Problem is not currently published for student submission'
      });
    }

    // 4. Load problem test cases
    const testCases = await prisma.testCase.findMany({
      where: { problemId: problem.id },
      orderBy: { orderIndex: 'asc' }
    });

    if (!testCases || testCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No test cases are available for this problem'
      });
    }

    // 5. Check if Judge0 is configured
    if (!isJudge0Configured()) {
      return res.status(503).json({
        success: false,
        message: 'Judge0 API is not configured. Please set JUDGE0_API_URL in environment variables.',
        error: 'JUDGE0_NOT_CONFIGURED'
      });
    }

    // Fetch dynamic executionConfig and extra metadata from PostgreSQL
    const extraRows = await prisma.$queryRawUnsafe(
      `SELECT "executionConfig", "category", "tags", "hints", "editorial" FROM "Problem" WHERE "id" = $1`,
      problem.id
    ).catch(() => []);
    if (extraRows && extraRows[0]) {
      problem.executionConfig = extraRows[0].executionConfig;
      problem.category = extraRows[0].category;
      problem.tags = extraRows[0].tags;
      problem.hints = extraRows[0].hints;
      problem.editorial = extraRows[0].editorial;
    }

    // Generate execution source code (wrapping function solutions with backend driver)
    let executionCode;
    try {
      executionCode = buildSubmissionCode({ problem, language: upperLanguage, sourceCode });
    } catch (driverErr) {
      return res.status(driverErr.statusCode || 400).json({
        success: false,
        message: driverErr.message,
        error: driverErr.name
      });
    }

    // 6. Execute source code against test cases via Judge0
    let passedTestCasesCount = 0;
    const totalTestCasesCount = testCases.length;
    let finalStatus = 'ACCEPTED';
    let maxRuntime = 0;
    let maxMemory = 0;
    let firstErrorMessage = null;

    // Execute test cases concurrently via Judge0
    const testCasePromises = testCases.map(async (testCase, index) => {
      let caseStatus = 'ACCEPTED';
      let caseError = null;
      let actualOutput = '';
      let caseRuntime = 0;
      let caseMemory = 0;

      try {
        const token = await submitToJudge0({
          sourceCode: executionCode,
          languageId,
          stdin: testCase.input,
          expectedOutput: testCase.expectedOutput,
          cpuTimeLimit: problem.timeLimit,
          memoryLimit: problem.memoryLimit
        });

        const result = await waitForSubmissionResult(token);
        const mappedStatus = mapJudge0StatusToPrisma(
          result.status ? result.status.id : 0,
          result.status ? result.status.description : '',
          result.message || ''
        );

        if (result.time) {
          caseRuntime = parseFloat(result.time);
        }
        if (result.memory) {
          caseMemory = parseFloat(result.memory);
        }

        if (mappedStatus === 'COMPILATION_ERROR') {
          caseStatus = 'COMPILATION_ERROR';
          caseError = sanitizeErrorMessage(result.compileOutput || result.stderr || result.message || 'Compilation Error');
          return { caseNumber: index + 1, status: caseStatus, runtime: caseRuntime, memory: caseMemory, errorMessage: caseError, passed: false };
        }

        actualOutput = result.stdout !== undefined && result.stdout !== null ? String(result.stdout).trim() : '';

        if (mappedStatus === 'ACCEPTED') {
          const normActual = normalizeOutput(result.stdout);
          const normExpected = normalizeOutput(testCase.expectedOutput);

          if (normActual === normExpected) {
            caseStatus = 'ACCEPTED';
          } else {
            caseStatus = 'WRONG_ANSWER';
          }
        } else {
          caseStatus = mappedStatus;
          caseError = sanitizeErrorMessage(result.compileOutput || result.stderr || result.message || `Execution stopped with status: ${mappedStatus}`);
        }

        return {
          caseNumber: index + 1,
          status: caseStatus,
          runtime: caseRuntime,
          memory: caseMemory,
          errorMessage: caseError,
          passed: caseStatus === 'ACCEPTED'
        };
      } catch (execErr) {
        console.error(`Judge0 test case execution error (case ${index + 1}): ${execErr.message}`);
        const classified = classifyJudgingError(execErr);
        return {
          caseNumber: index + 1,
          status: classified.status,
          runtime: 0,
          memory: 0,
          errorMessage: classified.message,
          isInfraError: classified.isInfraError,
          errorCode: classified.errorCode,
          httpStatus: classified.httpStatus,
          passed: false
        };
      }
    });

    const executionResults = await Promise.all(testCasePromises);

    // If all test cases failed due to Judge0 infrastructure issues, return a clean JSON error
    // without saving a bogus INTERNAL_ERROR submission to PostgreSQL.
    const allInfraFailed = executionResults.length > 0 && executionResults.every(r => r.isInfraError);
    if (allInfraFailed) {
      const primary = executionResults[0];
      return res.status(primary.httpStatus || 503).json({
        success: false,
        error: primary.errorCode || 'JUDGE0_UNAVAILABLE',
        message: primary.errorMessage || UNAVAILABLE_MESSAGE
      });
    }

    for (const res of executionResults) {
      if (res.passed) {
        passedTestCasesCount++;
      }
      if (res.runtime) {
        maxRuntime = Math.max(maxRuntime, res.runtime);
      }
      if (res.memory) {
        maxMemory = Math.max(maxMemory, res.memory);
      }
    }

    const compilationFailure = executionResults.find(r => r.status === 'COMPILATION_ERROR');
    const runtimeFailure = executionResults.find(r => r.status === 'RUNTIME_ERROR');
    const timeoutFailure = executionResults.find(r => r.status === 'TIME_LIMIT_EXCEEDED');
    const memoryFailure = executionResults.find(r => r.status === 'MEMORY_LIMIT_EXCEEDED');
    const wrongAnswer = executionResults.find(r => r.status === 'WRONG_ANSWER');
    const internalFailure = executionResults.find(r => r.status === 'INTERNAL_ERROR');

    if (compilationFailure) {
      finalStatus = 'COMPILATION_ERROR';
      firstErrorMessage = compilationFailure.errorMessage;
    } else if (runtimeFailure) {
      finalStatus = 'RUNTIME_ERROR';
      firstErrorMessage = runtimeFailure.errorMessage;
    } else if (timeoutFailure) {
      finalStatus = 'TIME_LIMIT_EXCEEDED';
      firstErrorMessage = timeoutFailure.errorMessage;
    } else if (memoryFailure) {
      finalStatus = 'MEMORY_LIMIT_EXCEEDED';
      firstErrorMessage = memoryFailure.errorMessage;
    } else if (wrongAnswer) {
      finalStatus = 'WRONG_ANSWER';
      firstErrorMessage = wrongAnswer.errorMessage;
    } else if (internalFailure) {
      finalStatus = 'INTERNAL_ERROR';
      firstErrorMessage = internalFailure.errorMessage;
    } else {
      finalStatus = 'ACCEPTED';
    }

    // 7. Store Submission record in PostgreSQL using Prisma
    const submission = await prisma.submission.create({
      data: {
        id: crypto.randomUUID(),
        userId,
        problemId: problem.id,
        contestId: contestId ? String(contestId) : null,
        language: upperLanguage,
        sourceCode,
        status: finalStatus,
        runtime: Math.round(maxRuntime),
        memory: Math.round(maxMemory),
        passedTestCases: passedTestCasesCount,
        totalTestCases: totalTestCasesCount,
        errorMessage: firstErrorMessage,
        updatedAt: new Date()
      },
      include: {
        Problem: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    });

    // 8. Update Student UserProgress without duplicate inflation
    if (finalStatus === 'ACCEPTED') {
      try {
        const priorAccepted = await prisma.submission.findFirst({
          where: {
            userId,
            problemId: problem.id,
            status: 'ACCEPTED',
            id: { not: submission.id }
          }
        });

        if (!priorAccepted) {
          const isEasy = problem.difficulty === 'EASY' ? 1 : 0;
          const isMed = problem.difficulty === 'MEDIUM' ? 1 : 0;
          const isHard = problem.difficulty === 'HARD' ? 1 : 0;

          await prisma.userProgress.upsert({
            where: { userId },
            update: {
              totalSolved: { increment: 1 },
              easySolved: { increment: isEasy },
              mediumSolved: { increment: isMed },
              hardSolved: { increment: isHard },
              updatedAt: new Date()
            },
            create: {
              id: crypto.randomUUID(),
              userId,
              totalSolved: 1,
              easySolved: isEasy,
              mediumSolved: isMed,
              hardSolved: isHard,
              rating: 1200,
              updatedAt: new Date()
            }
          });
        }
      } catch (progErr) {
        console.error('Failed to update UserProgress on accepted submission:', progErr.message);
      }
    }

    // 9. Security Requirement: Return ONLY safe information (NO hidden test inputs/outputs exposed)
    return res.status(201).json({
      success: true,
      message: 'Code submitted and evaluated successfully',
      data: {
        submission: {
          id: submission.id,
          problemId: submission.problemId,
          problemTitle: submission.Problem ? submission.Problem.title : null,
          language: submission.language,
          status: submission.status,
          runtime: submission.runtime,
          memory: submission.memory,
          passedTestCases: submission.passedTestCases,
          totalTestCases: submission.totalTestCases,
          errorMessage: submission.errorMessage,
          createdAt: submission.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get authenticated user's submission history
 * GET /api/submissions
 */
async function getSubmissions(req, res, next) {
  try {
    const userId = req.user.id;
    let page = parseInt(req.query.page, 10) || 1;
    let limit = parseInt(req.query.limit, 10) || 10;
    const { problemId } = req.query;

    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 50) limit = 50;

    // Strict ownership requirement: Students only see THEIR OWN submissions
    const where = {
      userId
    };

    if (problemId) {
      where.problemId = String(problemId);
    }

    const skip = (page - 1) * limit;

    const [submissions, total] = await Promise.all([
      prisma.submission.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          Problem: {
            select: {
              id: true,
              title: true,
              slug: true
            }
          }
        }
      }),
      prisma.submission.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    // Format safe response (exclude source code in list view if desired)
    const safeSubmissions = submissions.map(sub => ({
      id: sub.id,
      problemId: sub.problemId,
      problemTitle: sub.Problem ? sub.Problem.title : null,
      language: sub.language,
      status: sub.status,
      runtime: sub.runtime,
      memory: sub.memory,
      passedTestCases: sub.passedTestCases,
      totalTestCases: sub.totalTestCases,
      createdAt: sub.createdAt
    }));

    return res.status(200).json({
      success: true,
      data: {
        submissions: safeSubmissions,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get submission details by ID
 * GET /api/submissions/:id
 */
async function getSubmissionById(req, res, next) {
  try {
    const { id } = req.params;

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        Problem: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Security check: Students can only view their own submission
    if (req.user.role === 'STUDENT' && submission.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only view your own submissions'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        submission: {
          id: submission.id,
          problemId: submission.problemId,
          problemTitle: submission.Problem ? submission.Problem.title : null,
          language: submission.language,
          sourceCode: submission.sourceCode,
          status: submission.status,
          runtime: submission.runtime,
          memory: submission.memory,
          passedTestCases: submission.passedTestCases,
          totalTestCases: submission.totalTestCases,
          errorMessage: submission.errorMessage,
          createdAt: submission.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Run source code against public sample test cases only
 * Does NOT persist any Submission record or modify user progress
 * POST /api/submissions/run
 */
async function runCode(req, res, next) {
  try {
    const { problemId, language } = req.body;
    const sourceCode = req.body.sourceCode || req.body.code;

    // 1. Validate required fields & types
    if (!problemId || typeof problemId !== 'string' || problemId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'problemId is required and must be a valid string'
      });
    }

    if (!language || typeof language !== 'string' || language.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'language is required and must be a valid string'
      });
    }

    if (!sourceCode || typeof sourceCode !== 'string' || sourceCode.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'sourceCode is required and cannot be empty'
      });
    }

    // Limit maximum submission size to 64KB (65,536 characters)
    if (sourceCode.length > 65536) {
      return res.status(400).json({
        success: false,
        message: 'sourceCode exceeds maximum allowed size of 64KB'
      });
    }

    // 2. Validate supported language
    const upperLanguage = String(language).trim().toUpperCase();
    let languageId;
    try {
      languageId = getLangId(upperLanguage);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    // 3. Find problem & verify existence and published status
    const problem = await prisma.problem.findFirst({
      where: {
        OR: [
          { id: String(problemId) },
          { slug: String(problemId) }
        ]
      }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    if (!problem.isPublished && req.user && req.user.role === 'STUDENT') {
      return res.status(403).json({
        success: false,
        message: 'Problem is not currently published for student submission'
      });
    }

    // 4. Load ONLY public sample test cases (strictly isSample: true, isHidden: false)
    const sampleTestCases = await prisma.testCase.findMany({
      where: {
        problemId: problem.id,
        isSample: true,
        isHidden: false
      },
      orderBy: { orderIndex: 'asc' }
    });

    if (!sampleTestCases || sampleTestCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No sample test cases are available for this problem'
      });
    }

    // 5. Check if Judge0 is configured
    if (!isJudge0Configured()) {
      return res.status(503).json({
        success: false,
        message: 'Judge0 API is not configured. Please set JUDGE0_API_URL in environment variables.',
        error: 'JUDGE0_NOT_CONFIGURED'
      });
    }

    // Fetch dynamic executionConfig and extra metadata from PostgreSQL
    const extraRows = await prisma.$queryRawUnsafe(
      `SELECT "executionConfig", "category", "tags", "hints", "editorial" FROM "Problem" WHERE "id" = $1`,
      problem.id
    ).catch(() => []);
    if (extraRows && extraRows[0]) {
      problem.executionConfig = extraRows[0].executionConfig;
      problem.category = extraRows[0].category;
      problem.tags = extraRows[0].tags;
      problem.hints = extraRows[0].hints;
      problem.editorial = extraRows[0].editorial;
    }

    // 6. Generate execution source code with driver
    let executionCode;
    try {
      executionCode = buildSubmissionCode({ problem, language: upperLanguage, sourceCode });
    } catch (driverErr) {
      return res.status(driverErr.statusCode || 400).json({
        success: false,
        message: driverErr.message,
        error: driverErr.name
      });
    }

    // 7. Execute against sample test cases via Judge0
    const totalCount = sampleTestCases.length;
    let finalStatus = 'ACCEPTED';
    let maxRuntime = 0;
    let maxMemory = 0;
    let firstErrorMessage = null;

    // Execute sample cases concurrently via Judge0
    const sampleCasePromises = sampleTestCases.map(async (tc, index) => {
      let caseStatus = 'ACCEPTED';
      let caseError = null;
      let actualOutput = '';
      let caseRuntime = null;
      let caseMemory = null;

      try {
        const token = await submitToJudge0({
          sourceCode: executionCode,
          languageId,
          stdin: tc.input,
          expectedOutput: tc.expectedOutput,
          cpuTimeLimit: problem.timeLimit,
          memoryLimit: problem.memoryLimit
        });

        const result = await waitForSubmissionResult(token);
        const mappedStatus = mapJudge0StatusToPrisma(
          result.status ? result.status.id : 0,
          result.status ? result.status.description : '',
          result.message || ''
        );

        if (result.time) {
          caseRuntime = parseFloat(result.time);
        }
        if (result.memory) {
          caseMemory = parseFloat(result.memory);
        }

        if (mappedStatus === 'COMPILATION_ERROR') {
          caseStatus = 'COMPILATION_ERROR';
          caseError = sanitizeErrorMessage(result.compileOutput || result.stderr || result.message || 'Compilation Error');
          return {
            caseNumber: index + 1,
            status: caseStatus,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            actualOutput: null,
            runtime: caseRuntime,
            memory: caseMemory,
            errorMessage: caseError,
            passed: false
          };
        }

        actualOutput = result.stdout !== undefined && result.stdout !== null ? String(result.stdout).trim() : '';

        if (mappedStatus === 'ACCEPTED') {
          const normActual = normalizeOutput(result.stdout);
          const normExpected = normalizeOutput(tc.expectedOutput);

          if (normActual === normExpected) {
            caseStatus = 'ACCEPTED';
          } else {
            caseStatus = 'WRONG_ANSWER';
          }
        } else {
          caseStatus = mappedStatus;
          caseError = sanitizeErrorMessage(result.compileOutput || result.stderr || result.message || `Execution stopped with status: ${mappedStatus}`);
        }

        return {
          caseNumber: index + 1,
          status: caseStatus,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput,
          runtime: caseRuntime,
          memory: caseMemory,
          errorMessage: caseError,
          passed: caseStatus === 'ACCEPTED'
        };
      } catch (execErr) {
        console.error(`Judge0 sample case execution error (case ${index + 1}): ${execErr.message}`);
        const classified = classifyJudgingError(execErr);
        return {
          caseNumber: index + 1,
          status: classified.status,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: null,
          runtime: null,
          memory: null,
          errorMessage: classified.message,
          isInfraError: classified.isInfraError,
          errorCode: classified.errorCode,
          httpStatus: classified.httpStatus,
          passed: false
        };
      }
    });

    const sampleResults = await Promise.all(sampleCasePromises);

    // If all sample cases failed due to Judge0 infrastructure issues, return a clean JSON error
    // distinguishing service outages from user compilation/runtime errors.
    const allSampleInfraFailed = sampleResults.length > 0 && sampleResults.every(r => r.isInfraError);
    if (allSampleInfraFailed) {
      const primary = sampleResults[0];
      return res.status(primary.httpStatus || 503).json({
        success: false,
        error: primary.errorCode || 'JUDGE0_UNAVAILABLE',
        message: primary.errorMessage || UNAVAILABLE_MESSAGE
      });
    }

    let passedCount = 0;
    for (const res of sampleResults) {
      if (res.passed) {
        passedCount++;
      }
      if (res.runtime) {
        maxRuntime = Math.max(maxRuntime, res.runtime);
      }
      if (res.memory) {
        maxMemory = Math.max(maxMemory, res.memory);
      }
    }

    const compilationFailure = sampleResults.find(r => r.status === 'COMPILATION_ERROR');
    const runtimeFailure = sampleResults.find(r => r.status === 'RUNTIME_ERROR');
    const timeoutFailure = sampleResults.find(r => r.status === 'TIME_LIMIT_EXCEEDED');
    const memoryFailure = sampleResults.find(r => r.status === 'MEMORY_LIMIT_EXCEEDED');
    const wrongAnswer = sampleResults.find(r => r.status === 'WRONG_ANSWER');
    const internalFailure = sampleResults.find(r => r.status === 'INTERNAL_ERROR');

    if (compilationFailure) {
      finalStatus = 'COMPILATION_ERROR';
      firstErrorMessage = compilationFailure.errorMessage;
    } else if (runtimeFailure) {
      finalStatus = 'RUNTIME_ERROR';
      firstErrorMessage = runtimeFailure.errorMessage;
    } else if (timeoutFailure) {
      finalStatus = 'TIME_LIMIT_EXCEEDED';
      firstErrorMessage = timeoutFailure.errorMessage;
    } else if (memoryFailure) {
      finalStatus = 'MEMORY_LIMIT_EXCEEDED';
      firstErrorMessage = memoryFailure.errorMessage;
    } else if (wrongAnswer) {
      finalStatus = 'WRONG_ANSWER';
      firstErrorMessage = wrongAnswer.errorMessage;
    } else if (internalFailure) {
      finalStatus = 'INTERNAL_ERROR';
      firstErrorMessage = internalFailure.errorMessage;
    } else {
      finalStatus = 'ACCEPTED';
    }

    // 8. NOTE: Zero database persistence for Run Code requests!
    // No prisma.submission.create, no prisma.userProgress.update

    return res.status(200).json({
      success: true,
      message: 'Code executed against sample test cases successfully',
      data: {
        status: finalStatus,
        passedSampleCases: passedCount,
        totalSampleCases: totalCount,
        runtime: Math.round(maxRuntime),
        memory: Math.round(maxMemory),
        errorMessage: firstErrorMessage,
        sampleCases: sampleResults
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/submissions/progress
 * Get authenticated student's database-backed progress metrics
 */
async function getStudentProgress(req, res, next) {
  try {
    const userId = req.user.id;

    // 1. Get user progress record
    let progress = await prisma.userProgress.findUnique({
      where: { userId }
    });

    // Fetch extra columns (category, tags) from PostgreSQL
    const extraCols = await prisma.$queryRawUnsafe(
      `SELECT "id", "category", "tags" FROM "Problem"`
    ).catch(() => []);
    const extraMap = new Map();
    for (const ec of extraCols) {
      extraMap.set(ec.id, ec);
    }

    // 2. Query all distinct accepted submissions for this user
    const acceptedSubmissions = await prisma.submission.findMany({
      where: {
        userId,
        status: 'ACCEPTED'
      },
      orderBy: { createdAt: 'desc' },
      include: {
        Problem: {
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
            isPublished: true
          }
        }
      }
    });

    // Deduplicate by problemId
    const solvedProblemMap = new Map();
    for (const sub of acceptedSubmissions) {
      if (sub.Problem && !solvedProblemMap.has(sub.problemId)) {
        const ec = extraMap.get(sub.Problem.id) || {};
        const meta = getProblemMetadata(sub.Problem.slug || sub.Problem.id);
        solvedProblemMap.set(sub.problemId, {
          id: sub.Problem.id,
          slug: sub.Problem.slug,
          title: sub.Problem.title,
          difficulty: sub.Problem.difficulty,
          category: ec.category || (meta && meta.category) || 'Algorithms',
          tags: (ec.tags && ec.tags.length > 0) ? ec.tags : ((meta && meta.tags) || ['DSA']),
          solvedAt: sub.createdAt
        });
      }
    }

    const solvedProblems = Array.from(solvedProblemMap.values());
    const totalSolved = solvedProblems.length;
    const easySolved = solvedProblems.filter(p => p.difficulty === 'EASY').length;
    const mediumSolved = solvedProblems.filter(p => p.difficulty === 'MEDIUM').length;
    const hardSolved = solvedProblems.filter(p => p.difficulty === 'HARD').length;

    // Self-healing synchronization with UserProgress table if needed
    if (!progress || progress.totalSolved !== totalSolved) {
      progress = await prisma.userProgress.upsert({
        where: { userId },
        update: {
          totalSolved,
          easySolved,
          mediumSolved,
          hardSolved,
          updatedAt: new Date()
        },
        create: {
          id: crypto.randomUUID(),
          userId,
          totalSolved,
          easySolved,
          mediumSolved,
          hardSolved,
          rating: 1200,
          updatedAt: new Date()
        }
      });
    }

    // 3. Query all published problems for overall library metrics
    const rawPublished = await prisma.problem.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        slug: true,
        title: true,
        difficulty: true
      }
    });

    const publishedProblems = rawPublished.map(p => {
      const ec = extraMap.get(p.id) || {};
      const meta = getProblemMetadata(p.slug || p.id);
      return {
        ...p,
        category: ec.category || (meta && meta.category) || 'Algorithms',
        tags: (ec.tags && ec.tags.length > 0) ? ec.tags : ((meta && meta.tags) || ['DSA'])
      };
    });

    const totalAvailable = publishedProblems.length;
    const easyAvailable = publishedProblems.filter(p => p.difficulty === 'EASY').length;
    const mediumAvailable = publishedProblems.filter(p => p.difficulty === 'MEDIUM').length;
    const hardAvailable = publishedProblems.filter(p => p.difficulty === 'HARD').length;
    const overallPercentage = totalAvailable > 0 ? Math.round((totalSolved / totalAvailable) * 100) : 0;

    // 4. Topic-wise progress calculation
    const standardTopics = [
      'Arrays',
      'Strings',
      'Hashing',
      'Linked Lists',
      'Binary Search',
      'Sorting',
      'Trees',
      'Dynamic Programming',
      'Graphs'
    ];

    const topicProgress = standardTopics.map(topic => {
      const topicLower = topic.toLowerCase();
      const topicAvailableProbs = publishedProblems.filter(p => {
        const catMatch = p.category && p.category.toLowerCase().includes(topicLower);
        const tagMatch = Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase().includes(topicLower));
        return catMatch || tagMatch;
      });

      const topicAvailableCount = topicAvailableProbs.length;
      const topicAvailableIds = new Set(topicAvailableProbs.map(p => p.id));
      const topicSolvedCount = solvedProblems.filter(p => topicAvailableIds.has(p.id)).length;
      const topicPercentage = topicAvailableCount > 0 ? Math.round((topicSolvedCount / topicAvailableCount) * 100) : 0;

      return {
        topic,
        total: topicAvailableCount,
        solved: topicSolvedCount,
        percentage: topicPercentage
      };
    });

    // 5. Recent accepted submissions
    const recentAcceptedSubmissions = acceptedSubmissions.slice(0, 10).map(sub => ({
      id: sub.id,
      problemId: sub.problemId,
      problemTitle: sub.Problem ? sub.Problem.title : null,
      problemSlug: sub.Problem ? sub.Problem.slug : null,
      difficulty: sub.Problem ? sub.Problem.difficulty : null,
      language: sub.language,
      runtime: sub.runtime,
      memory: sub.memory,
      createdAt: sub.createdAt
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        rating: progress.rating || 1200,
        library: {
          totalAvailable,
          easyAvailable,
          mediumAvailable,
          hardAvailable,
          overallPercentage
        },
        topicProgress,
        solvedProblems,
        recentAcceptedSubmissions
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  submitCode,
  runCode,
  getSubmissions,
  getSubmissionById,
  getStudentProgress
};
