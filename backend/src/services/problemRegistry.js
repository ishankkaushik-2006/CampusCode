/**
 * Problem Metadata & Driver Registry
 * Centralized registry for problem signatures, parameter types, return types,
 * language support, and trusted backend driver templates.
 */

// ==========================================
// 1. C++ Headers & Drivers
// ==========================================
const cppStandardHeaders = `#include <iostream>\n#include <vector>\n#include <unordered_map>\n#include <algorithm>\n#include <set>\n#include <string>\n`;

const cppTwoSumDriver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
    int n;
    if (!(std::cin >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        if (!(std::cin >> nums[i])) return 0;
    }
    int target;
    if (!(std::cin >> target)) return 0;
    Solution solution;
    std::vector<int> ans = solution.twoSum(nums, target);
    if (ans.size() == 2 && ans[0] > ans[1]) {
        std::swap(ans[0], ans[1]);
    }
    for (size_t i = 0; i < ans.size(); i++) {
        std::cout << ans[i] << (i + 1 == ans.size() ? "" : " ");
    }
    std::cout << "\\n";
    return 0;
}
`;

const cppThirdMaxDriver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
    int n;
    if (!(std::cin >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        if (!(std::cin >> nums[i])) return 0;
    }
    Solution solution;
    int ans = solution.thirdMax(nums);
    std::cout << ans << "\\n";
    return 0;
}
`;

const cppBinarySearchDriver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
    int n;
    if (!(std::cin >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        if (!(std::cin >> nums[i])) return 0;
    }
    int target;
    if (!(std::cin >> target)) return 0;
    Solution solution;
    int ans = solution.search(nums, target);
    std::cout << ans << "\\n";
    return 0;
}
`;

const cppPalindromeHeaders = `#include <iostream>\n#include <string>\n#include <cctype>\n#include <algorithm>\n`;
const cppPalindromeDriver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
    std::string s;
    if (std::getline(std::cin, s)) {
        if (!s.empty() && s.back() == '\\r') s.pop_back();
    }
    Solution solution;
    bool ans = solution.isPalindrome(s);
    std::cout << (ans ? "true" : "false") << "\\n";
    return 0;
}
`;

const cppLinkedListHeaders = `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <unordered_set>\n\nstruct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n    ListNode(int x, ListNode *next) : val(x), next(next) {}\n};\n`;
const cppReverseListDriver = `
int main() {
    std::ios_base::sync_with_stdio(false);
    std::cin.tie(NULL);
    std::string line;
    ListNode* head = nullptr;
    ListNode* tail = nullptr;
    if (std::getline(std::cin, line)) {
        std::istringstream iss(line);
        int val;
        while (iss >> val) {
            ListNode* node = new ListNode(val);
            if (!head) {
                head = node;
                tail = node;
            } else {
                tail->next = node;
                tail = node;
            }
        }
    }
    Solution solution;
    ListNode* ans = solution.reverseList(head);
    std::unordered_set<ListNode*> visited;
    bool first = true;
    while (ans != nullptr) {
        if (visited.count(ans)) break;
        visited.insert(ans);
        if (!first) std::cout << " ";
        std::cout << ans->val;
        first = false;
        ans = ans->next;
    }
    std::cout << "\\n";
    return 0;
}
`;

// ==========================================
// 2. Python Headers & Drivers
// ==========================================
const pythonStandardHeaders = `from __future__ import annotations\nimport sys\nfrom typing import List, Dict, Set, Optional\n`;

const pythonTwoSumDriver = `
def _campuscode_driver():
    raw = sys.stdin.read().split()
    if not raw:
        return
    n = int(raw[0])
    nums = [int(x) for x in raw[1:n+1]]
    target = int(raw[n+1])
    sol = Solution()
    ans = sol.twoSum(nums, target)
    if ans and len(ans) == 2 and ans[0] > ans[1]:
        ans = [ans[1], ans[0]]
    if ans is not None:
        print(" ".join(str(x) for x in ans))

if __name__ == "__main__":
    _campuscode_driver()
`;

const pythonThirdMaxDriver = `
def _campuscode_driver():
    raw = sys.stdin.read().split()
    if not raw:
        return
    n = int(raw[0])
    nums = [int(x) for x in raw[1:n+1]]
    sol = Solution()
    ans = sol.thirdMax(nums)
    if ans is not None:
        print(ans)

