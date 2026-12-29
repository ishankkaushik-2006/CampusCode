const { verifyToken } = require('../utils/jwt');

/**
 * Middleware to protect routes requiring authentication
 */
function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing or malformed authentication token'
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication token required'
      });
    }

    const decoded = verifyToken(token);

    if (!decoded || !decoded.id || !decoded.role) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid token payload'
      });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      username: decoded.username,
      role: decoded.role
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication token has expired'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid authentication token'
    });
  }
}

/**
 * Middleware factory to authorize access based on user roles
 * @param {...string} roles - Allowed user roles (e.g. 'ADMIN', 'TEACHER', 'STUDENT')
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Insufficient privileges to perform this action'
      });
    }

    next();
  };
}

module.exports = {
  protect,
  authorize,
  authorizeRoles: authorize
};
