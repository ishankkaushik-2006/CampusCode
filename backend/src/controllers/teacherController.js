const prisma = require('../lib/prisma');

/**
 * Format relative time (e.g. "5 mins ago", "2 hours ago", "Yesterday", "Oct 12, 2026")
 */
function formatRelativeTime(date) {
  if (!date) return 'Recently';
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Map Prisma enum status to UI display label
 */
function mapSubmissionStatus(status) {
  switch (status) {
    case 'ACCEPTED':
      return 'Accepted';
    case 'WRONG_ANSWER':
      return 'Wrong Answer';
    case 'TIME_LIMIT_EXCEEDED':
      return 'Time Limit Exceeded';
    case 'MEMORY_LIMIT_EXCEEDED':
      return 'Memory Limit Exceeded';
    case 'COMPILATION_ERROR':
      return 'Compilation Error';
    case 'RUNTIME_ERROR':
      return 'Runtime Error';
    default:
      return status || 'Pending';
  }
}

const AVATAR_COLORS = ['#22d3ee', '#a78bfa', '#4ade80', '#fb923c', '#f472b6', '#38bdf8', '#e879f9', '#facc15'];

/**
 * Helper to determine if test fixtures should be included based on request and environment.
 * Strict security & safety rule:
 * - In production (NODE_ENV === 'production'), test fixtures are NEVER exposed under any circumstances.
 * - In development/testing environments, authorized access with ?includeTestFixtures=true allows inspection.
 */
function shouldIncludeTestFixtures(req) {
  const isDevOrTest = process.env.NODE_ENV !== 'production';
  return isDevOrTest && (req.query.includeTestFixtures === 'true' || req.query.includeTestFixtures === true);
}

/**
 * Filter condition for Prisma queries targeting User
 */
function getUserTestFilter(includeTestFixtures) {
  if (includeTestFixtures) {
    return {};
  }
  return {
    OR: [
      { bio: null },
      { NOT: { bio: { contains: '"isTestFixture":true' } } }
    ]
  };
}

/**
 * GET /api/teacher/stats
 * Real database-backed statistics for the teacher
 */
async function getTeacherStats(req, res, next) {
  try {
    const includeTest = shouldIncludeTestFixtures(req);
    const userTestFilter = getUserTestFilter(includeTest);
    const studentWhere = { role: 'STUDENT', ...userTestFilter };
    const submissionWhere = includeTest ? {} : { User: userTestFilter };

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalStudents,
      newStudentsThisMonth,
      totalSubmissions,
      submissionsThisWeek,
      acceptedSubmissions,
      problemsCreated,
      totalProblemsInLibrary,
      activeContests,
      activeStudentsRaw
    ] = await Promise.all([
      prisma.user.count({ where: studentWhere }),
      prisma.user.count({ where: { ...studentWhere, createdAt: { gte: startOfMonth } } }),
      prisma.submission.count({ where: submissionWhere }),
      prisma.submission.count({ where: { ...submissionWhere, createdAt: { gte: sevenDaysAgo } } }),
      prisma.submission.count({ where: { ...submissionWhere, status: 'ACCEPTED' } }),
      prisma.problem.count({ where: { createdById: req.user.id } }),
      prisma.problem.count({ where: { isPublished: true } }),
      prisma.contest.count({ where: { status: { in: ['ONGOING', 'UPCOMING'] } } }),
      prisma.submission.findMany({
        where: {
          User: studentWhere,
          createdAt: { gte: thirtyDaysAgo }
        },
        select: { userId: true },
        distinct: ['userId']
      })
    ]);

    const activeStudents = activeStudentsRaw.length;
    const overallAcceptanceRate = totalSubmissions > 0
      ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(1) + '%'
      : '0%';

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalStudents,
          activeStudents,
          newStudentsThisMonth,
          problemsCreated: problemsCreated > 0 ? problemsCreated : totalProblemsInLibrary,
          totalProblemsInLibrary,
          totalSubmissions,
          submissionsThisWeek,
          acceptedSubmissions,
          overallAcceptanceRate,
          activeContests
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/students
 * Real registered students list from PostgreSQL
 */
async function getTeacherStudents(req, res, next) {
  try {
    const includeTest = shouldIncludeTestFixtures(req);
    const userTestFilter = getUserTestFilter(includeTest);

    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        ...userTestFilter
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        createdAt: true,
        bio: true,
        UserProgress: {
          select: {
            totalSolved: true,
            rating: true,
            easySolved: true,
            mediumSolved: true,
            hardSolved: true
          }
        },
        Submission: {
          select: {
            id: true,
            status: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = students.map((std, idx) => {
      const totalSubs = std.Submission.length;
      const acceptedSubs = std.Submission.filter(s => s.status === 'ACCEPTED').length;
      const accuracyRate = totalSubs > 0
        ? ((acceptedSubs / totalSubs) * 100).toFixed(1) + '%'
        : '—';

      const lastSub = std.Submission[0];
      const lastActive = lastSub ? formatRelativeTime(lastSub.createdAt) : formatRelativeTime(std.createdAt);

      let department = 'Computer Science';
      let college = 'CampusCode Institute';
      if (std.bio) {
        try {
          if (std.bio.startsWith('{')) {
            const parsed = JSON.parse(std.bio);
            if (parsed.department) department = parsed.department;
            if (parsed.college) college = parsed.college;
          }
        } catch (e) {}
      }

      return {
        id: std.id,
        name: std.name || std.username || 'Student',
        email: std.email,
        username: std.username,
        department,
        college,
        problemsSolved: std.UserProgress?.totalSolved || 0,
        totalSubmissions: totalSubs,
        accuracyRate,
        contestRating: std.UserProgress?.rating || 1200,
        lastActive,
        joinedDate: new Date(std.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length]
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        students: formatted,
        total: formatted.length
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/submissions
 * Real submissions made by students from PostgreSQL
 */
async function getTeacherSubmissions(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const skip = (page - 1) * limit;
    const { status, search } = req.query;

    const includeTest = shouldIncludeTestFixtures(req);
    const userTestFilter = getUserTestFilter(includeTest);

    const where = {};
    if (!includeTest) {
      where.User = userTestFilter;
    }

    if (status && status !== 'All') {
      const upper = String(status).toUpperCase().replace(/\s+/g, '_');
      where.status = upper;
    }

    if (search && String(search).trim() !== '') {
      const q = String(search).trim();
      const searchConditions = [
        { User: { name: { contains: q, mode: 'insensitive' } } },
        { User: { username: { contains: q, mode: 'insensitive' } } },
        { User: { email: { contains: q, mode: 'insensitive' } } },
        { Problem: { title: { contains: q, mode: 'insensitive' } } }
      ];

      if (where.User) {
        where.AND = [
          { User: where.User },
          { OR: searchConditions }
        ];
        delete where.User;
      } else {
        where.OR = searchConditions;
      }
    }

    const [total, submissions] = await Promise.all([
      prisma.submission.count({ where }),
      prisma.submission.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          User: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true
            }
          },
          Problem: {
            select: {
              id: true,
              title: true,
              slug: true,
              difficulty: true
            }
          }
        }
      })
    ]);

    const formatted = submissions.map((sub) => ({
      id: sub.id,
      studentName: sub.User?.name || sub.User?.username || 'Student',
      studentEmail: sub.User?.email || '',
      studentUsername: sub.User?.username || '',
      problemTitle: sub.Problem?.title || 'Unknown Problem',
      problemSlug: sub.Problem?.slug || '',
      problemDifficulty: sub.Problem?.difficulty || 'EASY',
      language: sub.language,
      code: sub.sourceCode || '',
      status: mapSubmissionStatus(sub.status),
      statusCode: sub.status,
      testCasesPassed: `${sub.passedTestCases}/${sub.totalTestCases}`,
      executionTime: sub.runtime ? `${sub.runtime} ms` : '—',
      memory: sub.memory ? `${(sub.memory / 1024).toFixed(1)} MB` : '—',
      submittedAt: formatRelativeTime(sub.createdAt),
      createdAt: sub.createdAt
    }));

    return res.status(200).json({
      success: true,
      data: {
        submissions: formatted,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/dashboard
 * Aggregated dashboard payload: stats, recent submissions, and top performers
 */
async function getTeacherDashboard(req, res, next) {
  try {
    const includeTest = shouldIncludeTestFixtures(req);
    const userTestFilter = getUserTestFilter(includeTest);
    const studentWhere = { role: 'STUDENT', ...userTestFilter };
    const submissionWhere = includeTest ? {} : { User: userTestFilter };

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalStudents,
      newStudentsThisMonth,
      totalSubmissions,
      submissionsThisWeek,
      acceptedSubmissions,
      problemsCreated,
      totalProblemsInLibrary,
      activeContests,
      activeStudentsRaw,
      recentSubmissionsRaw,
      topStudentsRaw
    ] = await Promise.all([
      prisma.user.count({ where: studentWhere }),
      prisma.user.count({ where: { ...studentWhere, createdAt: { gte: startOfMonth } } }),
      prisma.submission.count({ where: submissionWhere }),
      prisma.submission.count({ where: { ...submissionWhere, createdAt: { gte: sevenDaysAgo } } }),
      prisma.submission.count({ where: { ...submissionWhere, status: 'ACCEPTED' } }),
      prisma.problem.count({ where: { createdById: req.user.id } }),
      prisma.problem.count({ where: { isPublished: true } }),
      prisma.contest.count({ where: { status: { in: ['ONGOING', 'UPCOMING'] } } }),
      prisma.submission.findMany({
        where: {
          User: studentWhere,
          createdAt: { gte: thirtyDaysAgo }
        },
        select: { userId: true },
        distinct: ['userId']
      }),
      prisma.submission.findMany({
        where: submissionWhere,
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          User: {
            select: { id: true, name: true, username: true, email: true }
          },
          Problem: {
            select: { id: true, title: true, slug: true, difficulty: true }
          }
        }
      }),
      prisma.user.findMany({
        where: studentWhere,
        take: 6,
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          bio: true,
          UserProgress: {
            select: { totalSolved: true, rating: true }
          }
        },
        orderBy: [
          { UserProgress: { totalSolved: 'desc' } },
          { createdAt: 'asc' }
        ]
      })
    ]);

    const activeStudents = activeStudentsRaw.length;
    const overallAcceptanceRate = totalSubmissions > 0
      ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(1) + '%'
      : '0%';

    const recentSubmissions = recentSubmissionsRaw.map((sub) => ({
      id: sub.id,
      studentName: sub.User?.name || sub.User?.username || 'Student',
      studentEmail: sub.User?.email || '',
      problemTitle: sub.Problem?.title || 'Unknown Problem',
      language: sub.language,
      status: mapSubmissionStatus(sub.status),
      statusCode: sub.status,
      submittedAt: formatRelativeTime(sub.createdAt)
    }));

    const topPerformers = topStudentsRaw.map((std, idx) => {
      let department = 'CSE';
      if (std.bio) {
        try {
          if (std.bio.startsWith('{')) {
            const parsed = JSON.parse(std.bio);
            if (parsed.department) department = parsed.department;
          }
        } catch (e) {}
      }

      return {
        id: std.id,
        name: std.name || std.username || 'Student',
        email: std.email,
        department,
        problemsSolved: std.UserProgress?.totalSolved || 0,
        contestRating: std.UserProgress?.rating || 1200,
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length]
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalStudents,
          activeStudents,
          newStudentsThisMonth,
          problemsCreated: problemsCreated > 0 ? problemsCreated : totalProblemsInLibrary,
          totalProblemsInLibrary,
          totalSubmissions,
          submissionsThisWeek,
          acceptedSubmissions,
          overallAcceptanceRate,
          activeContests
        },
        recentSubmissions,
        topPerformers
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/analytics
 * Real analytics metrics derived from database records
 */
async function getTeacherAnalytics(req, res, next) {
  try {
    const includeTest = shouldIncludeTestFixtures(req);
    const userTestFilter = getUserTestFilter(includeTest);
    const studentWhere = { role: 'STUDENT', ...userTestFilter };
    const submissionWhere = includeTest ? {} : { User: userTestFilter };

    const [
      totalStudents,
      totalSubmissions,
      statusGroups,
      submissionsByMonthRaw,
      problems
    ] = await Promise.all([
      prisma.user.count({ where: studentWhere }),
      prisma.submission.count({ where: submissionWhere }),
      prisma.submission.groupBy({
        by: ['status'],
        where: submissionWhere,
        _count: { id: true }
      }),
      prisma.submission.findMany({
        where: submissionWhere,
        select: { createdAt: true },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.problem.findMany({
        where: { isPublished: true },
        select: {
          id: true,
          title: true,
          difficulty: true,
          Submission: {
            where: submissionWhere,
            select: { id: true, status: true, userId: true }
          }
        }
      })
    ]);

    // Status breakdown
    const statusBreakdown = {
      accepted: 0,
      wrongAnswer: 0,
      timeLimitExceeded: 0,
      compilationError: 0,
      runtimeError: 0
    };

    for (const g of statusGroups) {
      if (g.status === 'ACCEPTED') statusBreakdown.accepted += g._count.id;
      else if (g.status === 'WRONG_ANSWER') statusBreakdown.wrongAnswer += g._count.id;
      else if (g.status === 'TIME_LIMIT_EXCEEDED') statusBreakdown.timeLimitExceeded += g._count.id;
      else if (g.status === 'COMPILATION_ERROR') statusBreakdown.compilationError += g._count.id;
      else if (g.status === 'RUNTIME_ERROR') statusBreakdown.runtimeError += g._count.id;
    }

    const overallAcceptanceRate = totalSubmissions > 0
      ? ((statusBreakdown.accepted / totalSubmissions) * 100).toFixed(1) + '%'
      : '0%';

    const avgSubmissionsPerStudent = totalStudents > 0
      ? (totalSubmissions / totalStudents).toFixed(1)
      : '0';

    const statusItems = [
      {
        status: 'Accepted',
        count: statusBreakdown.accepted,
        percentage: totalSubmissions > 0 ? Math.round((statusBreakdown.accepted / totalSubmissions) * 100) : 0,
        color: '#4ade80'
      },
      {
        status: 'Wrong Answer',
        count: statusBreakdown.wrongAnswer,
        percentage: totalSubmissions > 0 ? Math.round((statusBreakdown.wrongAnswer / totalSubmissions) * 100) : 0,
        color: '#f87171'
      },
      {
        status: 'Time Limit Exceeded',
        count: statusBreakdown.timeLimitExceeded,
        percentage: totalSubmissions > 0 ? Math.round((statusBreakdown.timeLimitExceeded / totalSubmissions) * 100) : 0,
        color: '#fbbf24'
      },
      {
        status: 'Compilation Error',
        count: statusBreakdown.compilationError,
        percentage: totalSubmissions > 0 ? Math.round((statusBreakdown.compilationError / totalSubmissions) * 100) : 0,
        color: '#fb923c'
      },
      {
        status: 'Runtime Error',
        count: statusBreakdown.runtimeError,
        percentage: totalSubmissions > 0 ? Math.round((statusBreakdown.runtimeError / totalSubmissions) * 100) : 0,
        color: '#f43f5e'
      }
    ];

    // Monthly submission counts (last 6 months)
    const monthCounts = new Map();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize current + previous 5 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = months[d.getMonth()];
      monthCounts.set(key, 0);
    }

    for (const sub of submissionsByMonthRaw) {
      const key = months[new Date(sub.createdAt).getMonth()];
      if (monthCounts.has(key)) {
        monthCounts.set(key, monthCounts.get(key) + 1);
      }
    }

    const monthlySubmissions = Array.from(monthCounts.entries()).map(([month, count]) => ({
      month,
      count
    }));

    // Find problem with lowest acceptance rate (min 1 submission)
    let hardestProblem = null;
    let lowestRate = 101;

    for (const p of problems) {
      if (p.Submission.length > 0) {
        const acc = p.Submission.filter(s => s.status === 'ACCEPTED').length;
        const rate = (acc / p.Submission.length) * 100;
        if (rate < lowestRate) {
          lowestRate = rate;
          hardestProblem = {
            title: p.title,
            acceptanceRate: rate.toFixed(1) + '%',
            difficulty: p.difficulty
          };
        }
      }
    }

    // Top solved problems
    const solvedStats = problems.map(p => {
      const acceptedSubs = p.Submission.filter(s => s.status === 'ACCEPTED');
      const uniqueSolvers = new Set(acceptedSubs.map(s => s.userId)).size;
      const totalSubs = p.Submission.length;
      const rate = totalSubs > 0 ? ((acceptedSubs.length / totalSubs) * 100).toFixed(1) + '%' : '0%';
      return {
        title: p.title,
        count: uniqueSolvers,
        rate,
        totalSubs,
        engagement: uniqueSolvers >= 2 ? '🔥 High Engagement' : '⭐ Standard'
      };
    });

    solvedStats.sort((a, b) => b.count - a.count || b.totalSubs - a.totalSubs);
    const topSolvedProblems = solvedStats.slice(0, 5);

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalSubmissions,
        avgSubmissionsPerStudent,
        overallAcceptanceRate,
        hardestProblem: hardestProblem || { title: 'None yet', acceptanceRate: '0%', difficulty: 'EASY' },
        statusBreakdown: statusItems,
        monthlySubmissions,
        topSolvedProblems
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/profile
 * Get authenticated teacher profile with metadata
 */
async function getTeacherProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
        bio: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }

    let meta = {
      college: 'CampusCode Faculty',
      department: 'Computer Science & Engineering',
      employeeId: `EMP-${user.id.substring(0, 6).toUpperCase()}`,
      phone: ''
    };

    if (user.bio) {
      try {
        if (user.bio.startsWith('{')) {
          const parsed = JSON.parse(user.bio);
          meta = { ...meta, ...parsed };
        }
      } catch (e) {}
    }

    const initials = (user.name || 'Teacher')
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    return res.status(200).json({
      success: true,
      data: {
        profile: {
          id: user.id,
          name: user.name || 'Teacher',
          username: user.username,
          email: user.email,
          role: user.role,
          college: meta.college,
          department: meta.department,
          employeeId: meta.employeeId,
          phone: meta.phone,
          avatar: initials,
          joinedDate: new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/teacher/profile
 * Update authenticated teacher profile
 */
async function updateTeacherProfile(req, res, next) {
  try {
    const { name, college, department, phone } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    let meta = {};
    if (user.bio) {
      try {
        if (user.bio.startsWith('{')) meta = JSON.parse(user.bio);
      } catch (e) {}
    }

    if (college !== undefined) meta.college = String(college).trim();
    if (department !== undefined) meta.department = String(department).trim();
    if (phone !== undefined) meta.phone = String(phone).trim();

    const updateData = {
      updatedAt: new Date()
    };

    if (name !== undefined && String(name).trim() !== '') {
      updateData.name = String(name).trim();
    }

    updateData.bio = JSON.stringify(meta);

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        bio: true,
        createdAt: true
      }
    });

    const initials = (updated.name || 'Teacher')
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    return res.status(200).json({
      success: true,
      message: 'Teacher profile updated successfully',
      data: {
        profile: {
          id: updated.id,
          name: updated.name,
          username: updated.username,
          email: updated.email,
          role: updated.role,
          college: meta.college || 'CampusCode Faculty',
          department: meta.department || 'Computer Science & Engineering',
          employeeId: meta.employeeId || `EMP-${updated.id.substring(0, 6).toUpperCase()}`,
          phone: meta.phone || '',
          avatar: initials,
          joinedDate: new Date(updated.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTeacherStats,
  getTeacherStudents,
  getTeacherSubmissions,
  getTeacherDashboard,
  getTeacherAnalytics,
  getTeacherProfile,
  updateTeacherProfile
};
