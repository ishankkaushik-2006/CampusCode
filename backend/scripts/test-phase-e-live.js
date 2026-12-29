const http = require('http');
const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken } = require('../src/utils/jwt');
const { isJudge0Configured } = require('../src/services/judge0Service');

const TEST_PORT = 5010;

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

async function runPhaseETests() {
  console.log('==================================================');
  console.log('Phase E: Valid Palindrome & Reverse Linked List Live Suite');
  console.log('==================================================\n');

  if (!isJudge0Configured()) {
    console.log('Judge0 is not configured; skipping live test.');
    process.exit(0);
  }

  const app = require('../src/app');
  const server = app.listen(TEST_PORT, async () => {
    try {
      const passwordHash = await bcrypt.hash('TestPass123!', 10);
      let student = await prisma.user.findFirst({ where: { email: 'phase_e_tester@campuscode.edu' } });
      if (!student) {
        student = await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            email: 'phase_e_tester@campuscode.edu',
            username: 'phase_e_tester',
            passwordHash,
            name: 'Phase E Tester',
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

      // 1. Valid Palindrome in C++
      const cppPalindrome = `
class Solution {
public:
    bool isPalindrome(std::string s) {
        int left = 0, right = (int)s.size() - 1;
        while (left < right) {
            while (left < right && !isalnum((unsigned char)s[left])) left++;
            while (left < right && !isalnum((unsigned char)s[right])) right--;
            if (tolower((unsigned char)s[left]) != tolower((unsigned char)s[right])) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
};
      `;
      console.log('Running Test 1: Valid Palindrome in C++...');
      const r1 = await makeRequest('/api/submissions', { problemId: '3', language: 'CPP', sourceCode: cppPalindrome }, token);
      logTest(1, 'Valid Palindrome C++ Accepted', r1.status === 201 && r1.body.data?.submission?.status === 'ACCEPTED', r1.body);

      // 2. Valid Palindrome in Python
      const pyPalindrome = `
class Solution:
    def isPalindrome(self, s: str) -> bool:
        filtered = [c.lower() for c in s if c.isalnum()]
        return filtered == filtered[::-1]
      `;
      console.log('\nRunning Test 2: Valid Palindrome in Python...');
      const r2 = await makeRequest('/api/submissions', { problemId: '3', language: 'PYTHON', sourceCode: pyPalindrome }, token);
      logTest(2, 'Valid Palindrome Python Accepted', r2.status === 201 && r2.body.data?.submission?.status === 'ACCEPTED', r2.body);

      // 3. Valid Palindrome in Java
      const javaPalindrome = `
class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) right--;
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}
      `;
      console.log('\nRunning Test 3: Valid Palindrome in Java...');
      const r3 = await makeRequest('/api/submissions', { problemId: '3', language: 'JAVA', sourceCode: javaPalindrome }, token);
      logTest(3, 'Valid Palindrome Java Accepted', r3.status === 201 && r3.body.data?.submission?.status === 'ACCEPTED', r3.body);

      // 4. Valid Palindrome in JavaScript
      const jsPalindrome = `
function isPalindrome(s) {
    const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    let l = 0, r = cleaned.length - 1;
    while (l < r) {
        if (cleaned[l] !== cleaned[r]) return false;
        l++;
        r--;
    }
    return true;
}
      `;
      console.log('\nRunning Test 4: Valid Palindrome in JavaScript...');
      const r4 = await makeRequest('/api/submissions', { problemId: '3', language: 'JAVASCRIPT', sourceCode: jsPalindrome }, token);
      logTest(4, 'Valid Palindrome JavaScript Accepted', r4.status === 201 && r4.body.data?.submission?.status === 'ACCEPTED', r4.body);

      // 5. Reverse Linked List in C++
      const cppReverseList = `
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr != nullptr) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
};
      `;
      console.log('\nRunning Test 5: Reverse Linked List in C++...');
      const r5 = await makeRequest('/api/submissions', { problemId: '2', language: 'CPP', sourceCode: cppReverseList }, token);
      logTest(5, 'Reverse Linked List C++ Accepted', r5.status === 201 && r5.body.data?.submission?.status === 'ACCEPTED', r5.body);

      // 6. Reverse Linked List in Python
      const pyReverseList = `
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        curr = head
        while curr is not None:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev
      `;
      console.log('\nRunning Test 6: Reverse Linked List in Python...');
      const r6 = await makeRequest('/api/submissions', { problemId: '2', language: 'PYTHON', sourceCode: pyReverseList }, token);
      logTest(6, 'Reverse Linked List Python Accepted', r6.status === 201 && r6.body.data?.submission?.status === 'ACCEPTED', r6.body);

      // 7. Reverse Linked List in Java
      const javaReverseList = `
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
}
      `;
      console.log('\nRunning Test 7: Reverse Linked List in Java...');
      const r7 = await makeRequest('/api/submissions', { problemId: '2', language: 'JAVA', sourceCode: javaReverseList }, token);
      logTest(7, 'Reverse Linked List Java Accepted', r7.status === 201 && r7.body.data?.submission?.status === 'ACCEPTED', r7.body);

      // 8. Reverse Linked List in JavaScript
      const jsReverseList = `
function reverseList(head) {
    let prev = null;
    let curr = head;
    while (curr !== null && curr !== undefined) {
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
      `;
      console.log('\nRunning Test 8: Reverse Linked List in JavaScript...');
      const r8 = await makeRequest('/api/submissions', { problemId: '2', language: 'JAVASCRIPT', sourceCode: jsReverseList }, token);
      logTest(8, 'Reverse Linked List JavaScript Accepted', r8.status === 201 && r8.body.data?.submission?.status === 'ACCEPTED', r8.body);

      // 9. Valid Palindrome Wrong Answer
      const wrongPalindrome = `
class Solution {
public:
    bool isPalindrome(std::string s) {
        return false;
    }
};
      `;
      console.log('\nRunning Test 9: Valid Palindrome Wrong Answer...');
      const r9 = await makeRequest('/api/submissions', { problemId: '3', language: 'CPP', sourceCode: wrongPalindrome }, token);
      logTest(9, 'Wrong Answer on Valid Palindrome detected', r9.status === 201 && r9.body.data?.submission?.status === 'WRONG_ANSWER', r9.body);

      // 10. Reverse Linked List Compilation Error
      const syntaxErrorList = `
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        syntax error in c++ list node !!!
    }
};
      `;
      console.log('\nRunning Test 10: Reverse Linked List Compilation Error...');
      const r10 = await makeRequest('/api/submissions', { problemId: '2', language: 'CPP', sourceCode: syntaxErrorList }, token);
      logTest(10, 'Compilation Error on Reverse Linked List detected', r10.status === 201 && r10.body.data?.submission?.status === 'COMPILATION_ERROR', r10.body);

      server.close(() => {
        console.log('\n==================================================');
        console.log(`PHASE E LIVE TEST SUMMARY: ${passedCount} / ${totalCount} PASSED`);
        console.log('==================================================');
        process.exit(passedCount === totalCount ? 0 : 1);
      });
    } catch (err) {
      console.error('Test error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runPhaseETests();
