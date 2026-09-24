export interface TeacherProfileData {
  id: string
  name: string
  email: string
  college: string
  department: string
  employeeId: string
  phone: string
  avatar: string
}

export interface StudentItem {
  id: string
  name: string
  email: string
  department: string
  problemsSolved: number
  totalSubmissions: number
  accuracyRate: string
  contestRating: number
  lastActive: string
  joinedDate: string
  avatarColor: string
}

export interface TeacherTestCase {
  id: string
  problemId: string
  problemTitle: string
  input: string
  expectedOutput: string
  visibility: 'Public' | 'Hidden'
  createdAt: string
}

export interface TeacherProblem {
  id: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  topic: string
  description: string
  constraints: string
  inputFormat: string
  outputFormat: string
  exampleInput: string
  exampleOutput: string
  explanation: string
  testCasesCount: number
  submissionsCount: number
  acceptanceRate: string
  createdAt: string
}

export interface TeacherContest {
  id: string
  name: string
  description: string
  startDate: string
  startTime: string
  endDate: string
  endTime: string
  duration: string
  problemIds: string[]
  maxParticipants: number
  participantsCount: number
  status: 'Upcoming' | 'Live' | 'Completed' | 'Draft'
  allowLateJoin: boolean
  isPublic: boolean
}

export interface TeacherSubmission {
  id: string
  studentName: string
  studentEmail: string
  problemTitle: string
  language: string
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Compilation Error'
  executionTime: string
  memory: string
  submittedAt: string
  testCasesPassed: string
  code: string
}

export const initialTeacherProfile: TeacherProfileData = {
  id: 'tch-101',
  name: 'Dr. Rajesh Sharma',
  email: 'rajesh.sharma@campuscode.edu',
  college: 'National Institute of Technology',
  department: 'Computer Science & Engineering',
  employeeId: 'EMP-9842',
  phone: '+91 98765 43210',
  avatar: 'RS',
}

export const initialTeacherStats = {
  totalStudents: 248,
  activeStudents: 186,
  problemsCreated: 42,
  totalSubmissions: 3842,
  activeContests: 2,
  overallAcceptanceRate: '68%',
}

export const initialStudents: StudentItem[] = [
  { id: 'std-1', name: 'Alex Rivers', email: 'alex.r@student.edu', department: 'CSE', problemsSolved: 142, totalSubmissions: 189, accuracyRate: '75.1%', contestRating: 1840, lastActive: '10 mins ago', joinedDate: 'Aug 2025', avatarColor: '#22d3ee' },
  { id: 'std-2', name: 'Rohan Sharma', email: 'rohan.s@student.edu', department: 'CSE', problemsSolved: 198, totalSubmissions: 240, accuracyRate: '82.5%', contestRating: 2150, lastActive: '1 hour ago', joinedDate: 'Jul 2025', avatarColor: '#a78bfa' },
  { id: 'std-3', name: 'Priya Verma', email: 'priya.v@student.edu', department: 'IT', problemsSolved: 176, totalSubmissions: 210, accuracyRate: '83.8%', contestRating: 2040, lastActive: '2 hours ago', joinedDate: 'Aug 2025', avatarColor: '#4ade80' },
  { id: 'std-4', name: 'Karan Patel', email: 'karan.p@student.edu', department: 'ECE', problemsSolved: 154, totalSubmissions: 205, accuracyRate: '75.1%', contestRating: 1980, lastActive: 'Yesterday', joinedDate: 'Sep 2025', avatarColor: '#fb923c' },
  { id: 'std-5', name: 'Ananya Gupta', email: 'ananya.g@student.edu', department: 'CSE', problemsSolved: 130, totalSubmissions: 175, accuracyRate: '74.2%', contestRating: 1790, lastActive: '3 hours ago', joinedDate: 'Oct 2025', avatarColor: '#f472b6' },
  { id: 'std-6', name: 'Vikram Singh', email: 'vikram.s@student.edu', department: 'AI & DS', problemsSolved: 95, totalSubmissions: 140, accuracyRate: '67.8%', contestRating: 1620, lastActive: '2 days ago', joinedDate: 'Nov 2025', avatarColor: '#38bdf8' },
  { id: 'std-7', name: 'Neha Reddy', email: 'neha.r@student.edu', department: 'IT', problemsSolved: 112, totalSubmissions: 150, accuracyRate: '74.6%', contestRating: 1710, lastActive: '5 hours ago', joinedDate: 'Sep 2025', avatarColor: '#e879f9' },
]

