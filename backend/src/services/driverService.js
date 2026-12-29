/**
 * Driver Service for Function-Based Problem Evaluation
 * Delegates metadata lookups and driver retrieval to problemRegistry.js.
 * Wraps student function solutions with trusted backend drivers for compilation and execution.
 */

const { getProblemMetadata, isLanguageSupportedForProblem } = require('./problemRegistry');
const { generateDynamicDriver } = require('./dynamicDriverService');

/**
 * Custom Error for Unsupported Language on a Problem
 */
class UnsupportedLanguageError extends Error {
  constructor(language, problemSlugOrId) {
    super(`Language '${language}' is not currently supported for problem '${problemSlugOrId}'`);
    this.name = 'UnsupportedLanguageError';
    this.statusCode = 400;
  }
}

/**
 * Custom Error when custom main() is supplied for function-based problem
 */
class CustomMainNotAllowedError extends Error {
  constructor(problemSlugOrId) {
    super(`Custom main() function is not permitted for function-based problem '${problemSlugOrId}'. Please implement class Solution only.`);
    this.name = 'CustomMainNotAllowedError';
    this.statusCode = 400;
  }
}

/**
 * Strips comments from source code to avoid false positives in comments
 * @param {string} sourceCode 
 * @returns {string}
 */
function stripComments(sourceCode) {
  if (!sourceCode) return '';
  return sourceCode
    .replace(/\/\*[\s\S]*?\*\//g, ' ')      // /* C/Java/JS block comments */
    .replace(/\/\/.*$/gm, ' ')              // // C/Java/JS line comments
    .replace(/#.*$/gm, ' ');                // # Python line comments
}

/**
 * Strips string literals from source code to avoid false positives inside strings
 * @param {string} sourceCode 
 * @returns {string}
 */
function stripStrings(sourceCode) {
  if (!sourceCode) return '';
  return sourceCode
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/`(?:\\.|[^`\\])*`/g, '``');
}

/**
 * Determines whether the given source code already contains a custom entry point or main function.
 * @param {string} sourceCode 
 * @param {string} language 
 * @returns {boolean}
 */
function hasMainFunction(sourceCode, language) {
  if (!sourceCode) return false;
  const upperLang = String(language).toUpperCase();
  const cleanCode = stripStrings(stripComments(sourceCode));

  if (upperLang === 'CPP' || upperLang === 'C') {
    return /\b(?:int|void)\s+main\s*\(/.test(cleanCode);
  }
  if (upperLang === 'JAVA') {
    return /\b(?:public\s+)?static\s+void\s+main\s*\(/.test(cleanCode) || /\bvoid\s+main\s*\(/.test(cleanCode);
  }
  if (upperLang === 'PYTHON') {
    const noComments = stripComments(sourceCode);
    return /__name__\s*==\s*['"]__main__['"]/.test(noComments);
  }
  if (upperLang === 'JAVASCRIPT' || upperLang === 'TYPESCRIPT') {
    return /\bprocess\.stdin\.(?:on|pipe|read|resume)\b/.test(cleanCode) ||
           /\bfs\.readFileSync\s*\(\s*(?:0|['"]\/dev\/stdin['"]|process\.stdin\.fd)\b/.test(cleanCode);
  }
  return false;
}

/**
 * Builds the complete execution source code by attaching backend driver from registry.
 * @param {Object} params
 * @param {Object} params.problem - Problem object (contains id, slug)
 * @param {string} params.language - Language enum string (e.g. 'CPP')
 * @param {string} params.sourceCode - Raw student submission code
 * @returns {string} Complete source code to send to Judge0
 */
function buildSubmissionCode({ problem, language, sourceCode }) {
  if (!sourceCode) return '';
  const upperLang = String(language).trim().toUpperCase();

  const problemIdentifier = (problem && (problem.slug || problem.id)) ? (problem.slug || String(problem.id)) : String(problem);
  const metadata = getProblemMetadata(problemIdentifier);

  if (metadata) {
    if (!metadata.supportedLanguages.includes(upperLang)) {
      throw new UnsupportedLanguageError(upperLang, problemIdentifier);
    }

    if (hasMainFunction(sourceCode, upperLang)) {
      throw new CustomMainNotAllowedError(problemIdentifier);
    }

    const driverCode = metadata.drivers[upperLang];
    const headers = metadata.headers[upperLang] || '';

    if (driverCode) {
      let preparedCode = sourceCode;
      if (upperLang === 'JAVA') {
        preparedCode = preparedCode.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
      }
      return `${headers}\n${preparedCode}\n\n${driverCode}`;
    }
  }

  // 2. Check dynamic execution configuration (for teacher-created dynamic problems)
  const executionConfig = (problem && problem.executionConfig) ? problem.executionConfig : null;
  if (executionConfig && typeof executionConfig === 'object') {
    const execType = String(executionConfig.executionType || 'FUNCTION').toUpperCase();

    if (execType === 'STANDARD_IO') {
      // Standard I/O mode: student writes full program with main()
      return sourceCode;
    }

    if (execType === 'FUNCTION') {
      if (hasMainFunction(sourceCode, upperLang)) {
        throw new CustomMainNotAllowedError(problemIdentifier);
      }

      const { headers, driver } = generateDynamicDriver(executionConfig, upperLang);
      if (driver) {
        let preparedCode = sourceCode;
        if (upperLang === 'JAVA') {
          preparedCode = preparedCode.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');
        }
        return `${headers}\n${preparedCode}\n\n${driver}`;
      }
    }
  }

  // Non-function-based problems allow standalone programs
  return sourceCode;
}

module.exports = {
  UnsupportedLanguageError,
  CustomMainNotAllowedError,
  hasMainFunction,
  buildSubmissionCode
};
