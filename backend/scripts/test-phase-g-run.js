/**
 * Phase G Comprehensive Quality, Security & Run Code Verification Suite
 * 
 * Verifies:
 * 1. Dedicated Run Code endpoint (POST /api/submissions/run)
 * 2. Authentication & Authorization enforcement (401 for unauthenticated requests)
 * 3. Request validation (problemId, language, sourceCode, oversized code >64KB)
 * 4. Custom-main / entry-point rejection and false-positive immunity
 * 5. Problem resolution by ID and slug
 * 6. Public sample cases isolation (strictly isSample=true, isHidden=false)
 * 7. Hidden test case and driver source privacy (never exposed in response)
 * 8. Live execution across all 4 problems and 4 languages:
 *    - Problem 1 (Two Sum): C++ correct, Python wrong answer
 *    - Problem 2 (Reverse Linked List): JavaScript correct
 *    - Problem 3 (Valid Palindrome): Python correct, C++ compilation error
 *    - Problem 4 (Third Maximum Number): Java correct, Python runtime error
 * 9. ZERO database persistence guarantee (no Submission records created by /run)
 * 10. Separation of Run Code from Submit (POST /api/submissions still evaluates all cases and persists)
 */

const http = require('http');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5013;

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

async function runPhaseGSuite() {
  console.log('======================================================================');
  console.log('Phase G: Run Code Quality, Security & Zero-Persistence Test Suite');
  console.log('======================================================================\n');

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      // 1. Setup student test user & token
      const passHash = await bcrypt.hash('Secret123!', 10);
      let student = await prisma.user.findFirst({ where: { email: 'phase_g_student@campuscode.edu' } });
      if (!student) {
        student = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_g_student@campuscode.edu',
            username: 'phase_g_student',
            name: 'Phase G Student',
            passwordHash: passHash,
            role: 'STUDENT',
            updatedAt: new Date()
          }
        });
      }

      const studentToken = signToken({
        id: student.id,
        email: student.email,
        username: student.username,
        role: student.role
      });

      // --------------------------------------------------------------------
      // SECTION 1: Authentication & Authorization
      // --------------------------------------------------------------------
      console.log('--- SECTION 1: Run Code Authentication & Authorization ---');
      const unauthRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: 'class Solution {};'
      }, null);
      assert(unauthRes.status === 401, 'Unauthenticated Run Code request rejected with HTTP 401');

      const invalidTokenRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: 'class Solution {};'
      }, 'invalid.token.here');
      assert(invalidTokenRes.status === 401, 'Invalid token rejected with HTTP 401');

      // --------------------------------------------------------------------
      // SECTION 2: Payload Validation
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 2: Run Code Payload Validation ---');

      // Missing problemId
      const noProbRes = await makeRequest('/api/submissions/run', 'POST', {
        language: 'CPP',
        sourceCode: 'class Solution {};'
      }, studentToken);
      assert(noProbRes.status === 400 && noProbRes.body.message.includes('problemId'),
        'Missing problemId rejected with HTTP 400');

      // Non-existent problemId
      const nonExistentProbRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: 'non-existent-99999',
        language: 'CPP',
        sourceCode: 'class Solution {};'
      }, studentToken);
      assert(nonExistentProbRes.status === 404,
        'Non-existent problemId rejected with HTTP 404');

      // Missing language
      const noLangRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        sourceCode: 'class Solution {};'
      }, studentToken);
      assert(noLangRes.status === 400 && noLangRes.body.message.includes('language'),
        'Missing language rejected with HTTP 400');

      // Unsupported language
      const unsuppLangRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'RUST',
        sourceCode: 'fn main() {}'
      }, studentToken);
      assert(unsuppLangRes.status === 400,
        'Unsupported language rejected with HTTP 400');

      // Missing sourceCode
      const noCodeRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP'
      }, studentToken);
      assert(noCodeRes.status === 400 && noCodeRes.body.message.includes('sourceCode'),
        'Missing sourceCode rejected with HTTP 400');

      // Empty sourceCode string
      const emptyCodeRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: '   '
      }, studentToken);
      assert(emptyCodeRes.status === 400 && emptyCodeRes.body.message.includes('sourceCode'),
        'Empty sourceCode rejected with HTTP 400');

      // Non-string sourceCode
      const objCodeRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: { code: 'some code' }
      }, studentToken);
      assert(objCodeRes.status === 400 && objCodeRes.body.message.includes('sourceCode'),
        'Non-string sourceCode rejected with HTTP 400');

      // Oversized sourceCode (>64KB)
      const oversizedCode = 'x'.repeat(70000);
      const oversizedRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: oversizedCode
      }, studentToken);
      assert(oversizedRes.status === 400 && oversizedRes.body.message.includes('64KB'),
        'Oversized sourceCode (>64KB) rejected with HTTP 400');

      // --------------------------------------------------------------------
      // SECTION 3: Driver Security & Custom-Main Rejection
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 3: Security & Custom-Main Rejection ---');

      // Custom main in C++
      const customMainCppRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: 'int main() { return 0; }'
      }, studentToken);
      assert(customMainCppRes.status === 400 && customMainCppRes.body.error === 'CustomMainNotAllowedError',
        'C++ custom main rejected with CustomMainNotAllowedError');

      // Custom main in Java
      const customMainJavaRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '4',
        language: 'JAVA',
        sourceCode: 'class Solution { public static void main(String[] args) {} }'
      }, studentToken);
      assert(customMainJavaRes.status === 400 && customMainJavaRes.body.error === 'CustomMainNotAllowedError',
        'Java static void main rejected with CustomMainNotAllowedError');

      // Custom main in Python
      const customMainPyRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '3',
        language: 'PYTHON',
        sourceCode: 'if __name__ == "__main__": pass'
      }, studentToken);
      assert(customMainPyRes.status === 400 && customMainPyRes.body.error === 'CustomMainNotAllowedError',
        'Python __main__ rejected with CustomMainNotAllowedError');

      // Custom entry point in JS
      const customMainJsRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '2',
        language: 'JAVASCRIPT',
        sourceCode: 'process.stdin.on("data", () => {});'
      }, studentToken);
      assert(customMainJsRes.status === 400 && customMainJsRes.body.error === 'CustomMainNotAllowedError',
        'JavaScript process.stdin rejected with CustomMainNotAllowedError');

      // False-positive immunity: ordinary student identifiers containing "main", "process", "stdin" in strings/comments
      const harmlessCodeRes = await makeRequest('/api/submissions/run', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        // Comment mentioning main process and stdin
        std::string debug = "main process stdin";
        return {0, 1};
    }
};`
      }, studentToken);
      assert(harmlessCodeRes.status === 200,
        'Harmless identifiers in strings/comments are NOT falsely rejected');

      // --------------------------------------------------------------------
      // SECTION 4: Zero Database Persistence Baseline
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 4: Database Persistence Invariant Baseline ---');
      const initialSubmissionCount = await prisma.submission.count();
      console.log(`Initial DB submission count: ${initialSubmissionCount}`);

      // --------------------------------------------------------------------
      // SECTION 5: Live Execution of Run Code Across All 4 Problems & Languages
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 5: Live Execution of Run Code ---');

      if (!isJudge0Configured()) {
        console.log('⚠️ Judge0 is not configured; skipping live Judge0 tests.');
      } else {
        // 5.1 Two Sum (C++) - Correct solution by slug
        console.log('\nExecuting: Two Sum (C++) Correct Solution via slug "two-sum"...');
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
        const resTsRun = await makeRequest('/api/submissions/run', 'POST', {
          problemId: 'two-sum', // Test slug lookup!
          language: 'CPP',
          sourceCode: tsCpp
        }, studentToken);

        assert(resTsRun.status === 200, 'Two Sum C++ Run Code HTTP 200');
        assert(resTsRun.body.data?.status === 'ACCEPTED', 'Two Sum C++ status is ACCEPTED');
        assert(resTsRun.body.data?.passedSampleCases === 2 && resTsRun.body.data?.totalSampleCases === 2,
          'Two Sum evaluates all 2 public sample cases and passes both (2/2)');
        assert(Array.isArray(resTsRun.body.data?.sampleCases) && resTsRun.body.data?.sampleCases.length === 2,
          'Run response includes exactly 2 sample case results');
        assert(resTsRun.body.data?.sampleCases[0].expectedOutput === '0 1',
          'Sample case 1 includes expected output for public sample');
        assert(resTsRun.body.data?.sampleCases[0].actualOutput === '0 1',
          'Sample case 1 includes actual output matching expected output');
        assert(resTsRun.body.data?.sampleCases[0].status === 'ACCEPTED',
          'Sample case 1 individual status is ACCEPTED');

        // Security check: response must not leak driver code or hidden test cases
        assert(resTsRun.body.data?.sourceCode === undefined,
          'Run Code response does NOT leak driver source code');
        assert(resTsRun.body.data?.sampleCases.length === 2,
          'Run Code strictly evaluates sample cases only (does not execute or leak hidden cases)');

        // 5.2 Two Sum (Python) - Wrong Answer
        console.log('\nExecuting: Two Sum (Python) Wrong Answer...');
        const tsPyWa = `
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        return [0, 0]
`;
        const resTsWa = await makeRequest('/api/submissions/run', 'POST', {
          problemId: '1',
          language: 'PYTHON',
          sourceCode: tsPyWa
        }, studentToken);

        assert(resTsWa.status === 200, 'Wrong Answer Run Code HTTP 200');
        assert(resTsWa.body.data?.status === 'WRONG_ANSWER', 'Status is WRONG_ANSWER');
        assert(resTsWa.body.data?.passedSampleCases < resTsWa.body.data?.totalSampleCases,
          'Wrong Answer reflects failed sample cases');
        assert(resTsWa.body.data?.sampleCases[0].status === 'WRONG_ANSWER',
          'Individual sample case 1 reports WRONG_ANSWER');
        assert(resTsWa.body.data?.sampleCases[0].actualOutput !== resTsWa.body.data?.sampleCases[0].expectedOutput,
          'Actual output and expected output differ on failed sample case');

        // 5.3 Reverse Linked List (JavaScript) - Correct
        console.log('\nExecuting: Reverse Linked List (JavaScript) Correct Solution...');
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
        const resRev = await makeRequest('/api/submissions/run', 'POST', {
          problemId: '2',
          language: 'JAVASCRIPT',
          sourceCode: revJs
        }, studentToken);

        assert(resRev.status === 200 && resRev.body.data?.status === 'ACCEPTED',
          'Reverse Linked List JavaScript Run Code Accepted (2/2 sample cases)');
        assert(resRev.body.data?.passedSampleCases === 2 && resRev.body.data?.totalSampleCases === 2,
          'Reverse Linked List passed both public sample cases');

        // 5.4 Valid Palindrome (Python) - Correct
        console.log('\nExecuting: Valid Palindrome (Python) Correct Solution...');
        const palPy = `
