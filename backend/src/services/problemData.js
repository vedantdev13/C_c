/**
 * Problem Repository Data — Curated DSA Problem Bank
 * Comprehensive interview-style LeetCode-quality problem bank.
 * Every problem includes multi-paragraph descriptions, constraints, multiple examples, and test cases.
 */

const INITIAL_PROBLEMS = [
  // ==========================================
  // EASY PROBLEMS (1 - 13)
  // ==========================================
  {
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    estimatedTime: 15,
    companies: ['Google', 'Amazon', 'Meta', 'Apple', 'Microsoft'],
    active: true,
    description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order. The output array must contain 0-indexed positions.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      },
      {
        input: 'nums = [3,3], target = 6',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 6, we return [0, 1].'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[2,7,11,15], 9', expectedOutput: '[0,1]' },
      { input: '[3,2,4], 6', expectedOutput: '[1,2]' },
      { input: '[3,3], 6', expectedOutput: '[0,1]' }
    ],
    hiddenTestCases: [
      { input: '[1,5,8,3], 11', expectedOutput: '[2,3]' },
      { input: '[10,20,30,40,50], 90', expectedOutput: '[3,4]' },
      { input: '[-1,-2,-3,-4,-5], -8', expectedOutput: '[2,4]' }
    ],
    tags: ['Array', 'Hash Table']
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'Easy',
    estimatedTime: 12,
    companies: ['Amazon', 'Microsoft', 'Uber', 'Google'],
    active: true,
    description: 'You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb `1` step or `2` steps. In how many distinct ways can you climb to the top?\n\nCalculate the total number of unique combinations to reach step `n`.',
    constraints: ['1 <= n <= 45'],
    examples: [
      {
        input: 'n = 2',
        output: '2',
        explanation: 'There are two ways to reach the top:\n1. 1 step + 1 step\n2. 2 steps'
      },
      {
        input: 'n = 3',
        output: '3',
        explanation: 'There are three ways to reach the top:\n1. 1 step + 1 step + 1 step\n2. 1 step + 2 steps\n3. 2 steps + 1 step'
      },
      {
        input: 'n = 4',
        output: '5',
        explanation: 'The distinct ways are:\n1. 1+1+1+1\n2. 1+1+2\n3. 1+2+1\n4. 2+1+1\n5. 2+2'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '2', expectedOutput: '2' },
      { input: '3', expectedOutput: '3' },
      { input: '4', expectedOutput: '5' }
    ],
    hiddenTestCases: [
      { input: '5', expectedOutput: '8' },
      { input: '10', expectedOutput: '89' },
      { input: '1', expectedOutput: '1' }
    ],
    tags: ['Math', 'Dynamic Programming', 'Memoization']
  },
  {
    title: 'Valid Palindrome',
    slug: 'valid-palindrome',
    difficulty: 'Easy',
    estimatedTime: 12,
    companies: ['Meta', 'Spotify', 'Microsoft'],
    active: true,
    description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.',
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists only of printable ASCII characters.'],
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: 'true',
        explanation: '"amanaplanacanalpanama" is a palindrome.'
      },
      {
        input: 's = "race a car"',
        output: 'false',
        explanation: '"raceacar" is not a palindrome.'
      },
      {
        input: 's = " "',
        output: 'true',
        explanation: 's is an empty string "" after removing non-alphanumeric characters. Since an empty string reads the same forward and backward, it is a palindrome.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '"A man, a plan, a canal: Panama"', expectedOutput: 'true' },
      { input: '"race a car"', expectedOutput: 'false' },
      { input: '" "', expectedOutput: 'true' }
    ],
    hiddenTestCases: [
      { input: '"No lemon, no melon"', expectedOutput: 'true' },
      { input: '"0P"', expectedOutput: 'false' },
      { input: '"Was it a car or a cat I saw?"', expectedOutput: 'true' }
    ],
    tags: ['Two Pointers', 'String']
  },
  {
    title: 'Reverse String',
    slug: 'reverse-string',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Apple', 'Adobe', 'Amazon'],
    active: true,
    description: 'Write a function that reverses a string. Given an input string `s`, return the reversed string.\n\nThe algorithm should handle all printable ASCII characters and maintain character case integrity.',
    constraints: ['1 <= s.length <= 10^5', 's consists of printable ASCII characters.'],
    examples: [
      {
        input: 's = "hello"',
        output: '"olleh"',
        explanation: 'Reversing "hello" produces "olleh".'
      },
      {
        input: 's = "Hannah"',
        output: '"hannaH"',
        explanation: 'Reversing "Hannah" produces "hannaH".'
      },
      {
        input: 's = "CodingDuel"',
        output: '"leudGnidoC"',
        explanation: 'Reversing "CodingDuel" preserves case and reverses position.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '"hello"', expectedOutput: '"olleh"' },
      { input: '"Hannah"', expectedOutput: '"hannaH"' },
      { input: '"a"', expectedOutput: '"a"' }
    ],
    hiddenTestCases: [
      { input: '"codingduel"', expectedOutput: '"leudgnidoc"' },
      { input: '"12345"', expectedOutput: '"54321"' },
      { input: '"OpenAI"', expectedOutput: '"IAnepO"' }
    ],
    tags: ['String', 'Two Pointers']
  },
  {
    title: 'Contains Duplicate',
    slug: 'contains-duplicate',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Google', 'Apple', 'Meta'],
    active: true,
    description: 'Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct.\n\nYour solution should aim for optimal time complexity using Hash Table or Sorting techniques.',
    constraints: ['1 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    examples: [
      {
        input: 'nums = [1,2,3,1]',
        output: 'true',
        explanation: 'The element 1 appears at index 0 and index 3.'
      },
      {
        input: 'nums = [1,2,3,4]',
        output: 'false',
        explanation: 'All elements are distinct.'
      },
      {
        input: 'nums = [1,1,1,3,3,4,3,2,4,2]',
        output: 'true',
        explanation: 'Multiple elements appear more than once.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,2,3,1]', expectedOutput: 'true' },
      { input: '[1,2,3,4]', expectedOutput: 'false' },
      { input: '[1,1,1,3,3,4,3,2,4,2]', expectedOutput: 'true' }
    ],
    hiddenTestCases: [
      { input: '[0]', expectedOutput: 'false' },
      { input: '[-1, -1]', expectedOutput: 'true' },
      { input: '[100, 200, 300, 400, 500]', expectedOutput: 'false' }
    ],
    tags: ['Array', 'Hash Table', 'Sorting']
  },
  {
    title: 'Valid Anagram',
    slug: 'valid-anagram',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Uber', 'DoorDash', 'Amazon'],
    active: true,
    description: 'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 's and t consist of lowercase English letters.'],
    examples: [
      {
        input: 's = "anagram", t = "nagaram"',
        output: 'true',
        explanation: 'Rearranging "nagaram" forms "anagram".'
      },
      {
        input: 's = "rat", t = "car"',
        output: 'false',
        explanation: 'Letters in "car" cannot form "rat".'
      },
      {
        input: 's = "listen", t = "silent"',
        output: 'true',
        explanation: 'All letters match frequency.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '"anagram", "nagaram"', expectedOutput: 'true' },
      { input: '"rat", "car"', expectedOutput: 'false' },
      { input: '"listen", "silent"', expectedOutput: 'true' }
    ],
    hiddenTestCases: [
      { input: '"a", "ab"', expectedOutput: 'false' },
      { input: '"aacc", "ccac"', expectedOutput: 'false' },
      { input: '"fluster", "restful"', expectedOutput: 'true' }
    ],
    tags: ['Hash Table', 'String', 'Sorting']
  },
  {
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Microsoft', 'Meta', 'Amazon'],
    active: true,
    description: 'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.\n\nYou must write an algorithm with `O(log n)` runtime complexity.',
    constraints: [
      '1 <= nums.length <= 10^4',
      '-10^4 <= nums[i], target <= 10^4',
      'All elements in nums are unique.',
      'nums is sorted in ascending order.'
    ],
    examples: [
      {
        input: 'nums = [-1,0,3,5,9,12], target = 9',
        output: '4',
        explanation: '9 exists in nums and its index is 4.'
      },
      {
        input: 'nums = [-1,0,3,5,9,12], target = 2',
        output: '-1',
        explanation: '2 does not exist in nums so return -1.'
      },
      {
        input: 'nums = [5], target = 5',
        output: '0',
        explanation: '5 is at index 0 in single-element array.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[-1,0,3,5,9,12], 9', expectedOutput: '4' },
      { input: '[-1,0,3,5,9,12], 2', expectedOutput: '-1' },
      { input: '[5], 5', expectedOutput: '0' }
    ],
    hiddenTestCases: [
      { input: '[2,5], 5', expectedOutput: '1' },
      { input: '[2,5], 2', expectedOutput: '0' },
      { input: '[-10, -5, 0, 3, 7, 12, 19], -5', expectedOutput: '1' }
    ],
    tags: ['Array', 'Binary Search']
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'Easy',
    estimatedTime: 15,
    companies: ['Amazon', 'Google', 'Cisco'],
    active: true,
    description: 'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.\n\nA subarray is a contiguous non-empty sequence of elements within an array.\n\nFollow-up: If you have figured out the O(n) solution, try coding another solution using the divide and conquer approach.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum 6.'
      },
      {
        input: 'nums = [1]',
        output: '1',
        explanation: 'The subarray [1] has the largest sum 1.'
      },
      {
        input: 'nums = [5,4,-1,7,8]',
        output: '23',
        explanation: 'The subarray [5,4,-1,7,8] has the largest sum 23.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
      { input: '[1]', expectedOutput: '1' },
      { input: '[5,4,-1,7,8]', expectedOutput: '23' }
    ],
    hiddenTestCases: [
      { input: '[-1]', expectedOutput: '-1' },
      { input: '[-2, -1]', expectedOutput: '-1' },
      { input: '[10, -2, 3, -4, 5]', expectedOutput: '12' }
    ],
    tags: ['Array', 'Divide and Conquer', 'Dynamic Programming']
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    slug: 'best-time-to-buy-and-sell-stock',
    difficulty: 'Easy',
    estimatedTime: 15,
    companies: ['Google', 'Goldman Sachs', 'Meta'],
    active: true,
    description: 'You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`-th day.\n\nYou want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.\n\nReturn the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return `0`.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    examples: [
      {
        input: 'prices = [7,1,5,3,6,4]',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.'
      },
      {
        input: 'prices = [7,6,4,3,1]',
        output: '0',
        explanation: 'In this case, no transactions are done and max profit = 0.'
      },
      {
        input: 'prices = [1,2]',
        output: '1',
        explanation: 'Buy on day 1 (price = 1) and sell on day 2 (price = 2), profit = 2-1 = 1.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[7,1,5,3,6,4]', expectedOutput: '5' },
      { input: '[7,6,4,3,1]', expectedOutput: '0' },
      { input: '[1,2]', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: '[2,4,1]', expectedOutput: '2' },
      { input: '[3,2,6,5,0,3]', expectedOutput: '4' },
      { input: '[10]', expectedOutput: '0' }
    ],
    tags: ['Array', 'Dynamic Programming']
  },
  {
    title: 'Single Number',
    slug: 'single-number',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Google', 'Apple', 'Amazon'],
    active: true,
    description: 'Given a non-empty array of integers `nums`, every element appears twice except for one. Find that single one.\n\nYou must implement a solution with a linear runtime complexity and use only constant extra space.\n\nHint: Bitwise XOR operation can cancel out paired numbers.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-3 * 10^4 <= nums[i] <= 3 * 10^4', 'Every element in nums appears twice except for one element which appears once.'],
    examples: [
      {
        input: 'nums = [2,2,1]',
        output: '1',
        explanation: '1 appears only once.'
      },
      {
        input: 'nums = [4,1,2,1,2]',
        output: '4',
        explanation: '4 appears only once.'
      },
      {
        input: 'nums = [1]',
        output: '1',
        explanation: 'Single element array returns 1.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[2,2,1]', expectedOutput: '1' },
      { input: '[4,1,2,1,2]', expectedOutput: '4' },
      { input: '[1]', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: '[-1,-1,-2]', expectedOutput: '-2' },
      { input: '[0,1,0]', expectedOutput: '1' },
      { input: '[99, 100, 99]', expectedOutput: '100' }
    ],
    tags: ['Array', 'Bit Manipulation']
  },
  {
    title: 'Majority Element',
    slug: 'majority-element',
    difficulty: 'Easy',
    estimatedTime: 12,
    companies: ['Amazon', 'Microsoft', 'Adobe'],
    active: true,
    description: 'Given an array `nums` of size `n`, return the majority element.\n\nThe majority element is the element that appears more than `⌊n / 2⌋` times. You may assume that the majority element always exists in the array.\n\nCould you solve the problem in linear time and in O(1) space?',
    constraints: ['n == nums.length', '1 <= n <= 5 * 10^4', '-10^9 <= nums[i] <= 10^9'],
    examples: [
      {
        input: 'nums = [3,2,3]',
        output: '3',
        explanation: '3 appears 2 times in an array of length 3.'
      },
      {
        input: 'nums = [2,2,1,1,1,2,2]',
        output: '2',
        explanation: '2 appears 4 times in an array of length 7.'
      },
      {
        input: 'nums = [6,5,5]',
        output: '5',
        explanation: '5 appears 2 times in an array of length 3.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[3,2,3]', expectedOutput: '3' },
      { input: '[2,2,1,1,1,2,2]', expectedOutput: '2' },
      { input: '[6,5,5]', expectedOutput: '5' }
    ],
    hiddenTestCases: [
      { input: '[1]', expectedOutput: '1' },
      { input: '[10, 9, 9, 9, 10]', expectedOutput: '9' },
      { input: '[-1, -1, -1, 2, 2]', expectedOutput: '-1' }
    ],
    tags: ['Array', 'Hash Table', 'Divide and Conquer', 'Counting', 'Sorting']
  },
  {
    title: 'Move Zeroes',
    slug: 'move-zeroes',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Meta', 'Bloomberg', 'Apple'],
    active: true,
    description: 'Given an integer array `nums`, move all `0`s to the end of it while maintaining the relative order of the non-zero elements.\n\nReturn the modified array.\n\nNote that you must do this in-place without making a copy of the array.',
    constraints: ['1 <= nums.length <= 10^4', '-2^31 <= nums[i] <= 2^31 - 1'],
    examples: [
      {
        input: 'nums = [0,1,0,3,12]',
        output: '[1,3,12,0,0]',
        explanation: 'Zeros are shifted to the back while 1, 3, 12 maintain order.'
      },
      {
        input: 'nums = [0]',
        output: '[0]',
        explanation: 'Single element zero array remains [0].'
      },
      {
        input: 'nums = [4,2,4,0,0,3,0,51,0]',
        output: '[4,2,4,3,51,0,0,0,0]',
        explanation: 'Non-zero numbers preserved in relative order.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[0,1,0,3,12]', expectedOutput: '[1,3,12,0,0]' },
      { input: '[0]', expectedOutput: '[0]' },
      { input: '[4,2,4,0,0,3,0,51,0]', expectedOutput: '[4,2,4,3,51,0,0,0,0]' }
    ],
    hiddenTestCases: [
      { input: '[1,2,3]', expectedOutput: '[1,2,3]' },
      { input: '[0,0,1]', expectedOutput: '[1,0,0]' },
      { input: '[-1,0,1]', expectedOutput: '[-1,1,0]' }
    ],
    tags: ['Array', 'Two Pointers']
  },
  {
    title: 'Missing Number',
    slug: 'missing-number',
    difficulty: 'Easy',
    estimatedTime: 10,
    companies: ['Amazon', 'Microsoft', 'Capital One'],
    active: true,
    description: 'Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is missing from the array.\n\nFollow up: Could you implement a solution using only O(1) extra space complexity and O(n) runtime complexity?',
    constraints: ['n == nums.length', '1 <= n <= 10^4', '0 <= nums[i] <= n', 'All the numbers of nums are unique.'],
    examples: [
      {
        input: 'nums = [3,0,1]',
        output: '2',
        explanation: 'n = 3 since there are 3 numbers, so all numbers are in the range [0,3]. 2 is the missing number.'
      },
      {
        input: 'nums = [0,1]',
        output: '2',
        explanation: 'n = 2 since there are 2 numbers, so all numbers are in the range [0,2]. 2 is the missing number.'
      },
      {
        input: 'nums = [9,6,4,2,3,5,7,0,1]',
        output: '8',
        explanation: 'n = 9, so range is [0,9]. 8 is the missing number.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[3,0,1]', expectedOutput: '2' },
      { input: '[0,1]', expectedOutput: '2' },
      { input: '[9,6,4,2,3,5,7,0,1]', expectedOutput: '8' }
    ],
    hiddenTestCases: [
      { input: '[0]', expectedOutput: '1' },
      { input: '[1]', expectedOutput: '0' },
      { input: '[1,2,3,4,5]', expectedOutput: '0' }
    ],
    tags: ['Array', 'Hash Table', 'Math', 'Binary Search', 'Bit Manipulation']
  },

  // ==========================================
  // MEDIUM PROBLEMS (14 - 21)
  // ==========================================
  {
    title: '3Sum',
    slug: '3sum',
    difficulty: 'Medium',
    estimatedTime: 25,
    companies: ['Meta', 'Amazon', 'Apple', 'Google'],
    active: true,
    description: 'Given an integer array nums, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.\n\nNotice that the solution set must not contain duplicate triplets.\n\nReturn the triplets in JSON array format.',
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    examples: [
      {
        input: 'nums = [-1,0,1,2,-1,-4]',
        output: '[[-1,-1,2],[-1,0,1]]',
        explanation: 'nums[0] + nums[1] + nums[2] = (-1) + 0 + 1 = 0.\nnums[1] + nums[2] + nums[4] = 0 + 1 + (-1) = 0.\nnums[0] + nums[3] + nums[4] = (-1) + 2 + (-1) = 0.\nThe distinct triplets are [-1,-1,2] and [-1,0,1].'
      },
      {
        input: 'nums = [0,1,1]',
        output: '[]',
        explanation: 'The only possible triplet does not sum up to 0.'
      },
      {
        input: 'nums = [0,0,0]',
        output: '[[0,0,0]]',
        explanation: 'The only possible triplet sums up to 0.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[-1,0,1,2,-1,-4]', expectedOutput: '[[-1,-1,2],[-1,0,1]]' },
      { input: '[0,1,1]', expectedOutput: '[]' },
      { input: '[0,0,0]', expectedOutput: '[[0,0,0]]' }
    ],
    hiddenTestCases: [
      { input: '[-2,0,1,1,2]', expectedOutput: '[[-2,0,2],[-2,1,1]]' },
      { input: '[1,2,-2,-1]', expectedOutput: '[]' },
      { input: '[-4,-2,-2,-2,0,1,2,2,2,3,3,4,4,6,6]', expectedOutput: '[[-4,-2,6],[-4,0,4],[-4,1,3],[-4,2,2],[-2,-2,4],[-2,0,2]]' }
    ],
    tags: ['Array', 'Two Pointers', 'Sorting']
  },
  {
    title: 'Container With Most Water',
    slug: 'container-with-most-water',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Amazon', 'Google', 'Meta', 'Adobe'],
    active: true,
    description: 'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i`-th line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.\n\nNotice that you may not slant the container.',
    constraints: ['n == height.length', '2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      {
        input: 'height = [1,8,6,2,5,4,8,3,7]',
        output: '49',
        explanation: 'The vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water the container can contain is 49 (between index 1 height 8 and index 8 height 7, width 7 * min(8,7) = 49).'
      },
      {
        input: 'height = [1,1]',
        output: '1',
        explanation: 'The area is 1 * min(1, 1) = 1.'
      },
      {
        input: 'height = [4,3,2,1,4]',
        output: '16',
        explanation: 'Max area is between lines at index 0 and 4: 4 * min(4, 4) = 16.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,8,6,2,5,4,8,3,7]', expectedOutput: '49' },
      { input: '[1,1]', expectedOutput: '1' },
      { input: '[4,3,2,1,4]', expectedOutput: '16' }
    ],
    hiddenTestCases: [
      { input: '[1,2,1]', expectedOutput: '2' },
      { input: '[2,3,4,5,18,17,6]', expectedOutput: '17' },
      { input: '[1,2,4,3]', expectedOutput: '4' }
    ],
    tags: ['Array', 'Two Pointers', 'Greedy']
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Amazon', 'Microsoft', 'Bloomberg', 'Meta'],
    active: true,
    description: 'Given a string `s`, find the length of the longest substring without repeating characters.\n\nA substring is a contiguous sequence of characters within a string.\n\nOptimize your solution using the Sliding Window algorithm.',
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.'
      },
      {
        input: 's = "bbbbb"',
        output: '1',
        explanation: 'The answer is "b", with the length of 1.'
      },
      {
        input: 's = "pwwkew"',
        output: '3',
        explanation: 'The answer is "wke", with the length of 3. Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '"abcabcbb"', expectedOutput: '3' },
      { input: '"bbbbb"', expectedOutput: '1' },
      { input: '"pwwkew"', expectedOutput: '3' }
    ],
    hiddenTestCases: [
      { input: '""', expectedOutput: '0' },
      { input: '" "', expectedOutput: '1' },
      { input: '"au"', expectedOutput: '2' },
      { input: '"dvdf"', expectedOutput: '3' }
    ],
    tags: ['Hash Table', 'String', 'Sliding Window']
  },
  {
    title: 'Group Anagrams',
    slug: 'group-anagrams',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Amazon', 'Yandex', 'Uber'],
    active: true,
    description: 'Given an array of strings `strs`, group the anagrams together. You can return the answer in any order.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'strs[i] consists of lowercase English letters.'],
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
        explanation: 'Groups of anagrams grouped together.'
      },
      {
        input: 'strs = [""]',
        output: '[[""]]',
        explanation: 'Empty string grouped.'
      },
      {
        input: 'strs = ["a"]',
        output: '[["a"]]',
        explanation: 'Single character grouped.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: '[""]', expectedOutput: '[[""]]' },
      { input: '["a"]', expectedOutput: '[["a"]]' }
    ],
    hiddenTestCases: [
      { input: '["ab","ba","abc","cba"]', expectedOutput: '[["ab","ba"],["abc","cba"]]' },
      { input: '["listen","silent","enlist"]', expectedOutput: '[["enlist","listen","silent"]]' }
    ],
    tags: ['Array', 'Hash Table', 'String', 'Sorting']
  },
  {
    title: 'Top K Frequent Elements',
    slug: 'top-k-frequent-elements',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Meta', 'Amazon', 'Pocket Gems'],
    active: true,
    description: 'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements. You may return the answer in any order.\n\nYour algorithm\'s time complexity must be better than O(n log n), where n is the array\'s size.',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4', 'k is in the range [1, the number of unique elements in the array].', 'It is guaranteed that the answer is unique.'],
    examples: [
      {
        input: 'nums = [1,1,1,2,2,3], k = 2',
        output: '[1,2]',
        explanation: '1 appears 3 times, 2 appears 2 times, and 3 appears 1 time. Top 2 frequent elements are 1 and 2.'
      },
      {
        input: 'nums = [1], k = 1',
        output: '[1]',
        explanation: 'Single element array returns [1].'
      },
      {
        input: 'nums = [4,4,4,6,6,7], k = 1',
        output: '[4]',
        explanation: '4 appears 3 times.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,1,1,2,2,3], 2', expectedOutput: '[1,2]' },
      { input: '[1], 1', expectedOutput: '[1]' },
      { input: '[4,4,4,6,6,7], 1', expectedOutput: '[4]' }
    ],
    hiddenTestCases: [
      { input: '[-1,-1,2,2,2,3], 2', expectedOutput: '[2,-1]' },
      { input: '[1,2,3,4,5,6,7,8,9], 1', expectedOutput: '[1]' }
    ],
    tags: ['Array', 'Hash Table', 'Divide and Conquer', 'Sorting', 'Heap', 'Bucket Sort']
  },
  {
    title: 'Product of Array Except Self',
    slug: 'product-of-array-except-self',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Amazon', 'Apple', 'Meta', 'Microsoft'],
    active: true,
    description: 'Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.\n\nThe product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer.\n\nYou must write an algorithm that runs in `O(n)` time and without using the division operation.',
    constraints: ['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30', 'The product of any prefix or suffix of nums fits in a 32-bit integer.'],
    examples: [
      {
        input: 'nums = [1,2,3,4]',
        output: '[24,12,8,6]',
        explanation: 'answer[0] = 2*3*4 = 24\nanswer[1] = 1*3*4 = 12\nanswer[2] = 1*2*4 = 8\nanswer[3] = 1*2*3 = 6'
      },
      {
        input: 'nums = [-1,1,0,-3,3]',
        output: '[0,0,9,0,0]',
        explanation: 'With one zero in array, products except at zero index become zero.'
      },
      {
        input: 'nums = [2,3,5]',
        output: '[15,10,6]',
        explanation: 'answer[0] = 15, answer[1] = 10, answer[2] = 6.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,2,3,4]', expectedOutput: '[24,12,8,6]' },
      { input: '[-1,1,0,-3,3]', expectedOutput: '[0,0,9,0,0]' },
      { input: '[2,3,5]', expectedOutput: '[15,10,6]' }
    ],
    hiddenTestCases: [
      { input: '[0,0]', expectedOutput: '[0,0]' },
      { input: '[5,2]', expectedOutput: '[2,5]' },
      { input: '[-2,3,4]', expectedOutput: '[12,-8,-6]' }
    ],
    tags: ['Array', 'Prefix Sum']
  },
  {
    title: 'Daily Temperatures',
    slug: 'daily-temperatures',
    difficulty: 'Medium',
    estimatedTime: 20,
    companies: ['Meta', 'Amazon', 'Google'],
    active: true,
    description: 'Given an array of integers `temperatures` represents the daily temperatures, return an array `answer` such that `answer[i]` is the number of days you have to wait after the `i`-th day to get a warmer temperature. If there is no future day for which this is possible, keep `answer[i] == 0` instead.',
    constraints: ['1 <= temperatures.length <= 10^5', '30 <= temperatures[i] <= 100'],
    examples: [
      {
        input: 'temperatures = [73,74,75,71,69,72,76,73]',
        output: '[1,1,4,2,1,1,0,0]',
        explanation: 'Day 0 (73): Day 1 is 74 (wait 1 day).\nDay 1 (74): Day 2 is 75 (wait 1 day).\nDay 2 (75): Day 6 is 76 (wait 4 days).'
      },
      {
        input: 'temperatures = [30,40,50,60]',
        output: '[1,1,1,0]',
        explanation: 'Each day is warmer than the previous except the last day.'
      },
      {
        input: 'temperatures = [30,60,90]',
        output: '[1,1,0]',
        explanation: 'Warming sequence.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[73,74,75,71,69,72,76,73]', expectedOutput: '[1,1,4,2,1,1,0,0]' },
      { input: '[30,40,50,60]', expectedOutput: '[1,1,1,0]' },
      { input: '[30,60,90]', expectedOutput: '[1,1,0]' }
    ],
    hiddenTestCases: [
      { input: '[89,89,89]', expectedOutput: '[0,0,0]' },
      { input: '[50,45,40,35]', expectedOutput: '[0,0,0]' }
    ],
    tags: ['Array', 'Stack', 'Monotonic Stack']
  },
  {
    title: 'Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    estimatedTime: 25,
    companies: ['Amazon', 'Microsoft', 'Bloomberg'],
    active: true,
    description: 'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return `-1`.\n\nYou may assume that you have an infinite number of each kind of coin.',
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    examples: [
      {
        input: 'coins = [1,2,5], amount = 11',
        output: '3',
        explanation: '11 = 5 + 5 + 1 (3 coins total).'
      },
      {
        input: 'coins = [2], amount = 3',
        output: '-1',
        explanation: 'Amount 3 cannot be made with denomination 2.'
      },
      {
        input: 'coins = [1], amount = 0',
        output: '0',
        explanation: '0 coins needed for amount 0.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,2,5], 11', expectedOutput: '3' },
      { input: '[2], 3', expectedOutput: '-1' },
      { input: '[1], 0', expectedOutput: '0' }
    ],
    hiddenTestCases: [
      { input: '[186,419,83,408], 6249', expectedOutput: '20' },
      { input: '[2,5,10,1], 27', expectedOutput: '4' }
    ],
    tags: ['Array', 'Dynamic Programming', 'Breadth-First Search']
  },

  // ==========================================
  // HARD PROBLEMS (22 - 24)
  // ==========================================
  {
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    estimatedTime: 35,
    companies: ['Amazon', 'Goldman Sachs', 'Google', 'Meta'],
    active: true,
    description: 'Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.\n\nOptimize your solution using Two Pointers or Dynamic Programming in O(n) time complexity.',
    constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'The elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are trapped.'
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        output: '9',
        explanation: '9 units of rain water trapped.'
      },
      {
        input: 'height = [3,0,2,0,4]',
        output: '7',
        explanation: '7 units of rain water trapped between bars.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expectedOutput: '6' },
      { input: '[4,2,0,3,2,5]', expectedOutput: '9' },
      { input: '[3,0,2,0,4]', expectedOutput: '7' }
    ],
    hiddenTestCases: [
      { input: '[2,0,2]', expectedOutput: '2' },
      { input: '[5,4,1,2]', expectedOutput: '1' },
      { input: '[0,0,0]', expectedOutput: '0' }
    ],
    tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Stack', 'Monotonic Stack']
  },
  {
    title: 'Merge k Sorted Lists',
    slug: 'merge-k-sorted-lists',
    difficulty: 'Hard',
    estimatedTime: 35,
    companies: ['Meta', 'Amazon', 'Google', 'Microsoft'],
    active: true,
    description: 'You are given an array of `k` sorted arrays `lists`, where each sub-array is sorted in ascending order.\n\nMerge all the sorted sub-arrays into one single sorted array and return it.\n\nAim for optimal O(N log k) time complexity using Min-Heap / Priority Queue or Divide and Conquer.',
    constraints: ['k == lists.length', '0 <= k <= 10^4', '0 <= lists[i].length <= 500', '-10^4 <= lists[i][j] <= 10^4', 'lists[i] is sorted in ascending order.', 'The sum of lists[i].length will not exceed 10^4.'],
    examples: [
      {
        input: 'lists = [[1,4,5],[1,3,4],[2,6]]',
        output: '[1,1,2,3,4,4,5,6]',
        explanation: 'The sorted arrays are merged into one sorted array: 1->1->2->3->4->4->5->6.'
      },
      {
        input: 'lists = []',
        output: '[]',
        explanation: 'No lists provided.'
      },
      {
        input: 'lists = [[]]',
        output: '[]',
        explanation: 'One empty list provided.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' },
      { input: '[]', expectedOutput: '[]' },
      { input: '[[]]', expectedOutput: '[]' }
    ],
    hiddenTestCases: [
      { input: '[[1],[2],[3]]', expectedOutput: '[1,2,3]' },
      { input: '[[-2,-1,0],[1,2]]', expectedOutput: '[-2,-1,0,1,2]' }
    ],
    tags: ['Array', 'Divide and Conquer', 'Heap (Priority Queue)', 'Merge Sort']
  },
  {
    title: 'First Missing Positive',
    slug: 'first-missing-positive',
    difficulty: 'Hard',
    estimatedTime: 30,
    companies: ['Amazon', 'Microsoft', 'Meta'],
    active: true,
    description: 'Given an unsorted integer array `nums`, return the smallest positive integer that is not present in `nums`.\n\nYou must implement an algorithm that runs in `O(n)` time and uses `O(1)` auxiliary space.',
    constraints: ['1 <= nums.length <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
    examples: [
      {
        input: 'nums = [1,2,0]',
        output: '3',
        explanation: 'The numbers in the range [1,2] are all in the array. 3 is the smallest missing positive integer.'
      },
      {
        input: 'nums = [3,4,-1,1]',
        output: '2',
        explanation: '1 is in the array but 2 is missing.'
      },
      {
        input: 'nums = [7,8,9,11,12]',
        output: '1',
        explanation: 'Smallest positive integer 1 is missing.'
      }
    ],
    supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'kotlin'],
    visibleTestCases: [
      { input: '[1,2,0]', expectedOutput: '3' },
      { input: '[3,4,-1,1]', expectedOutput: '2' },
      { input: '[7,8,9,11,12]', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: '[1]', expectedOutput: '2' },
      { input: '[2]', expectedOutput: '1' },
      { input: '[-5,-10,0,2,3]', expectedOutput: '1' }
    ],
    tags: ['Array', 'Hash Table']
  }
];

module.exports = INITIAL_PROBLEMS;
