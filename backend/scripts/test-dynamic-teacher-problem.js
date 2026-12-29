const assert = require('assert');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
const jwt = require('jsonwebtoken');

// Request helper for internal API testing
async function request(method, path, options = {}) {
  const http = require('http');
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

async function runDynamicTeacherProblemTests() {
  console.log('======================================================================');
  console.log('CampusCode: Dynamic Teacher Problem Creation & Multi-Language Execution Test');
  console.log('======================================================================\n');

  let createdProblemId = null;

  try {
    // 1. Get test users (TEACHER and STUDENT)
    let teacher = await prisma.user.findFirst({ where: { role: 'TEACHER' } });
    if (!teacher) {
      teacher = await prisma.user.create({
        data: {
          id: 'test-teacher-' + Date.now(),
          email: `teacher-${Date.now()}@test.campuscode.com`,
          username: `teacher_${Date.now().toString(36)}`,
          password: 'hashedpassword',
          role: 'TEACHER',
          name: 'Professor Code'
        }
      });
    }

    let student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
    if (!student) {
      student = await prisma.user.create({
        data: {
          id: 'test-student-' + Date.now(),
          email: `student-${Date.now()}@test.campuscode.com`,
          username: `student_${Date.now().toString(36)}`,
          password: 'hashedpassword',
          role: 'STUDENT',
          name: 'Student Learner'
        }
      });
    }

    const teacherToken = jwt.sign(
      { id: teacher.id, email: teacher.email, username: teacher.username, role: teacher.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const studentToken = jwt.sign(
      { id: student.id, email: student.email, username: student.username, role: student.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // =========================================================================
    // STEP 1: Teacher Creates New Problem with executionConfig
    // =========================================================================
    console.log('--- STEP 1: Creating New Dynamic Problem via Teacher API ---');
    const createRes = await request('POST', '/api/problems', {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        title: 'Dynamic Valid Anagram',
        description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.',
        difficulty: 'EASY',
        category: 'Strings',
        tags: ['Strings', 'Hash Table'],
        constraints: ['1 <= s.length, t.length <= 5 * 10^4', 's and t consist of lowercase English letters.'],
        hints: ['Can you count the frequencies of each character?'],
        editorial: {
          approach: 'Sort both strings or use character frequency counting.',
          timeComplexity: 'O(N)',
          spaceComplexity: 'O(1)'
        },
        executionConfig: {
          executionType: 'FUNCTION',
          functionSignature: {
            methodName: 'isAnagram',
            returnType: 'boolean',
            parameters: [
              { name: 's', type: 'string' },
              { name: 't', type: 'string' }
            ]
          }
        }
      }
    });

    assert.strictEqual(createRes.status, 201, `Problem creation failed: ${JSON.stringify(createRes.body)}`);
    assert.strictEqual(createRes.body.success, true);
    assert(createRes.body.data.problem.id, 'Problem ID returned');
    createdProblemId = createRes.body.data.problem.id;

    // Verify auto-generated starterCode for all 4 languages
    const sc = createRes.body.data.problem.starterCode;
    assert(sc, 'starterCode object was generated');
    assert(sc.cpp && sc.cpp.includes('isAnagram'), 'C++ starter code contains isAnagram');
    assert(sc.python && sc.python.includes('isAnagram'), 'Python starter code contains isAnagram');
    assert(sc.java && sc.java.includes('isAnagram'), 'Java starter code contains isAnagram');
    assert(sc.javascript && sc.javascript.includes('isAnagram'), 'JavaScript starter code contains isAnagram');
    console.log('✅ [TEST 1] Problem created with executionConfig and auto-generated starterCode across all 4 languages - PASSED');

    // =========================================================================
    // STEP 2: Teacher Adds Sample & Hidden Test Cases
    // =========================================================================
    console.log('\n--- STEP 2: Adding Sample and Hidden Test Cases ---');

    // Sample Case 1: "anagram" "nagaram" -> true
    const tc1 = await request('POST', `/api/problems/${createdProblemId}/test-cases`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        input: '"anagram" "nagaram"',
        expectedOutput: 'true',
        isSample: true,
        isHidden: false,
        orderIndex: 0
      }
    });
    assert.strictEqual(tc1.status, 201, 'Sample TC1 created');

    // Sample Case 2: "rat" "car" -> false
    const tc2 = await request('POST', `/api/problems/${createdProblemId}/test-cases`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        input: '"rat" "car"',
        expectedOutput: 'false',
        isSample: true,
        isHidden: false,
        orderIndex: 1
      }
    });
    assert.strictEqual(tc2.status, 201, 'Sample TC2 created');

    // Hidden Case 3: "a" "a" -> true
    const tc3 = await request('POST', `/api/problems/${createdProblemId}/test-cases`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        input: '"a" "a"',
        expectedOutput: 'true',
        isSample: false,
        isHidden: true,
        orderIndex: 2
      }
    });
    assert.strictEqual(tc3.status, 201, 'Hidden TC3 created');

    // Hidden Case 4: "ab" "a" -> false
    const tc4 = await request('POST', `/api/problems/${createdProblemId}/test-cases`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
      body: {
        input: '"ab" "a"',
        expectedOutput: 'false',
        isSample: false,
        isHidden: true,
        orderIndex: 3
      }
    });
    assert.strictEqual(tc4.status, 201, 'Hidden TC4 created');
    console.log('✅ [TEST 2] 2 sample test cases and 2 hidden test cases created successfully - PASSED');

    // =========================================================================
    // STEP 3: Verify Security & Hidden Test Case Isolation
    // =========================================================================
    console.log('\n--- STEP 3: Security & Public Isolation Verification ---');
    const publicProbRes = await request('GET', `/api/problems/${createdProblemId}`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.strictEqual(publicProbRes.status, 200);
    const pubProb = publicProbRes.body.data.problem;
    assert.strictEqual(pubProb.testCases.length, 2, 'Public endpoint returns only sample test cases');
    for (const tc of pubProb.testCases) {
      assert(!tc.isHidden, 'No hidden test case returned to student');
    }
    console.log('✅ [TEST 3] Hidden test cases are strictly isolated from student view - PASSED');

    // Count existing submissions before executions
    const subCountBefore = await prisma.submission.count({ where: { problemId: createdProblemId } });

    // =========================================================================
    // STEP 4: Multi-Language Execution Tests (Run Code & Submit Solution)
    // =========================================================================
    console.log('\n--- STEP 4: Multi-Language Execution Tests (C++, Python, Java, JS) ---');

    // Language Solutions
    const solutions = {
      cpp: `
#include <string>
#include <algorithm>
using namespace std;

class Solution {
public:
    bool isAnagram(string& s, string& t) {
        if (s.length() != t.length()) return false;
        string s1 = s, t1 = t;
        sort(s1.begin(), s1.end());
        sort(t1.begin(), t1.end());
        return s1 == t1;
    }
};
      `.trim(),

      python: `
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return sorted(s) == sorted(t)
      `.trim(),

      java: `
import java.util.Arrays;

class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        char[] sArr = s.toCharArray();
        char[] tArr = t.toCharArray();
        Arrays.sort(sArr);
        Arrays.sort(tArr);
        return Arrays.equals(sArr, tArr);
    }
}
      `.trim(),

      javascript: `
class Solution {
    isAnagram(s, t) {
        return s.split('').sort().join('') === t.split('').sort().join('');
    }
}
      `.trim()
    };

    for (const [lang, code] of Object.entries(solutions)) {
      console.log(`\nTesting language: ${lang.toUpperCase()}`);

      // 4A: Run Code (Sample cases only, zero DB persistence)
      console.log(`  -> Testing Run Code in ${lang}...`);
      const runRes = await request('POST', '/api/submissions/run', {
        headers: { Authorization: `Bearer ${studentToken}` },
        body: {
          problemId: createdProblemId,
          language: lang,
          sourceCode: code
        }
      });

      assert.strictEqual(runRes.status, 200, `Run Code failed in ${lang}: ${JSON.stringify(runRes.body)}`);
      assert.strictEqual(runRes.body.success, true);
      assert.strictEqual(runRes.body.data.status, 'ACCEPTED', `Expected ACCEPTED status in ${lang} Run Code`);
      assert.strictEqual(runRes.body.data.totalSampleCases, 2, `Run Code should evaluate 2 sample cases, got ${runRes.body.data.totalSampleCases}`);
      assert.strictEqual(runRes.body.data.passedSampleCases, 2, `Run Code should pass 2 sample cases, got ${runRes.body.data.passedSampleCases}`);
      console.log(`  ✅ Run Code in ${lang}: ACCEPTED (2/2 sample cases evaluated)`);

      // 4B: Submit Solution (Full evaluation including hidden cases, persists exactly 1 record)
      console.log(`  -> Testing Submit Solution in ${lang}...`);
      const submitRes = await request('POST', '/api/submissions', {
        headers: { Authorization: `Bearer ${studentToken}` },
        body: {
          problemId: createdProblemId,
          language: lang,
          sourceCode: code
        }
      });

      assert.strictEqual(submitRes.status, 201, `Submit failed in ${lang}: ${JSON.stringify(submitRes.body)}`);
      assert.strictEqual(submitRes.body.success, true);
      assert.strictEqual(submitRes.body.data.submission.status, 'ACCEPTED', `Expected ACCEPTED in ${lang} Submit`);
      assert.strictEqual(submitRes.body.data.submission.passedTestCases, 4, `Submit should pass 4/4 test cases, got ${submitRes.body.data.submission.passedTestCases}`);
      assert.strictEqual(submitRes.body.data.submission.totalTestCases, 4);
      console.log(`  ✅ Submit in ${lang}: ACCEPTED (4/4 test cases passed: 2 sample + 2 hidden)`);
    }

    // Verify DB persistence count: Exactly 4 submissions (1 per language submit, 0 per run)
    const subCountAfter = await prisma.submission.count({ where: { problemId: createdProblemId } });
    assert.strictEqual(subCountAfter - subCountBefore, 4, `Expected exactly 4 submissions persisted in DB, found ${subCountAfter - subCountBefore}`);
    console.log('\n✅ [TEST 4] Database persistence verified: Zero persistence on Run Code, exactly 1 record per Submit - PASSED');

    // =========================================================================
    // STEP 5: Wrong Answer Submission
    // =========================================================================
    console.log('\n--- STEP 5: Testing Wrong Answer Evaluation ---');
    const wrongRes = await request('POST', '/api/submissions', {
      headers: { Authorization: `Bearer ${studentToken}` },
      body: {
        problemId: createdProblemId,
        language: 'python',
        sourceCode: `
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return False
        `.trim()
      }
    });

    assert.strictEqual(wrongRes.status, 201);
    assert.strictEqual(wrongRes.body.data.submission.status, 'WRONG_ANSWER');
    console.log('✅ [TEST 5] Incorrect solution correctly evaluated as WRONG_ANSWER - PASSED');

    // =========================================================================
    // STEP 6: Custom Main Function Hijack Rejection
    // =========================================================================
    console.log('\n--- STEP 6: Testing Custom Main Function Rejection in Function Mode ---');
    const hijackRes = await request('POST', '/api/submissions', {
      headers: { Authorization: `Bearer ${studentToken}` },
      body: {
        problemId: createdProblemId,
        language: 'cpp',
        sourceCode: `
#include <iostream>
int main() {
    std::cout << "Custom main hijack!";
    return 0;
}
        `.trim()
      }
    });

    assert.strictEqual(hijackRes.status, 400, 'Custom main should return 400 Bad Request');
    assert(hijackRes.body.message.includes('main()'), 'Error message specifically mentions main() prohibition');
    console.log('✅ [TEST 6] Student attempting custom main() in function mode strictly rejected - PASSED');

    console.log('\n======================================================================');
    console.log('🎉 ALL DYNAMIC TEACHER PROBLEM & EXECUTION TESTS PASSED SUCCESSFULLY!');
    console.log('======================================================================\n');
  } finally {
    // Teardown: Clean up test problem and associated test cases & submissions
    if (createdProblemId) {
      await prisma.submission.deleteMany({ where: { problemId: createdProblemId } });
      await prisma.testCase.deleteMany({ where: { problemId: createdProblemId } });
      await prisma.problem.delete({ where: { id: createdProblemId } });
      console.log('🧹 Cleaned up temporary test problem and submissions.');
    }
    await prisma.$disconnect();
  }
}

runDynamicTeacherProblemTests().catch(err => {
  console.error('\n❌ Test Suite Failed:', err);
  process.exit(1);
});