if __name__ == "__main__":
    _campuscode_driver()
`;

const pythonBinarySearchDriver = `
def _campuscode_driver():
    raw = sys.stdin.read().split()
    if not raw:
        return
    n = int(raw[0])
    nums = [int(x) for x in raw[1:n+1]]
    target = int(raw[n+1])
    sol = Solution()
    ans = sol.search(nums, target)
    if ans is not None:
        print(ans)

if __name__ == "__main__":
    _campuscode_driver()
`;

const pythonPalindromeDriver = `
def _campuscode_driver():
    s = sys.stdin.read().rstrip('\\r\\n')
    sol = Solution()
    ans = sol.isPalindrome(s)
    print("true" if ans else "false")

if __name__ == "__main__":
    _campuscode_driver()
`;

const pythonLinkedListHeaders = `from __future__ import annotations\nimport sys\nfrom typing import Optional\n\nclass ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\n`;
const pythonReverseListDriver = `
def _campuscode_driver():
    line = sys.stdin.read().strip()
    head = None
    tail = None
    if line:
        for token in line.split():
            val = int(token)
            node = ListNode(val)
            if head is None:
                head = node
                tail = node
            else:
                tail.next = node
                tail = node
    sol = Solution()
    ans = sol.reverseList(head)
    visited = set()
    out = []
    curr = ans
    while curr is not None:
        if id(curr) in visited:
            break
        visited.add(id(curr))
        out.append(str(curr.val))
        curr = curr.next
    print(" ".join(out))

if __name__ == "__main__":
    _campuscode_driver()