class Solution:
    def isPalindrome(self, s: str) -> bool:
        cleaned = [c.lower() for c in s if c.isalnum()]
        return cleaned == cleaned[::-1]
`;
        const resPal = await makeRequest('/api/submissions/run', 'POST', {
          problemId: 'valid-palindrome',
          language: 'PYTHON',
          sourceCode: palPy
        }, studentToken);

        assert(resPal.status === 200 && resPal.body.data?.status === 'ACCEPTED',
          'Valid Palindrome Python Run Code Accepted (2/2 sample cases)');

        // 5.5 Valid Palindrome (C++) - Compilation Error
        console.log('\nExecuting: Valid Palindrome (C++) Compilation Error...');
        const palCe = `
class Solution {
public:
    bool isPalindrome(std::string s) {
        SYNTAX_ERROR_CANNOT_COMPILE;
    }
};`;
        const resCe = await makeRequest('/api/submissions/run', 'POST', {
          problemId: '3',
          language: 'CPP',
          sourceCode: palCe
        }, studentToken);

        assert(resCe.status === 200 && resCe.body.data?.status === 'COMPILATION_ERROR',
          'Compilation Error detected and reported as COMPILATION_ERROR');
        assert(resCe.body.data?.errorMessage !== null && resCe.body.data?.errorMessage !== undefined,
          'Sanitized compilation error message is provided');
        assert(!resCe.body.data?.errorMessage.includes('_campuscode_driver'),
          'Driver filename is sanitized from compilation error output');

        // 5.6 Third Maximum Number (Java) - Correct
        console.log('\nExecuting: Third Maximum Number (Java) Correct Solution...');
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
        const resThird = await makeRequest('/api/submissions/run', 'POST', {
          problemId: '4',
          language: 'JAVA',
          sourceCode: thirdJava
        }, studentToken);

        assert(resThird.status === 200 && resThird.body.data?.status === 'ACCEPTED',
          'Third Maximum Number Java Run Code Accepted (3/3 sample cases)');
        assert(resThird.body.data?.passedSampleCases === 3 && resThird.body.data?.totalSampleCases === 3,
          'Third Maximum Number passed all 3 public sample cases');

        // 5.7 Third Maximum Number (Python) - Runtime Error (Zero Division)
        console.log('\nExecuting: Third Maximum Number (Python) Runtime Error...');
        const thirdRePy = `
