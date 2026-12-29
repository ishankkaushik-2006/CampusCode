const fs = require('fs');
const path = require('path');
const http = require('http');

const BASE_URL = 'http://localhost:5000';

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
  console.log('CampusCode: Login Entry Page & Authentication Flow Verification');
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

  // --- SECTION 1: LoginEntryPage Component Code Inspection ---
  console.log('[SECTION 1] Login Entry Page UI Requirements Verification');
  const loginEntryCode = fs.readFileSync(path.join(__dirname, '../../src/pages/LoginEntryPage.tsx'), 'utf8');

  // 1. Student Login button and label
  const hasStudentButtonLabel = loginEntryCode.includes('<span>Student Login</span>');
  assert('Card / button displays label "Student Login"', hasStudentButtonLabel);

  // 2. Student Login navigates to /login
  const studentNavigatesToLogin = loginEntryCode.includes("navigate('/login')");
  assert('Student Login button navigates to "/login"', studentNavigatesToLogin);

  // 3. Student Registration link at /signup
  const studentRegistrationLink = loginEntryCode.includes('to="/signup"') && loginEntryCode.includes('Register as Student at /signup');
  assert('Student card includes link to Student Registration at "/signup"', studentRegistrationLink);

  // 4. Teacher Login button and label
  const hasTeacherButtonLabel = loginEntryCode.includes('<span>Teacher Login</span>');
  assert('Card / button displays label "Teacher Login"', hasTeacherButtonLabel);

  // 5. Teacher Login navigates to /teacher/login
  const teacherNavigatesToTeacherLogin = loginEntryCode.includes("navigate('/teacher/login')");
  assert('Teacher Login button navigates to "/teacher/login"', teacherNavigatesToTeacherLogin);

  // 6. Teacher Registration link at /teacher/signup
  const teacherRegistrationLink = loginEntryCode.includes('to="/teacher/signup"') && loginEntryCode.includes('Register as Teacher at /teacher/signup');
  assert('Teacher card includes link to Teacher Registration at "/teacher/signup"', teacherRegistrationLink);

  // 7. Dark glassmorphism & accent colors
  const hasCyanAccent = loginEntryCode.includes('22d3ee') || loginEntryCode.includes('--color-accent');
  const hasPurpleAccent = loginEntryCode.includes('a78bfa') || loginEntryCode.includes('--color-accent2');
  const hasGlassmorphism = loginEntryCode.includes('backdropFilter') || loginEntryCode.includes('rgba(8,12,20');
  assert('Uses dark glassmorphism theme with cyan (#22d3ee) & purple (#a78bfa) accents', hasCyanAccent && hasPurpleAccent && hasGlassmorphism);

  // 8. Mobile Responsiveness: CSS grid with repeat(auto-fit, minmax(320px, 1fr))
  const hasResponsiveGrid = loginEntryCode.includes('repeat(auto-fit, minmax(320px, 1fr))');
  assert('Responsive layout: side-by-side on desktop, stacked on mobile via auto-fit minmax(320px, 1fr)', hasResponsiveGrid);

  // 9. Icons included for both options
  const hasSvgIcons = (loginEntryCode.match(/<svg/g) || []).length >= 3;
  assert('Includes suitable icons for both student and teacher cards', hasSvgIcons);

  // 10. Existing CampusCode Navbar preserved
  const hasNavbar = loginEntryCode.includes('<nav') && loginEntryCode.includes('Campus') && loginEntryCode.includes('Problems') && loginEntryCode.includes('Contests');
  assert('Preserves existing CampusCode navbar and visual identity', hasNavbar);

  // --- SECTION 2: Routing Integration ---
  console.log('\n[SECTION 2] React Router Integration Verification');
  const appCode = fs.readFileSync(path.join(__dirname, '../../src/App.tsx'), 'utf8');

  // 11. Route /login-portal configured
  const hasLoginPortalRoute = appCode.includes('path="/login-portal"') && appCode.includes('LoginEntryPage');
  assert('Route "/login-portal" mapped to <LoginEntryPage /> in App.tsx', hasLoginPortalRoute);

  // 12. Public portal aliases mapped
  const hasPortalAliases = appCode.includes('path="/portal"') && appCode.includes('path="/auth"') && appCode.includes('path="/login-entry"');
  assert('Portal aliases (/portal, /auth, /login-entry) mapped to <LoginEntryPage />', hasPortalAliases);

  // 13. Student login preserved at /login
  const hasStudentLoginRoute = appCode.includes('path="/login"') && appCode.includes('LoginPage');
  assert('Student Login preserved at route "/login" mapped to <LoginPage />', hasStudentLoginRoute);

  // 14. Teacher login preserved at /teacher/login
  const hasTeacherLoginRoute = appCode.includes('path="/teacher/login"') && appCode.includes('TeacherLogin');
  assert('Teacher Login preserved at route "/teacher/login" mapped to <TeacherLogin />', hasTeacherLoginRoute);

  // 15. Landing page Navbar links to /login-portal
  const landingCode = fs.readFileSync(path.join(__dirname, '../../src/pages/LandingPage.tsx'), 'utf8');
  const landingNavHasLoginPortal = landingCode.includes('to="/login-portal"');
  assert('LandingPage Navbar Login links navigate to "/login-portal"', landingNavHasLoginPortal);

  // 16. Quick switcher in LoginPage.tsx
  const loginPageCode = fs.readFileSync(path.join(__dirname, '../../src/pages/LoginPage.tsx'), 'utf8');
  const loginPageHasSwitcher = loginPageCode.includes('to="/teacher/login"') && loginPageCode.includes('Teacher Login');
  assert('LoginPage contains quick switcher link to Teacher Login', loginPageHasSwitcher);

  // 17. Quick switcher in TeacherLogin.tsx
  const teacherLoginCode = fs.readFileSync(path.join(__dirname, '../../src/pages/teacher/TeacherLogin.tsx'), 'utf8');
  const teacherLoginHasSwitcher = teacherLoginCode.includes('to="/login"') && teacherLoginCode.includes('Student Login');
  assert('TeacherLogin contains quick switcher link to Student Login', teacherLoginHasSwitcher);

  // --- SECTION 3: Live Authentication Workflows ---
  console.log('\n[SECTION 3] Live Student and Teacher Authentication Flows');
  const testId = Date.now().toString(36);
  const testStudent = {
    name: `Test Student ${testId}`,
    email: `student_${testId}@entrytest.edu`,
    username: `stud_${testId}`,
    password: `Pass@${testId}!123`,
    role: 'STUDENT'
  };
  const testTeacher = {
    name: `Prof. Tester ${testId}`,
    email: `teacher_${testId}@entrytest.edu`,
    username: `prof_${testId}`,
    password: `Pass@${testId}!456`,
    department: 'Computer Science',
    role: 'TEACHER'
  };

  let studentId = null;
  let teacherId = null;

  try {
    // Register Student
    const regStudentRes = await request('POST', '/api/auth/register', testStudent);
    assert('Live student registration at /api/auth/register succeeds (HTTP 201)', regStudentRes.status === 201 && regStudentRes.body.success);
    studentId = regStudentRes.body?.data?.user?.id;

    // Student Login via registered email
    const studentLoginRes = await request('POST', '/api/auth/login', {
      identifier: testStudent.email,
      password: testStudent.password,
      portal: 'STUDENT'
    });
    assert('Student login succeeds for registered student account', studentLoginRes.status === 200 && studentLoginRes.body.data?.token);

    // Student session verification
    if (studentLoginRes.body.data?.token) {
      const studentMeRes = await request('GET', '/api/auth/me', null, studentLoginRes.body.data.token);
      assert('Student session returns correct role STUDENT and user identity', studentMeRes.status === 200 && studentMeRes.body?.data?.user?.role === 'STUDENT');
    }

    // Register Teacher
    const regTeacherRes = await request('POST', '/api/auth/register', testTeacher);
    assert('Live teacher registration at /api/auth/register succeeds (HTTP 201)', regTeacherRes.status === 201 && regTeacherRes.body.success);
    teacherId = regTeacherRes.body?.data?.user?.id;

    // Teacher Login via registered email
    const teacherLoginEmailRes = await request('POST', '/api/auth/login', {
      identifier: testTeacher.email,
      password: testTeacher.password,
      portal: 'TEACHER'
    });
    assert('Teacher login succeeds using registered email', teacherLoginEmailRes.status === 200 && teacherLoginEmailRes.body.data?.token);

    // Teacher Login via registered username (dual-identifier)
    const teacherLoginUserRes = await request('POST', '/api/auth/login', {
      identifier: testTeacher.username,
      password: testTeacher.password,
      portal: 'TEACHER'
    });
    assert('Teacher login succeeds using registered username (dual-identifier)', teacherLoginUserRes.status === 200 && teacherLoginUserRes.body.data?.token);

    // Teacher session verification
    if (teacherLoginEmailRes.body.data?.token) {
      const teacherProfileRes = await request('GET', '/api/teacher/profile', null, teacherLoginEmailRes.body.data.token);
      assert('Teacher session returns correct role TEACHER and faculty profile', teacherProfileRes.status === 200 && teacherProfileRes.body?.data?.profile?.role === 'TEACHER');
    }

    // Cross-role safety: Student credentials attempting Teacher portal
    const crossRoleRes1 = await request('POST', '/api/auth/login', {
      identifier: testStudent.email,
      password: testStudent.password,
      portal: 'TEACHER'
    });
    assert('Cross-role safety: Student credentials rejected from Teacher portal (HTTP 403 Forbidden)', crossRoleRes1.status === 403);

    // Cross-role safety: Teacher credentials attempting Student portal
    const crossRoleRes2 = await request('POST', '/api/auth/login', {
      identifier: testTeacher.email,
      password: testTeacher.password,
      portal: 'STUDENT'
    });
    assert('Cross-role safety: Teacher credentials rejected from Student portal (HTTP 403 Forbidden)', crossRoleRes2.status === 403);

  } finally {
    // Safe transactional cleanup of verification run records
    const prisma = require('../src/lib/prisma');
    if (studentId || teacherId) {
      const idsToDelete = [studentId, teacherId].filter(Boolean);
      await prisma.userProgress.deleteMany({ where: { userId: { in: idsToDelete } } });
      await prisma.submission.deleteMany({ where: { userId: { in: idsToDelete } } });
      await prisma.user.deleteMany({ where: { id: { in: idsToDelete } } });
      console.log('✓ Cleanup complete: Test accounts removed safely.');
    }
  }

  console.log('\n========================================================================');
  console.log(`RESULTS: ${passed} / ${total} TESTS PASSED`);
  console.log('========================================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
