const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { testDatabaseConnection } = require('./lib/prisma');
const authRoutes = require('./routes/authRoutes');
const problemRoutes = require('./routes/problemRoutes');
const testCaseRoutes = require('./routes/testCaseRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const teacherRoutes = require('./routes/teacherRoutes');

const app = express();

// Security and middleware setup
app.use(helmet());

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:8443',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:8443',
];
if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(',').forEach((url) => {
    const trimmed = url.trim();
    if (trimmed && !allowedOrigins.includes(trimmed)) {
      allowedOrigins.push(trimmed);
    }
  });
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint with Prisma PostgreSQL status verification
app.get('/api/health', async (req, res) => {
  const isDbConnected = await testDatabaseConnection();
  if (isDbConnected) {
    return res.status(200).json({
      success: true,
      server: 'ok',
      database: 'connected'
    });
  }
  return res.status(500).json({
    success: false,
    server: 'ok',
    database: 'disconnected'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/test-cases', testCaseRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/teacher', teacherRoutes);

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Central Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  let safeMessage = err.message || 'Internal Server Error';
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    safeMessage = 'Internal Server Error';
  } else if (/postgres(?:ql)?:\/\/|password|jwt_secret/i.test(safeMessage)) {
    safeMessage = 'An internal system error occurred. Details have been logged securely.';
  }
  res.status(statusCode).json({
    success: false,
    message: safeMessage
  });
});

module.exports = app;
