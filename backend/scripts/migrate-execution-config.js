const prisma = require('../src/lib/prisma');

async function migrate() {
  try {
    await prisma.$executeRawUnsafe(`ALTER TABLE "Problem" ADD COLUMN IF NOT EXISTS "executionConfig" JSONB;`);
    console.log('✅ Successfully added executionConfig column to Problem table.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
