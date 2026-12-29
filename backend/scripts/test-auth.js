const http = require('http');
const crypto = require('crypto');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');

const TEST_PORT = 5002;
const BASE_URL = `http://localhost:${TEST_PORT}/api/auth`;


// Helper to make HTTP requests
function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const fullUrl = `${BASE_URL}${path}`;
    const url = new URL(fullUrl);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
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
  console.log('Starting Phase 3.2 Authentication & Authorization Tests');
  console.log('==================================================\n');

  // Start Express server
  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {

    try {
      const testTimestamp = Date.now();
      const studentEmail = `teststudent_${testTimestamp}@example.com`;
      const studentUsername = `student_${testTimestamp}`;
      const studentPassword = 'Password123!';

      const adminEmail = `testadmin_${testTimestamp}@example.com`;
      const adminUsername = `admin_${testTimestamp}`;
      const adminPassword = 'AdminPassword123!';

      let studentToken = null;
      let adminToken = null;
      let createdStudentId = null;
      let createdAdminId = null;

      let passedCount = 0;
      let totalCount = 10;

      function logTestResult(num, title, success, details) {
        if (success) {
          passedCount++;
          console.log(`✅ Test ${num}: ${title} - PASSED`);
        } else {
          console.error(`❌ Test ${num}: ${title} - FAILED. Details: ${JSON.stringify(details)}`);
        }
      }

      // ----------------------------------------------------
      // 1. Student Registration
      // ----------------------------------------------------
      const regRes = await makeRequest('POST', '/register', {
        email: studentEmail,
        username: studentUsername,
        password: studentPassword,
        name: 'Test Student'
      });

      const test1Passed = regRes.status === 201 &&
        regRes.body.success === true &&
        regRes.body.data &&
        regRes.body.data.token &&
        regRes.body.data.user &&
        regRes.body.data.user.role === 'STUDENT' &&
        regRes.body.data.user.progress &&
        !regRes.body.data.user.passwordHash;

      if (test1Passed) {
        studentToken = regRes.body.data.token;
        createdStudentId = regRes.body.data.user.id;
      }

      logTestResult(1, 'Student registration (POST /api/auth/register)', test1Passed, regRes);

      // ----------------------------------------------------
      // 2. Duplicate Registration
      // ----------------------------------------------------
      const dupRes = await makeRequest('POST', '/register', {
        email: studentEmail,
        username: studentUsername,
        password: studentPassword,
        name: 'Duplicate Student'
      });

      const test2Passed = dupRes.status === 400 && dupRes.body.success === false;
      logTestResult(2, 'Duplicate registration rejection (Expected: 400)', test2Passed, dupRes);

      // ----------------------------------------------------
      // 3. Login with correct password (by Email)
      // ----------------------------------------------------
      const loginCorrectRes = await makeRequest('POST', '/login', {
        email: studentEmail,
        password: studentPassword
      });

      const test3Passed = loginCorrectRes.status === 200 &&
        loginCorrectRes.body.success === true &&
        loginCorrectRes.body.data &&
        loginCorrectRes.body.data.token &&
        !loginCorrectRes.body.data.user.passwordHash;

      logTestResult(3, 'Login with correct password (Expected: 200)', test3Passed, loginCorrectRes);

      // ----------------------------------------------------
      // 4. Login with incorrect password
      // ----------------------------------------------------
      const loginIncorrectRes = await makeRequest('POST', '/login', {
        email: studentEmail,
        password: 'WrongPassword123'
      });

      const test4Passed = loginIncorrectRes.status === 401 && loginIncorrectRes.body.success === false;
      logTestResult(4, 'Login with incorrect password (Expected: 401)', test4Passed, loginIncorrectRes);

      // ----------------------------------------------------
      // 5. Login using username
      // ----------------------------------------------------
      const loginUsernameRes = await makeRequest('POST', '/login', {
        username: studentUsername,
        password: studentPassword
      });

      const test5Passed = loginUsernameRes.status === 200 &&
        loginUsernameRes.body.success === true &&
        loginUsernameRes.body.data.user.username === studentUsername;

      logTestResult(5, 'Login using username (Expected: 200)', test5Passed, loginUsernameRes);

      // ----------------------------------------------------
      // 6. GET /api/auth/me with valid Bearer token
      // ----------------------------------------------------
      const meRes = await makeRequest('GET', '/me', null, studentToken);
      const test6Passed = meRes.status === 200 &&
        meRes.body.success === true &&
        meRes.body.data &&
        meRes.body.data.user &&
        meRes.body.data.user.id === createdStudentId &&
        meRes.body.data.user.progress &&
        !meRes.body.data.user.passwordHash;

      logTestResult(6, 'GET /api/auth/me with valid token (Expected: 200)', test6Passed, meRes);

      // ----------------------------------------------------
      // 7. GET /api/auth/me without token
      // ----------------------------------------------------
      const meNoTokenRes = await makeRequest('GET', '/me', null, null);
      const test7Passed = meNoTokenRes.status === 401 && meNoTokenRes.body.success === false;
      logTestResult(7, 'GET /api/auth/me without token (Expected: 401)', test7Passed, meNoTokenRes);

      // ----------------------------------------------------
      // 8. GET /api/auth/me with invalid/expired token
      // ----------------------------------------------------
      const meInvalidTokenRes = await makeRequest('GET', '/me', null, 'invalid.jwt.token.here');
      const test8Passed = meInvalidTokenRes.status === 401 && meInvalidTokenRes.body.success === false;
      logTestResult(8, 'Invalid/expired token rejection (Expected: 401)', test8Passed, meInvalidTokenRes);

      // ----------------------------------------------------
      // 9. Student accessing test-admin endpoint
      // ----------------------------------------------------
      const adminForbiddenRes = await makeRequest('GET', '/test-admin', null, studentToken);
      const test9Passed = adminForbiddenRes.status === 403 && adminForbiddenRes.body.success === false;
      logTestResult(9, 'Student accessing /test-admin (Expected: 403 Forbidden)', test9Passed, adminForbiddenRes);

      // ----------------------------------------------------
      // 10. ADMIN accessing test-admin endpoint
      // Create ADMIN user directly in DB
      // ----------------------------------------------------
      const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
      const adminUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          email: adminEmail,
          username: adminUsername,
          passwordHash: adminPasswordHash,
          name: 'Test Admin',
          role: 'ADMIN',
          updatedAt: new Date(),
          UserProgress: {
            create: {
              id: crypto.randomUUID(),
              rating: 1200,
              updatedAt: new Date()
            }
          }
        }
      });
      createdAdminId = adminUser.id;

      // Login as ADMIN to get token
      const adminLoginRes = await makeRequest('POST', '/login', {
        email: adminEmail,
        password: adminPassword
      });

      if (adminLoginRes.status === 200 && adminLoginRes.body.data) {
        adminToken = adminLoginRes.body.data.token;
      }

      const adminAccessRes = await makeRequest('GET', '/test-admin', null, adminToken);
      const test10Passed = adminAccessRes.status === 200 &&
        adminAccessRes.body.success === true &&
        adminAccessRes.body.data.user.role === 'ADMIN';

      logTestResult(10, 'ADMIN accessing /test-admin (Expected: 200 OK)', test10Passed, adminAccessRes);

      // ----------------------------------------------------
      // Cleanup Test Data
      // ----------------------------------------------------
      console.log('\nCleaning up test users from database...');
      if (createdStudentId) {
        await prisma.user.delete({ where: { id: createdStudentId } }).catch(() => {});
      }
      if (createdAdminId) {
        await prisma.user.delete({ where: { id: createdAdminId } }).catch(() => {});
      }
      console.log('Cleanup completed.');

      // ----------------------------------------------------
      // Final Summary
      // ----------------------------------------------------
      console.log('\n==================================================');
      console.log(`TEST SUMMARY: ${passedCount} / ${totalCount} TESTS PASSED`);
      console.log('==================================================');

      server.close(() => {
        if (passedCount === totalCount) {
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
