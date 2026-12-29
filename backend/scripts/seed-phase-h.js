const prisma = require('../src/lib/prisma');
const { PROBLEM_REGISTRY } = require('../src/services/problemRegistry');

async function seedPhaseH() {
  console.log('Seeding Phase H learning metadata and Problem 5 (Binary Search)...');

  // Ensure system admin exists as creator
  const adminUser = await prisma.user.findFirst({
    where: { role: 'ADMIN' }
  });

  if (!adminUser) {
    throw new Error('No ADMIN user found in database. Seed cannot proceed.');
  }

  // 1. Update problems 1, 2, 3, 4 with category, tags, hints, and editorial
  const canonicalSlugs = ['two-sum', 'reverse-linked-list', 'valid-palindrome', 'third-maximum-number'];
  for (const slug of canonicalSlugs) {
    const meta = PROBLEM_REGISTRY[slug];
    if (!meta) continue;

    await prisma.$executeRawUnsafe(
      `UPDATE "Problem" 
       SET "category" = $1, "tags" = $2, "hints" = $3, "editorial" = $4
       WHERE "slug" = $5 OR "id" = $6`,
      meta.category,
      meta.tags,
      meta.hints,
      JSON.stringify(meta.editorial),
      slug,
      meta.ids[0]
    );

    console.log(`Updated Problem metadata for: ${meta.title} (${slug})`);
  }

  // 2. Upsert Problem 5 (Binary Search)
  const bsMeta = PROBLEM_REGISTRY['binary-search'];
  const bsProblem = await prisma.problem.upsert({
    where: { id: '5' },
    update: {
      slug: 'binary-search',
      title: bsMeta.title,
      difficulty: 'EASY',
      description: 'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.\n\nYou must write an algorithm with $O(\\log n)$ runtime complexity.',
      constraints: [
        '1 <= nums.length <= 10^4',
        '-10^4 < nums[i], target < 10^4',
        'All the integers in nums are unique.',
        'nums is sorted in ascending order.'
      ],
      examples: [
        {
          input: 'nums = [-1,0,3,5,9,12], target = 9',
          output: '4',
          explanation: '9 exists in nums and its index is 4'
        },
        {
          input: 'nums = [-1,0,3,5,9,12], target = 2',
          output: '-1',
          explanation: '2 does not exist in nums so return -1'
        }
      ],
      starterCode: {
        cpp: 'class Solution {\npublic:\n    int search(std::vector<int>& nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n};',
        python: 'class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        # Write your solution here\n        pass',
        java: 'class Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n}',
        javascript: 'function search(nums, target) {\n  // Write your solution here\n  return -1;\n}'
      },
      timeLimit: 1000,
      memoryLimit: 256,
      isPublished: true,
      createdById: adminUser.id,
      updatedAt: new Date()
    },
    create: {
      id: '5',
      slug: 'binary-search',
      title: bsMeta.title,
      difficulty: 'EASY',
      description: 'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.\n\nYou must write an algorithm with $O(\\log n)$ runtime complexity.',
      constraints: [
        '1 <= nums.length <= 10^4',
        '-10^4 < nums[i], target < 10^4',
        'All the integers in nums are unique.',
        'nums is sorted in ascending order.'
      ],
      examples: [
        {
          input: 'nums = [-1,0,3,5,9,12], target = 9',
          output: '4',
          explanation: '9 exists in nums and its index is 4'
        },
        {
          input: 'nums = [-1,0,3,5,9,12], target = 2',
          output: '-1',
          explanation: '2 does not exist in nums so return -1'
        }
      ],
      starterCode: {
        cpp: 'class Solution {\npublic:\n    int search(std::vector<int>& nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n};',
        python: 'class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        # Write your solution here\n        pass',
        java: 'class Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n        return -1;\n    }\n}',
        javascript: 'function search(nums, target) {\n  // Write your solution here\n  return -1;\n}'
      },
      timeLimit: 1000,
      memoryLimit: 256,
      isPublished: true,
      createdById: adminUser.id,
      updatedAt: new Date()
    }
  });

  // Update raw columns on Problem 5
  await prisma.$executeRawUnsafe(
    `UPDATE "Problem"
     SET "category" = $1, "tags" = $2, "hints" = $3, "editorial" = $4
     WHERE "id" = '5'`,
    bsMeta.category,
    bsMeta.tags,
    bsMeta.hints,
    JSON.stringify(bsMeta.editorial)
  );

  console.log(`Upserted Problem 5: ${bsProblem.title}`);

  // Test cases for Problem 5
  const bsTestCases = [
    {
      id: 'tc-5-1',
      input: '6\n-1 0 3 5 9 12\n9',
      expectedOutput: '4',
      isSample: true,
      isHidden: false,
      explanation: '9 exists in nums at index 4'
    },
    {
      id: 'tc-5-2',
      input: '6\n-1 0 3 5 9 12\n2',
      expectedOutput: '-1',
      isSample: true,
      isHidden: false,
      explanation: '2 does not exist in nums'
    },
    {
      id: 'tc-5-3',
      input: '1\n5\n5',
      expectedOutput: '0',
      isSample: false,
      isHidden: true,
      explanation: 'Single element match'
    },
    {
      id: 'tc-5-4',
      input: '1\n5\n-5',
      expectedOutput: '-1',
      isSample: false,
      isHidden: true,
      explanation: 'Single element not found'
    },
    {
      id: 'tc-5-5',
      input: '2\n2 5\n5',
      expectedOutput: '1',
      isSample: false,
      isHidden: true
    },
    {
      id: 'tc-5-6',
      input: '3\n1 2 3\n0',
      expectedOutput: '-1',
      isSample: false,
      isHidden: true
    },
    {
      id: 'tc-5-7',
      input: '5\n1 3 5 7 9\n7',
      expectedOutput: '3',
      isSample: false,
      isHidden: true
    }
  ];

  for (let i = 0; i < bsTestCases.length; i++) {
    const tc = bsTestCases[i];
    await prisma.testCase.upsert({
      where: { id: tc.id },
      update: {
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isSample: tc.isSample,
        isHidden: tc.isHidden,
        explanation: tc.explanation || null,
        orderIndex: i,
        updatedAt: new Date()
      },
      create: {
        id: tc.id,
        problemId: '5',
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        isSample: tc.isSample,
        isHidden: tc.isHidden,
        explanation: tc.explanation || null,
        orderIndex: i,
        updatedAt: new Date()
      }
    });
  }

  console.log(`Seeded ${bsTestCases.length} test cases for Problem 5 (2 public samples, 5 hidden).`);
  console.log('Phase H database seed completed successfully!');
}

seedPhaseH()
  .catch((e) => {
    console.error('Phase H Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
