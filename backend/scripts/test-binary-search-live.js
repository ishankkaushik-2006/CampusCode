const { getProblemMetadata, isLanguageSupportedForProblem } = require('../src/services/problemRegistry');
const { buildSubmissionCode } = require('../src/services/driverService');
const prisma = require('../src/lib/prisma');
const { submitCode: submitToJudge0, waitForSubmissionResult, normalizeOutput } = require('../src/services/judge0Service');
const { getJudge0LanguageId } = require('../src/config/judge0Languages');

async function testBinarySearch() {
  console.log('Testing Problem 5 (Binary Search) across Registry, Drivers & Live Execution...');

  // 1. Registry verification
  const pById = getProblemMetadata('5');
  const pBySlug = getProblemMetadata('binary-search');
  if (!pById || pById.slug !== 'binary-search') throw new Error('Failed to lookup Problem 5 by ID');
  if (!pBySlug || pBySlug.ids[0] !== '5') throw new Error('Failed to lookup Problem 5 by slug');
  console.log('✅ Registry lookup by ID & slug passed');

  // 2. Language support
  for (const lang of ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT']) {
    if (!isLanguageSupportedForProblem('5', lang)) throw new Error(`Binary Search missing support for ${lang}`);
  }
  console.log('✅ Language matrix (CPP, PYTHON, JAVA, JAVASCRIPT) verified');

  // 3. Driver generation
  const cppSol = `class Solution { public: int search(std::vector<int>& nums, int target) { int l = 0, r = nums.size() - 1; while (l <= r) { int m = l + (r - l) / 2; if (nums[m] == target) return m; if (nums[m] < target) l = m + 1; else r = m - 1; } return -1; } };`;
  const cppCode = buildSubmissionCode({ problem: pById, language: 'CPP', sourceCode: cppSol });
  if (!cppCode.includes('int main()') || !cppCode.includes('solution.search(nums, target)')) {
    throw new Error('CPP driver generation failed');
  }

  const pySol = `class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        l, r = 0, len(nums) - 1\n        while l <= r:\n            m = (l + r) // 2\n            if nums[m] == target:\n                return m\n            elif nums[m] < target:\n                l = m + 1\n            else:\n                r = m - 1\n        return -1`;
  const pyCode = buildSubmissionCode({ problem: pById, language: 'PYTHON', sourceCode: pySol });
  if (!pyCode.includes('_campuscode_driver') || !pyCode.includes('sol.search(nums, target)')) {
    throw new Error('Python driver generation failed');
  }

  const jsSol = `function search(nums, target) { let l = 0, r = nums.length - 1; while (l <= r) { const m = Math.floor((l + r) / 2); if (nums[m] === target) return m; else if (nums[m] < target) l = m + 1; else r = m - 1; } return -1; }`;
  const jsCode = buildSubmissionCode({ problem: pById, language: 'JAVASCRIPT', sourceCode: jsSol });
  if (!jsCode.includes('search(nums, target)')) {
    throw new Error('JS driver generation failed');
  }

  const javaSol = `class Solution { public int search(int[] nums, int target) { int l = 0, r = nums.length - 1; while (l <= r) { int m = l + (r - l) / 2; if (nums[m] == target) return m; if (nums[m] < target) l = m + 1; else r = m - 1; } return -1; } }`;
  const javaCode = buildSubmissionCode({ problem: pById, language: 'JAVA', sourceCode: javaSol });
  if (!javaCode.includes('solution.search(nums, target)')) {
    throw new Error('Java driver generation failed');
  }
  console.log('✅ Driver generation across 4 languages verified');

  // 4. Live evaluation on sample test case 1 via Judge0 (Python)
  const tc1 = await prisma.testCase.findFirst({
    where: { problemId: '5', isSample: true },
    orderBy: { orderIndex: 'asc' }
  });
  if (!tc1) throw new Error('Missing sample test case 1 for Problem 5');

  console.log('Running live Judge0 check for Python solution on sample case...');
  const pyLangId = getJudge0LanguageId('PYTHON');
  const token = await submitToJudge0({
    sourceCode: pyCode,
    languageId: pyLangId,
    stdin: tc1.input,
    expectedOutput: tc1.expectedOutput
  });

  const result = await waitForSubmissionResult(token, 15, 1000);
  const normalizedOut = normalizeOutput(result.stdout);
  const normalizedExp = normalizeOutput(tc1.expectedOutput);
  if (normalizedOut !== normalizedExp) {
    throw new Error(`Output mismatch on sample: got "${normalizedOut}", expected "${normalizedExp}"`);
  }
  console.log(`✅ Live Judge0 Python execution Accepted (Output: ${normalizedOut})`);

  console.log('\nAll Binary Search unit & live driver tests PASSED!');
}

testBinarySearch()
  .catch((err) => {
    console.error('Binary Search Test Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