export const initialProblems: TeacherProblem[] = [
  {
    id: 'prob-1',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
    constraints: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9',
    inputFormat: 'Line 1: Space-separated integers representing nums.\nLine 2: Single integer representing target.',
    outputFormat: 'Two space-separated indices.',
    exampleInput: '2 7 11 15\n9',
    exampleOutput: '0 1',
    explanation: 'nums[0] + nums[1] = 2 + 7 = 9, so return [0, 1].',
    testCasesCount: 5,
    submissionsCount: 1420,
    acceptanceRate: '74.2%',
    createdAt: '2025-09-10',
  },
  {
    id: 'prob-2',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topic: 'Linked List',
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    constraints: '0 <= list length <= 5000\n-5000 <= Node.val <= 5000',
    inputFormat: 'Space-separated node values.',
    outputFormat: 'Reversed space-separated node values.',
    exampleInput: '1 2 3 4 5',
    exampleOutput: '5 4 3 2 1',
    explanation: 'The linked list elements are reversed from left to right.',
    testCasesCount: 4,
    submissionsCount: 980,
    acceptanceRate: '72.4%',
    createdAt: '2025-09-12',
  },
  {
    id: 'prob-3',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    description: 'Find two lines that together with the x-axis form a container, such that the container contains the most water.',
    constraints: 'n == height.length\n2 <= n <= 10^5\n0 <= height[i] <= 10^4',
    inputFormat: 'Space-separated integers height.',
    outputFormat: 'Single integer maximum area.',
    exampleInput: '1 8 6 2 5 4 8 3 7',
    exampleOutput: '49',
    explanation: 'The vertical lines are at indices 1 and 8, width is 7, height is 7, area = 49.',
    testCasesCount: 6,
    submissionsCount: 750,
    acceptanceRate: '54.1%',
    createdAt: '2025-09-15',
  },
  {
    id: 'prob-4',
    title: 'Lowest Common Ancestor of a BST',
    difficulty: 'Medium',
    topic: 'Trees & Graph',
    description: 'Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.',
    constraints: 'Node values are unique.\nNumber of nodes is in range [2, 10^5].',
    inputFormat: 'Line 1: Tree in level order.\nLine 2: Node P.\nLine 3: Node Q.',
    outputFormat: 'LCA node value.',
    exampleInput: '6 2 8 0 4 7 9\n2\n8',
    exampleOutput: '6',
    explanation: 'The LCA of nodes 2 and 8 is 6.',
    testCasesCount: 4,
    submissionsCount: 420,
    acceptanceRate: '61.8%',
    createdAt: '2025-09-18',
  },
  {
    id: 'prob-5',
    title: 'Word Break II',
    difficulty: 'Hard',
    topic: 'Dynamic Programming',
    description: 'Given a string `s` and a dictionary of strings `wordDict`, add spaces in `s` to construct a sentence where each word is a valid dictionary word.',
    constraints: '1 <= s.length <= 20\n1 <= wordDict.length <= 1000',
    inputFormat: 'Line 1: string s.\nLine 2: Space-separated words.',
    outputFormat: 'All valid sentences separated by newlines.',
    exampleInput: 'catsanddog\ncat cats and sand dog',
    exampleOutput: 'cats and dog\ncat sand dog',
    explanation: 'Return all possible valid sentence combinations.',
    testCasesCount: 7,
    submissionsCount: 272,
    acceptanceRate: '38.2%',
    createdAt: '2025-09-20',
  },
]

