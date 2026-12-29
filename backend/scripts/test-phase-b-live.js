const http = require('http');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5007;

function makeRequest(path, body, token) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost',
      port: TEST_PORT,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(postData)
      }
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
    req.write(postData);
    req.end();
  });
}

async function runLiveTests() {
  console.log('==================================================');
  console.log('Testing Live Judge0 Execution for Two Sum & Third Max');
  console.log('==================================================\n');

  if (!isJudge0Configured()) {
    console.log('Judge0 is not configured; skipping live test.');
    process.exit(0);
  }

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      let student = await prisma.user.findFirst({ where: { email: 'live_test@campuscode.edu' } });
      if (!student) {
        student = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'live_test@campuscode.edu',
            username: 'live_tester',
            passwordHash,
            name: 'Live Tester',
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

      // 1. Two Sum clean function submission (ID '1')
      const twoSumCleanCode = `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> map;
        for (int i = 0; i < (int)nums.size(); i++) {
            int complement = target - nums[i];
            if (map.count(complement)) {
                return {map[complement], i};
            }
            map[nums[i]] = i;
        }
        return {};
    }
};
      `;

      console.log('Submitting C++ Two Sum function (ID "1")...');
      const res1 = await makeRequest('/api/submissions', {
        problemId: '1',
        language: 'CPP',
        sourceCode: twoSumCleanCode
      }, token);

      const pass1 = res1.status === 201 && res1.body.data?.submission?.status === 'ACCEPTED';
      console.log(`Result 1 (Two Sum by ID): ${res1.body.data?.submission?.status} (HTTP ${res1.status}) - ${pass1 ? 'PASS' : 'FAIL'}`);

      // 2. Third Maximum Number clean function submission (slug 'third-maximum-number')
      const thirdMaxCleanCode = `
class Solution {
public:
    int thirdMax(std::vector<int>& nums) {
        std::set<int> top3;
        for (int num : nums) {
            top3.insert(num);
            if (top3.size() > 3) {
                top3.erase(top3.begin());
            }
        }
        return top3.size() == 3 ? *top3.begin() : *top3.rbegin();
    }
};
      `;

      console.log('\nSubmitting C++ Third Maximum Number function (Slug "third-maximum-number")...');
      const res2 = await makeRequest('/api/submissions', {
        problemId: 'third-maximum-number',
        language: 'CPP',
        sourceCode: thirdMaxCleanCode
      }, token);

      const pass2 = res2.status === 201 && res2.body.data?.submission?.status === 'ACCEPTED';
      console.log(`Result 2 (Third Max by Slug): ${res2.body.data?.submission?.status} (HTTP ${res2.status}) - ${pass2 ? 'PASS' : 'FAIL'}`);

      server.close(() => {
        if (pass1 && pass2) {
          console.log('\n✅ ALL LIVE FUNCTION EVALUATIONS ACCEPTED!');
          process.exit(0);
        } else {
          console.error('\n❌ LIVE EVALUATION FAILED!');
          process.exit(1);
        }
      });
    } catch (err) {
      console.error('Test error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runLiveTests();
