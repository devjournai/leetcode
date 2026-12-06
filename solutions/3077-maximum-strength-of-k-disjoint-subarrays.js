/**
 * Maximum Strength of K Disjoint Subarrays
 * Intuition: Strength is sum(subarray_i) * (k - i + 1) with alternating signs starting positive for the first of k subarrays. DP decides, at each index, whether to skip (only when starting a new subarray), extend the current one, or close it.
 * Approach: 1. Recurse on (index, remainingSubarrays, startingFresh). 2. If remainingSubarrays is 0, return 0; if too few elements remain, return -infinity. 3. Gain for nums[i] is sign(remaining) * nums[i] * remaining. 4. Options: skip when fresh; include and continue; include and start the next subarray. 5. Memoize all three dimensions.
 * Dry Run: nums = [1, 2, 3, -1, 2], k = 3. Split [1,2,3], [-1], [2]. Remaining-k signs give 6*3 - (-1)*2 + 2*1 = 22.
 * Time Complexity: O(n * k)
 * Space Complexity: O(n * k)
 */
var maximumStrength = function (nums, k) {
  const MIN_INF = -Infinity;
  let dp = new Array(k + 1).fill(MIN_INF);
  let curr = new Array(k + 1).fill(MIN_INF);

  dp[0] = 0;
  curr[0] = 0;

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    const maxJ = Math.min(i + 1, k);
    for (let j = maxJ; j >= 1; j--) {
      const sign = j % 2 === 1 ? 1 : -1;
      const weight = k - j + 1;
      const gain = x * sign * weight;
      const maxPrev = Math.max(curr[j], dp[j - 1]);

      if (maxPrev !== MIN_INF) {
        curr[j] = maxPrev + gain;
      }

      dp[j] = Math.max(dp[j], curr[j]);
    }
  }

  return dp[k];
};
