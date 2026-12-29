const assert = require('assert');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
const http = require('http');

async function request(method, path, options = {}) {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const url = `http://localhost:${port}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const res = await fetch(url, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }

  server.close();
  return {
    status: res.status,
    headers: res.headers,
    body: json
  };
}

async function run() {
  console.log('=== CampusCode: Teacher Profile & Real Student Data Verification ===\n');

  const ts = Date.now();
  const teacherName = 'Professor Ada Lovelace';
  const teacherEmail = `ada.lovelace.${ts}@oxford.edu`;
  const teacherUsername = `ada_${ts}`;
  const password = 'Password@123';

  const student1Name = 'Student Alpha';
  const student1Email = `student.alpha.${ts}@campuscode.edu`;
  const student1Username = `alpha_${ts}`;

  const student2Name = 'Student Beta';
  const student2Email = `student.beta.${ts}@campuscode.edu`;
  const student2Username = `beta_${ts}`;

  let teacherToken = null;
  let teacherId = null;
  let student1Token = null;
  let student1Id = null;
  let student2Token = null;
  let student2Id = null;
  let createdSubmissionId = null;

  try {
    // -------------------------------------------------------------
    // Test 1: Register New Teacher & Verify Exact Profile Name
    // -------------------------------------------------------------
    console.log('Test 1: Register New Teacher with unique name...');
    const regTeacherRes = await request('POST', '/api/auth/register', {
      body: {
        name: teacherName,
        email: teacherEmail,
        username: teacherUsername,
        password: password,
        role: 'TEACHER'
      }
    });

    assert.strictEqual(regTeacherRes.status, 201, `Teacher registration failed: ${JSON.stringify(regTeacherRes.body)}`);
    assert.strictEqual(regTeacherRes.body.success, true);
    assert.strictEqual(regTeacherRes.body.data.user.name, teacherName, 'Registration response user name mismatch');
    assert.notStrictEqual(regTeacherRes.body.data.user.name, 'Dr. Rajesh Sharma', 'Name should NOT be hardcoded Dr. Rajesh Sharma');

    teacherToken = regTeacherRes.body.data.token;
    teacherId = regTeacherRes.body.data.user.id;
    console.log('  ✓ Teacher successfully registered with name:', teacherName);

    // Verify GET /api/auth/me returns teacher's actual name
    console.log('  Checking GET /api/auth/me...');
    const meRes = await request('GET', '/api/auth/me', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.body.data.user.name, teacherName);
    assert.strictEqual(meRes.body.data.user.role, 'TEACHER');
    console.log('  ✓ GET /api/auth/me confirmed name:', meRes.body.data.user.name);

    // Verify GET /api/teacher/profile returns actual name and initials
    console.log('  Checking GET /api/teacher/profile...');
    const profRes = await request('GET', '/api/teacher/profile', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(profRes.status, 200);
    assert.strictEqual(profRes.body.data.profile.name, teacherName);
    assert.strictEqual(profRes.body.data.profile.avatar, 'PA', 'Avatar initials should be PA for Professor Ada Lovelace');
    assert.notStrictEqual(profRes.body.data.profile.name, 'Dr. Rajesh Sharma');
    console.log('  ✓ GET /api/teacher/profile returned dynamic teacher identity.');

    // -------------------------------------------------------------
    // Test 2: Update Teacher Profile Metadata
    // -------------------------------------------------------------
    console.log('\nTest 2: Update Teacher Profile (college, dept, phone)...');
    const updateProfRes = await request('PUT', '/api/teacher/profile', {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        college: 'Oxford Computing Lab',
        department: 'Advanced Computing',
        phone: '+44 7000 123456'
      }
    });
    assert.strictEqual(updateProfRes.status, 200);
    assert.strictEqual(updateProfRes.body.data.profile.college, 'Oxford Computing Lab');
    assert.strictEqual(updateProfRes.body.data.profile.department, 'Advanced Computing');
    console.log('  ✓ Teacher profile successfully updated.');

    // -------------------------------------------------------------
    // Test 3: Register Two Real Test Students
    // -------------------------------------------------------------
    console.log('\nTest 3: Register two test students...');
    const regStd1 = await request('POST', '/api/auth/register', {
      body: {
        name: student1Name,
        email: student1Email,
        username: student1Username,
        password: password,
        role: 'STUDENT'
      }
    });
    assert.strictEqual(regStd1.status, 201);
    student1Token = regStd1.body.data.token;
    student1Id = regStd1.body.data.user.id;
    console.log('  ✓ Student 1 registered:', student1Name);

    const regStd2 = await request('POST', '/api/auth/register', {
      body: {
        name: student2Name,
        email: student2Email,
        username: student2Username,
        password: password,
        role: 'STUDENT'
      }
    });
    assert.strictEqual(regStd2.status, 201);
    student2Token = regStd2.body.data.token;
    student2Id = regStd2.body.data.user.id;
    console.log('  ✓ Student 2 registered:', student2Name);

    // -------------------------------------------------------------
    // Test 4: Verify Student Roster in Teacher API
    // -------------------------------------------------------------
    console.log('\nTest 4: Verify GET /api/teacher/students returns real student records...');
    const studentsRes = await request('GET', '/api/teacher/students', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(studentsRes.status, 200);
    assert.strictEqual(studentsRes.body.success, true);
    const studentsList = studentsRes.body.data.students;
    assert(Array.isArray(studentsList), 'Expected students array');

    const foundStd1 = studentsList.find(s => s.email === student1Email);
    const foundStd2 = studentsList.find(s => s.email === student2Email);

    assert(foundStd1, `Student 1 (${student1Email}) should appear in teacher students roster`);
    assert(foundStd2, `Student 2 (${student2Email}) should appear in teacher students roster`);
    assert.strictEqual(foundStd1.name, student1Name);
    assert.strictEqual(foundStd2.name, student2Name);

    // Verify security: No password hashes exposed
    for (const std of studentsList) {
      assert.strictEqual(std.password, undefined, 'Password field must never be exposed');
      assert.strictEqual(std.passwordHash, undefined, 'Password hash must never be exposed');
    }
    console.log(`  ✓ Students roster contains ${studentsList.length} real students, including ${student1Name} and ${student2Name}.`);
    console.log('  ✓ Security check passed: Zero password fields exposed.');

    // -------------------------------------------------------------
    // Test 5: Verify Teacher Dashboard Metrics & Real Data
    // -------------------------------------------------------------
    console.log('\nTest 5: Verify Teacher Dashboard metrics with real student counts...');
    const initialDashRes = await request('GET', '/api/teacher/dashboard', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(initialDashRes.status, 200);
    const initialStats = initialDashRes.body.data.stats;
    assert(initialStats.totalStudents >= 2, `Total students should be at least 2, was ${initialStats.totalStudents}`);
    console.log(`  ✓ Dashboard reflects real total students count: ${initialStats.totalStudents}`);

    // Find any problem to submit against
    const problem = await prisma.problem.findFirst({
      where: { isPublished: true }
    });
    assert(problem, 'At least one published problem must exist in database');

    console.log(`\nTest 6: Submit a test solution as ${student1Name} for problem "${problem.title}"...`);
    const crypto = require('crypto');
    const submitRes = await prisma.submission.create({
      data: {
        id: crypto.randomUUID(),
        userId: student1Id,
        problemId: problem.id,
        language: 'PYTHON',
        sourceCode: 'def twoSum(nums, target):\n    return [0, 1]',
        status: 'ACCEPTED',
        passedTestCases: 3,
        totalTestCases: 3,
        runtime: 42,
        memory: 14200,
        updatedAt: new Date()
      }
    });
    createdSubmissionId = submitRes.id;
    console.log('  ✓ Created test submission in DB with id:', createdSubmissionId);

    // Update user progress to reflect solve
    await prisma.userProgress.upsert({
      where: { userId: student1Id },
      update: { totalSolved: { increment: 1 } },
      create: { id: crypto.randomUUID(), userId: student1Id, totalSolved: 1, rating: 1250, updatedAt: new Date() }
    });

    // Re-query teacher dashboard
    console.log('  Verifying Teacher Dashboard updates with new submission...');
    const updatedDashRes = await request('GET', '/api/teacher/dashboard', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(updatedDashRes.status, 200);
    const updatedStats = updatedDashRes.body.data.stats;
    assert.strictEqual(
      updatedStats.totalSubmissions,
      initialStats.totalSubmissions + 1,
      'Total submissions count should increment by 1'
    );

    const recentSubmissions = updatedDashRes.body.data.recentSubmissions;
    assert(Array.isArray(recentSubmissions));
    const foundSub = recentSubmissions.find(s => s.id === createdSubmissionId);
    assert(foundSub, 'Recent submissions must include newly submitted record');
    assert.strictEqual(foundSub.studentName, student1Name);
    assert.strictEqual(foundSub.studentEmail, student1Email);
    assert.strictEqual(foundSub.status, 'Accepted');
    console.log('  ✓ Dashboard recentSubmissions reflects real student name:', foundSub.studentName);

    // -------------------------------------------------------------
    // Test 7: Verify Teacher Submissions Endpoint & Code Viewing
    // -------------------------------------------------------------
    console.log('\nTest 7: Verify GET /api/teacher/submissions endpoint...');
    const teacherSubsRes = await request('GET', `/api/teacher/submissions?search=${student1Username}`, {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(teacherSubsRes.status, 200);
    const teacherSubs = teacherSubsRes.body.data.submissions;
    assert(Array.isArray(teacherSubs));
    const teacherSubMatch = teacherSubs.find(s => s.id === createdSubmissionId);
    assert(teacherSubMatch, 'Teacher submissions search should return matching student submission');
    assert.strictEqual(teacherSubMatch.code, 'def twoSum(nums, target):\n    return [0, 1]');
    console.log('  ✓ Teacher submissions endpoint returns student submission with source code.');

    // -------------------------------------------------------------
    // Test 8: Verify Educational Analytics
    // -------------------------------------------------------------
    console.log('\nTest 8: Verify GET /api/teacher/analytics endpoint...');
    const analyticsRes = await request('GET', '/api/teacher/analytics', {
      headers: { Authorization: `Bearer ${teacherToken}` }
    });
    assert.strictEqual(analyticsRes.status, 200);
    assert(Array.isArray(analyticsRes.body.data.statusBreakdown), 'statusBreakdown must be array');
    assert(Array.isArray(analyticsRes.body.data.monthlySubmissions), 'monthlySubmissions must be array');
    assert(Array.isArray(analyticsRes.body.data.topSolvedProblems), 'topSolvedProblems must be array');
    console.log('  ✓ Analytics returned real database-computed status breakdown and trends.');

    // -------------------------------------------------------------
    // Test 9: Authorization Guard Verifications
    // -------------------------------------------------------------
    console.log('\nTest 9: Verify Role-Based Authorization Guards...');
    const noAuthRes = await request('GET', '/api/teacher/dashboard');
    assert.strictEqual(noAuthRes.status, 401, 'Unauthenticated access must be rejected with 401');

    const studentForbiddenRes = await request('GET', '/api/teacher/dashboard', {
      headers: { Authorization: `Bearer ${student1Token}` }
    });
    assert.strictEqual(studentForbiddenRes.status, 403, 'Student access to teacher dashboard must be 403 Forbidden');
    console.log('  ✓ 401 Unauthenticated and 403 Student forbidden checks passed.');

    console.log('\n🎉 ALL TEACHER PROFILE AND REAL STUDENT DATA VERIFICATION TESTS PASSED!');
  } finally {
    // -------------------------------------------------------------
    // Cleanup: Remove test data created during test
    // -------------------------------------------------------------
    console.log('\nCleaning up test artifacts...');
    if (createdSubmissionId) {
      await prisma.submission.deleteMany({ where: { id: createdSubmissionId } }).catch(() => {});
    }
    if (student1Id) {
      await prisma.userProgress.deleteMany({ where: { userId: student1Id } }).catch(() => {});
      await prisma.user.deleteMany({ where: { id: student1Id } }).catch(() => {});
    }
    if (student2Id) {
      await prisma.userProgress.deleteMany({ where: { userId: student2Id } }).catch(() => {});
      await prisma.user.deleteMany({ where: { id: student2Id } }).catch(() => {});
    }
    if (teacherId) {
      await prisma.user.deleteMany({ where: { id: teacherId } }).catch(() => {});
    }
    console.log('  ✓ Cleanup complete.');
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\n❌ Test failed with error:', err);
    process.exit(1);
  });
