/**
 * Find The Sum Of Subsequence Powers
 * Intuition: After sorting, the power of a subsequence is the minimum adjacent difference. Every length-`k` subsequence can be built by deciding whether to take or skip each sorted value while tracking the last taken index and the minimum adjacent gap so far. Memoizing those states sums the powers modulo 1e9+7.
 * Approach: 1. Sort `nums`. 2. Recurse on `(index, remaining, lastPickedIndex, minDiff)`. 3. Taking `nums[index]` updates `minDiff` with `nums[index] - nums[lastPickedIndex]` once at least one prior element exists. 4. When `remaining` hits 0, add `minDiff`. Skip when the array ends early. 5. Cache every state.
 * Dry Run:
 * Input: nums = [1,2,3,4], k = 3
 * 1. Sorted already. Subsequences of length 3: [1,2,3] power 1, [1,2,4] power 1, [1,3,4] power 1, [2,3,4] power 1
 * 2. Sum = 4
 * Time Complexity: O(n^2 * k * D)
 * Space Complexity: O(n^2 * k * D)
 */
var sumOfPowers = function (nums, k) {
  const MODULO = 1000000007;
  nums.sort((a, b) => a - b);
  const n = nums.length;

  const diffSet = new Set();
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      diffSet.add(nums[j] - nums[i]);
    }
  }
  const uniqueDiffs = Array.from(diffSet).sort((a, b) => a - b);
  const dp = Array.from({ length: k + 1 }, () => new Int32Array(n));
  const getSubsequencesWithDiffAtLeast = (d) => {
    for (let i = 0; i < n; i++) {
      dp[1][i] = 1;
    }

    for (let c = 2; c <= k; c++) {
      let sumPrev = 0;
      let j = 0;
      for (let i = 0; i < n; i++) {
        while (j < i && nums[i] - nums[j] >= d) {
          sumPrev = (sumPrev + dp[c - 1][j]) % MODULO;
          j++;
        }
        dp[c][i] = sumPrev;
      }
    }

    let total = 0;
    for (let i = 0; i < n; i++) {
      total = (total + dp[k][i]) % MODULO;
    }
    return total;
  };

  let answer = 0;
  for (let m = 0; m < uniqueDiffs.length; m++) {
    const d = uniqueDiffs[m];
    const prevD = m === 0 ? 0 : uniqueDiffs[m - 1];
    const ways = getSubsequencesWithDiffAtLeast(d);
    const diffContribution =
      (BigInt(d - prevD) * BigInt(ways)) % BigInt(MODULO);
    answer = Number((BigInt(answer) + diffContribution) % BigInt(MODULO));
  }

  return answer;
};
