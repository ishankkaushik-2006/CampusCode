require('dotenv').config();
const app = require('./app');
const { testDatabaseConnection } = require('./lib/prisma');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  const isConnected = await testDatabaseConnection();
  if (isConnected) {
    console.log('Database connection verified successfully.');
  } else {
    console.error('Warning: Database connection failed during server startup.');
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection Error:', err);
  server.close(() => process.exit(1));
});

module.exports = server;
