/**
 * Find Subtree Sizes After Changes
 * Intuition: Each node may reattach to its closest ancestor with the same character. After rewriting parents, subtree sizes are standard DFS sizes on the new tree.
 * Approach: 1. For every node i > 0, walk original parents until a same-character ancestor (or root). 2. Build an adjacency list from the new parents. 3. DFS from 0, setting ans[u] = 1 + sum of children's sizes.
 * Dry Run: parent = [-1, 0, 0, 1], s = "aabc". Node 3 ('c') has no same-letter ancestor. Node 2 ('a') reparents to 0. Sizes follow the new tree.
 * Time Complexity: O(N * H)
 * Space Complexity: O(N)
 */

var findSubtreeSizes = function (parent, s) {
  const n = parent.length;
  const tree = Array.from({ length: n }, () => []);

  for (let i = 1; i < n; i++) {
    tree[parent[i]].push(i);
  }

  const newParent = parent.slice();
  const lastSeen = new Map();

  function updateParents(node) {
    const char = s[node];

    if (lastSeen.has(char)) {
      newParent[node] = lastSeen.get(char);
    }

    const previous = lastSeen.get(char);
    lastSeen.set(char, node);

    for (const child of tree[node]) {
      updateParents(child);
    }

    if (previous === undefined) {
      lastSeen.delete(char);
    } else {
      lastSeen.set(char, previous);
    }
  }

  updateParents(0);

  const newTree = Array.from({ length: n }, () => []);

  for (let i = 1; i < n; i++) {
    newTree[newParent[i]].push(i);
  }

  const sizes = Array(n).fill(0);

  function dfs(node) {
    let size = 1;

    for (const child of newTree[node]) {
      size += dfs(child);
    }

    sizes[node] = size;
    return size;
  }

  dfs(0);

  return sizes;
};