export const initialTestCases: TeacherTestCase[] = [
  { id: 'tc-1', problemId: 'prob-1', problemTitle: 'Two Sum', input: '2 7 11 15\n9', expectedOutput: '0 1', visibility: 'Public', createdAt: '2025-09-10' },
  { id: 'tc-2', problemId: 'prob-1', problemTitle: 'Two Sum', input: '3 2 4\n6', expectedOutput: '1 2', visibility: 'Public', createdAt: '2025-09-10' },
  { id: 'tc-3', problemId: 'prob-1', problemTitle: 'Two Sum', input: '3 3\n6', expectedOutput: '0 1', visibility: 'Hidden', createdAt: '2025-09-10' },
  { id: 'tc-4', problemId: 'prob-1', problemTitle: 'Two Sum', input: '-1 -2 -3 -4 -5\n-8', expectedOutput: '2 4', visibility: 'Hidden', createdAt: '2025-09-10' },
  { id: 'tc-5', problemId: 'prob-2', problemTitle: 'Reverse Linked List', input: '1 2 3 4 5', expectedOutput: '5 4 3 2 1', visibility: 'Public', createdAt: '2025-09-12' },
  { id: 'tc-6', problemId: 'prob-2', problemTitle: 'Reverse Linked List', input: '1 2', expectedOutput: '2 1', visibility: 'Hidden', createdAt: '2025-09-12' },
  { id: 'tc-7', problemId: 'prob-3', problemTitle: 'Container With Most Water', input: '1 8 6 2 5 4 8 3 7', expectedOutput: '49', visibility: 'Public', createdAt: '2025-09-15' },
  { id: 'tc-8', problemId: 'prob-3', problemTitle: 'Container With Most Water', input: '1 1', expectedOutput: '1', visibility: 'Hidden', createdAt: '2025-09-15' },
]

export const initialContests: TeacherContest[] = [
  {
    id: 'cnt-1',
    name: 'Weekly Coding Contest #42',
    description: 'Official department weekly challenge covering Arrays, Hashing, and Trees.',
    startDate: '2026-09-24',
    startTime: '18:00',
    endDate: '2026-09-24',
    endTime: '20:00',
    duration: '2 Hours',
    problemIds: ['prob-1', 'prob-3', 'prob-4'],
    maxParticipants: 300,
    participantsCount: 184,
    status: 'Live',
    allowLateJoin: true,
    isPublic: true,
  },
  {
    id: 'cnt-2',
    name: 'DSA Mid-Semester Practice League',
    description: 'Comprehensive 4-hour assessment for 2nd and 3rd year CSE students.',
    startDate: '2026-09-28',
    startTime: '10:00',
    endDate: '2026-09-28',
    endTime: '14:00',
    duration: '4 Hours',
    problemIds: ['prob-2', 'prob-3', 'prob-5'],
    maxParticipants: 500,
    participantsCount: 96,
    status: 'Upcoming',
    allowLateJoin: false,
    isPublic: true,
  },
  {
    id: 'cnt-3',
    name: 'Dynamic Programming Masterclass Contest',
    description: 'Advanced contest focusing on knapsack, LCS, and grid DP problems.',
    startDate: '2026-09-15',
    startTime: '14:00',
    endDate: '2026-09-15',
    endTime: '17:00',
    duration: '3 Hours',
    problemIds: ['prob-5'],
    maxParticipants: 200,
    participantsCount: 142,
    status: 'Completed',
    allowLateJoin: true,
    isPublic: true,
  },
]

