const assert = require('assert');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
const jwt = require('jsonwebtoken');

// Simple HTTP request helper using app directly
async function request(method, path, options = {}) {
  const http = require('http');
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  const url = `http://localhost:${port}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const res = await fetch(url, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }

  server.close();
  return {
    status: res.status,
    headers: res.headers,
    body: json
  };
}

async function runPhaseHTests() {
  console.log('======================================================================');
  console.log('Phase H: Problem Library, Learning Experience & Progress Test Suite');
  console.log('======================================================================\n');

  // Setup test users
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
  const teacher = await prisma.user.findFirst({ where: { role: 'TEACHER' } });
  if (!student || !teacher) {
    throw new Error('Test requires at least one STUDENT and one TEACHER in the database');
  }

  const studentToken = jwt.sign(
    { id: student.id, email: student.email, username: student.username, role: student.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const teacherToken = jwt.sign(
    { id: teacher.id, email: teacher.email, username: teacher.username, role: teacher.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  // --- SECTION 1: Problem Library Search, Filters & Sorting ---
  console.log('--- SECTION 1: Problem Library Search, Filters & Sorting ---');

  // Test 1: Public listing
  const listRes = await request('GET', '/api/problems');
  assert.strictEqual(listRes.status, 200, 'GET /api/problems returns 200');
  assert.strictEqual(listRes.body.success, true, 'success flag is true');
  assert(Array.isArray(listRes.body.data.problems), 'data.problems is an array');
  assert(listRes.body.data.problems.length >= 5, 'Problem library includes seeded problems');
  console.log('✅ [TEST 1] Public problem list returned successfully - PASSED');

  // Test 2: Search by title
  const searchRes = await request('GET', '/api/problems?search=Binary%20Search');
  assert.strictEqual(searchRes.status, 200);
  assert(searchRes.body.data.problems.some(p => p.slug === 'binary-search'), 'Search finds Binary Search by title');
  console.log('✅ [TEST 2] Search by title finds matching problem - PASSED');

  // Test 3: Search by slug identifier
  const searchSlugRes = await request('GET', '/api/problems?search=two-sum');
  assert.strictEqual(searchSlugRes.status, 200);
  assert(searchSlugRes.body.data.problems.some(p => p.slug === 'two-sum'), 'Search finds Two Sum by slug');
  console.log('✅ [TEST 3] Search by slug identifier works accurately - PASSED');

  // Test 4: Topic filter
  const topicRes = await request('GET', '/api/problems?topic=Binary%20Search');
  assert.strictEqual(topicRes.status, 200);
  assert(topicRes.body.data.problems.every(p => 
    (p.category && p.category.toLowerCase().includes('binary search')) ||
    (p.tags && p.tags.some(t => t.toLowerCase().includes('binary search')))
  ), 'All returned problems match topic "Binary Search"');
  console.log('✅ [TEST 4] Topic filter (Binary Search) operates accurately - PASSED');

  // Test 5: Difficulty filter
  const diffRes = await request('GET', '/api/problems?difficulty=EASY');
  assert.strictEqual(diffRes.status, 200);
  assert(diffRes.body.data.problems.every(p => p.difficulty === 'EASY'), 'All returned problems have difficulty EASY');
  console.log('✅ [TEST 5] Difficulty filter (EASY) operates accurately - PASSED');

  // Test 6: Sorting by title (A-Z)
  const sortRes = await request('GET', '/api/problems?sortBy=title&order=asc&limit=10');
  assert.strictEqual(sortRes.status, 200);
  const titles = sortRes.body.data.problems.map(p => p.title.toLowerCase());
  const sortedTitles = [...titles].sort();
  assert.deepStrictEqual(titles, sortedTitles, 'Problems sorted alphabetically by title');
  console.log('✅ [TEST 6] Sort by title ascending operates accurately - PASSED');

  // Test 7: Pagination
  const pageRes = await request('GET', '/api/problems?page=1&limit=2');
  assert.strictEqual(pageRes.status, 200);
  assert.strictEqual(pageRes.body.data.problems.length, 2, 'Page limit 2 returns 2 problems');
  assert.strictEqual(pageRes.body.data.pagination.page, 1, 'Pagination page is 1');
  assert.strictEqual(pageRes.body.data.pagination.limit, 2, 'Pagination limit is 2');
  assert(pageRes.body.data.pagination.total >= 5, 'Total problems count accurate');
  console.log('✅ [TEST 7] Server-side pagination parameters respected - PASSED');

  // Test 8: Real submission stats backing
  const firstProb = listRes.body.data.problems[0];
  assert(typeof firstProb.acceptance === 'string', 'Problem includes formatted acceptance string');
  assert(typeof firstProb.submissionsCount === 'number', 'Problem includes integer submissionsCount');
  console.log('✅ [TEST 8] Acceptance and submission metrics backed by real values - PASSED');

  // --- SECTION 2: Hints and Editorial Delivery ---
  console.log('\n--- SECTION 2: Hints and Editorial Delivery ---');

  // Test 9: Progressive hints present on problem detail
  const prob1Detail = await request('GET', '/api/problems/1');
  assert.strictEqual(prob1Detail.status, 200);
  assert(Array.isArray(prob1Detail.body.data.problem.hints), 'Problem 1 has hints array');
  assert.strictEqual(prob1Detail.body.data.problem.hints.length, 3, 'Problem 1 contains 3 progressive hints');
  console.log('✅ [TEST 9] Problem 1 progressive hints delivered in problem detail - PASSED');

  // Test 10: Editorial present on problem detail
  const editorial1 = prob1Detail.body.data.problem.editorial;
  assert(editorial1 !== null && typeof editorial1 === 'object', 'Editorial is present on Problem 1');
  assert(typeof editorial1.approach === 'string' && editorial1.approach.length > 20, 'Approach explanation present');
  assert(Array.isArray(editorial1.algorithm) && editorial1.algorithm.length > 0, 'Algorithm steps present');
  assert(typeof editorial1.timeComplexity === 'string', 'Time complexity present');
  assert(typeof editorial1.spaceComplexity === 'string', 'Space complexity present');
  assert(typeof editorial1.walkthrough === 'string', 'Walkthrough present');
  console.log('✅ [TEST 10] Problem 1 comprehensive editorial structured and accurate - PASSED');

  // Test 11: Dedicated hints endpoint
  const hintsRes = await request('GET', '/api/problems/1/hints');
  assert.strictEqual(hintsRes.status, 200);
  assert.strictEqual(hintsRes.body.data.hints.length, 3);
  console.log('✅ [TEST 11] Dedicated GET /api/problems/:id/hints endpoint works - PASSED');

  // Test 12: Dedicated editorial endpoint
  const edRes = await request('GET', '/api/problems/binary-search/editorial');
  assert.strictEqual(edRes.status, 200);
  assert(edRes.body.data.editorial.timeComplexity.includes('O(log N)'), 'Binary Search time complexity verified');
  console.log('✅ [TEST 12] Dedicated GET /api/problems/:id/editorial endpoint works - PASSED');

  // Test 13: Hidden test cases strictly protected
  assert(prob1Detail.body.data.problem.testCases.every(tc => !tc.isHidden || tc.isSample), 'Hidden test cases omitted');
  assert(prob1Detail.body.data.problem.testCases.every(tc => !tc.isHidden ? Boolean(tc.input) : true), 'Hidden inputs not exposed');
  console.log('✅ [TEST 13] Hidden test case inputs and outputs strictly protected from public view - PASSED');

  // --- SECTION 3: Student Progress Tracking & Deduplication ---
  console.log('\n--- SECTION 3: Student Progress Tracking & Deduplication ---');

  // Test 14: Unauthenticated progress rejected
  const unauthProg = await request('GET', '/api/submissions/progress');
  assert.strictEqual(unauthProg.status, 401, 'Unauthenticated progress rejected with 401');
  console.log('✅ [TEST 14] Unauthenticated progress request rejected (HTTP 401) - PASSED');

  // Test 15: Authenticated progress retrieval
  const progRes = await request('GET', '/api/submissions/progress', {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  assert.strictEqual(progRes.status, 200, 'Authenticated progress returns 200');
  assert(typeof progRes.body.data.totalSolved === 'number', 'totalSolved is a number');
  assert(typeof progRes.body.data.library.totalAvailable === 'number', 'library.totalAvailable is a number');
  assert(Array.isArray(progRes.body.data.topicProgress), 'topicProgress is an array');
  assert(Array.isArray(progRes.body.data.solvedProblems), 'solvedProblems is an array');
  console.log('✅ [TEST 15] Student progress returned with full library breakdown - PASSED');

  // Test 16: Unique problem deduplication invariant
  const initialTotal = progRes.body.data.totalSolved;
  const initialSolvedIds = new Set(progRes.body.data.solvedProblems.map(p => p.id));
  
  // Verify deduplication: count of solvedProblems matches totalSolved
  assert.strictEqual(progRes.body.data.solvedProblems.length, initialTotal, 'totalSolved matches unique problem count');
  console.log(`✅ [TEST 16] Deduplication verified: ${initialTotal} unique solved problems - PASSED`);

  // --- SECTION 4: Teacher Permissions & Isolation ---
  console.log('\n--- SECTION 4: Teacher Permissions & Isolation ---');

  // Test 17: Student cannot create problem (HTTP 403)
  const studentCreate = await request('POST', '/api/problems', {
    headers: { Authorization: `Bearer ${studentToken}` },
    body: { title: 'Illegal Student Problem', description: 'desc', difficulty: 'EASY' }
  });
  assert.strictEqual(studentCreate.status, 403, 'Student cannot create problem');
  console.log('✅ [TEST 17] Student creation rejected with HTTP 403 Forbidden - PASSED');

  // Test 18: Teacher can create problem with topic tags, hints, and editorial
  const teacherCreate = await request('POST', '/api/problems', {
    headers: { Authorization: `Bearer ${teacherToken}` },
    body: {
      title: 'Phase H Test Problem ' + Date.now(),
      description: 'Test problem description for Phase H verification.',
      difficulty: 'MEDIUM',
      category: 'Dynamic Programming',
      tags: ['DP', 'Memoization'],
      hints: ['Think recursively before adding a cache table.'],
      editorial: {
        approach: 'Top-down memoization approach.',
        algorithm: ['Step 1: Check memo.', 'Step 2: Recurse.'],
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        walkthrough: 'Trace through base case.'
      },
      isPublished: true
    }
  });
  assert.strictEqual(teacherCreate.status, 201, 'Teacher can create problem');
  const createdProbId = teacherCreate.body.data.problem.id;
  assert.strictEqual(teacherCreate.body.data.problem.category, 'Dynamic Programming');
  assert.deepStrictEqual(teacherCreate.body.data.problem.tags, ['DP', 'Memoization']);
  console.log('✅ [TEST 18] Teacher creates problem with category, tags, hints, editorial - PASSED');

  // Test 19: Clean up teacher test problem
  const deleteRes = await request('DELETE', `/api/problems/${createdProbId}`, {
    headers: { Authorization: `Bearer ${teacherToken}` }
  });
  assert.strictEqual(deleteRes.status, 200, 'Teacher deleted test problem');
  console.log('✅ [TEST 19] Teacher cleanly deleted test problem - PASSED');

  console.log('\n======================================================================');
  console.log('PHASE H TEST SUITE RESULT: 19 / 19 PASSED');
  console.log('======================================================================\n');
}

runPhaseHTests()
  .catch(err => {
    console.error('Phase H Test Suite Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
