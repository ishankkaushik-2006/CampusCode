const http = require('http');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'campuscode_development_jwt_secret_key_2026_super_secure';
const BASE_URL = 'http://127.0.0.1:5000';

function request(method, reqPath, token = null, retries = 5) {
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const url = new URL(`${BASE_URL}${reqPath}`);
      const headers = { 'Content-Type': 'application/json' };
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
            request(method, reqPath, token, retries - 1).then(resolve).catch(reject);
          }, 800);
        } else {
          reject(err);
        }
      });
      req.end();
    };
    attempt();
  });
}

async function verifyTeacherOverview() {
  console.log('========================================================================');
  console.log('Verifying Teacher Dashboard Filtering & Genuine Student Protection');
  console.log('========================================================================\n');

  // Teacher token
  const teacherToken = jwt.sign(
    { id: '2f874422-7d32-4f64-9806-569b1738f0b9', email: 'nitin2007@gmail.com', role: 'TEACHER' },
    JWT_SECRET,
    { expiresIn: '1d' }
  );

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

  // 1. Fetch Teacher Dashboard (normal query, test fixtures excluded)
  const dashRes = await request('GET', '/api/teacher/dashboard', teacherToken);
  assert('Teacher dashboard returned HTTP 200 OK', dashRes.status === 200, dashRes.body);

  const topPerformers = dashRes.body?.data?.topPerformers || [];
  const recentSubmissions = dashRes.body?.data?.recentSubmissions || [];

  console.log('\nTop Performers:');
  console.log(topPerformers.map(p => ({ name: p.name, email: p.email, solved: p.problemsSolved })));

  console.log('\nRecent Submissions:');
  console.log(recentSubmissions.map(s => ({ student: s.studentName, email: s.studentEmail, problem: s.problemTitle, status: s.status })));

  // Assertions for Top Performers
  const topHasJudgeS2a8 = topPerformers.some(p => p.email.includes('judge_tester_mvj5s2a8'));
  const topHasJudgeVk6i = topPerformers.some(p => p.email.includes('judge_tester_mvj5vk6i'));
  const topHasIshank = topPerformers.some(p => p.email === 'ishank2006@gmail.com');

  assert('Top Performers EXCLUDES judge_mvj5s2a8', !topHasJudgeS2a8);
  assert('Top Performers EXCLUDES judge_mvj5vk6i', !topHasJudgeVk6i);
  assert('Top Performers INCLUDES genuine student ishank2006', topHasIshank);

  // Assertions for Recent Submissions
  const recentHasJudgeS2a8 = recentSubmissions.some(s => s.studentEmail.includes('judge_tester_mvj5s2a8'));
  const recentHasJudgeVk6i = recentSubmissions.some(s => s.studentEmail.includes('judge_tester_mvj5vk6i'));
  const recentHasIshank = recentSubmissions.some(s => s.studentEmail === 'ishank2006@gmail.com');

  assert('Recent Submissions EXCLUDES judge_mvj5s2a8 submissions', !recentHasJudgeS2a8);
  assert('Recent Submissions EXCLUDES judge_mvj5vk6i submissions', !recentHasJudgeVk6i);
  assert('Recent Submissions INCLUDES genuine student ishank2006 submissions', recentHasIshank);

  // Total Students count
  const totalStudents = dashRes.body?.data?.stats?.totalStudents;
  assert('Total Students count excludes test fixtures (equals 1 genuine student)', totalStudents === 1, { totalStudents });

  console.log('\n========================================================================');
  console.log(`RESULTS: ${passed} / ${total} TESTS PASSED`);
  console.log('========================================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

verifyTeacherOverview().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