export const initialSubmissions: TeacherSubmission[] = [
  {
    id: 'sub-101',
    studentName: 'Alex Rivers',
    studentEmail: 'alex.r@student.edu',
    problemTitle: 'Two Sum',
    language: 'C++ 17',
    status: 'Accepted',
    executionTime: '4ms',
    memory: '10.2MB',
    submittedAt: '10 mins ago',
    testCasesPassed: '5 / 5',
    code: `#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        unordered_map<int, int> mp;\n        for(int i=0; i<nums.size(); i++) {\n            if(mp.count(target - nums[i])) return {mp[target - nums[i]], i};\n            mp[nums[i]] = i;\n        }\n        return {};\n    }\n};`,
  },
  {
    id: 'sub-102',
    studentName: 'Rohan Sharma',
    studentEmail: 'rohan.s@student.edu',
    problemTitle: 'Container With Most Water',
    language: 'Python 3',
    status: 'Accepted',
    executionTime: '48ms',
    memory: '18.4MB',
    submittedAt: '45 mins ago',
    testCasesPassed: '6 / 6',
    code: `class Solution:\n    def maxArea(self, height: list[int]) -> int:\n        left, right = 0, len(height) - 1\n        ans = 0\n        while left < right:\n            ans = max(ans, (right - left) * min(height[left], height[right]))\n            if height[left] < height[right]:\n                left += 1\n            else:\n                right -= 1\n        return ans`,
  },
  {
    id: 'sub-103',
    studentName: 'Priya Verma',
    studentEmail: 'priya.v@student.edu',
    problemTitle: 'Word Break II',
    language: 'Java 21',
    status: 'Time Limit Exceeded',
    executionTime: '2000ms',
    memory: '42.1MB',
    submittedAt: '2 hours ago',
    testCasesPassed: '4 / 7',
    code: `public class Solution {\n    public List<String> wordBreak(String s, List<String> wordDict) {\n        // Recursion without memoization causing TLE\n        return backtrack(s, wordDict, 0);\n    }\n}`,
  },
  {
    id: 'sub-104',
    studentName: 'Karan Patel',
    studentEmail: 'karan.p@student.edu',
    problemTitle: 'Reverse Linked List',
    language: 'C++ 17',
    status: 'Compilation Error',
    executionTime: '—',
    memory: '—',
    submittedAt: '3 hours ago',
    testCasesPassed: '0 / 4',
    code: `ListNode* reverseList(ListNode* head) {\n    ListNode* prev = nullptr;\n    ListNode* curr = head;\n    while(curr) {\n        ListNode* next = curr->next // Missing semicolon\n        curr->next = prev;\n        prev = curr;\n        curr = next;\n    }\n    return prev;\n}`,
  },
  {
    id: 'sub-105',
    studentName: 'Ananya Gupta',
    studentEmail: 'ananya.g@student.edu',
    problemTitle: 'Two Sum',
    language: 'Python 3',
    status: 'Wrong Answer',
    executionTime: '32ms',
    memory: '14.8MB',
    submittedAt: '5 hours ago',
    testCasesPassed: '2 / 5',
    code: `def twoSum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i, len(nums)): # Bug: j starts at i instead of i+1\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []`,
  },
]

export const initialAnalytics = {
  monthlySubmissions: [
    { month: 'May', count: 1800 },
    { month: 'Jun', count: 2400 },
    { month: 'Jul', count: 3100 },
    { month: 'Aug', count: 3500 },
    { month: 'Sep', count: 3842 },
  ],
  difficultyDistribution: [
    { label: 'Easy', count: 18, color: 'var(--green)' },
    { label: 'Medium', count: 18, color: 'var(--orange)' },
    { label: 'Hard', count: 6, color: 'var(--pink)' },
  ],
  statusBreakdown: [
    { status: 'Accepted', percentage: 68, color: 'var(--green)' },
    { status: 'Wrong Answer', percentage: 18, color: 'var(--red)' },
    { status: 'Time Limit Exceeded', percentage: 9, color: 'var(--orange)' },
    { status: 'Compilation Error', percentage: 5, color: 'var(--pink)' },
  ],
  topSolvedProblems: [
    { title: 'Two Sum', count: 240, rate: '74.2%' },
    { title: 'Reverse Linked List', count: 198, rate: '72.4%' },
    { title: 'Container With Most Water', count: 154, rate: '54.1%' },
    { title: 'Lowest Common Ancestor', count: 110, rate: '61.8%' },
  ],
}
