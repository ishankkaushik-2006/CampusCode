const prisma = require('../src/lib/prisma');

async function inspect() {
  const cols = await prisma.$queryRawUnsafe(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'User'
  `);
  console.log('User columns:', cols);

  const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } });
  console.log('Student count:', studentCount);

  const teacherCount = await prisma.user.count({ where: { role: 'TEACHER' } });
  console.log('Teacher count:', teacherCount);

  const teachers = await prisma.user.findMany({
    where: { role: 'TEACHER' },
    select: { id: true, name: true, email: true, username: true }
  });
  console.log('Existing Teachers:', teachers);

  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    select: { id: true, name: true, email: true, username: true, createdAt: true },
    take: 5
  });
  console.log('Sample Students:', students);

  await prisma.$disconnect();
}

inspect().catch(err => {
  console.error(err);
  process.exit(1);
});
