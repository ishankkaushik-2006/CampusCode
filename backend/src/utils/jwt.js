const jwt = require('jsonwebtoken');

/**
 * Ensures JWT_SECRET is present in environment variables.
 * Throws a clear configuration error if JWT_SECRET is missing.
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is missing. Please configure JWT_SECRET in environment variables or backend/.env file.');
  }
  return secret;
}

/**
 * Signs a JWT token with user payload claims (id, email, username, role).
 * Does NOT put password or passwordHash into the token.
 * @param {Object} payload - User claims ({ id, email, username, role })
 * @returns {string} Signed JWT token
 */
function signToken(payload) {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const safePayload = {
    id: payload.id,
    email: payload.email,
    username: payload.username,
    role: payload.role
  };

  return jwt.sign(safePayload, secret, { expiresIn });
}

/**
 * Verifies a JWT token and returns the decoded payload.
 * Throws an error if token is invalid or expired.
 * @param {string} token - JWT token string
 * @returns {Object} Decoded payload claims
 */
function verifyToken(token) {
  const secret = getJwtSecret();
  return jwt.verify(token, secret);
}

module.exports = {
  signToken,
  generateToken: signToken,
  verifyToken
};
