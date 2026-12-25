export type RoadmapGroup = 'FOUNDATIONS' | 'CORE PATTERNS' | 'DATA STRUCTURES' | 'ALGORITHMS' | 'ADVANCED';

export type RoadmapStage = {
  id: string;
  number: string;
  title: string;
  group: RoadmapGroup;
  level: 'STARTER' | 'BUILDER' | 'ADVANCED' | 'BOSS';
  hours: number;
  description: string;
  items: string[];
};

export const ROADMAP: RoadmapStage[] = [
  {
    id: 'cpp-stl', number: '00', title: 'C++ + STL FOUNDATIONS', group: 'FOUNDATIONS', level: 'STARTER', hours: 30,
    description: 'Get comfortable with the language and the tools you will use in almost every problem.',
    items: ['Variables, data types and operators', 'Input/output and type conversion', 'if / else, switch and loops', 'Functions, parameters and return values', 'Arrays and strings fundamentals', 'Pointers, references and pass by value/reference', 'Structures, classes and basic OOP', 'Recursion fundamentals and call stack', 'vector, string, pair and array', 'stack, queue, deque and priority_queue', 'set, multiset, map and unordered_map', 'Iterators, begin/end and range-based loops', 'sort, reverse, min, max and accumulate', 'lower_bound, upper_bound and custom comparators']
  },
  {
    id: 'complexity', number: '01', title: 'TIME + SPACE COMPLEXITY', group: 'FOUNDATIONS', level: 'STARTER', hours: 8,
    description: 'Learn to estimate how an approach scales before you optimise it.',
    items: ['What time complexity measures', 'What auxiliary space means', 'Big O, Big Omega and Big Theta', 'Best, average and worst cases', 'O(1), O(log n), O(n), O(n log n), O(n²)', 'Analyse nested loops and dependent loops', 'Count operations in recursive functions', 'Compare brute force with optimised approaches']
  },
  {
    id: 'arrays', number: '02', title: 'ARRAYS', group: 'CORE PATTERNS', level: 'STARTER', hours: 24,
    description: 'Build the habit of tracing indices, boundaries and in-place updates.',
    items: ['Traversal, update, min, max and sum', 'Insertion and deletion by shifting', 'Linear search and frequency counting', 'Reverse an array in-place', 'Left and right rotation', 'Second largest and second smallest', 'Remove duplicates from sorted arrays', 'Move zeroes and rearrange elements', 'Merge two sorted arrays', 'Leaders in an array', 'Kadane’s maximum subarray algorithm', 'Stock buy and sell problems', 'Majority element and voting algorithm', 'Missing / repeating number patterns', 'Dutch National Flag and 3-way partition', 'Merge intervals', 'Subarrays versus subsequences', '2D arrays and matrix traversal']
  },
  {
    id: 'strings', number: '03', title: 'STRINGS', group: 'CORE PATTERNS', level: 'STARTER', hours: 18,
    description: 'Treat strings as indexed sequences and learn character-level reasoning.',
    items: ['Traversal, indexing and ASCII values', 'Character frequency with arrays / maps', 'Reverse a string', 'Palindrome checking', 'Anagram checking', 'Remove or replace selected characters', 'First non-repeating character', 'Duplicate character detection', 'String comparison and case conversion', 'Substrings and substring generation', 'Subsequence basics', 'String compression', 'Longest common prefix', 'Longest substring without repeating characters', 'Basic pattern matching']
  },
  {
    id: 'sorting', number: '04', title: 'SORTING ALGORITHMS', group: 'CORE PATTERNS', level: 'BUILDER', hours: 14,
    description: 'Know the classic sorting techniques and when built-in sorting is enough.',
    items: ['Selection sort', 'Bubble sort and early stopping', 'Insertion sort', 'Merge sort', 'Quick sort and partition schemes', 'Counting sort', 'Radix sort overview', 'Stable versus unstable sorting', 'In-place versus out-of-place sorting', 'Custom comparator with std::sort', 'Sorting objects / pairs by multiple keys']
  },
  {
    id: 'hashing', number: '05', title: 'HASHING', group: 'CORE PATTERNS', level: 'BUILDER', hours: 12,
    description: 'Trade memory for fast lookup, counting and membership checks.',
    items: ['Hash table and hash function intuition', 'Collision basics', 'map versus unordered_map', 'set versus unordered_set', 'Frequency maps', 'Two Sum', 'Duplicate and distinct element problems', 'Longest consecutive sequence', 'Subarray sum equals K', 'Prefix sum combined with hashing']
  },
  {
    id: 'two-pointers', number: '06', title: 'TWO POINTERS', group: 'CORE PATTERNS', level: 'BUILDER', hours: 12,
    description: 'Use coordinated indices to avoid unnecessary nested loops.',
    items: ['Opposite-direction pointers', 'Same-direction / slow-fast pointers', 'Pair sum in a sorted array', 'Remove duplicates in-place', 'Reverse words or sections', 'Container With Most Water', 'Three Sum', 'Four Sum', 'Trapping Rain Water with two pointers']
  },
  {
    id: 'sliding-window', number: '07', title: 'SLIDING WINDOW', group: 'CORE PATTERNS', level: 'BUILDER', hours: 16,
    description: 'Maintain a moving range instead of recalculating every subarray.',
    items: ['Recognise window-friendly problems', 'Fixed-size window', 'Variable-size window', 'Expand and shrink conditions', 'Maximum sum subarray of size K', 'First negative number in every window', 'Longest substring without repeating characters', 'Longest repeating character replacement', 'Minimum window substring', 'Sliding window maximum with deque']
  },
  {
    id: 'prefix-difference', number: '08', title: 'PREFIX SUM + DIFFERENCE ARRAYS', group: 'CORE PATTERNS', level: 'BUILDER', hours: 12,
    description: 'Answer range queries and understand cumulative contributions.',
    items: ['1D prefix sums', 'Range sum queries', 'Prefix sum with hashmap', 'Equilibrium / pivot index', 'Product of array except self', '2D prefix sums', 'Difference array for range updates', 'Convert difference array back to values']
  },
  {
    id: 'binary-search', number: '09', title: 'BINARY SEARCH', group: 'CORE PATTERNS', level: 'BUILDER', hours: 20,
    description: 'Master sorted search, boundaries and binary search on the answer.',
    items: ['Inclusive and half-open search ranges', 'Lower bound and upper bound', 'First and last occurrence', 'Search insert position', 'Search in rotated sorted array', 'Find peak element', 'Integer square root', 'Binary search on answer / monotonic predicate', 'Koko Eating Bananas', 'Allocate Books', 'Aggressive Cows', 'Search in a 2D matrix']
  },
  {
    id: 'recursion', number: '10', title: 'RECURSION', group: 'ALGORITHMS', level: 'BUILDER', hours: 18,
    description: 'Learn to decompose a problem into smaller versions of itself.',
    items: ['Base case and recursive case', 'Call stack and recursion tree', 'Trace recursive calls by hand', 'Recursion on arrays', 'Recursion on strings', 'Multiple recursive branches', 'Generate subsequences', 'Return values versus side effects', 'Recurrence relations and complexity']
  },
  {
    id: 'backtracking', number: '11', title: 'BACKTRACKING', group: 'ALGORITHMS', level: 'ADVANCED', hours: 18,
    description: 'Explore choices, undo a choice and prune impossible paths.',
    items: ['Choose / explore / unchoose template', 'Subsets and subset sums', 'Permutations', 'Combinations', 'Combination Sum', 'Generate balanced parentheses', 'Rat in a Maze', 'Word Search', 'N-Queens', 'Sudoku Solver', 'Pruning and constraint ordering']
  },
  {
    id: 'linked-lists', number: '12', title: 'LINKED LISTS', group: 'DATA STRUCTURES', level: 'BUILDER', hours: 18,
    description: 'Understand nodes, pointers and careful link manipulation.',
    items: ['Singly linked list structure', 'Doubly and circular linked lists', 'Insertion and deletion', 'Reverse a linked list iteratively', 'Reverse a linked list recursively', 'Find middle with slow / fast pointers', 'Detect a cycle', 'Find cycle starting point', 'Merge two sorted lists', 'Remove Nth node from end', 'Intersection of linked lists', 'Palindrome linked list', 'Reverse nodes in K groups', 'LRU cache design']
  },
  {
    id: 'stacks', number: '13', title: 'STACKS', group: 'DATA STRUCTURES', level: 'BUILDER', hours: 14,
    description: 'Use last-in-first-out behaviour for nested and monotonic problems.',
    items: ['Stack operations and implementation', 'Balanced parentheses', 'Infix, prefix and postfix notation', 'Expression evaluation', 'Next greater element', 'Next smaller element', 'Stock span problem', 'Largest rectangle in histogram', 'Min Stack', 'Monotonic increasing / decreasing stack']
  },
  {
    id: 'queues', number: '14', title: 'QUEUES + DEQUES', group: 'DATA STRUCTURES', level: 'BUILDER', hours: 10,
    description: 'Use first-in-first-out structures and efficient window support.',
    items: ['Queue operations and implementation', 'Circular queue', 'Deque operations', 'Queue using stacks', 'Stack using queues', 'Monotonic queue', 'Sliding window maximum', 'BFS queue patterns']
  },
  {
    id: 'bit-manipulation', number: '15', title: 'BIT MANIPULATION', group: 'ALGORITHMS', level: 'ADVANCED', hours: 12,
    description: 'Work directly with binary representations and bit-level state.',
    items: ['Binary number representation', 'AND, OR, XOR, NOT', 'Left shift and right shift', 'Check, set, clear and toggle the ith bit', 'Count set bits', 'Power of two checks', 'XOR properties and single-number problems', 'Bit masking', 'Generate subsets using bitmasks']
  },
  {
    id: 'binary-trees', number: '16', title: 'BINARY TREES', group: 'DATA STRUCTURES', level: 'ADVANCED', hours: 28,
    description: 'Build recursive thinking with hierarchical data and tree traversals.',
    items: ['Tree terminology and node structure', 'Preorder, inorder and postorder', 'Level order / BFS traversal', 'Height, depth and node count', 'Diameter of a binary tree', 'Balanced binary tree', 'Maximum path sum', 'Boundary traversal', 'Vertical order traversal', 'Top and bottom view', 'Lowest Common Ancestor', 'Build tree from traversal arrays', 'Serialize and deserialize a tree', 'Iterative traversals']
  },
  {
    id: 'bst', number: '17', title: 'BINARY SEARCH TREES', group: 'DATA STRUCTURES', level: 'ADVANCED', hours: 14,
    description: 'Use the BST ordering property to search and update efficiently.',
    items: ['BST invariant and search', 'Insertion', 'Deletion', 'Minimum and maximum', 'Validate a BST', 'Floor and ceil', 'Kth smallest / largest', 'Lowest Common Ancestor in BST', 'Recover a swapped BST', 'BST iterator']
  },
  {
    id: 'heaps', number: '18', title: 'HEAPS + PRIORITY QUEUES', group: 'DATA STRUCTURES', level: 'ADVANCED', hours: 16,
    description: 'Retrieve the next highest- or lowest-priority item efficiently.',
    items: ['Min heap and max heap', 'Heap insertion and deletion', 'Heapify and build heap', 'Heap sort', 'Kth largest / smallest', 'Top K frequent elements', 'Merge K sorted arrays', 'Merge K sorted linked lists', 'Median from data stream', 'Two-heaps pattern']
  },
  {
    id: 'tries', number: '19', title: 'TRIES', group: 'DATA STRUCTURES', level: 'ADVANCED', hours: 10,
    description: 'Represent strings by shared prefixes for efficient prefix queries.',
    items: ['Trie node and children representation', 'Insert a word', 'Search a word', 'Prefix search', 'Delete a word', 'Count words with a prefix', 'Word dictionary with wildcard search', 'Maximum XOR using a binary Trie']
  },
  {
    id: 'greedy', number: '20', title: 'GREEDY ALGORITHMS', group: 'ALGORITHMS', level: 'ADVANCED', hours: 18,
    description: 'Learn when a locally optimal choice can produce a global optimum.',
    items: ['Greedy choice property intuition', 'Activity selection', 'Interval scheduling', 'Fractional knapsack', 'Job sequencing', 'Minimum platforms', 'Non-overlapping intervals', 'Gas station problem', 'Jump Game', 'Huffman coding', 'Prove or disprove a greedy choice']
  },
  {
    id: 'graphs', number: '21', title: 'GRAPHS', group: 'DATA STRUCTURES', level: 'BOSS', hours: 42,
    description: 'Model networks, dependencies and routes; practise traversal and shortest paths.',
    items: ['Directed / undirected and weighted graphs', 'Adjacency matrix and adjacency list', 'BFS and DFS', 'Connected components', 'Cycle detection in directed / undirected graphs', 'Bipartite graph check', 'Number of Islands and Flood Fill', 'Topological sort with Kahn’s algorithm', 'Topological sort with DFS', 'Course Schedule and dependency graphs', 'Dijkstra’s shortest path', 'Bellman–Ford algorithm', 'Floyd–Warshall algorithm', '0–1 BFS', 'Disjoint Set Union (DSU)', 'Kruskal’s minimum spanning tree', 'Prim’s minimum spanning tree', 'Strongly connected components', 'Kosaraju’s algorithm', 'Tarjan’s bridges and articulation points']
  },
  {
    id: 'dp', number: '22', title: 'DYNAMIC PROGRAMMING', group: 'ALGORITHMS', level: 'BOSS', hours: 45,
    description: 'Recognise repeated states, define transitions and optimise memory.',
    items: ['Overlapping subproblems and optimal substructure', 'Memoization versus tabulation', 'State, transition and base cases', 'Fibonacci and climbing stairs', 'Frog jump and House Robber', 'Grid paths and unique paths', 'Minimum path sum and triangle DP', '0/1 knapsack', 'Unbounded knapsack', 'Subset sum and equal partition', 'Coin change', 'Longest Increasing Subsequence', 'Longest Common Subsequence', 'Longest Palindromic Subsequence', 'Edit Distance', 'Distinct Subsequences', 'Matrix Chain Multiplication', 'Stock buy / sell DP', 'DP on trees and grids', 'Bitmask DP', 'Interval and partition DP', 'Space optimisation']
  },
  {
    id: 'range-queries', number: '23', title: 'ADVANCED RANGE QUERIES', group: 'ADVANCED', level: 'BOSS', hours: 20,
    description: 'Handle large query workloads with data structures built around ranges.',
    items: ['Fenwick Tree / Binary Indexed Tree', 'Segment Tree fundamentals', 'Range sum and min queries', 'Point update and range update', 'Lazy propagation', 'Sparse Table', 'Square Root Decomposition', 'Coordinate compression', 'Mo’s algorithm overview']
  },
  {
    id: 'advanced-strings', number: '24', title: 'ADVANCED STRING ALGORITHMS', group: 'ADVANCED', level: 'BOSS', hours: 16,
    description: 'Learn linear-time string matching and palindrome algorithms.',
    items: ['Prefix function / KMP', 'Z algorithm', 'Rabin–Karp rolling hash', 'Manacher’s algorithm', 'String hashing and collision trade-offs', 'Suffix array overview', 'Longest repeated / common substring patterns']
  },
  {
    id: 'number-theory', number: '25', title: 'NUMBER THEORY', group: 'ADVANCED', level: 'ADVANCED', hours: 18,
    description: 'Build the mathematical tools used in competitive programming and harder problems.',
    items: ['GCD and LCM', 'Euclidean algorithm', 'Prime numbers and divisibility', 'Sieve of Eratosthenes', 'Prime factorisation', 'Modular arithmetic', 'Fast exponentiation', 'Modular inverse basics', 'Combinations and nCr', 'Combinatorics fundamentals']
  },
  {
    id: 'advanced-algorithms', number: '26', title: 'ADVANCED ALGORITHMS + CP', group: 'ADVANCED', level: 'BOSS', hours: 30,
    description: 'A final expansion pack for tougher interviews and competitive programming.',
    items: ['Meet in the Middle', 'Sweep Line algorithms', 'Line sweep with events', 'Binary Lifting on trees', 'Euler Tour technique', 'Heavy-Light Decomposition overview', 'Network flow fundamentals', 'Bipartite matching overview', 'DP optimisation patterns', 'Amortised analysis', 'Randomised algorithms overview', 'Solve mixed-topic timed contests']
  }
];

export const TOTAL_ESTIMATED_HOURS = ROADMAP.reduce((sum, stage) => sum + stage.hours, 0);
export const ROADMAP_GROUPS: RoadmapGroup[] = ['FOUNDATIONS', 'CORE PATTERNS', 'DATA STRUCTURES', 'ALGORITHMS', 'ADVANCED'];
