const prisma = require('../src/lib/prisma');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

async function seed() {
  console.log('Seeding CampusCode PostgreSQL database...');

  // 1. Ensure system admin/teacher user exists
  const passwordHash = await bcrypt.hash('CampusCode2026!', 10);
  let systemUser = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  });

  if (!systemUser) {
    systemUser = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        email: 'admin@campuscode.edu',
        username: 'admin',
        passwordHash,
        name: 'System Admin',
        role: 'ADMIN',
        updatedAt: new Date(),
        UserProgress: {
          create: {
            id: crypto.randomUUID(),
            rating: 1500,
            updatedAt: new Date()
          }
        }
      }
    });
  }

  // 2. Define standard problems
  const problems = [
    {
      id: '1',
      slug: 'two-sum',
      title: 'Two Sum',
      difficulty: 'EASY',
      description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
      constraints: [
        '2 <= nums.length <= 10^4',
        '-10^9 <= nums[i] <= 10^9',
        '-10^9 <= target <= 10^9',
        'Only one valid answer exists.'
      ],
      examples: [
        {
          input: 'nums = [2,7,11,15], target = 9',
          output: '[0,1]',
          explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
        },
        {
          input: 'nums = [3,2,4], target = 6',
          output: '[1,2]'
        }
      ],
      starterCode: {
        cpp: `class Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};`,
        python: `class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution here\n        pass`,
        java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
        javascript: `function twoSum(nums, target) {\n  // Write your solution here\n  return [];\n}`
      },
      testCases: [
        {
          input: '4\n2 7 11 15\n9',
          expectedOutput: '0 1',
          isSample: true,
          isHidden: false,
          explanation: 'nums[0] + nums[1] = 2 + 7 = 9'
        },
        {
          input: '3\n3 2 4\n6',
          expectedOutput: '1 2',
          isSample: true,
          isHidden: false
        },
        {
          input: '2\n3 3\n6',
          expectedOutput: '0 1',
          isSample: false,
          isHidden: true
        },
        {
          input: '5\n-1 -2 -3 -4 -5\n-8',
          expectedOutput: '2 4',
          isSample: false,
          isHidden: true,
          explanation: 'nums[2] + nums[4] = -3 + -5 = -8'
        }
      ]
    },
    {
      id: '2',
      slug: 'reverse-linked-list',
      title: 'Reverse Linked List',
      difficulty: 'EASY',
      description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
      constraints: [
        'The number of nodes in the list is the range [0, 5000].',
        '-5000 <= Node.val <= 5000'
      ],
      examples: [
        {
          input: 'head = [1,2,3,4,5]',
          output: '[5,4,3,2,1]'
        }
      ],
      starterCode: {
        cpp: `/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode() : val(0), next(nullptr) {}\n *     ListNode(int x) : val(x), next(nullptr) {}\n *     ListNode(int x, ListNode *next) : val(x), next(next) {}\n * };\n */\nclass Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        // Write your solution here\n        return nullptr;\n    }\n};`,
        python: `# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        # Write your solution here\n        pass`,
        java: `/**\n * Definition for singly-linked list.\n * public class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\nclass Solution {\n    public ListNode reverseList(ListNode head) {\n        // Write your solution here\n        return null;\n    }\n}`,
        javascript: `/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val);\n *     this.next = (next===undefined ? null : next);\n * }\n */\n/**\n * @param {ListNode} head\n * @return {ListNode}\n */\nfunction reverseList(head) {\n  // Write your solution here\n  return null;\n}`
      },
      testCases: [
        {
          input: '1 2 3 4 5',
          expectedOutput: '5 4 3 2 1',
          isSample: true,
          isHidden: false,
          explanation: 'Reversing 1->2->3->4->5 gives 5->4->3->2->1.'
        },
        {
          input: '1 2',
          expectedOutput: '2 1',
          isSample: true,
          isHidden: false
        },
        {
          input: '',
          expectedOutput: '',
          isSample: false,
          isHidden: true,
          explanation: 'Empty linked list returns empty list.'
        },
        {
          input: '1',
          expectedOutput: '1',
          isSample: false,
          isHidden: true,
          explanation: 'Single node linked list returns the same node.'
        },
        {
          input: '-1 -2 -3',
          expectedOutput: '-3 -2 -1',
          isSample: false,
          isHidden: true
        }
      ]
    },
    {
      id: '3',
      slug: 'valid-palindrome',
      title: 'Valid Palindrome',
      difficulty: 'EASY',
      description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.',
      constraints: [
        '1 <= s.length <= 2 * 10^5',
        's consists only of printable ASCII characters.'
      ],
      examples: [
        {
          input: 's = "A man, a plan, a canal: Panama"',
          output: 'true'
        },
        {
          input: 's = "race a car"',
          output: 'false'
        }
      ],
      starterCode: {
        cpp: `class Solution {\npublic:\n    bool isPalindrome(std::string s) {\n        // Write your solution here\n        return true;\n    }\n};`,
        python: `class Solution:\n    def isPalindrome(self, s: str) -> bool:\n        # Write your solution here\n        pass`,
        java: `class Solution {\n    public boolean isPalindrome(String s) {\n        // Write your solution here\n        return true;\n    }\n}`,
        javascript: `function isPalindrome(s) {\n  // Write your solution here\n  return true;\n}`
      },
      testCases: [
        {
          input: 'A man, a plan, a canal: Panama',
          expectedOutput: 'true',
          isSample: true,
          isHidden: false,
          explanation: '"amanaplanacanalpanama" is a palindrome.'
        },
        {
          input: 'race a car',
          expectedOutput: 'false',
          isSample: true,
          isHidden: false,
          explanation: '"raceacar" is not a palindrome.'
        },
        {
          input: ' ',
          expectedOutput: 'true',
          isSample: false,
          isHidden: true,
          explanation: 'Empty string after removing non-alphanumeric characters is a palindrome.'
        },
        {
          input: 'a',
          expectedOutput: 'true',
          isSample: false,
          isHidden: true
        },
        {
          input: '0P',
          expectedOutput: 'false',
          isSample: false,
          isHidden: true
        },
        {
          input: 'ab_a',
          expectedOutput: 'true',
          isSample: false,
          isHidden: true
        }
      ]
    },
    {
      id: '4',
      slug: 'third-maximum-number',
      title: 'Third Maximum Number',
      difficulty: 'EASY',
      description: 'Given an integer array `nums`, return the **third distinct maximum** number in this array. If the third maximum does not exist, return the **maximum** number.',
      constraints: [
        '1 <= nums.length <= 10^4',
        '-2^31 <= nums[i] <= 2^31 - 1'
      ],
      examples: [
        {
          input: 'nums = [3,2,1]',
          output: '1',
          explanation: 'The 1st distinct maximum is 3, 2nd is 2, 3rd is 1.'
        },
        {
          input: 'nums = [1,2]',
          output: '2',
          explanation: 'The 3rd distinct maximum does not exist, so the maximum (2) is returned.'
        },
        {
          input: 'nums = [2,2,3,1]',
          output: '1',
          explanation: 'The distinct maximums are 3, 2, and 1. The 3rd distinct maximum is 1.'
        }
      ],
      starterCode: {
        cpp: `class Solution {\npublic:\n    int thirdMax(std::vector<int>& nums) {\n        // Write your solution here\n        return 0;\n    }\n};`,
        python: `class Solution:\n    def thirdMax(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
        java: `class Solution {\n    public int thirdMax(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n}`,
        javascript: `function thirdMax(nums) {\n  // Write your solution here\n  return 0;\n}`
      },
      testCases: [
        {
          input: '3\n3 2 1',
          expectedOutput: '1',
          isSample: true,
          isHidden: false,
          explanation: 'Distinct maximums are 3, 2, 1. 3rd is 1.'
        },
        {
          input: '2\n1 2',
          expectedOutput: '2',
          isSample: true,
          isHidden: false,
          explanation: '3rd maximum does not exist, return maximum 2.'
        },
        {
          input: '4\n2 2 3 1',
          expectedOutput: '1',
          isSample: true,
          isHidden: false,
          explanation: 'Distinct maximums are 3, 2, 1. 3rd is 1.'
        },
        {
          input: '5\n5 2 2 3 1',
          expectedOutput: '2',
          isSample: false,
          isHidden: true
        },
        {
          input: '4\n-1 -2 -3 1',
          expectedOutput: '-2',
          isSample: false,
          isHidden: true,
          explanation: 'Distinct maximums are 1, -1, -2. 3rd is -2.'
        },
        {
          input: '2\n-1 -2',
          expectedOutput: '-1',
          isSample: false,
          isHidden: true,
          explanation: 'Fewer than 3 distinct negative values, return max -1.'
        }
      ]
    }
  ];

  for (const probData of problems) {
    const { testCases, ...problemFields } = probData;
    const now = new Date();

    const problem = await prisma.problem.upsert({
      where: { id: problemFields.id },
      update: {
        ...problemFields,
        createdById: systemUser.id,
        updatedAt: now
      },
      create: {
        ...problemFields,
        createdById: systemUser.id,
        updatedAt: now
      }
    });

    console.log(`Seeded Problem: ${problem.title} (ID: ${problem.id})`);

    if (testCases && testCases.length > 0) {
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const tcId = `tc-${problem.id}-${i + 1}`;
        await prisma.testCase.upsert({
          where: { id: tcId },
          update: {
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isSample: tc.isSample,
            isHidden: tc.isHidden,
            explanation: tc.explanation || null,
            orderIndex: i,
            updatedAt: now
          },
          create: {
            id: tcId,
            problemId: problem.id,
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isSample: tc.isSample,
            isHidden: tc.isHidden,
            explanation: tc.explanation || null,
            orderIndex: i,
            updatedAt: now
          }
        });
      }
    }
  }

  console.log('Database seeding finished successfully!');
}

seed()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
