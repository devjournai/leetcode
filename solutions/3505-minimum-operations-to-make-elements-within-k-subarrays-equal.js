/**
 * Minimum Operations to Make Elements Within K Subarrays Equal
 * Intuition: Making a window of length x equal costs the L1 distance to its median. Then pick k non-overlapping such windows with DP (take or skip each start).
 * Approach: 1. Slide a window of size x, maintain two balanced halves around the median, record ops to equalize. 2. DP[i][k]: min ops from index i with k windows left — skip i or take window i and jump i+x. 3. Return DP from 0 with k windows.
 * Dry Run: nums = [2, 9, 2], x = 3, k = 1. One window median 2, ops |9-2|=7.
 * Time Complexity: O(N * K + N * X)
 * Space Complexity: O(N * K)
 */
var minOperations = function (nums, x, k) {
  const n = nums.length;
  const sorted = [...new Set(nums)].sort((a, b) => a - b);
  const m = sorted.length;

  const rank = new Map();

  for (let i = 0; i < m; i++) {
    rank.set(sorted[i], i + 1);
  }

  const countTree = new Int32Array(m + 1);
  const sumTree = new Float64Array(m + 1);

  const update = (index, countDelta, sumDelta) => {
    while (index <= m) {
      countTree[index] += countDelta;
      sumTree[index] += sumDelta;
      index += index & -index;
    }
  };

  const query = (index) => {
    let count = 0;
    let sum = 0;

    while (index > 0) {
      count += countTree[index];
      sum += sumTree[index];
      index -= index & -index;
    }

    return [count, sum];
  };

  let maxBit = 1;

  while (maxBit * 2 <= m) {
    maxBit *= 2;
  }

  const findKth = (target) => {
    let index = 0;

    for (let bit = maxBit; bit > 0; bit >>= 1) {
      const next = index + bit;

      if (next <= m && countTree[next] < target) {
        index = next;
        target -= countTree[next];
      }
    }

    return index + 1;
  };

  const windowCount = n - x + 1;
  const costs = new Float64Array(windowCount);

  const medianPosition = Math.ceil(x / 2);

  let windowSum = 0;

  for (let i = 0; i < n; i++) {
    const value = nums[i];
    const index = rank.get(value);

    update(index, 1, value);
    windowSum += value;
    if (i >= x) {
      const outgoing = nums[i - x];
      const outgoingIndex = rank.get(outgoing);

      update(outgoingIndex, -1, -outgoing);
      windowSum -= outgoing;
    }

    if (i >= x - 1) {
      const medianIndex = findKth(medianPosition);
      const median = sorted[medianIndex - 1];
      const [leftCount, leftSum] = query(medianIndex);
      const rightCount = x - leftCount;
      const rightSum = windowSum - leftSum;

      const cost =
        median * leftCount - leftSum + rightSum - median * rightCount;

      costs[i - x + 1] = cost;
    }
  }

  const width = k + 1;

  const dp = new Float64Array((n + 1) * width);
  dp.fill(Infinity);

  for (let j = 0; j <= n; j++) {
    dp[j * width] = 0;
  }

  for (let j = 1; j <= n; j++) {
    const currentBase = j * width;
    const previousBase = (j - 1) * width;
    const maxSelected = Math.min(k, Math.floor(j / x));

    for (let t = 1; t <= maxSelected; t++) {
      const skip = dp[previousBase + t];
      const start = j - x;

      const pick = dp[start * width + (t - 1)] + costs[start];

      dp[currentBase + t] = Math.min(skip, pick);
    }
  }

  return dp[n * width + k];
};