class Solution:
    def thirdMax(self, nums: list[int]) -> int:
        return 1 // 0
`;
        const resThirdRe = await makeRequest('/api/submissions/run', 'POST', {
          problemId: '4',
          language: 'PYTHON',
          sourceCode: thirdRePy
        }, studentToken);

        assert(resThirdRe.status === 200 && resThirdRe.body.data?.status === 'RUNTIME_ERROR',
          'Runtime Error (ZeroDivisionError) reported as RUNTIME_ERROR');
        assert(resThirdRe.body.data?.errorMessage !== null,
          'Runtime error message is sanitized and provided');
      }

      // --------------------------------------------------------------------
      // SECTION 6: ZERO Database Persistence Verification
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 6: Zero Database Persistence Verification ---');
      const countAfterRuns = await prisma.submission.count();
      console.log(`DB submission count after all Run Code executions: ${countAfterRuns}`);
      assert(countAfterRuns === initialSubmissionCount,
        `ZERO Persistence Invariant: Submissions table count unchanged (${countAfterRuns} === ${initialSubmissionCount})`);

      // --------------------------------------------------------------------
      // SECTION 7: Isolation of Submit Endpoint (POST /api/submissions)
      // --------------------------------------------------------------------
      console.log('\n--- SECTION 7: Submit Pipeline Isolation Verification ---');

      // Submit Two Sum solution via the normal submit pipeline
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

      const submitRes = await makeRequest('/api/submissions', 'POST', {
        problemId: '1',
        language: 'CPP',
        sourceCode: tsCpp
      }, studentToken);

      assert(submitRes.status === 201, 'Submit Solution pipeline returns HTTP 201 Created');
      assert(submitRes.body.data?.submission?.status === 'ACCEPTED', 'Submitted solution evaluated to ACCEPTED');
      assert(submitRes.body.data?.submission?.totalTestCases === 4,
        'Submit evaluated all 4 test cases (both 2 sample and 2 hidden test cases)');

      // Verify that Submit DID persist a record
      const countAfterSubmit = await prisma.submission.count();
      assert(countAfterSubmit === initialSubmissionCount + 1,
        'Submit Solution pipeline successfully persisted exactly 1 Submission record');

      // Clean up the test submission created in this verification step
      if (submitRes.body.data?.submission?.id) {
        await prisma.submission.delete({ where: { id: submitRes.body.data.submission.id } });
        console.log('Cleaned up test submission record.');
      }

      const finalCount = await prisma.submission.count();
      assert(finalCount === initialSubmissionCount,
        'Database returned cleanly to initial state');

      // --------------------------------------------------------------------
      // SUMMARY
      // --------------------------------------------------------------------
      console.log('\n======================================================================');
      console.log(`Phase G Test Suite Complete: ${passedCount}/${totalCount} PASSED`);
      console.log('======================================================================');

      server.close(() => {
        if (passedCount === totalCount) {
          process.exit(0);
        } else {
          process.exit(1);
        }
      });
    } catch (err) {
      console.error('Unexpected test suite error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runPhaseGSuite();
