const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { signToken } = require('../utils/jwt');

// Email validation helper regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Format user response object: strips passwordHash and attaches parsed profile metadata
 */
function formatUserResponse(user) {
  if (!user) return null;
  const safeUser = { ...user };
  delete safeUser.passwordHash;

  if (safeUser.UserProgress) {
    safeUser.progress = safeUser.UserProgress;
  }

  let meta = {};
  if (safeUser.bio) {
    try {
      if (typeof safeUser.bio === 'string' && safeUser.bio.startsWith('{')) {
        meta = JSON.parse(safeUser.bio);
      } else if (typeof safeUser.bio === 'object') {
        meta = safeUser.bio;
      }
    } catch (e) {}
  }

  safeUser.college = meta.college || (safeUser.role === 'TEACHER' ? 'CampusCode Faculty' : '');
  safeUser.department = meta.department || (safeUser.role === 'TEACHER' ? 'Computer Science & Engineering' : '');
  safeUser.employeeId = meta.employeeId || (safeUser.role === 'TEACHER' ? `EMP-${safeUser.id.substring(0, 6).toUpperCase()}` : '');
  safeUser.phone = meta.phone || '';

  return safeUser;
}

/**
 * Register a new user
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    let { email, username, password, name, role, college, department, teacherId, employeeId, phone, bio } = req.body;

    // 1. Validate required fields (email, password, name)
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and name'
      });
    }

    // 2. Sanitize & normalize inputs
    email = String(email).trim().toLowerCase();
    name = String(name).trim();
    password = String(password);

    if (!email || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email and name cannot be empty'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Auto-generate username if not explicitly supplied
    if (!username || String(username).trim() === '') {
      const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '');
      username = `${emailPrefix}_${Date.now().toString(36)}`;
    } else {
      username = String(username).trim();
    }

    // 3. Role Security Checks
    if (!role) {
      role = 'STUDENT';
    } else {
      role = String(role).trim().toUpperCase();
      if (role === 'ADMIN') {
        return res.status(400).json({
          success: false,
          message: 'Admin role registration is not allowed through public registration'
        });
      }
      if (!['STUDENT', 'TEACHER'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user role specified. Allowed roles: STUDENT, TEACHER'
        });
      }
    }

    // 4. Check for duplicates (email or username) with case-insensitive matching
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: 'insensitive' } },
          { username: { equals: username, mode: 'insensitive' } }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.email.toLowerCase() === email.toLowerCase()) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists. Please log in.'
        });
      }
      return res.status(400).json({
        success: false,
        message: 'A user with this username already exists'
      });
    }

    // 5. Hash password with bcryptjs
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Prepare profile metadata if provided (e.g. for TEACHER accounts)
    const meta = {};
    if (college) meta.college = String(college).trim();
    if (department) meta.department = String(department).trim();
    if (teacherId || employeeId) meta.employeeId = String(teacherId || employeeId).trim();
    if (phone) meta.phone = String(phone).trim();
    if (bio && typeof bio === 'object') {
      Object.assign(meta, bio);
    }
    const bioString = Object.keys(meta).length > 0
      ? JSON.stringify(meta)
      : (typeof bio === 'string' && bio.trim() ? bio.trim() : null);

    // 6. Prisma Transaction: Create User & initial UserProgress
    const newUser = await prisma.$transaction(async (tx) => {
      const userId = crypto.randomUUID();
      const now = new Date();

      const user = await tx.user.create({
        data: {
          id: userId,
          email,
          username,
          passwordHash,
          name,
          role,
          bio: bioString,
          updatedAt: now
        }
      });

      const progress = await tx.userProgress.create({
        data: {
          id: crypto.randomUUID(),
          userId: user.id,
          rating: 1200,
          totalSolved: 0,
          easySolved: 0,
          mediumSolved: 0,
          hardSolved: 0,
          updatedAt: now
        }
      });

      return {
        ...user,
        UserProgress: progress,
        progress
      };
    });

    // 7. Generate JWT token
    const token = signToken({
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      role: newUser.role
    });

    // 8. Format safe user payload
    const userPayload = formatUserResponse(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userPayload,
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Authenticate user & get token
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { identifier, email, username, password, portal } = req.body;

    const loginId = identifier || email || username;

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/username and password'
      });
    }

    const normalizedId = String(loginId).trim().toLowerCase();
    const rawTrimmedId = String(loginId).trim();

    // Safe diagnostic log: lookup attempt (never log passwords or secrets)
    console.log(`[AUTH-LOGIN] Attempt received for identifier: ${normalizedId.includes('@') ? normalizedId.replace(/(?<=^.{2}).(?=.*@)/g, '*') : rawTrimmedId}, portal: ${portal || 'any'}`);

    // Find user prioritizing unique identifiers (email, then username) before non-unique full name
    let user = await prisma.user.findFirst({
      where: { email: { equals: normalizedId, mode: 'insensitive' } },
      include: { UserProgress: true }
    });

    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { username: { equals: rawTrimmedId, mode: 'insensitive' } },
            { username: { equals: normalizedId, mode: 'insensitive' } }
          ]
        },
        include: { UserProgress: true }
      });
    }

    let matchedByNamePasswordVerified = false;
    if (!user) {
      const nameMatches = await prisma.user.findMany({
        where: { name: { equals: rawTrimmedId, mode: 'insensitive' } },
        include: { UserProgress: true }
      });

      if (nameMatches.length === 1) {
        user = nameMatches[0];
      } else if (nameMatches.length > 1) {
        const isAllowedForPortal = (role) => {
          if (portal === 'TEACHER') return role === 'TEACHER' || role === 'ADMIN';
          if (portal === 'STUDENT') return role === 'STUDENT' || role === 'ADMIN';
          return true;
        };
        const portalCandidates = nameMatches.filter((u) => isAllowedForPortal(u.role));
        const otherCandidates = nameMatches.filter((u) => !isAllowedForPortal(u.role));

        for (const candidate of portalCandidates) {
          if (await bcrypt.compare(String(password), candidate.passwordHash)) {
            user = candidate;
            matchedByNamePasswordVerified = true;
            break;
          }
        }

        if (!user) {
          for (const candidate of otherCandidates) {
            if (await bcrypt.compare(String(password), candidate.passwordHash)) {
              user = candidate;
              matchedByNamePasswordVerified = true;
              break;
            }
          }
        }

        if (!user) {
          console.log(`[AUTH-LOGIN] Account lookup matched ${nameMatches.length} accounts by name; password mismatch`);
          return res.status(401).json({
            success: false,
            message: 'Invalid credentials'
          });
        }
      }
    }

    if (!user) {
      console.log(`[AUTH-LOGIN] Account lookup failed: user not found`);
      const notFoundMessage = portal === 'TEACHER'
        ? 'No teacher account found with these credentials. Please create an account first.'
        : portal === 'STUDENT'
        ? 'No student account found with these credentials. Please create an account first.'
        : 'No account found with these credentials. Please create an account first.';
      return res.status(401).json({
        success: false,
        message: notFoundMessage
      });
    }

    console.log(`[AUTH-LOGIN] Account lookup success: userId=${user.id}, role=${user.role}`);

    // Verify password with bcryptjs
    const isMatch = matchedByNamePasswordVerified
      ? true
      : await bcrypt.compare(String(password), user.passwordHash);
    console.log(`[AUTH-LOGIN] Password comparison result: ${isMatch ? 'MATCH' : 'MISMATCH'}`);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Role and Portal Security Enforcement (Backend enforced)
    if (portal === 'TEACHER' && user.role !== 'TEACHER' && user.role !== 'ADMIN') {
      console.log(`[AUTH-LOGIN] Role check failed: student attempted teacher portal login`);
      return res.status(403).json({
        success: false,
        message: 'Access denied: This portal is for teachers only. Students must use the Student Portal.'
      });
    }

    if (portal === 'STUDENT' && user.role !== 'STUDENT' && user.role !== 'ADMIN') {
      console.log(`[AUTH-LOGIN] Role check failed: teacher attempted student portal login`);
      return res.status(403).json({
        success: false,
        message: 'Access denied: This portal is for students only. Teachers must use the Teacher Portal.'
      });
    }

    // Generate JWT token
    const token = signToken({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    });

    const userPayload = formatUserResponse(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userPayload,
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current authenticated user profile
 * GET /api/auth/me
 */
async function getMe(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        UserProgress: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    const userPayload = formatUserResponse(user);

    return res.status(200).json({
      success: true,
      data: {
        user: userPayload
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update current authenticated user profile
 * PUT /api/auth/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { name, bio } = req.body;
    const updateData = { updatedAt: new Date() };

    if (name !== undefined && String(name).trim() !== '') {
      updateData.name = String(name).trim();
    }
    if (bio !== undefined) {
      updateData.bio = typeof bio === 'object' ? JSON.stringify(bio) : String(bio);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      include: {
        UserProgress: true
      }
    });

    const userPayload = formatUserResponse(updatedUser);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: userPayload
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile
};
