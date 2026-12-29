/**
 * Phase F Comprehensive End-to-End Quality, Security & Regression Suite
 * Covers:
 * 1. Problem ID & slug resolution across all 4 problems
 * 2. Driver generation across all 16 problem-language pairs
 * 3. False-positive immunity for common identifiers (process, stdin, main, comments, strings)
 * 4. Submission validation (oversized sourceCode, types, invalid IDs)
 * 5. Security & privacy (hidden test case privacy, driver source isolation, student history isolation)
 * 6. Live Judge0 execution across problems, languages, edge cases, and error types
 */

const http = require('http');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');
const { signToken } = require('../src/utils/jwt');
const {
  PROBLEM_REGISTRY,
  getProblemMetadata,
  isLanguageSupportedForProblem
} = require('../src/services/problemRegistry');
const {
  hasMainFunction,
  buildSubmissionCode,
  UnsupportedLanguageError,
  CustomMainNotAllowedError
} = require('../src/services/driverService');
const {
  normalizeOutput,
  mapJudge0StatusToPrisma,
  isJudge0Configured
} = require('../src/services/judge0Service');

const TEST_PORT = 5012;

function makeRequest(path, method, body, token) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request({
      hostname: 'localhost',
      port: TEST_PORT,
      path: path,
      method: method,
      headers: headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

let passedCount = 0;
let totalCount = 0;

function assert(condition, message, extra = null) {
  totalCount++;
  if (condition) {
    passedCount++;
    console.log(`✅ [TEST ${totalCount}] ${message} - PASSED`);
  } else {
    console.error(`❌ [TEST ${totalCount}] ${message} - FAILED`);
    if (extra) console.error('   Details:', extra);
  }
}

async function runRegressionSuite() {
  console.log('======================================================================');
  console.log('Phase F: End-to-End Quality, Security & Driver Regression Test Suite');
  console.log('======================================================================\n');

  // --------------------------------------------------------------------
  // SECTION 1: Problem ID & Slug Registry Lookups
  // --------------------------------------------------------------------
  console.log('--- SECTION 1: Problem Registry & Metadata Lookups ---');
  const p1ById = getProblemMetadata('1');
  const p1BySlug = getProblemMetadata('two-sum');
  assert(p1ById && p1ById.slug === 'two-sum' && p1BySlug && p1BySlug.title === 'Two Sum',
    'Problem 1 resolves identically via ID "1" and slug "two-sum"');

  const p2ById = getProblemMetadata('2');
  const p2BySlug = getProblemMetadata('reverse-linked-list');
  assert(p2ById && p2ById.slug === 'reverse-linked-list' && p2BySlug && p2BySlug.title === 'Reverse Linked List',
    'Problem 2 resolves identically via ID "2" and slug "reverse-linked-list"');

  const p3ById = getProblemMetadata('3');
  const p3BySlug = getProblemMetadata('valid-palindrome');
  assert(p3ById && p3ById.slug === 'valid-palindrome' && p3BySlug && p3BySlug.title === 'Valid Palindrome',
    'Problem 3 resolves identically via ID "3" and slug "valid-palindrome"');

  const p4ById = getProblemMetadata('4');
  const p4BySlug = getProblemMetadata('third-maximum-number');
  assert(p4ById && p4ById.slug === 'third-maximum-number' && p4BySlug && p4BySlug.title === 'Third Maximum Number',
    'Problem 4 resolves identically via ID "4" and slug "third-maximum-number"');

  assert(getProblemMetadata('nonexistent-problem-xyz') === null,
    'Nonexistent problem returns null safely');

  // --------------------------------------------------------------------
  // SECTION 2: Language Matrix & Driver Generation (16 combinations)
  // --------------------------------------------------------------------
  console.log('\n--- SECTION 2: 16 Problem x Language Driver Matrix ---');
  const problems = ['1', '2', '3', '4'];
  const languages = ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'];

  for (const probId of problems) {
    for (const lang of languages) {
      assert(isLanguageSupportedForProblem(probId, lang) === true,
        `Problem ${probId} supports ${lang}`);
      
      const generated = buildSubmissionCode({
        problem: { id: probId },
        language: lang,
        sourceCode: '// student solution body'
      });
      assert(Boolean(generated && generated.includes('// student solution body')),
        `Problem ${probId} generates complete driver for ${lang}`);
    }
  }

  // Unsupported language rejection
  let unsupportedCaught = false;
  try {
    buildSubmissionCode({ problem: { id: '1' }, language: 'RUST', sourceCode: 'fn main() {}' });
  } catch (err) {
    if (err instanceof UnsupportedLanguageError) unsupportedCaught = true;
  }
  assert(unsupportedCaught, 'Unsupported language (RUST) throws UnsupportedLanguageError');

  // --------------------------------------------------------------------
  // SECTION 3: False Positive Immunity on Identifiers & Comments
  // --------------------------------------------------------------------
  console.log('\n--- SECTION 3: False Positive Immunity Checks ---');

  // In JavaScript: functions named "process" or "main", or variable named "stdin" must NOT be rejected
  const jsWithProcessFunc = `function process(data) { return data; }\nfunction twoSum(nums, t) { return process([0, 1]); }`;
  assert(!hasMainFunction(jsWithProcessFunc, 'JAVASCRIPT'),
    'JS function named "process" is NOT falsely rejected');

  const jsWithMainHelper = `function main() { return [0, 1]; }\nfunction twoSum(nums, t) { return main(); }`;
  assert(!hasMainFunction(jsWithMainHelper, 'JAVASCRIPT'),
    'JS helper function named "main" is NOT falsely rejected');

  const jsWithStdinVar = `const stdin = "test";\nfunction twoSum(nums, t) { return [0, 1]; }`;
  assert(!hasMainFunction(jsWithStdinVar, 'JAVASCRIPT'),
    'JS variable named "stdin" is NOT falsely rejected');

  // In C++: comments or string literals containing "int main()" must NOT be rejected
  const cppWithCommentMain = `// int main() was used in local test\nclass Solution { public: std::vector<int> twoSum(...) {} };`;
  assert(!hasMainFunction(cppWithCommentMain, 'CPP'),
    'C++ comment containing "int main()" is NOT falsely rejected');

  const cppWithStringMain = `class Solution { public: std::string test() { return "int main()"; } };`;
  assert(!hasMainFunction(cppWithStringMain, 'CPP'),
    'C++ string literal containing "int main()" is NOT falsely rejected');

  // In Python: comments containing __main__ must NOT be rejected
  const pyWithCommentMain = `# if __name__ == '__main__': test\nclass Solution:\n    def isPalindrome(self, s): return True`;
  assert(!hasMainFunction(pyWithCommentMain, 'PYTHON'),
    'Python comment containing __main__ is NOT falsely rejected');

  // Real bypass attempts MUST still be caught:
  assert(hasMainFunction('int main() { return 0; }', 'CPP'),
    'Real C++ int main() is correctly caught');
  assert(hasMainFunction('public static void main(String[] args) {}', 'JAVA'),
    'Real Java public static void main is correctly caught');
  assert(hasMainFunction('if __name__ == "__main__":\n    pass', 'PYTHON'),
    'Real Python __main__ block is correctly caught');
  assert(hasMainFunction('process.stdin.on("data", () => {})', 'JAVASCRIPT'),
    'Real JS process.stdin hijacking is correctly caught');
  assert(hasMainFunction('fs.readFileSync(0)', 'JAVASCRIPT'),
    'Real JS fs.readFileSync(0) hijacking is correctly caught');

  // --------------------------------------------------------------------
  // SECTION 4: Output Normalization & Status Mapping
  // --------------------------------------------------------------------
  console.log('\n--- SECTION 4: Output Normalization & Status Mapping ---');
  assert(normalizeOutput('[0, 1]') === '0 1', 'normalizeOutput: bracketed array [0, 1] -> "0 1"');
  assert(normalizeOutput('[0,1]') === '0 1', 'normalizeOutput: bracketed array without space -> "0 1"');
  assert(normalizeOutput('  true \r\n ') === 'true', 'normalizeOutput: boolean true with whitespace/CRLF');
  assert(normalizeOutput('false\n') === 'false', 'normalizeOutput: boolean false with newline');
  assert(normalizeOutput('5 4 3 2 1') === '5 4 3 2 1', 'normalizeOutput: linked list sequence');
  assert(normalizeOutput('') === '', 'normalizeOutput: empty string handling');

  assert(mapJudge0StatusToPrisma(3) === 'ACCEPTED', 'Status mapping: 3 -> ACCEPTED');
  assert(mapJudge0StatusToPrisma(4) === 'WRONG_ANSWER', 'Status mapping: 4 -> WRONG_ANSWER');
  assert(mapJudge0StatusToPrisma(5) === 'TIME_LIMIT_EXCEEDED', 'Status mapping: 5 -> TIME_LIMIT_EXCEEDED');
  assert(mapJudge0StatusToPrisma(6) === 'COMPILATION_ERROR', 'Status mapping: 6 -> COMPILATION_ERROR');
  assert(mapJudge0StatusToPrisma(7) === 'RUNTIME_ERROR', 'Status mapping: 7 -> RUNTIME_ERROR');
  assert(mapJudge0StatusToPrisma(17) === 'MEMORY_LIMIT_EXCEEDED', 'Status mapping: 17 -> MEMORY_LIMIT_EXCEEDED');
  assert(mapJudge0StatusToPrisma(12, 'Memory Limit Exceeded') === 'MEMORY_LIMIT_EXCEEDED',
    'Status mapping: description "Memory Limit Exceeded" -> MEMORY_LIMIT_EXCEEDED');

  // --------------------------------------------------------------------
  // SECTION 5: API Validation, Security, and Student Workflow
  // --------------------------------------------------------------------
  console.log('\n--- SECTION 5: API Security & Student Workflow ---');

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      // 1. Ensure test users exist
      const passHash = await bcrypt.hash('Secret123!', 10);
      let studentUser = await prisma.user.findFirst({ where: { email: 'phase_f_student@campuscode.edu' } });
      if (!studentUser) {
        studentUser = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_f_student@campuscode.edu',
            username: 'phase_f_student',
            name: 'Phase F Student',
            passwordHash: passHash,
            role: 'STUDENT',
            updatedAt: new Date()
          }
        });
      }

      let otherStudent = await prisma.user.findFirst({ where: { email: 'phase_f_other@campuscode.edu' } });
      if (!otherStudent) {
        otherStudent = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_f_other@campuscode.edu',
            username: 'phase_f_other',
            name: 'Other Student',
            passwordHash: passHash,
            role: 'STUDENT',
            updatedAt: new Date()
          }
        });
      }

      const studentToken = signToken({
        id: studentUser.id,
        email: studentUser.email,
        username: studentUser.username,
        role: studentUser.role
      });

      const otherToken = signToken({
        id: otherStudent.id,
        email: otherStudent.email,
        username: otherStudent.username,
        role: otherStudent.role
      });

      // Check unauthenticated submission rejection
      const unauthRes = await makeRequest('/api/submissions', 'POST', { problemId: '1', language: 'CPP', sourceCode: 'code' }, null);
      assert(unauthRes.status === 401, 'Unauthenticated submission rejected with HTTP 401');

      // Check oversized submission rejection (>64KB)
      const oversizedCode = 'a'.repeat(70000);
      const oversizedRes = await makeRequest('/api/submissions', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: oversizedCode
      }, studentToken);
      assert(oversizedRes.status === 400 && oversizedRes.body.message.includes('64KB'),
        'Oversized submission (>64KB) rejected with HTTP 400');

      // Check non-string sourceCode rejection
      const malformedPayloadRes = await makeRequest('/api/submissions', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: { invalid: true }
      }, studentToken);
      assert(malformedPayloadRes.status === 400,
        'Malformed sourceCode object rejected with HTTP 400');

      // Check invalid problem ID rejection
      const invalidProbRes = await makeRequest('/api/submissions', 'POST', {
        problemId: 'invalid-id-xyz',
        language: 'CPP',
        sourceCode: 'class Solution {};'
      }, studentToken);
      assert(invalidProbRes.status === 404,
        'Invalid problem ID rejected with HTTP 404');

      // Check public problem detail does NOT expose hidden test cases
      const probDetailRes = await makeRequest('/api/problems/1', 'GET', null, null);
      const testCasesInResponse = probDetailRes.body.data?.problem?.testCases || [];
      const leakedHidden = testCasesInResponse.some(tc => tc.isHidden && (tc.input !== undefined || tc.expectedOutput !== undefined));
      assert(!leakedHidden,
        'Public problem detail strictly hides hidden test inputs and expected outputs');

      // Check student cannot create problems
      const createProbRes = await makeRequest('/api/problems', 'POST', {
        title: 'Hacked Problem',
        description: 'Unauthorized',
        difficulty: 'EASY'
      }, studentToken);
      assert(createProbRes.status === 403,
        'Student cannot create problems (HTTP 403 Forbidden)');

      // --------------------------------------------------------------------
      // SECTION 6: Live Judge0 Execution Across All 4 Problems & Edge Cases
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 6: Live Judge0 Execution Across 4 Problems ---');

      if (!isJudge0Configured()) {
        console.log('⚠️ Judge0 is not configured; skipping live submission tests.');
      } else {
        // 6.1 Two Sum (C++) - Correct
        console.log('Running: Two Sum (C++) Correct Solution...');
        const tsCpp = `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> map;
        for (int i = 0; i < (int)nums.size(); i++) {
            int complement = target - nums[i];
            if (map.find(complement) != map.end()) {
                return {map[complement], i};
            }
            map[nums[i]] = i;
        }
        return {};
    }
};`;
        const resTs = await makeRequest('/api/submissions', 'POST', {
          problemId: '1',
          language: 'CPP',
          sourceCode: tsCpp
        }, studentToken);
        assert(resTs.status === 201 && resTs.body.data?.submission?.status === 'ACCEPTED',
          'Two Sum C++ Accepted via Judge0');
        assert(resTs.body.data?.submission?.sourceCode === undefined,
          'Submission response does NOT leak source driver code');

        // 6.2 Reverse Linked List (JavaScript) - Correct
        console.log('\nRunning: Reverse Linked List (JavaScript) Correct Solution...');
        const revJs = `
function reverseList(head) {
    let prev = null;
    let curr = head;
    while (curr !== null) {
        let nextTemp = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}`;
        const resRev = await makeRequest('/api/submissions', 'POST', {
          problemId: '2',
          language: 'JAVASCRIPT',
          sourceCode: revJs
        }, studentToken);
        assert(resRev.status === 201 && resRev.body.data?.submission?.status === 'ACCEPTED',
          'Reverse Linked List JavaScript Accepted via Judge0');

        // 6.3 Valid Palindrome (Python) - Correct (handles empty string & punctuation)
        console.log('\nRunning: Valid Palindrome (Python) Correct Solution...');
        const palPy = `
class Solution:
    def isPalindrome(self, s: str) -> bool:
        cleaned = [c.lower() for c in s if c.isalnum()]
        return cleaned == cleaned[::-1]
`;
        const resPal = await makeRequest('/api/submissions', 'POST', {
          problemId: '3',
          language: 'PYTHON',
          sourceCode: palPy
        }, studentToken);
        assert(resPal.status === 201 && resPal.body.data?.submission?.status === 'ACCEPTED',
          'Valid Palindrome Python Accepted via Judge0');

        // 6.4 Third Maximum Number (Java) - Correct (handles negatives & duplicates)
        console.log('\nRunning: Third Maximum Number (Java) Correct Solution...');
        const thirdJava = `
class Solution {
    public int thirdMax(int[] nums) {
        TreeSet<Integer> set = new TreeSet<>();
        for (int x : nums) {
            set.add(x);
        }
        if (set.size() < 3) {
            return set.last();
        }
        set.pollLast();
        set.pollLast();
        return set.last();
    }
}`;
        const resThird = await makeRequest('/api/submissions', 'POST', {
          problemId: '4',
          language: 'JAVA',
          sourceCode: thirdJava
        }, studentToken);
        assert(resThird.status === 201 && resThird.body.data?.submission?.status === 'ACCEPTED',
          'Third Maximum Number Java Accepted via Judge0');

        // 6.5 Wrong Answer Detection on Two Sum (Python)
        console.log('\nRunning: Wrong Answer Detection on Two Sum (Python)...');
        const waPy = `
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        return [0, 0]
`;
        const resWa = await makeRequest('/api/submissions', 'POST', {
          problemId: '1',
          language: 'PYTHON',
          sourceCode: waPy
        }, studentToken);
        assert(resWa.status === 201 && resWa.body.data?.submission?.status === 'WRONG_ANSWER',
          'Wrong Answer detected accurately');

        // 6.6 Compilation Error Detection on Valid Palindrome (C++)
        console.log('\nRunning: Compilation Error Detection on Valid Palindrome (C++)...');
        const ceCpp = `
class Solution {
public:
    bool isPalindrome(std::string s) {
        SYNTAX_ERROR_HERE_COMPILATION_FAIL;
    }
};`;
        const resCe = await makeRequest('/api/submissions', 'POST', {
          problemId: '3',
          language: 'CPP',
          sourceCode: ceCpp
        }, studentToken);
        assert(resCe.status === 201 && resCe.body.data?.submission?.status === 'COMPILATION_ERROR',
          'Compilation Error detected and reported accurately');

        // 6.7 Runtime Error Detection (Zero Division in Python on Problem 4)
        console.log('\nRunning: Runtime Error Detection (Python Division by Zero)...');
        const rePy = `
class Solution:
    def thirdMax(self, nums: list[int]) -> int:
        return 1 // 0
`;
        const resRe = await makeRequest('/api/submissions', 'POST', {
          problemId: '4',
          language: 'PYTHON',
          sourceCode: rePy
        }, studentToken);
        assert(resRe.status === 201 && resRe.body.data?.submission?.status === 'RUNTIME_ERROR',
          'Runtime Error detected and reported accurately');

        // 6.8 Submission History Isolation
        console.log('\nChecking submission history isolation...');
        const historyRes1 = await makeRequest('/api/submissions', 'GET', null, studentToken);
        const historyRes2 = await makeRequest('/api/submissions', 'GET', null, otherToken);

        const subs1 = historyRes1.body.data?.submissions || [];
        const subs2 = historyRes2.body.data?.submissions || [];

        assert(subs1.length > 0, 'Student 1 can see their submitted history');
        assert(subs2.every(s => subs1.every(s1 => s1.id !== s.id)),
          'Student 2 cannot see Student 1 submissions (strict ownership isolation)');
      }

      // Cleanup test users
      await prisma.submission.deleteMany({
        where: { userId: { in: [studentUser.id, otherStudent.id] } }
      });
      await prisma.user.deleteMany({
        where: { id: { in: [studentUser.id, otherStudent.id] } }
      });

      console.log('\n======================================================================');
      console.log(`PHASE F REGRESSION SUITE RESULT: ${passedCount} / ${totalCount} PASSED`);
      console.log('======================================================================\n');

      server.close(() => {
        prisma.$disconnect().then(() => {
          process.exit(passedCount === totalCount ? 0 : 1);
        });
      });
    } catch (err) {
      console.error('Fatal error during Phase F suite execution:', err);
      server.close(() => {
        prisma.$disconnect().then(() => {
          process.exit(1);
        });
      });
    }
  });
}

runRegressionSuite();
