const http = require('http');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5008;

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

async function runPhaseCTests() {
  console.log('==================================================');
  console.log('Phase C: Live Function Judging & Edge Case Suite');
  console.log('==================================================\n');

  if (!isJudge0Configured()) {
    console.log('Judge0 is not configured; skipping live test.');
    process.exit(0);
  }

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      let student = await prisma.user.findFirst({ where: { email: 'phase_c_tester@campuscode.edu' } });
      if (!student) {
        student = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_c_tester@campuscode.edu',
            username: 'phase_c_tester',
            passwordHash,
            name: 'Phase C Tester',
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

      let passedCount = 0;
      let totalCount = 0;

      function logTest(num, name, condition, details) {
        totalCount++;
        if (condition) {
          passedCount++;
          console.log(`✅ Test ${num}: ${name} - PASSED`);
        } else {
          console.error(`❌ Test ${num}: ${name} - FAILED. Details:`, details);
        }
      }

      // 1. Two Sum Correct Function (returns in reverse order {1, 0} to test normalization)
      const twoSumReversedOrderCode = `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> map;
        for (int i = 0; i < (int)nums.size(); i++) {
            int complement = target - nums[i];
            if (map.count(complement)) {
                // Return reversed pair order [i, map[complement]]
                return {i, map[complement]};
            }
            map[nums[i]] = i;
        }
        return {};
    }
};
      `;

      console.log('Running Test 1: Two Sum with reversed return order...');
      const res1 = await makeRequest('/api/submissions', {
        problemId: '1',
        language: 'CPP',
        sourceCode: twoSumReversedOrderCode
      }, token);
      logTest(1, 'Two Sum reversed pair order accepted (normalized by driver)',
        res1.status === 201 && res1.body.data?.submission?.status === 'ACCEPTED', res1.body);

      // 2. Third Maximum Number Correct Function (handles negative numbers & duplicates)
      const thirdMaxCorrectCode = `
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

      console.log('\nRunning Test 2: Third Max with negatives and duplicates...');
      const res2 = await makeRequest('/api/submissions', {
        problemId: 'third-maximum-number',
        language: 'CPP',
        sourceCode: thirdMaxCorrectCode
      }, token);
      logTest(2, 'Third Max accepts all test cases (duplicates, negatives, <3 distinct values)',
        res2.status === 201 && res2.body.data?.submission?.status === 'ACCEPTED', res2.body);

      // 3. Rejection of custom main() to prevent driver bypass
      const customMainCode = `
#include <iostream>
int main() {
    std::cout << "0 1\\n";
    return 0;
}
      `;

      console.log('\nRunning Test 3: Attempt custom main() bypass...');
      const res3 = await makeRequest('/api/submissions', {
        problemId: '1',
        language: 'CPP',
        sourceCode: customMainCode
      }, token);
      logTest(3, 'Custom main() is rejected with HTTP 400 (cannot bypass driver)',
        res3.status === 400 && res3.body.error === 'CustomMainNotAllowedError', res3.body);

      // 4. Wrong Answer Detection
      const wrongAnswerCode = `
class Solution {
public:
    int thirdMax(std::vector<int>& nums) {
        return 999999;
    }
};
      `;

      console.log('\nRunning Test 4: Wrong Answer evaluation...');
      const res4 = await makeRequest('/api/submissions', {
        problemId: '4',
        language: 'CPP',
        sourceCode: wrongAnswerCode
      }, token);
      logTest(4, 'Wrong Answer detected and reported accurately',
        res4.status === 201 && res4.body.data?.submission?.status === 'WRONG_ANSWER', res4.body);

      // 5. Compilation Error Detection
      const syntaxErrorCode = `
class Solution {
public:
    int thirdMax(std::vector<int>& nums) {
        invalid syntax here !!!
    }
};
      `;

      console.log('\nRunning Test 5: Compilation Error evaluation...');
      const res5 = await makeRequest('/api/submissions', {
        problemId: '4',
        language: 'CPP',
        sourceCode: syntaxErrorCode
      }, token);
      logTest(5, 'Compilation Error detected with error output',
        res5.status === 201 && res5.body.data?.submission?.status === 'COMPILATION_ERROR', res5.body);

      server.close(() => {
        console.log('\n==================================================');
        console.log(`PHASE C LIVE TEST SUMMARY: ${passedCount} / ${totalCount} PASSED`);
        console.log('==================================================');
        process.exit(passedCount === totalCount ? 0 : 1);
      });
    } catch (err) {
      console.error('Test error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runPhaseCTests();
