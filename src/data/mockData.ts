export interface Problem {
  id: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: string
  tags: string[]
  acceptance: string
  submissionsCount: number
  solvedStatus: 'Solved' | 'Attempted' | 'Unsolved'
  description: string
  examples: {
    input: string
    output: string
    explanation?: string
  }[]
  constraints: string[]
  starterCode: Record<string, string>
}

export interface Submission {
  id: string
  problemId: string
  problemTitle: string
  status: 'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error'
  language: string
  runtime: string
  memory: string
  submittedAt: string
  code: string
}

export interface Contest {
  id: string
  title: string
  status: 'Active' | 'Upcoming' | 'Past'
  startTime: string
  duration: string
  problemsCount: number
  participantsCount: number
  description: string
  problems: {
    id: string
    title: string
    points: number
    difficulty: 'Easy' | 'Medium' | 'Hard'
  }[]
}

export interface LeaderboardUser {
  rank: number
  name: string
  college: string
  avatar: string
  problemsSolved: number
  rating: number
  score: number
  streak: number
  badges: string[]
}

export const MOCK_PROBLEMS: Problem[] = [
  {
    id: '1',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Array',
    tags: ['Array', 'Hash Table'],
    acceptance: '74.2%',
    submissionsCount: 14200,
    solvedStatus: 'Solved',
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]'
      }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    starterCode: {
      cpp: `#include <vector>\n#include <unordered_map>\n\nclass Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};`,
      python: `class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`,
      javascript: `/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction twoSum(nums, target) {\n  // Write your solution here\n  return [];\n}`
    }
  },
  {
    id: '2',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    category: 'Linked List',
    tags: ['Linked List', 'Recursion'],
    acceptance: '72.4%',
    submissionsCount: 11800,
    solvedStatus: 'Solved',
    description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    examples: [
      {
        input: 'head = [1,2,3,4,5]',
        output: '[5,4,3,2,1]'
      },
      {
        input: 'head = [1,2]',
        output: '[2,1]'
      }
    ],
    constraints: [
      'The number of nodes in the list is in the range [0, 5000].',
      '-5000 <= Node.val <= 5000'
    ],
    starterCode: {
      cpp: `/**\n * Definition for singly-linked list.\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n * };\n */\nclass Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        return nullptr;\n    }\n};`,
      python: `class Solution:\n    def reverseList(self, head):\n        pass`,
      java: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        return null;\n    }\n}`,
      javascript: `function reverseList(head) {\n  return null;\n}`
    }
  },
  {
    id: '3',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    category: 'Array',
    tags: ['Array', 'Two Pointers', 'Greedy'],
    acceptance: '54.1%',
    submissionsCount: 9400,
    solvedStatus: 'Attempted',
    description: 'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i-th` line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.',
    examples: [
      {
        input: 'height = [1,8,6,2,5,4,8,3,7]',
        output: '49',
        explanation: 'The max area of water the container can contain is 49.'
      }
    ],
    constraints: [
      'n == height.length',
      '2 <= n <= 10^5',
      '0 <= height[i] <= 10^4'
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    int maxArea(std::vector<int>& height) {\n        return 0;\n    }\n};`,
      python: `class Solution:\n    def maxArea(self, height: list[int]) -> int:\n        return 0`,
      java: `class Solution {\n    public int maxArea(int[] height) {\n        return 0;\n    }\n}`,
      javascript: `function maxArea(height) {\n  return 0;\n}`
    }
  },
  {
    id: '4',
    title: 'Lowest Common Ancestor of a BST',
    difficulty: 'Medium',
    category: 'Tree',
    tags: ['Tree', 'Depth-First Search', 'Binary Search Tree'],
    acceptance: '61.8%',
    submissionsCount: 8100,
    solvedStatus: 'Unsolved',
    description: 'Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.',
    examples: [
      {
        input: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8',
        output: '6',
        explanation: 'The LCA of nodes 2 and 8 is 6.'
      }
    ],
    constraints: [
      'The number of nodes in the tree is in the range [2, 10^5].',
      '-10^9 <= Node.val <= 10^9'
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n        return nullptr;\n    }\n};`,
      python: `class Solution:\n    def lowestCommonAncestor(self, root, p, q):\n        pass`,
      java: `class Solution {\n    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {\n        return null;\n    }\n}`,
      javascript: `function lowestCommonAncestor(root, p, q) {\n  return null;\n}`
    }
  },
  {
    id: '5',
    title: 'Word Break II',
    difficulty: 'Hard',
    category: 'Dynamic Programming',
    tags: ['Dynamic Programming', 'Backtracking', 'Trie'],
    acceptance: '38.2%',
    submissionsCount: 4200,
    solvedStatus: 'Unsolved',
    description: 'Given a string `s` and a dictionary of strings `wordDict`, add spaces in `s` to construct a sentence where each word is a valid dictionary word. Return all such possible sentences in any order.',
    examples: [
      {
        input: 's = "catsanddog", wordDict = ["cat","cats","and","sand","dog"]',
        output: '["cats and dog","cat sand dog"]'
      }
    ],
    constraints: [
      '1 <= s.length <= 20',
      '1 <= wordDict.length <= 1000'
    ],
    starterCode: {
      cpp: `class Solution {\npublic:\n    std::vector<std::string> wordBreak(std::string s, std::vector<std::string>& wordDict) {\n        return {};\n    }\n};`,
      python: `class Solution:\n    def wordBreak(self, s: str, wordDict: list[str]) -> list[str]:\n        return []`,
      java: `class Solution {\n    public List<String> wordBreak(String s, List<String> wordDict) {\n        return new ArrayList<>();\n    }\n}`,
      javascript: `function wordBreak(s, wordDict) {\n  return [];\n}`
    }
  }
]

