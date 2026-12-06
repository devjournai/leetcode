/**
 * Find X Value of Array II
 * Intuition: Maintain a segment tree of suffix-product remainders modulo k so each update and each suffix query is O(k log n).
 * Approach: 1. Reduce nums and update values modulo k. 2. Each node stores product % k and how many prefixes of that segment have remainder r. 3. Merge left then right using left.prod. 4. For each query update index then ask remain[x] on [start, n).
 * Dry Run: nums = [2, 3], k = 2, query update then count suffix products with remainder 0.
 * Time Complexity: O(K * (N + Q log N))
 * Space Complexity: O(N * K)
 */
var resultArray = function (nums, k, queries) {
  const n = nums.length;
  let M = 1;
  while (M < n) M <<= 1;

  const treeProd = new Int32Array(2 * M);
  const treeRemain = new Int32Array(2 * M * k);

  for (let i = 0; i < n; i++) {
    const val = ((nums[i] % k) + k) % k;
    const leaf = M + i;
    treeProd[leaf] = val;
    treeRemain[leaf * k + val] = 1;
  }

  for (let i = n; i < M; i++) {
    treeProd[M + i] = 1;
  }

  for (let pos = M - 1; pos >= 1; pos--) {
    const L = pos << 1;
    const R = (pos << 1) | 1;
    const leftProd = treeProd[L];
    treeProd[pos] = (leftProd * treeProd[R]) % k;

    const pIdx = pos * k;
    const lIdx = L * k;
    const rIdx = R * k;

    for (let j = 0; j < k; j++) {
      treeRemain[pIdx + j] = treeRemain[lIdx + j];
    }
    for (let j = 0; j < k; j++) {
      const target = (j * leftProd) % k;
      treeRemain[pIdx + target] += treeRemain[rIdx + j];
    }
  }

  // Iterative update with zero allocations
  function update(index, val) {
    let pos = M + index;
    const pIdx = pos * k;
    for (let j = 0; j < k; j++) treeRemain[pIdx + j] = 0;
    treeRemain[pIdx + val] = 1;
    treeProd[pos] = val;

    pos >>= 1;
    while (pos > 0) {
      const L = pos << 1;
      const R = (pos << 1) | 1;
      const leftProd = treeProd[L];
      treeProd[pos] = (leftProd * treeProd[R]) % k;

      const pIndex = pos * k;
      const lIndex = L * k;
      const rIndex = R * k;

      for (let j = 0; j < k; j++) {
        treeRemain[pIndex + j] = treeRemain[lIndex + j];
      }
      for (let j = 0; j < k; j++) {
        const target = (j * leftProd) % k;
        treeRemain[pIndex + target] += treeRemain[rIndex + j];
      }
      pos >>= 1;
    }
  }

  const leftNodes = new Int32Array(64);
  const rightNodes = new Int32Array(64);
  const tempRemain = new Int32Array(k);
  const nextRemain = new Int32Array(k);

  function query(start, end, x) {
    let l = M + start;
    let r = M + end;
    let leftLen = 0,
      rightLen = 0;

    while (l <= r) {
      if ((l & 1) === 1) {
        leftNodes[leftLen++] = l;
        l++;
      }
      if ((r & 1) === 0) {
        rightNodes[rightLen++] = r;
        r--;
      }
      l >>= 1;
      r >>= 1;
    }

    let firstNode = leftLen > 0 ? leftNodes[0] : rightNodes[--rightLen];
    let currProd = treeProd[firstNode];
    let offset = firstNode * k;
    for (let j = 0; j < k; j++) {
      tempRemain[j] = treeRemain[offset + j];
    }

    let startIdx = firstNode === leftNodes[0] ? 1 : 0;

    for (let i = startIdx; i < leftLen; i++) {
      const nodeIdx = leftNodes[i];
      const nodeProd = treeProd[nodeIdx];
      const nodeOffset = nodeIdx * k;

      for (let j = 0; j < k; j++) nextRemain[j] = tempRemain[j];
      for (let j = 0; j < k; j++) {
        const target = (j * currProd) % k;
        nextRemain[target] += treeRemain[nodeOffset + j];
      }
      currProd = (currProd * nodeProd) % k;
      for (let j = 0; j < k; j++) tempRemain[j] = nextRemain[j];
    }

    for (let i = rightLen - 1; i >= 0; i--) {
      const nodeIdx = rightNodes[i];
      const nodeProd = treeProd[nodeIdx];
      const nodeOffset = nodeIdx * k;

      for (let j = 0; j < k; j++) nextRemain[j] = tempRemain[j];
      for (let j = 0; j < k; j++) {
        const target = (j * currProd) % k;
        nextRemain[target] += treeRemain[nodeOffset + j];
      }
      currProd = (currProd * nodeProd) % k;
      for (let j = 0; j < k; j++) tempRemain[j] = nextRemain[j];
    }

    return tempRemain[x];
  }

  const qLen = queries.length;
  const answer = new Array(qLen);

  for (let i = 0; i < qLen; i++) {
    const [index, value, start, x] = queries[i];
    const val = ((value % k) + k) % k;
    const targetX = ((x % k) + k) % k;
    update(index, val);
    answer[i] = query(start, n - 1, targetX);
  }
  return answer;
};
