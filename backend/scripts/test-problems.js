const http = require('http');
const crypto = require('crypto');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const { signToken } = require('../src/utils/jwt');

const TEST_PORT = 5004;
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
  console.log('Starting Phase 3.3 Problem & Test Case API Tests');
  console.log('==================================================\n');

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const timestamp = Date.now();
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      const now = new Date();

      // 1. Create Test Users (STUDENT, TEACHER, ADMIN)
      const studentUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `student_${timestamp}@example.com`,
          username: `student_${timestamp}`,
          passwordHash,
          name: 'Test Student User',
          role: 'STUDENT',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const teacherUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `teacher_${timestamp}@example.com`,
          username: `teacher_${timestamp}`,
          passwordHash,
          name: 'Test Teacher User',
          role: 'TEACHER',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const adminUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: `admin_${timestamp}@example.com`,
          username: `admin_${timestamp}`,
          passwordHash,
          name: 'Test Admin User',
          role: 'ADMIN',
          updatedAt: now,
          UserProgress: { create: { id: crypto.randomUUID(), rating: 1200, updatedAt: now } }
        }
      });

      const studentToken = signToken({ id: studentUser.id, email: studentUser.email, username: studentUser.username, role: studentUser.role });
      const teacherToken = signToken({ id: teacherUser.id, email: teacherUser.email, username: teacherUser.username, role: teacherUser.role });
      const adminToken = signToken({ id: adminUser.id, email: adminUser.email, username: adminUser.username, role: adminUser.role });

      let createdProblemId = null;
      let createdTestCaseId = null;
      let createdAdminProblemId = null;

      let passedCount = 0;
      let totalCount = 18;

      function logResult(num, title, success, details) {
        if (success) {
          passedCount++;
          console.log(`✅ Test ${num}: ${title} - PASSED`);
        } else {
          console.error(`❌ Test ${num}: ${title} - FAILED. Details: ${JSON.stringify(details)}`);
        }
      }

      // --------------------------------------------------
      // Test 1: GET /api/problems (Public problem list)
      // --------------------------------------------------
      const res1 = await makeRequest('GET', '/problems');
      const test1Passed = res1.status === 200 && res1.body.success === true && Array.isArray(res1.body.data.problems);
      logResult(1, 'GET /api/problems - Public problem list (Expected: 200)', test1Passed, res1);

      // --------------------------------------------------
      // Test 2: GET /api/problems with pagination (?page=1&limit=10)
      // --------------------------------------------------
      const res2 = await makeRequest('GET', '/problems?page=1&limit=10');
      const test2Passed = res2.status === 200 &&
        res2.body.data.pagination &&
        res2.body.data.pagination.page === 1 &&
        res2.body.data.pagination.limit === 10;
      logResult(2, 'GET /api/problems with pagination (Expected: 200)', test2Passed, res2);

      // --------------------------------------------------
      // Test 3: GET /api/problems with difficulty filter (?difficulty=EASY)
      // --------------------------------------------------
      const res3 = await makeRequest('GET', '/problems?difficulty=EASY');
      const test3Passed = res3.status === 200 && res3.body.success === true;
      logResult(3, 'GET /api/problems?difficulty=EASY (Expected: 200)', test3Passed, res3);

      // --------------------------------------------------
      // Test 4: GET /api/problems with search filter (?search=two)
      // --------------------------------------------------
      const res4 = await makeRequest('GET', '/problems?search=two');
      const test4Passed = res4.status === 200 && res4.body.success === true;
      logResult(4, 'GET /api/problems?search=two (Expected: 200)', test4Passed, res4);

      // --------------------------------------------------
      // Test 5: GET /api/problems/:id (Public problem detail)
      // --------------------------------------------------
      const sampleProb = await prisma.problem.create({
        data: {
          id: crypto.randomUUID(),
          title: `Sample Problem ${timestamp}`,
          slug: `sample-prob-${timestamp}`,
          description: 'Given an array of integers, return indices of two numbers such that they add up to target.',
          difficulty: 'EASY',
          constraints: ['2 <= nums.length <= 104'],
          examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }],
          starterCode: { cpp: '// solution stub', python: '# solution stub' },
          createdById: teacherUser.id,
          updatedAt: now
        }
      });

      const res5 = await makeRequest('GET', `/problems/${sampleProb.id}`);
      const test5Passed = res5.status === 200 && res5.body.data.problem.id === sampleProb.id;
      logResult(5, 'GET /api/problems/:id - Public problem detail (Expected: 200)', test5Passed, res5);

      // --------------------------------------------------
      // Test 6: Invalid problem ID handling (Expected: 404)
      // --------------------------------------------------
      const res6 = await makeRequest('GET', '/problems/nonexistent-problem-id-12345');
      const test6Passed = res6.status === 404 && res6.body.success === false;
      logResult(6, 'Invalid problem ID handling (Expected: 404)', test6Passed, res6);

      // --------------------------------------------------
      // Test 7: Student cannot create problem (Expected: 403)
      // --------------------------------------------------
      const res7 = await makeRequest('POST', '/problems', {
        title: 'Student Problem',
        description: 'Should fail',
        difficulty: 'EASY'
      }, studentToken);
      const test7Passed = res7.status === 403 && res7.body.success === false;
      logResult(7, 'Student cannot create problem (Expected: 403)', test7Passed, res7);

      // --------------------------------------------------
      // Test 8: Teacher can create problem (Expected: 201)
      // --------------------------------------------------
      const res8 = await makeRequest('POST', '/problems', {
        title: `Teacher Problem ${timestamp}`,
        description: 'Find max subarray sum in O(n) time.',
        difficulty: 'MEDIUM',
        constraints: ['1 <= n <= 10^5'],
        examples: [{ input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6' }],
        starterCode: { javascript: 'function maxSubArray(nums) {}' },
        timeLimit: 1000,
        memoryLimit: 256
      }, teacherToken);

      const test8Passed = res8.status === 201 && res8.body.success === true && res8.body.data.problem;
      if (test8Passed) {
        createdProblemId = res8.body.data.problem.id;
      }
      logResult(8, 'Teacher can create problem (Expected: 201)', test8Passed, res8);

      // --------------------------------------------------
      // Test 9: Teacher retrieves created problem detail
      // --------------------------------------------------
      const res9 = await makeRequest('GET', `/problems/${createdProblemId}`);
      const test9Passed = res9.status === 200 && res9.body.data.problem.id === createdProblemId;
      logResult(9, 'Teacher retrieves created problem detail (Expected: 200)', test9Passed, res9);

      // --------------------------------------------------
      // Test 10: Teacher/Admin can create test case (Expected: 201)
      // --------------------------------------------------
      const res10 = await makeRequest('POST', `/problems/${createdProblemId}/test-cases`, {
        input: '9\n-2 1 -3 4 -1 2 1 -5 4',
        expectedOutput: '6',
        isSample: true,
        isHidden: false,
        explanation: 'Subarray [4,-1,2,1] has sum 6'
      }, teacherToken);

      const test10Passed = res10.status === 201 && res10.body.success === true && res10.body.data.testCase;
      if (test10Passed) {
        createdTestCaseId = res10.body.data.testCase.id;
      }
      logResult(10, 'Teacher/Admin can create test case (Expected: 201)', test10Passed, res10);

      // Create a hidden test case for verifying non-exposure
      const hiddenTestCase = await prisma.testCase.create({
        data: {
          id: crypto.randomUUID(),
          problemId: createdProblemId,
          input: '100000 1 2 3',
          expectedOutput: '100006',
          isSample: false,
          isHidden: true,
          explanation: 'Secret hidden test case',
          updatedAt: now
        }
      });

      // Verify Public problem endpoint does NOT expose hidden test-case data
      const studentProbRes = await makeRequest('GET', `/problems/${createdProblemId}`, null, studentToken);
      const studentTestCases = studentProbRes.body.data.problem.testCases || [];
      const hasHiddenExposed = studentTestCases.some(tc => tc.id === hiddenTestCase.id || tc.isHidden === true);
      const testHiddenSecure = !hasHiddenExposed;
      logResult(11, 'Public problem endpoint does not expose hidden test cases', testHiddenSecure, studentProbRes);

      // --------------------------------------------------
      // Test 12: Student cannot access hidden test-case endpoint (Expected: 403)
      // --------------------------------------------------
      const res12 = await makeRequest('GET', `/problems/${createdProblemId}/test-cases`, null, studentToken);
      const test12Passed = res12.status === 403 && res12.body.success === false;
      logResult(12, 'Student cannot access hidden test-case endpoint (Expected: 403)', test12Passed, res12);

      // --------------------------------------------------
      // Test 13: Teacher/Admin can view hidden test cases for management (Expected: 200)
      // --------------------------------------------------
      const res13 = await makeRequest('GET', `/problems/${createdProblemId}/test-cases`, null, teacherToken);
      const test13Passed = res13.status === 200 &&
        res13.body.success === true &&
        Array.isArray(res13.body.data.testCases) &&
        res13.body.data.testCases.length >= 2;
      logResult(13, 'Teacher/Admin can view hidden test cases for management (Expected: 200)', test13Passed, res13);

      // --------------------------------------------------
      // Test 14: Update test case (Expected: 200)
      // --------------------------------------------------
      const res14 = await makeRequest('PUT', `/test-cases/${createdTestCaseId}`, {
        expectedOutput: '6',
        explanation: 'Updated explanation for subarray sum'
      }, teacherToken);
      const test14Passed = res14.status === 200 && res14.body.success === true;
      logResult(14, 'Update test case via PUT /api/test-cases/:id (Expected: 200)', test14Passed, res14);

      // --------------------------------------------------
      // Test 15: Update problem authorization & ownership (Expected: 200)
      // --------------------------------------------------
      const res15 = await makeRequest('PUT', `/problems/${createdProblemId}`, {
        title: `Teacher Problem ${timestamp} (Updated)`,
        difficulty: 'HARD'
      }, teacherToken);
      const test15Passed = res15.status === 200 &&
        res15.body.success === true &&
        res15.body.data.problem.difficulty === 'HARD';
      logResult(15, 'Update problem authorization (Expected: 200)', test15Passed, res15);

      // --------------------------------------------------
      // Test 16: Delete test case (Expected: 200)
      // --------------------------------------------------
      const res16 = await makeRequest('DELETE', `/test-cases/${createdTestCaseId}`, null, teacherToken);
      const test16Passed = res16.status === 200 && res16.body.success === true;
      logResult(16, 'Delete test case via DELETE /api/test-cases/:id (Expected: 200)', test16Passed, res16);

      // --------------------------------------------------
      // Test 17: Delete problem authorization (Expected: 200)
      // --------------------------------------------------
      const res17 = await makeRequest('DELETE', `/problems/${createdProblemId}`, null, teacherToken);
      const test17Passed = res17.status === 200 && res17.body.success === true;
      logResult(17, 'Delete problem authorization (Expected: 200)', test17Passed, res17);

      // --------------------------------------------------
      // Test 18: Admin can create problem (Expected: 201)
      // --------------------------------------------------
      const res18 = await makeRequest('POST', '/problems', {
        title: `Admin Problem ${timestamp}`,
        description: 'Admin created problem.',
        difficulty: 'MEDIUM'
      }, adminToken);
      const test18Passed = res18.status === 201 && res18.body.success === true;
      if (test18Passed) {
        createdAdminProblemId = res18.body.data.problem.id;
      }
      logResult(18, 'Admin can create problem (Expected: 201)', test18Passed, res18);

      // --------------------------------------------------
      // Cleanup Test Data (ONLY created test records)
      // --------------------------------------------------
      console.log('\nCleaning up temporary test records...');
      if (createdAdminProblemId) {
        await prisma.problem.delete({ where: { id: createdAdminProblemId } }).catch(() => {});
      }
      if (sampleProb) {
        await prisma.problem.delete({ where: { id: sampleProb.id } }).catch(() => {});
      }
      if (studentUser) {
        await prisma.user.delete({ where: { id: studentUser.id } }).catch(() => {});
      }
      if (teacherUser) {
        await prisma.user.delete({ where: { id: teacherUser.id } }).catch(() => {});
      }
      if (adminUser) {
        await prisma.user.delete({ where: { id: adminUser.id } }).catch(() => {});
      }
      console.log('Cleanup completed.');

      // --------------------------------------------------
      // Final Summary
      // --------------------------------------------------
      console.log('\n==================================================');
      console.log(`TEST SUMMARY: ${passedCount} / ${totalCount} TESTS PASSED`);
      console.log('==================================================');

      server.close(() => {
        if (passedCount === totalCount && testHiddenSecure) {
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
