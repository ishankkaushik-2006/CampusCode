const { hasMainFunction, buildSubmissionCode, UnsupportedLanguageError, CustomMainNotAllowedError } = require('../src/services/driverService');
const { getProblemMetadata, isLanguageSupportedForProblem } = require('../src/services/problemRegistry');
const { normalizeOutput } = require('../src/services/judge0Service');

function runDriverTests() {
  console.log('==================================================');
  console.log('Starting Phase E Multi-Problem & Multi-Language Driver Unit Tests');
  console.log('==================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      passed++;
      console.log(`✅ Test ${total}: ${testName} - PASSED`);
    } else {
      console.error(`❌ Test ${total}: ${testName} - FAILED`);
    }
  }

  // 1. Problem Registry Metadata Lookups for all 4 problems
  const p1 = getProblemMetadata('two-sum');
  const p1ById = getProblemMetadata('1');
  assert(p1 !== null && p1.slug === 'two-sum', 'Lookup Problem 1 by slug ("two-sum")');
  assert(p1ById !== null && p1ById.slug === 'two-sum', 'Lookup Problem 1 by ID ("1")');

  const p2 = getProblemMetadata('reverse-linked-list');
  const p2ById = getProblemMetadata('2');
  assert(p2 !== null && p2.slug === 'reverse-linked-list', 'Lookup Problem 2 by slug ("reverse-linked-list")');
  assert(p2ById !== null && p2ById.slug === 'reverse-linked-list', 'Lookup Problem 2 by ID ("2")');

  const p3 = getProblemMetadata('valid-palindrome');
  const p3ById = getProblemMetadata('3');
  assert(p3 !== null && p3.slug === 'valid-palindrome', 'Lookup Problem 3 by slug ("valid-palindrome")');
  assert(p3ById !== null && p3ById.slug === 'valid-palindrome', 'Lookup Problem 3 by ID ("3")');

  const p4 = getProblemMetadata('third-maximum-number');
  const p4ById = getProblemMetadata('4');
  assert(p4 !== null && p4.slug === 'third-maximum-number', 'Lookup Problem 4 by slug ("third-maximum-number")');
  assert(p4ById !== null && p4ById.slug === 'third-maximum-number', 'Lookup Problem 4 by ID ("4")');

  assert(getProblemMetadata('nonexistent') === null, 'Unknown problem returns null');

  // 2. Language Support Checks across all 4 problems
  const problems = ['1', '2', '3', '4'];
  const languages = ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'];
  for (const prob of problems) {
    for (const lang of languages) {
      assert(isLanguageSupportedForProblem(prob, lang) === true, `Problem ${prob} supports ${lang}`);
    }
    assert(isLanguageSupportedForProblem(prob, 'RUBY') === false, `Problem ${prob} rejects RUBY`);
  }

  // 3. Rejection of Unsupported Language
  let unsupportedThrown = false;
  try {
    buildSubmissionCode({
      problem: { id: '2', slug: 'reverse-linked-list' },
      language: 'RUBY',
      sourceCode: 'def reverse_list; end'
    });
  } catch (err) {
    if (err instanceof UnsupportedLanguageError) unsupportedThrown = true;
  }
  assert(unsupportedThrown === true, 'buildSubmissionCode throws UnsupportedLanguageError on Problem 2');

  // 4. Custom Entry Point Rejection across problems
  let customMainThrown = false;
  try {
    buildSubmissionCode({
      problem: { id: '3', slug: 'valid-palindrome' },
      language: 'CPP',
      sourceCode: 'int main() { return 0; }'
    });
  } catch (err) {
    if (err instanceof CustomMainNotAllowedError) customMainThrown = true;
  }
  assert(customMainThrown === true, 'Reject custom main() on Valid Palindrome');

  // 5. Driver Generation for Valid Palindrome (Problem 3) across 4 languages
  const prob3 = { id: '3', slug: 'valid-palindrome' };
  const cppPal = buildSubmissionCode({ problem: prob3, language: 'CPP', sourceCode: 'class Solution { public: bool isPalindrome(std::string s) { return true; } };' });
  const pyPal = buildSubmissionCode({ problem: prob3, language: 'PYTHON', sourceCode: 'class Solution:\n    def isPalindrome(self, s: str) -> bool:\n        return True' });
  const javaPal = buildSubmissionCode({ problem: prob3, language: 'JAVA', sourceCode: 'class Solution { public boolean isPalindrome(String s) { return true; } }' });
  const jsPal = buildSubmissionCode({ problem: prob3, language: 'JAVASCRIPT', sourceCode: 'function isPalindrome(s) { return true; }' });

  assert(cppPal.includes('solution.isPalindrome(s)') && cppPal.includes('#include <string>'), 'CPP Valid Palindrome driver generated');
  assert(pyPal.includes('sol.isPalindrome(s)') && pyPal.includes('print("true" if ans else "false")'), 'Python Valid Palindrome driver generated');
  assert(javaPal.includes('solution.isPalindrome(s)') && javaPal.includes('public class Main'), 'Java Valid Palindrome driver generated');
  assert(jsPal.includes('isPalindrome(s)') && jsPal.includes('console.log(ans ? \'true\' : \'false\')'), 'JS Valid Palindrome driver generated');

  // 6. Driver Generation for Reverse Linked List (Problem 2) across 4 languages
  const prob2 = { id: '2', slug: 'reverse-linked-list' };
  const cppRev = buildSubmissionCode({ problem: prob2, language: 'CPP', sourceCode: 'class Solution { public: ListNode* reverseList(ListNode* head) { return head; } };' });
  const pyRev = buildSubmissionCode({ problem: prob2, language: 'PYTHON', sourceCode: 'class Solution:\n    def reverseList(self, head): return head' });
  const javaRev = buildSubmissionCode({ problem: prob2, language: 'JAVA', sourceCode: 'class Solution { public ListNode reverseList(ListNode head) { return head; } }' });
  const jsRev = buildSubmissionCode({ problem: prob2, language: 'JAVASCRIPT', sourceCode: 'function reverseList(head) { return head; }' });

  assert(cppRev.includes('struct ListNode') && cppRev.includes('solution.reverseList(head)'), 'CPP Reverse Linked List driver generated with ListNode');
  assert(pyRev.includes('class ListNode') && pyRev.includes('sol.reverseList(head)'), 'Python Reverse Linked List driver generated with ListNode');
  assert(javaRev.includes('class ListNode') && javaRev.includes('solution.reverseList(head)'), 'Java Reverse Linked List driver generated with ListNode');
  assert(jsRev.includes('function ListNode') && jsRev.includes('reverseList(head)'), 'JS Reverse Linked List driver generated with ListNode');

  // 7. Output Normalization
  assert(normalizeOutput('true') === 'true', 'normalizeOutput handles "true"');
  assert(normalizeOutput('false') === 'false', 'normalizeOutput handles "false"');
  assert(normalizeOutput('5 4 3 2 1') === '5 4 3 2 1', 'normalizeOutput handles "5 4 3 2 1"');
  assert(normalizeOutput('') === '', 'normalizeOutput handles empty string');

  console.log('\n==================================================');
  console.log(`PHASE E UNIT TEST SUMMARY: ${passed} / ${total} TESTS PASSED`);
  console.log('==================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runDriverTests();
