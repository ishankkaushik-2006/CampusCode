const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { getProblemMetadata } = require('../services/problemRegistry');
const { validateExecutionConfig, generateStarterCode } = require('../services/dynamicDriverService');

const VALID_DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];

/**
 * Generate a URL-friendly slug from title
 */
function createSlug(title) {
  const baseSlug = String(title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${baseSlug}-${Date.now().toString(36)}`;
}

/**
 * GET /api/problems
 * Paginated list of problems with filtering, search, sorting, and real submission stats
 */
async function getProblems(req, res, next) {
  try {
    let page = parseInt(req.query.page, 10) || 1;
    let limit = parseInt(req.query.limit, 10) || 10;
    const { difficulty, search, topic, status, sortBy, order } = req.query;

    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 50) limit = 50;

    // Optional user authentication from Bearer token
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (e) {
        // Guest user
      }
    }

    // 1. Build base query for published problems
    const where = {
      isPublished: true
    };

    if (difficulty && String(difficulty).toUpperCase() !== 'ALL') {
      const upperDiff = String(difficulty).toUpperCase();
      if (VALID_DIFFICULTIES.includes(upperDiff)) {
        where.difficulty = upperDiff;
      }
    }

    if (search && String(search).trim() !== '') {
      const searchTerm = String(search).trim();
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { slug: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { id: { equals: searchTerm } }
      ];
    }

    // Query published problems
    const problems = await prisma.problem.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        difficulty: true,
        constraints: true,
        examples: true,
        starterCode: true,
        timeLimit: true,
        memoryLimit: true,
        isPublished: true,
        createdById: true,
        createdAt: true,
        updatedAt: true
      }
    });

    // 2. Fetch category, tags, hints, editorial, executionConfig from PostgreSQL columns
    const extraCols = await prisma.$queryRawUnsafe(
      `SELECT "id", "category", "tags", "hints", "editorial", "executionConfig" FROM "Problem"`
    ).catch(() => []);

    const extraMap = new Map();
    for (const ec of extraCols) {
      extraMap.set(ec.id, ec);
    }

    // 3. Query real submission statistics across all problems
    const submissionGroups = await prisma.submission.groupBy({
      by: ['problemId', 'status'],
      _count: { id: true }
    });

    const statsMap = new Map();
    for (const g of submissionGroups) {
      const curr = statsMap.get(g.problemId) || { total: 0, accepted: 0 };
      curr.total += g._count.id;
      if (g.status === 'ACCEPTED') {
        curr.accepted += g._count.id;
      }
      statsMap.set(g.problemId, curr);
    }

    // 4. Query student solved status if authenticated
    const userStatusMap = new Map();
    let userSolvedCount = 0;
    if (userId) {
      const userSubs = await prisma.submission.findMany({
        where: { userId },
        select: { problemId: true, status: true }
      });
      for (const s of userSubs) {
        const prev = userStatusMap.get(s.problemId);
        if (s.status === 'ACCEPTED') {
          userStatusMap.set(s.problemId, 'Solved');
        } else if (prev !== 'Solved') {
          userStatusMap.set(s.problemId, 'Attempted');
        }
      }
      for (const st of userStatusMap.values()) {
        if (st === 'Solved') userSolvedCount++;
      }
    }

    // 5. Enrich problems with real database-backed metadata and metrics
    let enriched = problems.map(p => {
      const ec = extraMap.get(p.id) || {};
      const regMeta = getProblemMetadata(p.slug || p.id);

      const category = ec.category || (regMeta && regMeta.category) || 'Algorithms';
      const tags = (ec.tags && ec.tags.length > 0) ? ec.tags : ((regMeta && regMeta.tags) || ['DSA']);
      const hints = (ec.hints && ec.hints.length > 0) ? ec.hints : ((regMeta && regMeta.hints) || []);
      const editorial = ec.editorial || (regMeta && regMeta.editorial) || null;
      const executionConfig = ec.executionConfig || null;

      const stat = statsMap.get(p.id) || { total: 0, accepted: 0 };
      const acceptanceRate = stat.total > 0 ? ((stat.accepted / stat.total) * 100).toFixed(1) + '%' : '—';
      const acceptanceNumeric = stat.total > 0 ? (stat.accepted / stat.total) * 100 : 0;
      const solvedStatus = userId ? (userStatusMap.get(p.id) || 'Unsolved') : 'Unsolved';

      return {
        ...p,
        category,
        tags,
        hints,
        editorial,
        executionConfig,
        acceptance: acceptanceRate,
        acceptanceNumeric,
        submissionsCount: stat.total,
        solvedStatus
      };
    });

    // 6. Filter by topic/category if specified
    if (topic && String(topic).trim().toLowerCase() !== 'all') {
      const topicLower = String(topic).trim().toLowerCase();
      enriched = enriched.filter(p => {
        const catMatch = p.category && p.category.toLowerCase().includes(topicLower);
        const tagMatch = Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase().includes(topicLower));
        const titleMatch = p.title && p.title.toLowerCase().includes(topicLower);
        return catMatch || tagMatch || titleMatch;
      });
    }

    // 7. Filter by solved/unsolved status if specified (for authenticated student)
    if (status && userId && String(status).trim().toLowerCase() !== 'all') {
      const statusUpper = String(status).trim().toUpperCase();
      if (statusUpper === 'SOLVED') {
        enriched = enriched.filter(p => p.solvedStatus === 'Solved');
      } else if (statusUpper === 'UNSOLVED') {
        enriched = enriched.filter(p => p.solvedStatus !== 'Solved');
      }
    }

    // 8. Sorting
    const sortField = String(sortBy || 'createdAt').toLowerCase();
    const isAsc = String(order || '').toLowerCase() === 'asc';

    enriched.sort((a, b) => {
      if (sortField === 'title') {
        return isAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title);
      }
      if (sortField === 'difficulty') {
        const rank = { EASY: 1, MEDIUM: 2, HARD: 3 };
        const diffA = rank[a.difficulty] || 2;
        const diffB = rank[b.difficulty] || 2;
        return isAsc ? diffA - diffB : diffB - diffA;
      }
      if (sortField === 'acceptance') {
        return isAsc ? a.acceptanceNumeric - b.acceptanceNumeric : b.acceptanceNumeric - a.acceptanceNumeric;
      }
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return isAsc ? dateA - dateB : dateB - dateA;
    });

    // 9. Pagination
    const totalFiltered = enriched.length;
    const skip = (page - 1) * limit;
    const paginated = enriched.slice(skip, skip + limit);
    const totalPages = Math.ceil(totalFiltered / limit) || 1;

    // Clean up internal numeric helper before response
    const cleanedProblems = paginated.map(({ acceptanceNumeric, ...rest }) => rest);
    const totalLibraryProblems = problems.length;

    return res.status(200).json({
      success: true,
      data: {
        problems: cleanedProblems,
        pagination: {
          page,
          limit,
          total: totalFiltered,
          totalPages
        },
        stats: {
          totalProblems: totalLibraryProblems,
          userSolvedCount: userId ? userSolvedCount : null
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/problems/:id
 * Retrieve a single problem by ID or slug (strictly hiding hidden test cases for student/public view)
 */
async function getProblemById(req, res, next) {
  try {
    const { id } = req.params;

    const problem = await prisma.problem.findFirst({
      where: {
        OR: [
          { id },
          { slug: id }
        ]
      },
      include: {
        TestCase: {
          where: {
            OR: [
              { isSample: true },
              { isHidden: false }
            ]
          },
          orderBy: { orderIndex: 'asc' }
        },
        User: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Security Defense-in-Depth: Filter and sanitize test cases to guarantee no hidden data exposure
    const safeTestCases = (problem.TestCase || [])
      .filter(tc => !tc.isHidden || tc.isSample)
      .map(tc => {
        if (tc.isHidden) {
          return {
            id: tc.id,
            isSample: tc.isSample,
            isHidden: true,
            orderIndex: tc.orderIndex
          };
        }
        return tc;
      });

    problem.testCases = safeTestCases;
    problem.TestCase = safeTestCases;
    problem.createdBy = problem.User;

    // Fetch extra columns (category, tags, hints, editorial, executionConfig)
    const rawData = await prisma.$queryRawUnsafe(
      `SELECT "category", "tags", "hints", "editorial", "executionConfig" FROM "Problem" WHERE "id" = $1`,
      problem.id
    ).catch(() => []);

    const raw = rawData[0] || {};
    const regMeta = getProblemMetadata(problem.slug || problem.id);

    problem.category = raw.category || (regMeta && regMeta.category) || 'Algorithms';
    problem.tags = (raw.tags && raw.tags.length > 0) ? raw.tags : ((regMeta && regMeta.tags) || ['DSA']);
    problem.hints = (raw.hints && raw.hints.length > 0) ? raw.hints : ((regMeta && regMeta.hints) || []);
    problem.editorial = raw.editorial || (regMeta && regMeta.editorial) || null;
    problem.executionConfig = raw.executionConfig || null;

    // Get real submission statistics for this problem
    const problemSubmissions = await prisma.submission.findMany({
      where: { problemId: problem.id },
      select: { status: true, userId: true }
    });
    const totalSubs = problemSubmissions.length;
    const acceptedSubs = problemSubmissions.filter(s => s.status === 'ACCEPTED').length;
    problem.submissionsCount = totalSubs;
    problem.acceptance = totalSubs > 0 ? ((acceptedSubs / totalSubs) * 100).toFixed(1) + '%' : '—';

    // Optional user status if authenticated
    let currentUserId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        currentUserId = decoded.id;
      } catch (e) {}
    }

    if (currentUserId) {
      const userSubsForProb = problemSubmissions.filter(s => s.userId === currentUserId);
      if (userSubsForProb.some(s => s.status === 'ACCEPTED')) {
        problem.solvedStatus = 'Solved';
      } else if (userSubsForProb.length > 0) {
        problem.solvedStatus = 'Attempted';
      } else {
        problem.solvedStatus = 'Unsolved';
      }
    } else {
      problem.solvedStatus = 'Unsolved';
    }

    return res.status(200).json({
      success: true,
      data: {
        problem
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/problems
 * Create a new problem (TEACHER, ADMIN)
 */
async function createProblem(req, res, next) {
  try {
    let {
      title,
      description,
      difficulty,
      slug,
      constraints,
      examples,
      starterCode,
      timeLimit,
      memoryLimit,
      isPublished,
      category,
      tags,
      hints,
      editorial,
      executionConfig
    } = req.body;

    if (!title || String(title).trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Problem title is required'
      });
    }

    if (!description || String(description).trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Problem description is required'
      });
    }

    if (!difficulty || !VALID_DIFFICULTIES.includes(String(difficulty).toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Valid difficulty (EASY, MEDIUM, HARD) is required'
      });
    }

    const upperDifficulty = String(difficulty).toUpperCase();

    // Validate executionConfig if supplied
    let validatedExecutionConfig = null;
    if (executionConfig) {
      const validation = validateExecutionConfig(executionConfig);
      if (!validation.valid && !validation.isValid) {
        const errorMsg = validation.error || (Array.isArray(validation.errors) ? validation.errors.join('; ') : 'Invalid configuration');
        return res.status(400).json({
          success: false,
          message: `Invalid execution configuration: ${errorMsg}`
        });
      }
      validatedExecutionConfig = validation.config || validation.normalizedConfig;
    }

    // Auto-generate starterCode templates across all 4 languages if executionConfig provided
    if (validatedExecutionConfig) {
      const generatedTemplates = generateStarterCode(validatedExecutionConfig, title);
      starterCode = {
        ...generatedTemplates,
        ...(starterCode || {})
      };
    }

    const problemSlug = slug && String(slug).trim() !== ''
      ? String(slug).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : createSlug(title);

    // Validate unique slug
    const existingSlug = await prisma.problem.findUnique({
      where: { slug: problemSlug }
    });

    const finalSlug = existingSlug ? `${problemSlug}-${Date.now().toString(36)}` : problemSlug;

    const parsedTimeLimit = timeLimit !== undefined ? parseInt(timeLimit, 10) : 1000;
    const parsedMemoryLimit = memoryLimit !== undefined ? parseInt(memoryLimit, 10) : 256;

    if (isNaN(parsedTimeLimit) || parsedTimeLimit <= 0) {
      return res.status(400).json({
        success: false,
        message: 'timeLimit must be a positive integer in milliseconds'
      });
    }

    if (isNaN(parsedMemoryLimit) || parsedMemoryLimit <= 0) {
      return res.status(400).json({
        success: false,
        message: 'memoryLimit must be a positive integer in megabytes'
      });
    }

    const newProblem = await prisma.problem.create({
      data: {
        id: crypto.randomUUID(),
        title: String(title).trim(),
        slug: finalSlug,
        description: String(description).trim(),
        difficulty: upperDifficulty,
        constraints: Array.isArray(constraints) ? constraints : [],
        examples: examples || [],
        starterCode: starterCode || {},
        timeLimit: parsedTimeLimit,
        memoryLimit: parsedMemoryLimit,
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        createdById: req.user.id,
        updatedAt: new Date()
      }
    });

    // Update category, tags, hints, editorial, executionConfig in PostgreSQL
    if (category !== undefined || tags !== undefined || hints !== undefined || editorial !== undefined || validatedExecutionConfig !== null) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Problem" 
         SET "category" = COALESCE($1, "category"),
             "tags" = COALESCE($2, "tags"),
             "hints" = COALESCE($3, "hints"),
             "editorial" = COALESCE($4, "editorial"),
             "executionConfig" = COALESCE($5, "executionConfig")
         WHERE "id" = $6`,
        category !== undefined ? String(category).trim() : null,
        Array.isArray(tags) ? tags : null,
        Array.isArray(hints) ? hints : null,
        editorial !== undefined ? JSON.stringify(editorial) : null,
        validatedExecutionConfig !== null ? JSON.stringify(validatedExecutionConfig) : null,
        newProblem.id
      ).catch(e => console.error('Failed to update extra fields on problem creation:', e.message));
    }

    newProblem.category = category || 'Algorithms';
    newProblem.tags = Array.isArray(tags) ? tags : [];
    newProblem.hints = Array.isArray(hints) ? hints : [];
    newProblem.editorial = editorial || null;
    newProblem.executionConfig = validatedExecutionConfig;

    return res.status(201).json({
      success: true,
      message: 'Problem created successfully',
      data: {
        problem: newProblem
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/problems/:id
 * Update an existing problem (TEACHER, ADMIN)
 */
async function updateProblem(req, res, next) {
  try {
    const { id } = req.params;

    const existingProblem = await prisma.problem.findUnique({
      where: { id }
    });

    if (!existingProblem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Ownership check for TEACHER role
    if (req.user.role === 'TEACHER' && existingProblem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only edit problems created by you'
      });
    }

    const {
      title,
      description,
      difficulty,
      constraints,
      examples,
      starterCode,
      timeLimit,
      memoryLimit,
      isPublished,
      category,
      tags,
      hints,
      editorial,
      executionConfig
    } = req.body;

    let validatedExecutionConfig = undefined;
    if (executionConfig !== undefined) {
      if (executionConfig === null) {
        validatedExecutionConfig = null;
      } else {
        const validation = validateExecutionConfig(executionConfig);
        if (!validation.valid && !validation.isValid) {
          const errorMsg = validation.error || (Array.isArray(validation.errors) ? validation.errors.join('; ') : 'Invalid configuration');
          return res.status(400).json({
            success: false,
            message: `Invalid execution configuration: ${errorMsg}`
          });
        }
        validatedExecutionConfig = validation.config || validation.normalizedConfig;
      }
    }

    const updateData = {
      updatedAt: new Date()
    };

    if (title !== undefined && String(title).trim() !== '') {
      updateData.title = String(title).trim();
    }
    if (description !== undefined && String(description).trim() !== '') {
      updateData.description = String(description).trim();
    }
    if (difficulty !== undefined) {
      const upperDiff = String(difficulty).toUpperCase();
      if (!VALID_DIFFICULTIES.includes(upperDiff)) {
        return res.status(400).json({
          success: false,
          message: 'Valid difficulty (EASY, MEDIUM, HARD) is required'
        });
      }
      updateData.difficulty = upperDiff;
    }
    if (constraints !== undefined) {
      updateData.constraints = Array.isArray(constraints) ? constraints : [];
    }
    if (examples !== undefined) {
      updateData.examples = examples;
    }
    if (starterCode !== undefined) {
      updateData.starterCode = starterCode;
    } else if (validatedExecutionConfig) {
      updateData.starterCode = generateStarterCode(validatedExecutionConfig, title || existingProblem.title);
    }
    if (timeLimit !== undefined) {
      const parsedTime = parseInt(timeLimit, 10);
      if (isNaN(parsedTime) || parsedTime <= 0) {
        return res.status(400).json({
          success: false,
          message: 'timeLimit must be a positive integer'
        });
      }
      updateData.timeLimit = parsedTime;
    }
    if (memoryLimit !== undefined) {
      const parsedMemory = parseInt(memoryLimit, 10);
      if (isNaN(parsedMemory) || parsedMemory <= 0) {
        return res.status(400).json({
          success: false,
          message: 'memoryLimit must be a positive integer'
        });
      }
      updateData.memoryLimit = parsedMemory;
    }
    if (isPublished !== undefined) {
      updateData.isPublished = Boolean(isPublished);
    }

    const updatedProblem = await prisma.problem.update({
      where: { id },
      data: updateData
    });

    // Update category, tags, hints, editorial, executionConfig in PostgreSQL
    if (category !== undefined || tags !== undefined || hints !== undefined || editorial !== undefined || validatedExecutionConfig !== undefined) {
      await prisma.$executeRawUnsafe(
        `UPDATE "Problem" 
         SET "category" = COALESCE($1, "category"),
             "tags" = COALESCE($2, "tags"),
             "hints" = COALESCE($3, "hints"),
             "editorial" = COALESCE($4, "editorial"),
             "executionConfig" = CASE WHEN $5::text IS NOT NULL THEN $5::jsonb ELSE "executionConfig" END
         WHERE "id" = $6`,
        category !== undefined ? String(category).trim() : null,
        Array.isArray(tags) ? tags : null,
        Array.isArray(hints) ? hints : null,
        editorial !== undefined ? JSON.stringify(editorial) : null,
        validatedExecutionConfig !== undefined ? JSON.stringify(validatedExecutionConfig) : null,
        id
      ).catch(e => console.error('Failed to update extra fields on problem update:', e.message));
    }

    updatedProblem.category = category !== undefined ? category : existingProblem.category;
    updatedProblem.tags = tags !== undefined ? tags : existingProblem.tags;
    updatedProblem.hints = hints !== undefined ? hints : existingProblem.hints;
    updatedProblem.editorial = editorial !== undefined ? editorial : existingProblem.editorial;
    updatedProblem.executionConfig = validatedExecutionConfig !== undefined ? validatedExecutionConfig : existingProblem.executionConfig;

    return res.status(200).json({
      success: true,
      message: 'Problem updated successfully',
      data: {
        problem: updatedProblem
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/problems/:id
 * Delete a problem (TEACHER, ADMIN)
 */
async function deleteProblem(req, res, next) {
  try {
    const { id } = req.params;

    const existingProblem = await prisma.problem.findUnique({
      where: { id }
    });

    if (!existingProblem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Ownership check for TEACHER role
    if (req.user.role === 'TEACHER' && existingProblem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only delete problems created by you'
      });
    }

    await prisma.problem.delete({
      where: { id }
    });

    return res.status(200).json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// TEST CASE MANAGEMENT CONTROLLERS
// ==========================================

/**
 * POST /api/problems/:problemId/test-cases
 * Create a new test case for a problem (TEACHER, ADMIN)
 */
async function createTestCase(req, res, next) {
  try {
    const problemId = req.params.problemId || req.params.id;

    const problem = await prisma.problem.findUnique({
      where: { id: problemId }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    if (req.user.role === 'TEACHER' && problem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only manage test cases for problems created by you'
      });
    }

    const { input, expectedOutput, isSample, isHidden, explanation, orderIndex } = req.body;

    if (input === undefined || expectedOutput === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide input and expectedOutput for the test case'
      });
    }

    const testCase = await prisma.testCase.create({
      data: {
        id: crypto.randomUUID(),
        problemId,
        input: String(input),
        expectedOutput: String(expectedOutput),
        isSample: isSample !== undefined ? Boolean(isSample) : false,
        isHidden: isHidden !== undefined ? Boolean(isHidden) : true,
        explanation: explanation ? String(explanation) : null,
        orderIndex: orderIndex !== undefined ? parseInt(orderIndex, 10) : 0,
        updatedAt: new Date()
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Test case created successfully',
      data: {
        testCase
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/problems/:problemId/test-cases
 * Get all test cases for problem management (TEACHER, ADMIN)
 */
async function getTestCases(req, res, next) {
  try {
    const problemId = req.params.problemId || req.params.id;

    const problem = await prisma.problem.findUnique({
      where: { id: problemId }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    if (req.user.role === 'TEACHER' && problem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only view test cases for problems created by you'
      });
    }

    const testCases = await prisma.testCase.findMany({
      where: { problemId },
      orderBy: { orderIndex: 'asc' }
    });

    return res.status(200).json({
      success: true,
      data: {
        testCases
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/problems/:problemId/test-cases/:testCaseId
 * OR PUT /api/test-cases/:id
 * Update an existing test case (TEACHER, ADMIN)
 */
async function updateTestCase(req, res, next) {
  try {
    const testCaseId = req.params.testCaseId || req.params.id;
    let problemId = req.params.problemId;

    const existingTestCase = await prisma.testCase.findUnique({
      where: { id: testCaseId }
    });

    if (!existingTestCase) {
      return res.status(404).json({
        success: false,
        message: 'Test case not found'
      });
    }

    if (problemId && existingTestCase.problemId !== problemId) {
      return res.status(404).json({
        success: false,
        message: 'Test case does not belong to this problem'
      });
    }

    problemId = existingTestCase.problemId;

    const problem = await prisma.problem.findUnique({
      where: { id: problemId }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Associated problem not found'
      });
    }

    if (req.user.role === 'TEACHER' && problem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only manage test cases for problems created by you'
      });
    }

    const { input, expectedOutput, isSample, isHidden, explanation, orderIndex } = req.body;

    const updateData = {
      updatedAt: new Date()
    };
    if (input !== undefined) updateData.input = String(input);
    if (expectedOutput !== undefined) updateData.expectedOutput = String(expectedOutput);
    if (isSample !== undefined) updateData.isSample = Boolean(isSample);
    if (isHidden !== undefined) updateData.isHidden = Boolean(isHidden);
    if (explanation !== undefined) updateData.explanation = explanation ? String(explanation) : null;
    if (orderIndex !== undefined) updateData.orderIndex = parseInt(orderIndex, 10);

    const updatedTestCase = await prisma.testCase.update({
      where: { id: testCaseId },
      data: updateData
    });

    return res.status(200).json({
      success: true,
      message: 'Test case updated successfully',
      data: {
        testCase: updatedTestCase
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/problems/:problemId/test-cases/:testCaseId
 * OR DELETE /api/test-cases/:id
 * Delete a test case (TEACHER, ADMIN)
 */
async function deleteTestCase(req, res, next) {
  try {
    const testCaseId = req.params.testCaseId || req.params.id;
    let problemId = req.params.problemId;

    const existingTestCase = await prisma.testCase.findUnique({
      where: { id: testCaseId }
    });

    if (!existingTestCase) {
      return res.status(404).json({
        success: false,
        message: 'Test case not found'
      });
    }

    if (problemId && existingTestCase.problemId !== problemId) {
      return res.status(404).json({
        success: false,
        message: 'Test case does not belong to this problem'
      });
    }

    problemId = existingTestCase.problemId;

    const problem = await prisma.problem.findUnique({
      where: { id: problemId }
    });

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Associated problem not found'
      });
    }

    if (req.user.role === 'TEACHER' && problem.createdById !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only delete test cases for problems created by you'
      });
    }

    await prisma.testCase.delete({
      where: { id: testCaseId }
    });

    return res.status(200).json({
      success: true,
      message: 'Test case deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/problems/:id/hints
 * Progressive hints for a problem
 */
async function getProblemHints(req, res, next) {
  try {
    const { id } = req.params;
    const problem = await prisma.problem.findFirst({
      where: {
        OR: [{ id }, { slug: id }]
      },
      select: { id: true, slug: true, title: true }
    });

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const rawData = await prisma.$queryRawUnsafe(
      `SELECT "hints" FROM "Problem" WHERE "id" = $1`,
      problem.id
    ).catch(() => []);

    const regMeta = getProblemMetadata(problem.slug || problem.id);
    const hints = (rawData[0] && Array.isArray(rawData[0].hints) && rawData[0].hints.length > 0)
      ? rawData[0].hints
      : ((regMeta && regMeta.hints) || []);

    return res.status(200).json({
      success: true,
      data: {
        problemId: problem.id,
        title: problem.title,
        hints
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/problems/:id/editorial
 * Approach explanation, algorithm steps, complexities, and walkthrough
 */
async function getProblemEditorial(req, res, next) {
  try {
    const { id } = req.params;
    const problem = await prisma.problem.findFirst({
      where: {
        OR: [{ id }, { slug: id }]
      },
      select: { id: true, slug: true, title: true }
    });

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    const rawData = await prisma.$queryRawUnsafe(
      `SELECT "editorial" FROM "Problem" WHERE "id" = $1`,
      problem.id
    ).catch(() => []);

    const regMeta = getProblemMetadata(problem.slug || problem.id);
    const editorial = (rawData[0] && rawData[0].editorial)
      ? rawData[0].editorial
      : ((regMeta && regMeta.editorial) || null);

    return res.status(200).json({
      success: true,
      data: {
        problemId: problem.id,
        title: problem.title,
        editorial
      },
      message: editorial ? 'Editorial retrieved successfully' : 'Editorial is not currently available for this problem.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProblems,
  getProblemById,
  getProblemHints,
  getProblemEditorial,
  createProblem,
  updateProblem,
  deleteProblem,
  createTestCase,
  getTestCases,
  updateTestCase,
  deleteTestCase
};
