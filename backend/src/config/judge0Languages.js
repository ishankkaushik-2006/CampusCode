/**
 * Judge0 Programming Language Mapping & Helper Configuration
 * Maps CampusCode ProgrammingLanguage enum values to Judge0 language IDs
 */

const JUDGE0_LANGUAGE_IDS = {
  CPP: 54,        // C++ (GCC 9.2.0)
  PYTHON: 71,     // Python (3.8.1)
  JAVASCRIPT: 63, // JavaScript (Node.js 12.14.0)
  TYPESCRIPT: 74, // TypeScript (3.7.4)
  JAVA: 62,       // Java (OpenJDK 13.0.1)
  C: 50           // C (GCC 9.2.0)
};

const SUPPORTED_LANGUAGES = Object.keys(JUDGE0_LANGUAGE_IDS);

/**
 * Gets the Judge0 language ID for a given CampusCode language string.
 * @param {string} language - Programming language (e.g. 'CPP', 'PYTHON')
 * @returns {number} Judge0 language ID
 */
function getJudge0LanguageId(language) {
  if (!language) {
    throw new Error('Programming language is required');
  }

  const upperLang = String(language).toUpperCase().trim();

  if (!JUDGE0_LANGUAGE_IDS[upperLang]) {
    throw new Error(`Unsupported programming language: '${language}'. Supported languages: ${SUPPORTED_LANGUAGES.join(', ')}`);
  }

  return JUDGE0_LANGUAGE_IDS[upperLang];
}

module.exports = {
  JUDGE0_LANGUAGE_IDS,
  SUPPORTED_LANGUAGES,
  getJudge0LanguageId
};
