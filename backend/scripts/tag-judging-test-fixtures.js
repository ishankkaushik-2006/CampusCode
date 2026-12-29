const prisma = require('../src/lib/prisma');

async function tagJudgingTestFixtures() {
  console.log('--- Updating test fixture metadata for judging test accounts ---');
  
  const targetUsernames = ['judge_mvj5s2a8', 'judge_mvj5vk6i'];
  
  for (const username of targetUsernames) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      console.warn(`User ${username} not found, skipping.`);
      continue;
    }
    
    let existingMeta = {};
    if (user.bio) {
      try {
        existingMeta = JSON.parse(user.bio);
      } catch (e) {
        existingMeta = { originalBio: user.bio };
      }
    }
    
    const updatedMeta = { ...existingMeta, isTestFixture: true };
    const updatedUser = await prisma.user.update({
      where: { username },
      data: {
        bio: JSON.stringify(updatedMeta),
        updatedAt: new Date()
      }
    });
    
    console.log(`✓ Tagged ${username} (id: ${updatedUser.id}) with bio: ${updatedUser.bio}`);
  }
  
  await prisma.$disconnect();
  console.log('--- Metadata update complete ---');
}

tagJudgingTestFixtures().catch(err => {
  console.error('Error updating fixtures:', err);
  process.exit(1);
});
