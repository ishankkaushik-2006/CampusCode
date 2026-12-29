const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken } = require('../src/utils/jwt');

async function testSubmissionFlow() {
  console.log('--- Testing Problem ID & Submission Flow ---');

  // 1. Check problem in DB
  const problem = await prisma.problem.findUnique({
    where: { id: '1' }
  });

  if (!problem) {
    console.error('❌ Problem with id "1" not found in database!');
    return;
  }
  console.log(`✅ Problem found in database: ID=${problem.id}, Title="${problem.title}"`);

  // 2. Create or find test student
  const passwordHash = await bcrypt.hash('TestPass123!', 10);
  let student = await prisma.user.findFirst({
    where: { email: 'teststudent@campuscode.edu' }
  });

  if (!student) {
    student = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        email: 'teststudent@campuscode.edu',
        username: 'teststudent',
        passwordHash,
        name: 'Test Student',
        role: 'STUDENT',
        updatedAt: new Date()
      }
    });
  }

  const token = signToken({
    id: student.id,
    email: student.email,
    username: student.username,
    role: student.role
  });

  console.log(`✅ Token generated for user ID=${student.id}`);

  // 3. Perform POST /api/submissions request via HTTP
  const http = require('http');
  const postData = JSON.stringify({
    problemId: problem.id,
    language: 'CPP',
    sourceCode: '#include <iostream>\nusing namespace std;\nint main() { return 0; }'
  });

  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/submissions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'Content-Length': Buffer.byteLength(postData)
    }
  }, (res) => {
    let responseText = '';
    res.on('data', chunk => responseText += chunk);
    res.on('end', () => {
      console.log(`HTTP Status: ${res.statusCode}`);
      console.log(`Response Payload: ${responseText}`);
    });
  });

  req.on('error', (err) => {
    console.error('Request error:', err.message);
  });

  req.write(postData);
  req.end();
}

testSubmissionFlow().catch(console.error);
