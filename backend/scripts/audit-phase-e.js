const prisma = require('../src/lib/prisma');

async function audit() {
  const p2 = await prisma.problem.findUnique({
    where: { id: '2' },
    include: { TestCase: true }
  });

  const p3 = await prisma.problem.findUnique({
    where: { id: '3' },
    include: { TestCase: true }
  });

  console.log('=== Problem 2 (Reverse Linked List) ===');
  console.log('Title:', p2?.title);
  console.log('Slug:', p2?.slug);
  console.log('StarterCode:');
  console.log(JSON.stringify(p2?.starterCode, null, 2));
  console.log('TestCases:');
  console.log(JSON.stringify(p2?.TestCases, null, 2));

  console.log('\n=== Problem 3 (Valid Palindrome) ===');
  console.log('Title:', p3?.title);
  console.log('Slug:', p3?.slug);
  console.log('StarterCode:');
  console.log(JSON.stringify(p3?.starterCode, null, 2));
  console.log('TestCases:');
  console.log(JSON.stringify(p3?.TestCases, null, 2));

  await prisma.$disconnect();
}

audit().catch(console.error);
