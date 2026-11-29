// Whiteboards for the Number of Islands guide, on the guide's 4 by 5 example (answer 4):
//   1 1 0 0 1
//   1 0 0 1 1
//   0 0 1 0 0
//   0 1 0 0 0
// Islands in scan order: A (0,0) (0,1) (1,0), B (0,4) (1,4) (1,3), C (2,2), D (3,1).
const { board } = require('./kit');

const ROWS = ['11001', '10011', '00100', '01000'];
const LAND = (r, c) => ROWS[r][c] === '1';
const ISLAND = { '0,0': 'A', '0,1': 'A', '1,0': 'A', '0,4': 'B', '1,4': 'B', '1,3': 'B', '2,2': 'C', '3,1': 'D' };
const SHADE = { A: 'bl', B: 'gl', C: 'ol', D: 'rl' };
const INK = { A: 'b', B: 'g', C: 'o', D: 'r' };

function map(b, x, y, size, { label = () => '', fill, tc } = {}) {
  b.grid(x, y, 4, 5, size, {
    fill: fill || ((r, c) => (LAND(r, c) ? SHADE[ISLAND[`${r},${c}`]] : undefined)),
    label, tsize: 15, tc: tc || ((r, c) => (LAND(r, c) ? INK[ISLAND[`${r},${c}`]] : 'm')),
  });
  for (let c = 0; c < 5; c++) b.text(x + c * size + (size - 3) / 2, y - 8, String(c), { size: 13, c: 'm' });
  for (let r = 0; r < 4; r++) b.text(x - 10, y + r * size + size / 2 + 4, String(r), { size: 13, c: 'm' });
  return (r, c) => [x + c * size + (size - 3) / 2, y + r * size + (size - 3) / 2];
}