`;

// ==========================================
// 3. JavaScript Headers & Drivers
// ==========================================
const jsTwoSumDriver = `
(function() {
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length === 0 || input[0] === '') return;
    const n = parseInt(input[0], 10);
    const nums = [];
    for (let i = 1; i <= n; i++) {
        nums.push(parseInt(input[i], 10));
    }
    const target = parseInt(input[n + 1], 10);
    let ans;
    if (typeof twoSum === 'function') {
        ans = twoSum(nums, target);
    } else if (typeof Solution === 'function') {
        const sol = new Solution();
        ans = sol.twoSum(nums, target);
    }
    if (Array.isArray(ans) && ans.length === 2 && ans[0] > ans[1]) {
        ans = [ans[1], ans[0]];
    }
    if (Array.isArray(ans)) {
        console.log(ans.join(' '));
    } else if (ans !== undefined) {
        console.log(ans);
    }
})();
`;

const jsThirdMaxDriver = `
(function() {
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length === 0 || input[0] === '') return;
    const n = parseInt(input[0], 10);
    const nums = [];
    for (let i = 1; i <= n; i++) {
        nums.push(parseInt(input[i], 10));
    }
    let ans;
    if (typeof thirdMax === 'function') {
        ans = thirdMax(nums);
    } else if (typeof Solution === 'function') {
        const sol = new Solution();
        ans = sol.thirdMax(nums);
    }
    if (ans !== undefined) {
        console.log(ans);
    }
})();
`;

const jsBinarySearchDriver = `
(function() {
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length === 0 || input[0] === '') return;
    const n = parseInt(input[0], 10);
    const nums = [];
    for (let i = 1; i <= n; i++) {
        nums.push(parseInt(input[i], 10));
    }
    const target = parseInt(input[n + 1], 10);
    let ans;
    if (typeof search === 'function') {
        ans = search(nums, target);
    } else if (typeof Solution === 'function') {
        const sol = new Solution();
        ans = sol.search(nums, target);
    }
    if (ans !== undefined) {
        console.log(ans);
    }
})();
`;

const jsPalindromeDriver = `
(function() {
    const fs = require('fs');
    let s = fs.readFileSync(0, 'utf-8');
    s = s.replace(/[\\r\\n]+$/, '');
    let ans;
    if (typeof isPalindrome === 'function') {
        ans = isPalindrome(s);
    } else if (typeof Solution === 'function') {
        const sol = new Solution();
        ans = sol.isPalindrome(s);
    }
    console.log(ans ? 'true' : 'false');
})();
`;

const jsLinkedListHeaders = `function ListNode(val, next) {\n    this.val = (val===undefined ? 0 : val);\n    this.next = (next===undefined ? null : next);\n}\n`;
const jsReverseListDriver = `
(function() {
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf-8').trim();
    let head = null;
    let tail = null;
    if (input.length > 0) {
        const tokens = input.split(/\\s+/);
        for (const t of tokens) {
            if (t === '') continue;
            const val = parseInt(t, 10);
            const node = new ListNode(val);
            if (!head) {
                head = node;
                tail = node;
            } else {
                tail.next = node;
                tail = node;
            }
        }
    }
    let ans;
    if (typeof reverseList === 'function') {
        ans = reverseList(head);
    } else if (typeof Solution === 'function') {
        const sol = new Solution();
        ans = sol.reverseList(head);
    }
    const visited = new Set();
    const out = [];
    let curr = ans;
    while (curr !== null && curr !== undefined) {
        if (visited.has(curr)) break;
        visited.add(curr);
        out.push(curr.val);
        curr = curr.next;
    }
    console.log(out.join(' '));
})();
`;

// ==========================================
// 4. Java Headers & Drivers
// ==========================================
const javaStandardHeaders = `import java.util.*;\nimport java.io.*;\n`;

const javaTwoSumDriver = `
public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = scanner.nextInt();
        }
        int target = scanner.nextInt();
        Solution solution = new Solution();
        int[] ans = solution.twoSum(nums, target);
        if (ans != null && ans.length == 2 && ans[0] > ans[1]) {
            int tmp = ans[0];
            ans[0] = ans[1];
            ans[1] = tmp;
        }
        if (ans != null) {
            for (int i = 0; i < ans.length; i++) {
                System.out.print(ans[i] + (i + 1 == ans.length ? "" : " "));
            }
            System.out.println();
        }
    }
}
`;

const javaThirdMaxDriver = `
public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = scanner.nextInt();
        }
        Solution solution = new Solution();
        int ans = solution.thirdMax(nums);
        System.out.println(ans);
    }
}
`;

const javaBinarySearchDriver = `
public class Main {
    public static void main(String[] args) throws Exception {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = scanner.nextInt();
        }
        int target = scanner.nextInt();
        Solution solution = new Solution();
        int ans = solution.search(nums, target);
        System.out.println(ans);
    }
}
`;

const javaPalindromeDriver = `
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";
        Solution solution = new Solution();
        boolean ans = solution.isPalindrome(s);
        System.out.println(ans ? "true" : "false");
    }
}
`;

const javaLinkedListHeaders = `import java.util.*;\nimport java.io.*;\n\nclass ListNode {\n    int val;\n    ListNode next;\n    ListNode() {}\n    ListNode(int val) { this.val = val; }\n    ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n}\n`;
const javaReverseListDriver = `
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        ListNode head = null;
        ListNode tail = null;
        if (line != null && !line.trim().isEmpty()) {
            String[] tokens = line.trim().split("\\\\s+");
            for (String t : tokens) {
                if (t.isEmpty()) continue;
                int val = Integer.parseInt(t);
                ListNode node = new ListNode(val);
                if (head == null) {
                    head = node;
                    tail = node;
                } else {
                    tail.next = node;
                    tail = node;
                }
            }
        }
        Solution solution = new Solution();
        ListNode ans = solution.reverseList(head);
        Set<ListNode> visited = new HashSet<>();
        boolean first = true;
        while (ans != null) {
            if (!visited.add(ans)) break;
            if (!first) System.out.print(" ");
            System.out.print(ans.val);
            first = false;
            ans = ans.next;
        }
        System.out.println();
    }
}
`;

/**
 * Problem metadata registry indexed by canonical slug and problem ID
 */
const PROBLEM_REGISTRY = {
  'two-sum': {
    slug: 'two-sum',
    ids: ['1', 'two-sum'],
    title: 'Two Sum',
    methodName: 'twoSum',
    category: 'Arrays & Hashing',
    tags: ['Arrays', 'Hashing', 'Two Pointers'],
    hints: [
      'A brute force approach checks every pair of numbers using two nested loops. Can you optimize this to run in O(N) time?',
      'As you iterate through the array, what value do you need to find to pair with nums[i] to equal target?',
      'Use a Hash Map to store each number and its index. When you check target - nums[i], look up if that complement already exists in your map in O(1) time.'
    ],
    editorial: {
      approach: 'Use a Hash Map to store elements and their corresponding indices as we iterate. For each number x = nums[i], check if the complement y = target - x is already present in the hash map. If found, return the pair of indices. If not, record x -> i in the map and continue.',
      algorithm: [
        'Initialize an empty hash map seen mapping value to its index.',
        'Iterate through nums with index i.',
        'Compute complement = target - nums[i].',
        'If complement exists in seen, return [seen[complement], i].',
        'Otherwise, store seen[nums[i]] = i.',
        'If loop finishes without returning, return an empty array.'
      ],
      timeComplexity: 'O(N) — We traverse the list containing N elements only once. Each lookup in the hash map takes O(1) time on average.',
      spaceComplexity: 'O(N) — The extra space required depends on the number of items stored in the hash map, which stores at most N elements.',
      walkthrough: 'Given nums = [2, 7, 11, 15] and target = 9:\n1. i = 0, nums[0] = 2. Complement = 9 - 2 = 7. Map is empty. Insert 2 -> 0.\n2. i = 1, nums[1] = 7. Complement = 9 - 7 = 2. 2 is found in the map at index 0!\n3. Return [0, 1].'
    },
    paramTypes: ['int_array', 'int'],
    returnType: 'int_array',
    supportedLanguages: ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'],
    headers: {
      CPP: cppStandardHeaders,
      PYTHON: pythonStandardHeaders,
      JAVASCRIPT: '',
      JAVA: javaStandardHeaders
    },
    drivers: {
      CPP: cppTwoSumDriver,
      PYTHON: pythonTwoSumDriver,
      JAVASCRIPT: jsTwoSumDriver,
      JAVA: javaTwoSumDriver
    }
  },
  'reverse-linked-list': {
    slug: 'reverse-linked-list',
    ids: ['2', 'reverse-linked-list'],
    title: 'Reverse Linked List',
    methodName: 'reverseList',
    category: 'Linked Lists',
    tags: ['Linked Lists', 'Recursion'],
    hints: [
      'Think about what happens to the next pointer of each node as you traverse the list. Which direction should it point?',
      'To change curr.next to point backwards to prev, you will lose the reference to curr.next unless you save it in a temporary variable first.',
      'Maintain three pointers: prev (initially null), curr (initially head), and nextTemp (to store curr.next).'
    ],
    editorial: {
      approach: 'Iterate through the linked list while updating each node\'s next pointer to reference its predecessor instead of its successor. We keep track of prev, curr, and nextTemp pointers to reverse the links in-place.',
      algorithm: [
        'Initialize prev = null and curr = head.',
        'While curr != null:',
        '  a. Save next node: nextTemp = curr.next.',
        '  b. Reverse current node pointer: curr.next = prev.',
        '  c. Advance prev to curr: prev = curr.',
        '  d. Advance curr to nextTemp: curr = nextTemp.',
        'When loop ends, prev points to the new head of the reversed list. Return prev.'
      ],
      timeComplexity: 'O(N) — Where N is the number of nodes in the linked list. Each node is visited exactly once.',
      spaceComplexity: 'O(1) — Only three pointer variables are used throughout the reversal process.',
      walkthrough: 'Given head = 1 -> 2 -> 3 -> null:\n1. curr = 1: nextTemp = 2, 1.next = null, prev = 1, curr = 2.\n2. curr = 2: nextTemp = 3, 2.next = 1, prev = 2, curr = 3.\n3. curr = 3: nextTemp = null, 3.next = 2, prev = 3, curr = null.\n4. Loop terminates. prev = 3 -> 2 -> 1 -> null. Return 3.'
    },
    paramTypes: ['ListNode'],
    returnType: 'ListNode',
    supportedLanguages: ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'],
    headers: {
      CPP: cppLinkedListHeaders,
      PYTHON: pythonLinkedListHeaders,
      JAVASCRIPT: jsLinkedListHeaders,
      JAVA: javaLinkedListHeaders
    },
    drivers: {
      CPP: cppReverseListDriver,
      PYTHON: pythonReverseListDriver,
      JAVASCRIPT: jsReverseListDriver,
      JAVA: javaReverseListDriver
    }
  },
  'valid-palindrome': {
    slug: 'valid-palindrome',
    ids: ['3', 'valid-palindrome'],
    title: 'Valid Palindrome',
    methodName: 'isPalindrome',
    category: 'Strings',
    tags: ['Strings', 'Two Pointers'],
    hints: [
      'The problem requires ignoring non-alphanumeric characters and case. Can you filter or skip them during traversal?',
      'Instead of allocating a new cleaned string, can you use two pointers starting from both ends to achieve O(1) space?',
      'While left < right, advance left past non-alphanumeric chars, advance right backwards past non-alphanumeric chars, and compare their lowercase equivalents.'
    ],
    editorial: {
      approach: 'Use two pointers, left starting at index 0 and right starting at index s.length - 1. Move inward, skipping non-alphanumeric characters. At each step, compare characters case-insensitively. If any pair differs, the string is not a palindrome.',
      algorithm: [
        'Initialize left = 0, right = s.length - 1.',
        'While left < right:',
        '  a. If s[left] is not alphanumeric, increment left and continue.',
        '  b. If s[right] is not alphanumeric, decrement right and continue.',
        '  c. If toLowerCase(s[left]) != toLowerCase(s[right]), return false.',
        '  d. Increment left and decrement right.',
        'If the loop completes without mismatches, return true.'
      ],
      timeComplexity: 'O(N) — Where N is the length of string s. Each character is visited at most twice.',
      spaceComplexity: 'O(1) — Only two integer pointers are used, requiring no additional string allocations.',
      walkthrough: 'Given s = "A man, a plan, a canal: Panama":\n1. Skip spaces/punctuation and compare outer chars: "a" == "a", "m" == "m", "a" == "a", "n" == "n", "a" == "a", "p" == "p", "l" == "l", "a" == "a", "n" == "n", "a" == "a", "c" == "c", "a" == "a".\n2. All matched. Return true.'
    },
    paramTypes: ['string'],
    returnType: 'boolean',
    supportedLanguages: ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'],
    headers: {
      CPP: cppPalindromeHeaders,
      PYTHON: pythonStandardHeaders,
      JAVASCRIPT: '',
      JAVA: javaStandardHeaders
    },
    drivers: {
      CPP: cppPalindromeDriver,
      PYTHON: pythonPalindromeDriver,
      JAVASCRIPT: jsPalindromeDriver,
      JAVA: javaPalindromeDriver
    }
  },
  'third-maximum-number': {
    slug: 'third-maximum-number',
    ids: ['4', 'third-maximum-number'],
    title: 'Third Maximum Number',
    methodName: 'thirdMax',
    category: 'Sorting',
    tags: ['Arrays', 'Sorting'],
    hints: [
      'Notice that the question asks for the third DISTINCT maximum, not just the third element in sorted order.',
      'If the array has fewer than three distinct maximums, the problem requires you to return the overall maximum value.',
      'Can you maintain three variables: first, second, and third maximums, updating them in a single pass while ignoring duplicates?'
    ],
    editorial: {
      approach: 'Maintain three distinct maximum variables (max1, max2, max3) initialized to null. As we iterate through each number in nums, ignore numbers already equal to max1, max2, or max3. If a number is greater than max1, cascade values down (max3 = max2, max2 = max1, max1 = num). Apply similar logic for max2 and max3. After iteration, return max3 if it was found; otherwise return max1.',
      algorithm: [
        'Initialize m1 = null, m2 = null, m3 = null.',
        'For each num in nums:',
        '  a. If num is equal to m1, m2, or m3, skip it to ensure distinct values.',
        '  b. If m1 == null or num > m1: m3 = m2, m2 = m1, m1 = num.',
        '  c. Else if m2 == null or num > m2: m3 = m2, m2 = num.',
        '  d. Else if m3 == null or num > m3: m3 = num.',
        'Return m3 !== null ? m3 : m1.'
      ],
      timeComplexity: 'O(N) — Single pass through the array of length N.',
      spaceComplexity: 'O(1) — Only three tracking variables are used.',
      walkthrough: 'Given nums = [2, 2, 3, 1]:\n1. num = 2: m1 = 2.\n2. num = 2: already equal to m1, skip.\n3. num = 3: 3 > m1(2) -> m2 = 2, m1 = 3.\n4. num = 1: 1 < m2(2) -> m3 = 1.\n5. Distinct maxes are [3, 2, 1]. Third distinct is 1. Return 1.'
    },
    paramTypes: ['int_array'],
    returnType: 'int',
    supportedLanguages: ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'],
    headers: {
      CPP: cppStandardHeaders,
      PYTHON: pythonStandardHeaders,
      JAVASCRIPT: '',
      JAVA: javaStandardHeaders
    },
    drivers: {
      CPP: cppThirdMaxDriver,
      PYTHON: pythonThirdMaxDriver,
      JAVASCRIPT: jsThirdMaxDriver,
      JAVA: javaThirdMaxDriver
    }
  },
  'binary-search': {
    slug: 'binary-search',
    ids: ['5', 'binary-search'],
    title: 'Binary Search',
    methodName: 'search',
    category: 'Binary Search',
    tags: ['Binary Search', 'Arrays'],
    hints: [
      'The array is already sorted in ascending order. How can you eliminate half of the search space with each comparison?',
      'Compare the target with the middle element nums[mid]. If nums[mid] == target, you found the index.',
      'If target < nums[mid], search the left half (right = mid - 1). If target > nums[mid], search the right half (left = mid + 1). Use mid = left + Math.floor((right - left) / 2) to prevent overflow.'
    ],
    editorial: {
      approach: 'Binary search maintains a search window between left and right indices. In each iteration, we examine the midpoint mid. Because the input array is sorted, comparing nums[mid] to target allows us to discard half of the remaining elements at each step, achieving logarithmic time complexity.',
      algorithm: [
        'Initialize left = 0, right = nums.length - 1.',
        'While left <= right:',
        '  a. Compute mid = left + Math.floor((right - left) / 2).',
        '  b. If nums[mid] == target, return mid.',
        '  c. If nums[mid] < target, set left = mid + 1.',
        '  d. If nums[mid] > target, set right = mid - 1.',
        'If loop terminates without finding target, return -1.'
      ],
      timeComplexity: 'O(log N) — The search range is divided by 2 in each iteration, resulting in logarithmic comparisons.',
      spaceComplexity: 'O(1) — Only pointer variables left, right, mid are used.',
      walkthrough: 'Given nums = [-1, 0, 3, 5, 9, 12] and target = 9:\n1. left = 0, right = 5. mid = 2. nums[2] = 3 < 9 -> left = 3.\n2. left = 3, right = 5. mid = 4. nums[4] = 9 == 9 -> target found at index 4!\n3. Return 4.'
    },
    paramTypes: ['int_array', 'int'],
    returnType: 'int',
    supportedLanguages: ['CPP', 'PYTHON', 'JAVA', 'JAVASCRIPT'],
    headers: {
      CPP: cppStandardHeaders,
      PYTHON: pythonStandardHeaders,
      JAVASCRIPT: '',
      JAVA: javaStandardHeaders
    },
    drivers: {
      CPP: cppBinarySearchDriver,
      PYTHON: pythonBinarySearchDriver,
      JAVASCRIPT: jsBinarySearchDriver,
      JAVA: javaBinarySearchDriver
    }
  }
};

// Map of problem ID -> canonical slug
const ID_TO_SLUG_MAP = {
  '1': 'two-sum',
  'two-sum': 'two-sum',
  '2': 'reverse-linked-list',
  'reverse-linked-list': 'reverse-linked-list',
  '3': 'valid-palindrome',
  'valid-palindrome': 'valid-palindrome',
  '4': 'third-maximum-number',
  'third-maximum-number': 'third-maximum-number',
  '5': 'binary-search',
  'binary-search': 'binary-search'
};

/**
 * Resolves problem metadata by database ID or slug
 * @param {string} identifier - Problem ID or slug
 * @returns {Object|null} Problem metadata object or null if not found
 */
function getProblemMetadata(identifier) {
  if (!identifier) return null;
  const key = String(identifier).trim().toLowerCase();
  const canonicalSlug = ID_TO_SLUG_MAP[key] || key;
  return PROBLEM_REGISTRY[canonicalSlug] || null;
}

/**
 * Checks whether a given language is supported for a problem
 * @param {string} identifier - Problem ID or slug
 * @param {string} language - Language enum (e.g. 'CPP')
 * @returns {boolean}
 */
function isLanguageSupportedForProblem(identifier, language) {
  const meta = getProblemMetadata(identifier);
  if (!meta) return false;
  const upperLang = String(language).trim().toUpperCase();
  return meta.supportedLanguages.includes(upperLang);
}

module.exports = {
  PROBLEM_REGISTRY,
  getProblemMetadata,
  isLanguageSupportedForProblem
};
