const prisma = require('../src/lib/prisma');

async function inspectTestCases() {
  try {
    const problems = await prisma.problem.findMany({
      include: {
        TestCase: {
          select: {
            id: true,
            isSample: true,
            isHidden: true,
            orderIndex: true,
            input: true,
            expectedOutput: true
          },
          orderBy: { orderIndex: 'asc' }
        }
      }
    });

    for (const p of problems) {
      console.log(`\n========================================`);
      console.log(`Problem ${p.id} (${p.slug}): ${p.title}`);
      console.log(`Total test cases: ${p.TestCase.length}`);
      const samples = p.TestCase.filter(tc => tc.isSample || !tc.isHidden);
      const hidden = p.TestCase.filter(tc => tc.isHidden && !tc.isSample);
      console.log(`Public sample cases: ${samples.length}`);
      console.log(`Hidden cases: ${hidden.length}`);
      samples.forEach((tc, idx) => {
        console.log(`  Sample ${idx + 1} [isSample=${tc.isSample}, isHidden=${tc.isHidden}]: Input="${tc.input.replace(/\n/g, '\\n')}" Expected="${tc.expectedOutput.replace(/\n/g, '\\n')}"`);
      });
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

inspectTestCases();