const boards = {
  /* recursive DFS: sink every cell of an island, one call per cell */
  rec() {
    const b = board(901);
    const order = { '0,0': 'A1', '1,0': 'A2', '0,1': 'A3', '0,4': 'B1', '1,4': 'B2', '1,3': 'B3', '2,2': 'C1', '3,1': 'D1' };
    map(b, 34, 44, 44, { label: (r, c) => order[`${r},${c}`] || '' });
    b.text(380, 40, 'call stack for B', { size: 14, c: 'm' });
    [['numIslands', 'm'], ['sink(0,4)', 'g'], ['sink(1,4)', 'g'], ['sink(1,3)', 'g']].forEach(([name, c], i) => {
      b.box(304, 186 - i * 36, 150, 30, name, { size: 15, c: i ? 'k' : 'm', tc: c });
    });
    b.text(380, 238, 'deepest: 3 calls', { size: 14, c: 'm' });
    b.text(240, 264, 'the scan starts A, B, C and D: count = 4', { size: 16, bold: true });
    b.text(240, 290, 'all land, 1000 × 1000: a million calls deep', { size: 14, c: 'r' });
    return b.svg('Recursive DFS on the 4 by 5 map. The scan finds island A at row 0, column 0 and sinks its cells in the order (0,0), (1,0), (0,1); island B in the order (0,4), (1,4), (1,3); then C at (2,2) and D at (3,1). For island B the call stack grows to numIslands, sink(0,4), sink(1,4), sink(1,3): three calls deep. Four scan hits give the answer 4.');
  },

  /* BFS with a queue, or DFS with a stack: the same loop, a different end to take from */
  queue() {
    const b = board(902);
    const at = map(b, 28, 48, 38, {
      fill: (r, c) => (ISLAND[`${r},${c}`] === 'A' ? 'bl' : undefined),
      label: (r, c) => (LAND(r, c) ? '1' : ''),
      tc: (r, c) => (ISLAND[`${r},${c}`] === 'A' ? 'b' : 'm'),
    });
    const [x0, y0] = at(0, 0), [x1, y1] = at(1, 0), [x2, y2] = at(0, 1);
    b.arrow(x0 - 2, y0 + 8, x1 - 2, y1 - 8, 'b', { strokeWidth: 2 });
    b.arrow(x0 + 8, y0 - 2, x2 - 8, y2 - 2, 'b', { strokeWidth: 2 });
    b.text(290, 30, 'queue (BFS)', { size: 15, c: 'b', bold: true });
    b.text(410, 30, 'stack (DFS)', { size: 15, c: 'o', bold: true });
    const rows = [
      [['0,0'], ['0,0']],
      [['1,0', '0,1'], ['1,0', '0,1']],
      [['0,1'], ['1,0']],
      [[], []],
    ];
    rows.forEach(([q, s], i) => {
      const y = 44 + i * 36;
      for (const [items, x] of [[q, 240], [s, 360]]) {
        if (!items.length) b.text(x + 50, y + 20, 'empty', { size: 14, c: 'm' });
        items.forEach((it, k) => b.box(x + k * 52, y, 48, 28, it, { size: 14 }));
      }
    });
    b.ring(240 + 24, 44 + 36 + 14, 62, 40, 'b');
    b.ring(360 + 52 + 24, 44 + 36 + 14, 62, 40, 'o');
    b.text(290, 200, 'takes the oldest', { size: 14, c: 'b' });
    b.text(410, 200, 'takes the newest', { size: 14, c: 'o' });
    b.text(28, 238, 'queue: spreads out in rings from the start', { size: 15, anchor: 'start' });
    b.text(28, 262, 'stack: runs as deep as it can first', { size: 15, anchor: 'start' });
    b.text(28, 288, 'both sink a cell when it is added, so no cell goes in twice', { size: 14, c: 'm', anchor: 'start' });
    return b.svg('BFS with a queue, or DFS with a stack, on island A. Cell (0,0) is added first. Taking it adds its land neighbours (1,0) and (0,1). The queue takes (1,0), the oldest, next; the stack takes (0,1), the newest. Both end empty once island A is sunk. Both sink a cell when it is added, so no cell is added twice.');
  },

  /* union-find: every land cell starts alone, neighbours merge */
  uf() {
    const b = board(903);
    const at = map(b, 34, 44, 44, { label: () => '' });
    for (const [[r1, c1], [r2, c2]] of [[[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 4], [1, 4]], [[1, 3], [1, 4]]]) {
      const [xa, ya] = at(r1, c1), [xb, yb] = at(r2, c2);
      b.line(xa, ya, xb, yb, 'k', { strokeWidth: 3.2, roughness: 0.6 });
      b.dot(xa, ya, 'k', 4); b.dot(xb, yb, 'k', 4);
    }
    for (const [r, c] of [[2, 2], [3, 1]]) { const [x, y] = at(r, c); b.dot(x, y, 'k', 4); }
    for (const [r, c] of [[2, 3], [3, 2]]) { const x = 34 + c * 44 - 1.5, y = 44 + r * 44 - 1.5; b.cross(x, y, 'r', 7); }
    b.text(144, 238, 'corners do not join', { size: 14, c: 'r' });
    b.text(272, 70, 'each land cell is its own set', { size: 15, anchor: 'start' });
    b.text(272, 96, 'count = 8', { size: 16, anchor: 'start', bold: true });
    b.text(272, 136, 'union with the cell to the', { size: 15, c: 'b', anchor: 'start' });
    b.text(272, 158, 'right and the cell below', { size: 15, c: 'b', anchor: 'start' });
    b.text(272, 184, '4 merges', { size: 16, anchor: 'start', bold: true });
    b.text(272, 224, '8 − 4 = 4 islands ✓', { size: 18, c: 'g', anchor: 'start', bold: true });
    b.text(240, 280, 'the grid itself is never changed', { size: 14, c: 'm' });
    return b.svg('Union-Find on the 4 by 5 map: each of the 8 land cells starts as its own set, so the count starts at 8. Each land cell is joined with the land cell to its right and the one below: (0,0) with (0,1) and (1,0), (0,4) with (1,4), and (1,3) with (1,4). Cells that touch only at a corner are not joined. Four merges leave 8 minus 4 equals 4 islands.');
  },
};

module.exports = { page: 'lab/number-of-islands.html', boards };
