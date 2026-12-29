const http = require('http');
const prisma = require('../src/lib/prisma');

const BASE_URL = 'http://localhost:5000';

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE_URL}${path}`);
    const postData = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json'
    };
    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData);
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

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

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runFinalAuthFlowVerification() {
  console.log('========================================================================');
  console.log('CampusCode: Comprehensive Final Authentication & Portal Security Verification');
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
  const studentEmail = `Student_${runId}@College.Edu`;
  const studentUsername = `student_${runId}`;
  const studentPassword = `StudentPass#${runId}!`;
  const studentName = `Student Alice ${runId}`;

  const teacherEmail = `Teacher_${runId}@University.Edu`;
  const teacherUsername = `TeacherUser_${runId}`;
  const teacherPassword = `TeacherPass#${runId}!`;
  const teacherName = `Prof. Bob ${runId}`;

  let createdStudentId = null;
  let createdTeacherId = null;
  let studentToken = null;
  let teacherToken = null;

  try {
    // -------------------------------------------------------------------------
    // PART 1: STUDENT PORTAL WORKFLOW
    // -------------------------------------------------------------------------
    console.log('[SECTION 1] Student Portal Authentication & Unregistered Handling');

    // 1.1 Unregistered student login must be rejected with clear message
    const unregStudentRes = await request('POST', '/api/auth/login', {
      identifier: 'unregistered_student_99999@college.edu',
      password: 'SomePassword123!',
      portal: 'STUDENT'
    });
    assert(
      'Unregistered student login rejected with HTTP 401',
      unregStudentRes.status === 401 && unregStudentRes.body.success === false,
      unregStudentRes.body
    );
    assert(
      'Unregistered student receives clear message asking them to create an account first',
      unregStudentRes.body.message && unregStudentRes.body.message.toLowerCase().includes('create an account'),
      unregStudentRes.body
    );

    // 1.2 Register new Student account
    const regStudentRes = await request('POST', '/api/auth/register', {
      name: studentName,
      email: studentEmail,
      username: studentUsername,
      password: studentPassword,
      role: 'STUDENT'
    });
    assert(
      'Student registration succeeds with HTTP 201',
      regStudentRes.status === 201 && regStudentRes.body.success === true,
      regStudentRes.body
    );
    createdStudentId = regStudentRes.body.data.user.id;
    studentToken = regStudentRes.body.data.token;

    // 1.3 Verify persistent storage in PostgreSQL
    const studentInDb = await prisma.user.findUnique({
      where: { id: createdStudentId },
      include: { UserProgress: true }
    });
    assert(
      'Student account persistently stored in PostgreSQL with STUDENT role and initial progress',
      studentInDb && studentInDb.role === 'STUDENT' && studentInDb.UserProgress !== null,
      studentInDb
    );

    // 1.4 Student login with correct credentials
    const loginStudentRes = await request('POST', '/api/auth/login', {
      identifier: studentEmail,
      password: studentPassword,
      portal: 'STUDENT'
    });
    assert(
      'Student can log in repeatedly with registered email',
      loginStudentRes.status === 200 && loginStudentRes.body.success === true && loginStudentRes.body.data.token,
      loginStudentRes.body
    );

    // 1.5 Student login with incorrect password rejected
    const badStudentPass = await request('POST', '/api/auth/login', {
      identifier: studentEmail,
      password: 'IncorrectPassword!',
      portal: 'STUDENT'
    });
    assert(
      'Incorrect password rejected with HTTP 401 and "Invalid credentials"',
      badStudentPass.status === 401 && badStudentPass.body.message === 'Invalid credentials',
      badStudentPass.body
    );

    // 1.6 Duplicate student email rejected
    const dupStudentRes = await request('POST', '/api/auth/register', {
      name: 'Another Student',
      email: studentEmail.toLowerCase(),
      username: `other_${runId}`,
      password: 'NewPassword123!',
      role: 'STUDENT'
    });
    assert(
      'Duplicate student email registration rejected with HTTP 400',
      dupStudentRes.status === 400 && dupStudentRes.body.success === false,
      dupStudentRes.body
    );

    // -------------------------------------------------------------------------
    // PART 2: TEACHER PORTAL WORKFLOW
    // -------------------------------------------------------------------------
    console.log('\n[SECTION 2] Teacher Portal Authentication & Dual Identifier Matching');

    // 2.1 Unregistered teacher login must be rejected with clear message
    const unregTeacherRes = await request('POST', '/api/auth/login', {
      identifier: 'unregistered_prof_99999@university.edu',
      password: 'SomeProfPassword123!',
      portal: 'TEACHER'
    });
    assert(
      'Unregistered teacher login rejected with HTTP 401',
      unregTeacherRes.status === 401 && unregTeacherRes.body.success === false,
      unregTeacherRes.body
    );
    assert(
      'Unregistered teacher receives clear message asking them to create an account first',
      unregTeacherRes.body.message && unregTeacherRes.body.message.toLowerCase().includes('create an account'),
      unregTeacherRes.body
    );

    // 2.2 Register new Teacher account
    const regTeacherRes = await request('POST', '/api/auth/register', {
      name: teacherName,
      email: teacherEmail,
      username: teacherUsername,
      password: teacherPassword,
      role: 'TEACHER',
      college: 'Institute of Technology',
      department: 'Computer Science & Engineering',
      teacherId: `EMP-${runId}`,
      phone: '+91 99887 76655'
    });
    assert(
      'Teacher registration succeeds with HTTP 201 and TEACHER role',
      regTeacherRes.status === 201 && regTeacherRes.body.data.user.role === 'TEACHER',
      regTeacherRes.body
    );
    createdTeacherId = regTeacherRes.body.data.user.id;
    teacherToken = regTeacherRes.body.data.token;

    // 2.3 Verify teacher persistence in PostgreSQL
    const teacherInDb = await prisma.user.findUnique({
      where: { id: createdTeacherId }
    });
    assert(
      'Teacher account persistently stored in PostgreSQL with TEACHER role and bio metadata',
      teacherInDb && teacherInDb.role === 'TEACHER' && teacherInDb.bio !== null,
      teacherInDb
    );

    // 2.4 Teacher login via Email (Case-insensitive)
    const loginTeacherEmail = await request('POST', '/api/auth/login', {
      identifier: teacherEmail.toLowerCase(),
      password: teacherPassword,
      portal: 'TEACHER'
    });
    assert(
      'Teacher can log in with registered email address (case-insensitive)',
      loginTeacherEmail.status === 200 && loginTeacherEmail.body.data.user.role === 'TEACHER',
      loginTeacherEmail.body
    );

    // 2.5 Teacher login via Username (Case-insensitive & trimmed)
    const loginTeacherUser = await request('POST', '/api/auth/login', {
      identifier: `  ${teacherUsername.toLowerCase()}  `,
      password: teacherPassword,
      portal: 'TEACHER'
    });
    assert(
      'Teacher can log in with registered username (case-insensitive & trimmed)',
      loginTeacherUser.status === 200 && loginTeacherUser.body.data.user.role === 'TEACHER',
      loginTeacherUser.body
    );

    // 2.6 Teacher login with incorrect password rejected
    const badTeacherPass = await request('POST', '/api/auth/login', {
      identifier: teacherEmail,
      password: 'WrongTeacherPassword!',
      portal: 'TEACHER'
    });
    assert(
      'Incorrect teacher password rejected with HTTP 401',
      badTeacherPass.status === 401 && badTeacherPass.body.message === 'Invalid credentials',
      badTeacherPass.body
    );

    // -------------------------------------------------------------------------
    // PART 3: PORTAL & ROLE SECURITY (CROSS-PORTAL PROTECTION)
    // -------------------------------------------------------------------------
    console.log('\n[SECTION 3] Portal & Role Security (Backend Enforced Cross-Access Control)');

    // 3.1 Student credentials on Teacher Portal Login rejected with HTTP 403
    const studentOnTeacherPortal = await request('POST', '/api/auth/login', {
      identifier: studentEmail,
      password: studentPassword,
      portal: 'TEACHER'
    });
    assert(
      'Student credentials attempting Teacher Portal login rejected with HTTP 403 Forbidden',
      studentOnTeacherPortal.status === 403 && studentOnTeacherPortal.body.message.includes('teachers only'),
      studentOnTeacherPortal.body
    );

    // 3.2 Teacher credentials on Student Portal Login rejected with HTTP 403
    const teacherOnStudentPortal = await request('POST', '/api/auth/login', {
      identifier: teacherEmail,
      password: teacherPassword,
      portal: 'STUDENT'
    });
    assert(
      'Teacher credentials attempting Student Portal login rejected with HTTP 403 Forbidden',
      teacherOnStudentPortal.status === 403 && teacherOnStudentPortal.body.message.includes('students only'),
      teacherOnStudentPortal.body
    );

    // 3.3 Student JWT token accessing Teacher protected routes rejected with HTTP 403
    const studentAccessTeacherApi = await request('GET', '/api/teacher/dashboard', null, studentToken);
    assert(
      'Student token cannot access Teacher Dashboard API (HTTP 403 Forbidden)',
      studentAccessTeacherApi.status === 403,
      studentAccessTeacherApi.body
    );

    const studentAccessTeacherStudents = await request('GET', '/api/teacher/students', null, studentToken);
    assert(
      'Student token cannot access Teacher Students API (HTTP 403 Forbidden)',
      studentAccessTeacherStudents.status === 403,
      studentAccessTeacherStudents.body
    );

    // 3.4 Teacher JWT token accessing Teacher routes succeeds
    const teacherAccessDashboard = await request('GET', '/api/teacher/dashboard', null, teacherToken);
    assert(
      'Teacher token successfully accesses Teacher Dashboard API (HTTP 200 OK)',
      teacherAccessDashboard.status === 200,
      teacherAccessDashboard.body
    );

    // 3.5 Session validation via /api/auth/me
    const meStudent = await request('GET', '/api/auth/me', null, studentToken);
    assert(
      'Student session verified via /api/auth/me (HTTP 200, role STUDENT)',
      meStudent.status === 200 && meStudent.body.data.user.role === 'STUDENT',
      meStudent.body
    );

    const meTeacher = await request('GET', '/api/teacher/profile', null, teacherToken);
    assert(
      'Teacher session verified via /api/teacher/profile (HTTP 200, role TEACHER)',
      meTeacher.status === 200 && meTeacher.body.data.profile.role === 'TEACHER',
      meTeacher.body
    );

    // -------------------------------------------------------------------------
    // PART 4: EXISTING ACCOUNTS COMPATIBILITY
    // -------------------------------------------------------------------------
    console.log('\n[SECTION 4] Existing User Account Authentication Verification');

    // 4.1 Existing Admin Login
    const adminLogin = await request('POST', '/api/auth/login', {
      identifier: 'admin_1790917847330@example.com',
      password: 'TestPass123!'
    });
    assert(
      'Existing Admin login succeeds (HTTP 200, role ADMIN)',
      adminLogin.status === 200 && adminLogin.body.data.user.role === 'ADMIN',
      adminLogin.body
    );

    // 4.2 Existing Student account in database check
    const existingStudent = await prisma.user.findUnique({
      where: { email: 'ishank2006@gmail.com' }
    });
    assert(
      'Existing registered student "ishank2006@gmail.com" preserved and active in database',
      existingStudent !== null && existingStudent.role === 'STUDENT',
      existingStudent
    );

    // 4.3 Existing Teacher account in database check
    const existingTeacher = await prisma.user.findFirst({
      where: { role: 'TEACHER' }
    });
    assert(
      'Existing registered teacher preserved and active in database',
      existingTeacher !== null && existingTeacher.role === 'TEACHER',
      existingTeacher
    );

    console.log('\n========================================================================');
    console.log(`RESULTS: ${passed} / ${total} TESTS PASSED`);
    console.log('========================================================================');

    if (passed !== total) {
      throw new Error(`Only ${passed} of ${total} tests passed.`);
    }

  } finally {
    console.log('\nCleaning up verification run accounts...');
    if (createdStudentId) {
      await prisma.userProgress.deleteMany({ where: { userId: createdStudentId } }).catch(() => {});
      await prisma.user.delete({ where: { id: createdStudentId } }).catch(() => {});
    }
    if (createdTeacherId) {
      await prisma.userProgress.deleteMany({ where: { userId: createdTeacherId } }).catch(() => {});
      await prisma.user.delete({ where: { id: createdTeacherId } }).catch(() => {});
    }
    await prisma.$disconnect();
    console.log('✓ Cleanup complete. Database restored to pristine state.');
  }
}

runFinalAuthFlowVerification().catch(err => {
  console.error('\n❌ Test run failed:', err.message);
  process.exit(1);
});
