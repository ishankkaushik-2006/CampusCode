const prisma = require('../src/lib/prisma');
const { getProblemMetadata, isLanguageSupportedForProblem, PROBLEM_REGISTRY } = require('../src/services/problemRegistry');
const { hasMainFunction, buildSubmissionCode, UnsupportedLanguageError } = require('../src/services/driverService');

async function verify() {
  console.log('==================================================');
  console.log('Running Phase B Verification Checks');
  console.log('==================================================\n');

  let allPassed = true;

  // 1. Verify Student Editor Templates in PostgreSQL
  console.log('--- 1. Student Editor Templates in Database ---');
  const p1 = await prisma.problem.findUnique({ where: { id: '1' } });
  const p4 = await prisma.problem.findUnique({ where: { id: '4' } });

  console.log('Checking Problem 1 (Two Sum)...');
  if (!p1) {
    console.error('❌ Problem 1 not found in database');
    allPassed = false;
  } else {
    const cppCode = p1.starterCode?.cpp || '';
    const hasInclude = cppCode.includes('#include');
    const hasUsingNamespace = cppCode.includes('using namespace std');
    const hasMain = cppCode.includes('main(');
    const hasClassSolution = cppCode.includes('class Solution');
    const hasMethod = cppCode.includes('twoSum');

    console.log('Two Sum C++ Template:\n' + cppCode.split('\n').map(l => '  | ' + l).join('\n'));
    console.log(`- Contains class Solution: ${hasClassSolution ? 'YES' : 'NO'}`);
    console.log(`- Contains twoSum signature: ${hasMethod ? 'YES' : 'NO'}`);
    console.log(`- Has #include: ${hasInclude ? 'FAIL' : 'NO (CLEAN)'}`);
    console.log(`- Has using namespace std: ${hasUsingNamespace ? 'FAIL' : 'NO (CLEAN)'}`);
    console.log(`- Has main(): ${hasMain ? 'FAIL' : 'NO (CLEAN)'}`);

    if (hasInclude || hasUsingNamespace || hasMain || !hasClassSolution || !hasMethod) {
      console.error('❌ Two Sum C++ template verification failed');
      allPassed = false;
    } else {
      console.log('✅ Two Sum C++ starterCode in DB is clean');
    }
  }

  console.log('\nChecking Problem 4 (Third Maximum Number)...');
  if (!p4) {
    console.error('❌ Problem 4 not found in database');
    allPassed = false;
  } else {
    const cppCode = p4.starterCode?.cpp || '';
    const hasInclude = cppCode.includes('#include');
    const hasUsingNamespace = cppCode.includes('using namespace std');
    const hasMain = cppCode.includes('main(');
    const hasClassSolution = cppCode.includes('class Solution');
    const hasMethod = cppCode.includes('thirdMax');

    console.log('Third Max C++ Template:\n' + cppCode.split('\n').map(l => '  | ' + l).join('\n'));
    console.log(`- Contains class Solution: ${hasClassSolution ? 'YES' : 'NO'}`);
    console.log(`- Contains thirdMax signature: ${hasMethod ? 'YES' : 'NO'}`);
    console.log(`- Has #include: ${hasInclude ? 'FAIL' : 'NO (CLEAN)'}`);
    console.log(`- Has using namespace std: ${hasUsingNamespace ? 'FAIL' : 'NO (CLEAN)'}`);
    console.log(`- Has main(): ${hasMain ? 'FAIL' : 'NO (CLEAN)'}`);

    if (hasInclude || hasUsingNamespace || hasMain || !hasClassSolution || !hasMethod) {
      console.error('❌ Third Max C++ template verification failed');
      allPassed = false;
    } else {
      console.log('✅ Third Max C++ starterCode in DB is clean');
    }
  }

  // 2. Verify Backend Driver Generation
  console.log('\n--- 2. Backend Driver Generation & Registry ---');

  // ID and slug lookup
  const metaSlug1 = getProblemMetadata('two-sum');
  const metaId1 = getProblemMetadata('1');
  const metaSlug4 = getProblemMetadata('third-maximum-number');
  const metaId4 = getProblemMetadata('4');

  const idSlugPass = (metaSlug1?.slug === 'two-sum') && (metaId1?.slug === 'two-sum') &&
                     (metaSlug4?.slug === 'third-maximum-number') && (metaId4?.slug === 'third-maximum-number');
  console.log(`- Problem lookup by slug and ID: ${idSlugPass ? 'PASS' : 'FAIL'}`);
  if (!idSlugPass) allPassed = false;

  // Header injection and driver attachment
  const studentTwoSum = 'class Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        return {0, 1};\n    }\n};';
  const generatedTwoSumFromId = buildSubmissionCode({
    problem: { id: '1' },
    language: 'CPP',
    sourceCode: studentTwoSum
  });
  const generatedTwoSumFromSlug = buildSubmissionCode({
    problem: { slug: 'two-sum' },
    language: 'CPP',
    sourceCode: studentTwoSum
  });

  const headersIncluded = generatedTwoSumFromId.includes('#include <iostream>') &&
                          generatedTwoSumFromId.includes('#include <vector>') &&
                          generatedTwoSumFromId.includes('#include <unordered_map>') &&
                          generatedTwoSumFromId.includes('#include <algorithm>') &&
                          generatedTwoSumFromId.includes('#include <set>');
  const driverIncluded = generatedTwoSumFromId.includes('int main()') &&
                         generatedTwoSumFromId.includes('solution.twoSum(nums, target)');
  const separationPreserved = generatedTwoSumFromId.includes(studentTwoSum);

  console.log(`- Required C++ headers injected: ${headersIncluded ? 'PASS' : 'FAIL'}`);
  console.log(`- Driver appended properly: ${driverIncluded ? 'PASS' : 'FAIL'}`);
  console.log(`- Student code preserved intact: ${separationPreserved ? 'PASS' : 'FAIL'}`);
  console.log(`- Generated identically for ID vs slug: ${generatedTwoSumFromId === generatedTwoSumFromSlug ? 'PASS' : 'FAIL'}`);

  if (!headersIncluded || !driverIncluded || !separationPreserved || generatedTwoSumFromId !== generatedTwoSumFromSlug) {
    allPassed = false;
  }

  // Safe failure for unsupported combinations
  let unsupportedCaught = false;
  try {
    buildSubmissionCode({
      problem: { id: '1', slug: 'two-sum' },
      language: 'RUBY',
      sourceCode: 'def twoSum; end'
    });
  } catch (err) {
    if (err instanceof UnsupportedLanguageError) {
      unsupportedCaught = true;
    }
  }
  console.log(`- Unsupported language throws UnsupportedLanguageError safely: ${unsupportedCaught ? 'PASS' : 'FAIL'}`);
  if (!unsupportedCaught) allPassed = false;

  // hasMainFunction check
  const normalSubmissionWithoutMain = 'class Solution {\npublic:\n    int thirdMax(std::vector<int>& nums) { return 0; }\n};';
  const hasMainForNormal = hasMainFunction(normalSubmissionWithoutMain, 'CPP');
  console.log(`- hasMainFunction returns false for normal Solution code: ${!hasMainForNormal ? 'PASS' : 'FAIL'}`);
  if (hasMainForNormal) allPassed = false;

  await prisma.$disconnect();

  console.log('\n==================================================');
  console.log(`OVERALL VERIFICATION: ${allPassed ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED'}`);
  console.log('==================================================');

  process.exit(allPassed ? 0 : 1);
}

verify().catch((err) => {
  console.error('Verification script crashed:', err);
  process.exit(1);
});
