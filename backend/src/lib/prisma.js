const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

// Ensure environment variables are loaded if prisma.js is required directly
if (!process.env.DATABASE_URL) {
  require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is missing. Please configure DATABASE_URL in environment variables or backend/.env file.');
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Reusable Prisma Client instance (singleton pattern for development reloads)
const prisma = global.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

/**
 * Development-only database connection test helper
 * Performs a simple query SELECT 1 to verify database connectivity
 */
async function testDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection test failed:', error.message);
    return false;
  }
}

module.exports = prisma;
module.exports.prisma = prisma;
module.exports.testDatabaseConnection = testDatabaseConnection;
