const http = require('http');
const crypto = require('crypto');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5006;
const BASE_URL = `http://localhost:${TEST_PORT}/api`;

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const fullUrl = `${BASE_URL}${path}`;
    const url = new URL(fullUrl);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function runTests() {
  console.log('==================================================');
  console.log('Starting Phase 3.4 Submission & Judge0 Integration Tests');
  console.log('==================================================\n');

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const timestamp = Date.now();
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      const now = new Date();

      // 1. Setup Test Users
      const student1 = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `student1_${timestamp}@example.com`,
          username: `student1_${timestamp}`,
          passwordHash,
          name: 'Student One',
          role: 'STUDENT',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const student2 = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `student2_${timestamp}@example.com`,
          username: `student2_${timestamp}`,
          passwordHash,
          name: 'Student Two',
          role: 'STUDENT',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const teacher = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `teacher_${timestamp}@example.com`,
          username: `teacher_${timestamp}`,
          passwordHash,
          name: 'Teacher One',
          role: 'TEACHER',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const student1Token = signToken({ id: student1.id, email: student1.email, username: student1.username, role: student1.role });
      const student2Token = signToken({ id: student2.id, email: student2.email, username: student2.username, role: student2.role });
      const teacherToken = signToken({ id: teacher.id, email: teacher.role, username: teacher.username, role: teacher.role });

      // 2. Setup Test Problem & Test Cases
      const problem = await prisma.problem.create({
        data: {
          id: crypto.randomUUID(),
          title: `Submission Test Problem ${timestamp}`,
          slug: `sub-test-prob-${timestamp}`,
          description: 'Print sum of two numbers',
          difficulty: 'EASY',
          constraints: ['1 <= a, b <= 100'],
          examples: [{ input: '2 3', output: '5' }],
          starterCode: { cpp: '// stub', python: '# stub' },
          createdById: teacher.id,
          updatedAt: now
        }
      });

      const sampleTestCase = await prisma.testCase.create({
        data: {
          id: crypto.randomUUID(),
          problemId: problem.id,
          input: '2 3',
          expectedOutput: '5',
          isSample: true,
          isHidden: false,
          explanation: '2 + 3 = 5',
          updatedAt: now
        }
      });

      let passedCount = 0;
      let failedCount = 0;

      function logResult(num, title, success, details) {
        if (success) {
          passedCount++;
          console.log(`✅ Test ${num}: ${title} - PASSED`);
        } else {
          failedCount++;
          console.error(`❌ Test ${num}: ${title} - FAILED. Details: ${JSON.stringify(details)}`);
        }
      }

      // --------------------------------------------------
      // A. LOCAL / BACKEND VALIDATION TESTS (Run without Judge0)
      // --------------------------------------------------

      // Test 1: Unauthenticated submission -> 401
      const res1 = await makeRequest('POST', '/submissions', {
        problemId: problem.id,
        language: 'CPP',
        sourceCode: 'int main() {}'
      }, null);
      logResult(1, 'Unauthenticated submission rejection (Expected: 401)', res1.status === 401 && res1.body.success === false, res1);

      // Test 2: Invalid request (missing required fields) -> 400
      const res2 = await makeRequest('POST', '/submissions', {
        problemId: problem.id
      }, student1Token);
      logResult(2, 'Missing required fields rejection (Expected: 400)', res2.status === 400 && res2.body.success === false, res2);

      // Test 3: Invalid problem ID -> 404
      const res3 = await makeRequest('POST', '/submissions', {
        problemId: 'nonexistent-problem-id-99999',
        language: 'CPP',
        sourceCode: 'int main() {}'
      }, student1Token);
      logResult(3, 'Nonexistent problem ID rejection (Expected: 404)', res3.status === 404 && res3.body.success === false, res3);

      // Test 4: Invalid/unsupported language -> 400
      const res4 = await makeRequest('POST', '/submissions', {
        problemId: problem.id,
        language: 'BRAINFUCK',
        sourceCode: '++++'
      }, student1Token);
      logResult(4, 'Unsupported language rejection (Expected: 400)', res4.status === 400 && res4.body.success === false, res4);

      // Test 5: Submission history requires authentication -> 401
      const res5 = await makeRequest('GET', '/submissions', null, null);
      logResult(5, 'Unauthenticated submission history rejection (Expected: 401)', res5.status === 401 && res5.body.success === false, res5);

      // Test 6: Student only sees their own submissions
      // Pre-seed a submission for Student 1 directly in DB
      const dbSub1 = await prisma.submission.create({
        data: {
          id: crypto.randomUUID(),
          userId: student1.id,
          problemId: problem.id,
          language: 'CPP',
          sourceCode: 'int main() { return 0; }',
          status: 'ACCEPTED',
          runtime: 10,
          memory: 1000,
          passedTestCases: 1,
          totalTestCases: 1,
          updatedAt: now
        }
      });

      const res6Student1 = await makeRequest('GET', '/submissions', null, student1Token);
      const res6Student2 = await makeRequest('GET', '/submissions', null, student2Token);

      const s1HasSub1 = res6Student1.status === 200 && Array.isArray(res6Student1.body.data.submissions) && res6Student1.body.data.submissions.some(s => s.id === dbSub1.id);
      const s2HasSub1 = res6Student2.status === 200 && Array.isArray(res6Student2.body.data.submissions) && res6Student2.body.data.submissions.some(s => s.id === dbSub1.id);

      const test6Passed = s1HasSub1 && !s2HasSub1;
      logResult(6, 'Student history isolation (Student 1 sees their submission, Student 2 does not)', test6Passed, { res6Student1, res6Student2 });

      // Test 7: Missing Judge0 configuration returns controlled error response
      const hasJudge0Config = isJudge0Configured();
      if (!hasJudge0Config) {
        const res7 = await makeRequest('POST', '/submissions', {
          problemId: problem.id,
          language: 'CPP',
          sourceCode: '#include <iostream>\nint main() { std::cout << 5; return 0; }'
        }, student1Token);

        const test7Passed = res7.status === 503 && res7.body.error === 'JUDGE0_NOT_CONFIGURED';
        logResult(7, 'Missing Judge0 config returns controlled error (Expected: 503 JUDGE0_NOT_CONFIGURED)', test7Passed, res7);
      } else {
        logResult(7, 'Missing Judge0 config check (Skipped: Judge0 credentials present)', true, {});
      }

      // --------------------------------------------------
      // B. LIVE JUDGE0 INTEGRATION TESTS (Only run if credentials configured)
      // --------------------------------------------------
      if (hasJudge0Config) {
        console.log('\n--- Running Live Judge0 Integration Tests ---');

        // Test 8: Live C++ submission
        const res8 = await makeRequest('POST', '/submissions', {
          problemId: problem.id,
          language: 'CPP',
          sourceCode: '#include <iostream>\nusing namespace std;\nint main() { int a, b; if (cin >> a >> b) cout << a + b; return 0; }'
        }, student1Token);
        logResult(8, 'Live C++ code execution via Judge0', res8.status === 201 && res8.body.data.submission.status === 'ACCEPTED', res8);

        // Test 9: Live Python submission
        const res9 = await makeRequest('POST', '/submissions', {
          problemId: problem.id,
          language: 'PYTHON',
          sourceCode: 'import sys\nline = sys.stdin.read().split()\nif len(line) >= 2:\n    print(int(line[0]) + int(line[1]))'
        }, student1Token);
        logResult(9, 'Live Python code execution via Judge0', res9.status === 201 && res9.body.data.submission.status === 'ACCEPTED', res9);

        // Test 10: Live Wrong Answer submission
        const res10 = await makeRequest('POST', '/submissions', {
          problemId: problem.id,
          language: 'PYTHON',
          sourceCode: 'print(999)'
        }, student1Token);
        logResult(10, 'Live Wrong Answer detection via Judge0', res10.status === 201 && res10.body.data.submission.status === 'WRONG_ANSWER', res10);

        // Test 11: Live Compilation Error submission
        const res11 = await makeRequest('POST', '/submissions', {
          problemId: problem.id,
          language: 'CPP',
          sourceCode: 'int main() { invalid syntax here }'
        }, student1Token);
        logResult(11, 'Live Compilation Error detection via Judge0', res11.status === 201 && res11.body.data.submission.status === 'COMPILATION_ERROR', res11);
      } else {
        console.log('\nℹ️ Skipping live Judge0 API execution tests (JUDGE0_API_URL / JUDGE0_API_KEY not configured in environment variables).');
      }

      // --------------------------------------------------
      // Cleanup Test Data
      // --------------------------------------------------
      console.log('\nCleaning up temporary test records...');
      if (dbSub1) {
        await prisma.submission.delete({ where: { id: dbSub1.id } }).catch(() => {});
      }
      if (sampleTestCase) {
        await prisma.testCase.delete({ where: { id: sampleTestCase.id } }).catch(() => {});
      }
      if (problem) {
        await prisma.problem.delete({ where: { id: problem.id } }).catch(() => {});
      }
      if (student1) {
        await prisma.user.delete({ where: { id: student1.id } }).catch(() => {});
      }
      if (student2) {
        await prisma.user.delete({ where: { id: student2.id } }).catch(() => {});
      }
      if (teacher) {
        await prisma.user.delete({ where: { id: teacher.id } }).catch(() => {});
      }
      console.log('Cleanup completed.');

      // --------------------------------------------------
      // Final Summary
      // --------------------------------------------------
      console.log('\n==================================================');
      console.log(`TEST SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED`);
      console.log('==================================================');

      server.close(() => {
        if (failedCount === 0) {
          process.exit(0);
        } else {
          process.exit(1);
        }
      });
    } catch (err) {
      console.error('Test execution error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runTests();
