// Real CampusCode platform data & constants (grounded in repository sources).
// Live problem stats/list are fetched at runtime from GET /api/problems.
import type { Difficulty } from './primitives'

export const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Problems', href: '#problems' },
  { label: 'Contests', href: '#contests' },
  { label: 'About', href: '#about' },
] as const

// Real Judge0 supported languages from backend/src/config/judge0Languages.js
export const LANGUAGE_CHIPS = ['C', 'C++', 'Java', 'Python', 'JavaScript', 'TypeScript'] as const

export interface LandingProblemItem {
  id: string
  title: string
  topic: string
  level: Difficulty
  acceptance: string
  submissionsCount?: number
}

// Mirrors the seeded problems in backend/prisma/seed.js (used only as fallback when API is unreachable)
export const SEEDED_FALLBACK_PROBLEMS: LandingProblemItem[] = [
  { id: '1', title: 'Two Sum', topic: 'Arrays & Hashing', level: 'Easy', acceptance: '—' },
  { id: '2', title: 'Reverse Linked List', topic: 'Linked List', level: 'Easy', acceptance: '—' },
  { id: '3', title: 'Valid Palindrome', topic: 'Strings', level: 'Easy', acceptance: '—' },
  { id: '4', title: 'Third Maximum Number', topic: 'Arrays', level: 'Easy', acceptance: '—' },
]

// Real platform roles from README.md & route guards (Student, Teacher, Admin)
export const ROLE_BARS = [
  { label: 'Student Portal', note: 'Practice & compete' },
  { label: 'Teacher Portal', note: 'Author & monitor' },
  { label: 'Admin Access', note: 'Manage platform' },
] as const

// Core DSA curriculum topics (used when problem topic counts are not yet populated)
export const DSA_TRACKS = [
  'Arrays & Hashing',
  'Linked Lists',
  'Trees & Graphs',
  'Dynamic Programming',
] as const

// Code shown in the Hero workbench (real Two Sum problem #1 from backend/prisma/seed.js)
export const HERO_CODE = `def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`

export type Lang = 'cpp' | 'python' | 'java' | 'javascript' | 'typescript' | 'c'

export const WORKSPACE_LANGS: Record<
  Lang,
  { label: string; file: string; code: string }
> = {
  cpp: {
    label: 'C++',
    file: 'solution.cpp',
    code: `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;

        for (int i = 0; i < static_cast<int>(nums.size()); i++) {
            int need = target - nums[i];
            if (seen.count(need)) {
                return {seen[need], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
  },
  python: {
    label: 'Python',
    file: 'solution.py',
    code: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}  # value -> index

        for i, num in enumerate(nums):
            need = target - num
            if need in seen:
                return [seen[need], i]
            seen[num] = i

        return []`,
  },
  java: {
    label: 'Java',
    file: 'Solution.java',
    code: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();

        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
  },
  javascript: {
    label: 'JavaScript',
    file: 'solution.js',
    code: `function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
  },
  typescript: {
    label: 'TypeScript',
    file: 'solution.ts',
    code: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    const match = seen.get(need);
    if (match !== undefined) {
      return [match, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
  },
  c: {
    label: 'C',
    file: 'solution.c',
    code: `// Sample O(n^2) baseline for C without a hash-map library
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    int* result = (int*)malloc(2 * sizeof(int));
    *returnSize = 2;

    for (int i = 0; i < numsSize; i++) {
        for (int j = i + 1; j < numsSize; j++) {
            if (nums[i] + nums[j] == target) {
                result[0] = i;
                result[1] = j;
                return result;
            }
        }
    }
    *returnSize = 0;
    return result;
}`,
  },
}

// Actual sample + edge test cases from backend/prisma/seed.js for Problem #1 (Two Sum)
export const WORKSPACE_CASES = [
  { input: 'nums = [2,7,11,15], target = 9', expected: '[0, 1]' },
  { input: 'nums = [3,2,4], target = 6', expected: '[1, 2]' },
  { input: 'nums = [3,3], target = 6', expected: '[0, 1]' },
] as const

export const SEEDED_TWO_SUM_TEST_COUNT = 4
