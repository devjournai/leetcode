/**
 * Minimum Moves to Clean the Classroom
 * Intuition: Collect every litter cell 'L' without walking through 'X'. Energy drops by 1 per step and resets at 'R'. BFS on (row, col, energy, remaining-litter mask).
 * Approach: 1. Map each L to a bit. 2. BFS from S with full energy and all L bits set. 3. Stepping onto R restores energy; onto L clears that bit. 4. First time mask is 0 is the answer; else -1.
 * Dry Run: classroom = ["S.", "L."], energy = 2. One step to L, mask 0 in 1 move.
 * Time Complexity: O(M * N * Energy * 2^L)
 * Space Complexity: O(M * N * Energy * 2^L)
 */
var minMoves = function (classroom, energy) {
  const m = classroom.length;
  const n = classroom[0].length;
  const litterId = Array.from({ length: m }, () => new Int8Array(n).fill(-1));
  let startR = 0,
    startC = 0,
    litterCount = 0;

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const cell = classroom[i][j];
      if (cell === "S") {
        startR = i;
        startC = j;
      } else if (cell === "L") {
        litterId[i][j] = litterCount++;
      }
    }
  }

  if (litterCount === 0) return 0;

  const fullMask = (1 << litterCount) - 1;
  const energyPlus1 = energy + 1;
  const totalStates = m * n * energyPlus1 * (1 << litterCount);

  const visited = new Uint8Array(totalStates);
  const queue = new Int32Array(totalStates);
  let head = 0,
    tail = 0;

  const getVisIndex = (r, c, e, msk) => {
    return (((r * n + c) * energyPlus1 + e) << litterCount) | msk;
  };

  const packState = (r, c, e, msk) => {
    return (r << 21) | (c << 16) | (e << 10) | msk;
  };

  const startVisIdx = getVisIndex(startR, startC, energy, fullMask);
  visited[startVisIdx] = 1;
  queue[tail++] = packState(startR, startC, energy, fullMask);

  let moves = 0;
  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, 1];

  while (head < tail) {
    const levelSize = tail - head;
    for (let s = 0; s < levelSize; s++) {
      const state = queue[head++];
      const mask = state & 1023;
      const curEnergy = (state >> 10) & 63;
      const c = (state >> 16) & 31;
      const r = (state >> 21) & 31;

      if (curEnergy <= 0) continue;

      for (let k = 0; k < 4; k++) {
        const nr = r + dr[k];
        const nc = c + dc[k];

        if (
          nr < 0 ||
          nr >= m ||
          nc < 0 ||
          nc >= n ||
          classroom[nr][nc] === "X"
        ) {
          continue;
        }

        const cellChar = classroom[nr][nc];
        const nextEnergy = cellChar === "R" ? energy : curEnergy - 1;
        let nextMask = mask;

        if (cellChar === "L") {
          const lId = litterId[nr][nc];
          if (lId !== -1) {
            nextMask &= ~(1 << lId);
          }
        }

        if (nextMask === 0) {
          return moves + 1;
        }

        const visIdx = getVisIndex(nr, nc, nextEnergy, nextMask);
        if (visited[visIdx] === 0) {
          visited[visIdx] = 1;
          queue[tail++] = packState(nr, nc, nextEnergy, nextMask);
        }
      }
    }
    moves++;
  }

  return -1;
};
