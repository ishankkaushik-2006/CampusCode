const prisma = require('../src/lib/prisma');

async function listProblems() {
  try {
    const problems = await prisma.problem.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        difficulty: true,
        isPublished: true,
        createdAt: true
      }
    });
    console.log('=== DATABASE PROBLEMS ===');
    console.log(JSON.stringify(problems, null, 2));
  } catch (err) {
    console.error('Error fetching problems:', err);
  } finally {
    await prisma.$disconnect();
  }
}

listProblems();
