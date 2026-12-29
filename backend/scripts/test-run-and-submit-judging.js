const http = require('http');
const prisma = require('../src/lib/prisma');

const BASE_URL = 'http://127.0.0.1:5000';

function request(method, reqPath, body = null, token = null, retries = 3) {
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const url = new URL(`${BASE_URL}${reqPath}`);
      const postData = body ? JSON.stringify(body) : null;
      const headers = { 'Content-Type': 'application/json' };
      if (postData) headers['Content-Length'] = Buffer.byteLength(postData);
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const req = http.request({
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + (url.search || ''),
        method: method,
        headers: headers
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, body: data });
          }
        });
      });

      req.on('error', (err) => {
        if (retries > 0 && (err.code === 'ECONNRESET' || err.code === 'ECONNREFUSED')) {
          setTimeout(() => {
            request(method, reqPath, body, token, retries - 1).then(resolve).catch(reject);
          }, 600);
        } else {
          reject(err);
        }
      });
      if (postData) req.write(postData);
      req.end();
    };
    attempt();
  });
}

async function runTests() {
  console.log('========================================================================');
  console.log('CampusCode: Run Code & Submit Judging Verification');
  console.log('========================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(title, condition, details = {}) {
    total++;
    if (condition) {
      passed++;
      console.log(`  ✓ Test ${total}: ${title}`);
    } else {
      console.error(`  ✗ Test ${total} FAILED: ${title}`);
      console.error('    Details:', JSON.stringify(details, null, 2));
    }
  }

  const runId = Date.now().toString(36);
  const testStudent = {
    name: `Judging Tester ${runId}`,
    email: `judge_tester_${runId}@campuscode.edu`,
    username: `judge_${runId}`,
    password: `Pass@${runId}!123`,
    bio: { isTestFixture: true },
    role: 'STUDENT'
  };

  let studentId = null;
  let studentToken = null;

  try {
    // 1. Create a clean test student account
    console.log('[STEP 1] Setup authenticated student account');
    const regRes = await request('POST', '/api/auth/register', testStudent);
    assert('Student registration succeeds', regRes.status === 201 && regRes.body.success);
    studentId = regRes.body.data.user.id;
    studentToken = regRes.body.data.token;

    // 2. Fetch Two Sum problem details
    console.log('\n[STEP 2] Verify Problem 1 (Two Sum) Configuration');
    const probRes = await request('GET', '/api/problems/1', null, studentToken);
    const problem = probRes.body?.data?.problem || probRes.body?.data;
    assert('Two Sum problem exists and is published', probRes.status === 200 && problem?.slug === 'two-sum');

    // Valid C++ Two Sum Solution
    const validCppSolution = `class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        for (int i = 0; i < nums.size(); i++) {
            for (int j = i + 1; j < nums.size(); j++) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }
        return {};
    }
};`;

    // 3. Test RUN CODE (Sample test cases evaluation)
    console.log('\n[STEP 3] Testing RUN CODE (POST /api/submissions/run)');
    const subCountBeforeRun = await prisma.submission.count({ where: { userId: studentId } });
    const runStart = Date.now();
    const runRes = await request('POST', '/api/submissions/run', {
      problemId: problem.id,
      language: 'CPP',
      code: validCppSolution
    }, studentToken);
    const runDuration = Date.now() - runStart;

    console.log(`Run Code API response received in ${runDuration}ms`);
    assert('Run Code HTTP response status is 200 OK', runRes.status === 200, runRes.body);
    assert('Run Code payload returns success: true', runRes.body.success === true, runRes.body);

    const runData = runRes.body.data;
    assert('Run Code status is ACCEPTED (not INTERNAL_ERROR)', runData?.status === 'ACCEPTED', runData);
    assert('All sample test cases passed (passedSampleCases === totalSampleCases)', runData?.passedSampleCases === runData?.totalSampleCases && runData?.totalSampleCases > 0, runData);

    const sample1 = runData?.sampleCases?.[0];
    assert('Sample Case 1 output matches expected output "0 1"', sample1?.actualOutput === '0 1' && sample1?.status === 'ACCEPTED', sample1);

    const subCountAfterRun = await prisma.submission.count({ where: { userId: studentId } });
    assert('Zero database persistence for Run Code (submissions count unchanged)', subCountBeforeRun === subCountAfterRun);

    // 4. Test SUBMIT CODE (All test cases evaluation including hidden)
    console.log('\n[STEP 4] Testing SUBMIT CODE (POST /api/submissions)');
    const submitStart = Date.now();
    const submitRes = await request('POST', '/api/submissions', {
      problemId: problem.id,
      language: 'CPP',
      sourceCode: validCppSolution
    }, studentToken);
    const submitDuration = Date.now() - submitStart;

    console.log(`Submit Code API response received in ${submitDuration}ms`);
    assert('Submit Code HTTP response status is 201 Created', submitRes.status === 201, submitRes.body);
    assert('Submit Code payload returns success: true', submitRes.body.success === true, submitRes.body);

    const subData = submitRes.body.data?.submission;
    assert('Submission status is ACCEPTED (not INTERNAL_ERROR)', subData?.status === 'ACCEPTED', subData);
    assert('All test cases passed (passedTestCases === totalTestCases)', subData?.passedTestCases === subData?.totalTestCases && subData?.totalTestCases >= 4, subData);

    // Verify submission was persistently stored in PostgreSQL
    const dbSub = await prisma.submission.findUnique({ where: { id: subData?.id } });
    assert('Submission record saved persistently in PostgreSQL with status ACCEPTED', dbSub && dbSub.status === 'ACCEPTED');

    // 5. Test COMPILATION ERROR handling
    console.log('\n[STEP 5] Testing COMPILATION ERROR separation');
    const invalidSyntaxCpp = `class Solution { public: std::vector<int> twoSum(syntax_error_here) { } };`;
    const compileErrRes = await request('POST', '/api/submissions/run', {
      problemId: problem.id,
      language: 'CPP',
      code: invalidSyntaxCpp
    }, studentToken);

    assert('Compilation error returned HTTP 200 with COMPILATION_ERROR status', compileErrRes.status === 200 && compileErrRes.body.data?.status === 'COMPILATION_ERROR', compileErrRes.body);
    assert('Real compiler error message is exposed (not generic INTERNAL_ERROR)', compileErrRes.body.data?.errorMessage && !compileErrRes.body.data?.errorMessage.includes('Judging service was temporarily unable'), compileErrRes.body.data);

    // 6. Test RUNTIME ERROR handling
    console.log('\n[STEP 6] Testing RUNTIME ERROR separation');
    const runtimeErrCpp = `class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        int zero = 0;
        int err = 42 / zero; // Division by zero triggers SIGFPE
        return {err};
    }
};`;
    const runtimeErrRes = await request('POST', '/api/submissions/run', {
      problemId: problem.id,
      language: 'CPP',
      code: runtimeErrCpp
    }, studentToken);

    assert('Runtime error returned with RUNTIME_ERROR status', runtimeErrRes.status === 200 && runtimeErrRes.body.data?.status === 'RUNTIME_ERROR', runtimeErrRes.body);
    assert('Real runtime error message is exposed (not generic INTERNAL_ERROR)', runtimeErrRes.body.data?.errorMessage && !runtimeErrRes.body.data?.errorMessage.includes('Judging service was temporarily unable'), runtimeErrRes.body.data);

    // 7. Test WRONG ANSWER handling
    console.log('\n[STEP 7] Testing WRONG ANSWER separation');
    const wrongAnsCpp = `class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        return {99, 99}; // Wrong indices
    }
};`;
    const wrongAnsRes = await request('POST', '/api/submissions/run', {
      problemId: problem.id,
      language: 'CPP',
      code: wrongAnsCpp
    }, studentToken);

    assert('Wrong answer returned with WRONG_ANSWER status', wrongAnsRes.status === 200 && wrongAnsRes.body.data?.status === 'WRONG_ANSWER', wrongAnsRes.body);

    console.log('\n========================================================================');
    console.log(`RESULTS: ${passed} / ${total} TESTS PASSED`);
    console.log('========================================================================');

  } catch (err) {
    console.error('\nTest execution error encountered during run:', err);
  } finally {
    // Robust cleanup of verification test student and any created submissions
    console.log('\nCleaning up verification records...');
    try {
      let targetId = studentId;
      if (!targetId && testStudent?.email) {
        const found = await prisma.user.findFirst({ where: { email: testStudent.email } });
        if (found) targetId = found.id;
      }

      if (targetId) {
        await prisma.submission.deleteMany({ where: { userId: targetId } });
        await prisma.userProgress.deleteMany({ where: { userId: targetId } });
        await prisma.user.deleteMany({ where: { id: targetId } });
        console.log('✓ Cleanup complete: Test accounts and records safely removed.');
      }
    } catch (e) {
      console.error('Error during cleanup:', e.message);
    }

    await prisma.$disconnect().catch(() => {});

    // Set process.exitCode AFTER cleanup has fully completed
    process.exitCode = (passed === total && total > 0) ? 0 : 1;
  }
}

runTests().catch(err => {
  console.error('Fatal unhandled error:', err);
  process.exitCode = 1;
});
