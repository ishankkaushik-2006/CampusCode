const http = require('http');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5009;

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

async function runPhaseDTests() {
  console.log('==================================================');
  console.log('Phase D: Multi-Language Live Judging Test Suite');
  console.log('==================================================\n');

  if (!isJudge0Configured()) {
    console.log('Judge0 is not configured; skipping live test.');
    process.exit(0);
  }

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      let student = await prisma.user.findFirst({ where: { email: 'phase_d_tester@campuscode.edu' } });
      if (!student) {
        student = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_d_tester@campuscode.edu',
            username: 'phase_d_tester',
            passwordHash,
            name: 'Phase D Tester',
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

      // 1. Two Sum in C++
      const cppTwoSum = `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> map;
        for (int i = 0; i < (int)nums.size(); i++) {
            int complement = target - nums[i];
            if (map.count(complement)) return {map[complement], i};
            map[nums[i]] = i;
        }
        return {};
    }
};
      `;
      console.log('Running Test 1: Two Sum in C++...');
      const r1 = await makeRequest('/api/submissions', { problemId: '1', language: 'CPP', sourceCode: cppTwoSum }, token);
      logTest(1, 'Two Sum C++ Accepted', r1.status === 201 && r1.body.data?.submission?.status === 'ACCEPTED', r1.body);

      // 2. Two Sum in Python
      const pyTwoSum = `
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []
      `;
      console.log('\nRunning Test 2: Two Sum in Python...');
      const r2 = await makeRequest('/api/submissions', { problemId: '1', language: 'PYTHON', sourceCode: pyTwoSum }, token);
      logTest(2, 'Two Sum Python Accepted', r2.status === 201 && r2.body.data?.submission?.status === 'ACCEPTED', r2.body);

      // 3. Two Sum in JavaScript
      const jsTwoSum = `
function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}
      `;
      console.log('\nRunning Test 3: Two Sum in JavaScript...');
      const r3 = await makeRequest('/api/submissions', { problemId: '1', language: 'JAVASCRIPT', sourceCode: jsTwoSum }, token);
      logTest(3, 'Two Sum JavaScript Accepted', r3.status === 201 && r3.body.data?.submission?.status === 'ACCEPTED', r3.body);

      // 4. Two Sum in Java
      const javaTwoSum = `
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[]{map.get(complement), i};
            }
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}
      `;
      console.log('\nRunning Test 4: Two Sum in Java...');
      const r4 = await makeRequest('/api/submissions', { problemId: '1', language: 'JAVA', sourceCode: javaTwoSum }, token);
      logTest(4, 'Two Sum Java Accepted', r4.status === 201 && r4.body.data?.submission?.status === 'ACCEPTED', r4.body);

      // 5. Third Maximum Number in Python
      const pyThirdMax = `
class Solution:
    def thirdMax(self, nums: list[int]) -> int:
        distinct = sorted(list(set(nums)), reverse=True)
        return distinct[2] if len(distinct) >= 3 else distinct[0]
      `;
      console.log('\nRunning Test 5: Third Maximum Number in Python...');
      const r5 = await makeRequest('/api/submissions', { problemId: '4', language: 'PYTHON', sourceCode: pyThirdMax }, token);
      logTest(5, 'Third Max Python Accepted', r5.status === 201 && r5.body.data?.submission?.status === 'ACCEPTED', r5.body);

      // 6. Third Maximum Number in JavaScript
      const jsThirdMax = `
function thirdMax(nums) {
    const unique = Array.from(new Set(nums)).sort((a, b) => b - a);
    return unique.length >= 3 ? unique[2] : unique[0];
}
      `;
      console.log('\nRunning Test 6: Third Maximum Number in JavaScript...');
      const r6 = await makeRequest('/api/submissions', { problemId: '4', language: 'JAVASCRIPT', sourceCode: jsThirdMax }, token);
      logTest(6, 'Third Max JavaScript Accepted', r6.status === 201 && r6.body.data?.submission?.status === 'ACCEPTED', r6.body);

      // 7. Third Maximum Number in Java
      const javaThirdMax = `
class Solution {
    public int thirdMax(int[] nums) {
        TreeSet<Integer> set = new TreeSet<>();
        for (int num : nums) {
            set.add(num);
            if (set.size() > 3) {
                set.pollFirst();
            }
        }
        return set.size() == 3 ? set.first() : set.last();
    }
}
      `;
      console.log('\nRunning Test 7: Third Maximum Number in Java...');
      const r7 = await makeRequest('/api/submissions', { problemId: '4', language: 'JAVA', sourceCode: javaThirdMax }, token);
      logTest(7, 'Third Max Java Accepted', r7.status === 201 && r7.body.data?.submission?.status === 'ACCEPTED', r7.body);

      // 8. Python Two Sum with reversed index pair
      const pyReversedPair = `
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                # Return reversed pair [i, seen[complement]]
                return [i, seen[complement]]
            seen[num] = i
        return []
      `;
      console.log('\nRunning Test 8: Two Sum Python with reversed index pair...');
      const r8 = await makeRequest('/api/submissions', { problemId: '1', language: 'PYTHON', sourceCode: pyReversedPair }, token);
      logTest(8, 'Two Sum Python reversed pair normalized to Accepted', r8.status === 201 && r8.body.data?.submission?.status === 'ACCEPTED', r8.body);

      // 9. Rejection of Python custom entry point
      const pyCustomEntry = `
if __name__ == "__main__":
    print("0 1")
      `;
      console.log('\nRunning Test 9: Python custom entry point rejection...');
      const r9 = await makeRequest('/api/submissions', { problemId: '1', language: 'PYTHON', sourceCode: pyCustomEntry }, token);
      logTest(9, 'Python custom entry point rejected with HTTP 400', r9.status === 400 && r9.body.error === 'CustomMainNotAllowedError', r9.body);

      // 10. Java Compilation Error
      const javaSyntaxError = `
class Solution {
    public int[] twoSum(int[] nums, int target) {
        invalid java code here !!!
    }
}
      `;
      console.log('\nRunning Test 10: Java compilation error...');
      const r10 = await makeRequest('/api/submissions', { problemId: '1', language: 'JAVA', sourceCode: javaSyntaxError }, token);
      logTest(10, 'Java Compilation Error reported correctly', r10.status === 201 && r10.body.data?.submission?.status === 'COMPILATION_ERROR', r10.body);

      // 11. Python Wrong Answer
      const pyWrong = `
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        return [99, 100]
      `;
      console.log('\nRunning Test 11: Python Wrong Answer...');
      const r11 = await makeRequest('/api/submissions', { problemId: '1', language: 'PYTHON', sourceCode: pyWrong }, token);
      logTest(11, 'Python Wrong Answer detected correctly', r11.status === 201 && r11.body.data?.submission?.status === 'WRONG_ANSWER', r11.body);

      server.close(() => {
        console.log('\n==================================================');
        console.log(`PHASE D LIVE TEST SUMMARY: ${passedCount} / ${totalCount} PASSED`);
        console.log('==================================================');
        process.exit(passedCount === totalCount ? 0 : 1);
      });
    } catch (err) {
      console.error('Test error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runPhaseDTests();