export const MOCK_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-101',
    problemId: '1',
    problemTitle: 'Two Sum',
    status: 'Accepted',
    language: 'C++ 17',
    runtime: '4ms',
    memory: '10.2MB',
    submittedAt: '2026-09-23 18:42',
    code: `#include <vector>\n#include <unordered_map>\n\nclass Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        std::unordered_map<int, int> map;\n        for (int i = 0; i < nums.size(); i++) {\n            int comp = target - nums[i];\n            if (map.count(comp)) return {map[comp], i};\n            map[nums[i]] = i;\n        }\n        return {};\n    }\n};`
  },
  {
    id: 'sub-102',
    problemId: '3',
    problemTitle: 'Container With Most Water',
    status: 'Wrong Answer',
    language: 'Python 3',
    runtime: '—',
    memory: '14.1MB',
    submittedAt: '2026-09-23 15:10',
    code: `class Solution:\n    def maxArea(self, height: list[int]) -> int:\n        return max(height) * len(height)`
  },
  {
    id: 'sub-103',
    problemId: '2',
    problemTitle: 'Reverse Linked List',
    status: 'Accepted',
    language: 'Java 21',
    runtime: '0ms',
    memory: '42.1MB',
    submittedAt: '2026-09-22 21:05',
    code: `class Solution {\n    public ListNode reverseList(ListNode head) {\n        ListNode prev = null;\n        ListNode curr = head;\n        while (curr != null) {\n            ListNode nextTemp = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nextTemp;\n        }\n        return prev;\n    }\n}`
  },
  {
    id: 'sub-104',
    problemId: '4',
    problemTitle: 'Lowest Common Ancestor of a BST',
    status: 'Time Limit Exceeded',
    language: 'JavaScript',
    runtime: '>2000ms',
    memory: '48.5MB',
    submittedAt: '2026-09-21 14:20',
    code: `function lowestCommonAncestor(root, p, q) {\n  while (true) {}\n}`
  }
]

export const MOCK_CONTESTS: Contest[] = [
  {
    id: 'contest-1',
    title: 'Weekly Campus Challenge #42',
    status: 'Active',
    startTime: 'Today, 20:00 IST',
    duration: '2 Hours',
    problemsCount: 4,
    participantsCount: 1420,
    description: 'Compete against students from 300+ colleges nationwide. Test your algorithms under timed pressure!',
    problems: [
      { id: '1', title: 'Two Sum', points: 100, difficulty: 'Easy' },
      { id: '3', title: 'Container With Most Water', points: 200, difficulty: 'Medium' },
      { id: '4', title: 'Lowest Common Ancestor of BST', points: 300, difficulty: 'Medium' },
      { id: '5', title: 'Word Break II', points: 500, difficulty: 'Hard' }
    ]
  },
  {
    id: 'contest-2',
    title: 'Inter-College Coding League Qualifier #3',
    status: 'Upcoming',
    startTime: 'Sep 27, 2026 18:00 IST',
    duration: '3 Hours',
    problemsCount: 5,
    participantsCount: 890,
    description: 'Official ranking qualifier for the Inter-College CampusCode Championship 2026.',
    problems: [
      { id: '1', title: 'Two Sum', points: 100, difficulty: 'Easy' },
      { id: '2', title: 'Reverse Linked List', points: 150, difficulty: 'Easy' },
      { id: '3', title: 'Container With Most Water', points: 250, difficulty: 'Medium' }
    ]
  },
  {
    id: 'contest-3',
    title: 'Monthly Hackathon #12: Data Structures',
    status: 'Past',
    startTime: 'Sep 15, 2026',
    duration: '2.5 Hours',
    problemsCount: 4,
    participantsCount: 2340,
    description: 'Focused test on Arrays, Trees, and Dynamic Programming optimization.',
    problems: [
      { id: '1', title: 'Two Sum', points: 100, difficulty: 'Easy' },
      { id: '5', title: 'Word Break II', points: 500, difficulty: 'Hard' }
    ]
  }
]

export const MOCK_LEADERBOARD: LeaderboardUser[] = [
  {
    rank: 1,
    name: 'Rohan Sharma',
    college: 'IIT Delhi',
    avatar: 'RS',
    problemsSolved: 482,
    rating: 2450,
    score: 3450,
    streak: 48,
    badges: ['🥇 Master', '🔥 30D Streak', '🧠 DP Master']
  },
  {
    rank: 2,
    name: 'Priya Verma',
    college: 'BITS Pilani',
    avatar: 'PV',
    problemsSolved: 441,
    rating: 2380,
    score: 3120,
    streak: 35,
    badges: ['🥈 Expert', '⚡ Grandmaster']
  },
  {
    rank: 3,
    name: 'Karan Patel',
    college: 'NIT Trichy',
    avatar: 'KP',
    problemsSolved: 412,
    rating: 2290,
    score: 2980,
    streak: 28,
    badges: ['🥉 Candidate Master']
  },
  {
    rank: 4,
    name: 'Ananya Gupta',
    college: 'IIIT Hyderabad',
    avatar: 'AG',
    problemsSolved: 395,
    rating: 2210,
    score: 2840,
    streak: 21,
    badges: ['⚡ Fast Coder']
  },
  {
    rank: 42,
    name: 'Alex Rivers (You)',
    college: 'CampusCode Institute',
    avatar: 'AR',
    problemsSolved: 142,
    rating: 1840,
    score: 1840,
    streak: 12,
    badges: ['🔥 10D Streak', '💯 Century']
  }
]
