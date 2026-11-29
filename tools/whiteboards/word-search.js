// Whiteboards for the Word Search guide, on the guide's board and word "CORE" (true):
//   C A T S
//   O R E A
//   D O G S
// The path is (0,0) C, (1,0) O, (1,1) R, (1,2) E. Neighbours are tried up, down, left, right.
const { board } = require('./kit');

const ROWS = ['CATS', 'OREA', 'DOGS'];
const PATH = [[0, 0], [1, 0], [1, 1], [1, 2]];
const onPath = (r, c) => PATH.findIndex(([pr, pc]) => pr === r && pc === c);

function letters(b, x, y, size, { label = (r, c) => ROWS[r][c], fill = (r, c) => (onPath(r, c) >= 0 ? 'gl' : undefined), tc = () => 'k', tsize = 20 } = {}) {
  b.grid(x, y, 3, 4, size, { label, fill, tc, tsize });
  return (r, c) => [x + c * size + (size - 3) / 2, y + r * size + (size - 3) / 2];
}

const boards = {
  /* backtracking DFS with a visited array */
  visited() {
    const b = board(1101);
    const at = letters(b, 30, 40, 54);
    PATH.forEach(([r, c], i) => { const [x, y] = at(r, c); b.text(x - 17, y - 12, String(i + 1), { size: 13, c: 'o', bold: true }); });
    for (let i = 0; i < PATH.length - 1; i++) {
      const [x1, y1] = at(...PATH[i]), [x2, y2] = at(...PATH[i + 1]);
      const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
      b.arrow(x1 + dx * 12, y1 + dy * 12, x2 - dx * 14, y2 - dy * 14, 'g', { strokeWidth: 2.4 });
    }
    // wrong letters tried on the way: from O, D below; from R, A above and O below
    for (const [[r1, c1], [r2, c2]] of [[[1, 0], [2, 0]], [[1, 1], [0, 1]], [[1, 1], [2, 1]]]) {
      const [x1, y1] = at(r1, c1), [x2, y2] = at(r2, c2);
      const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
      b.line(x1 + dx * 12 + 9, y1 + dy * 12, x2 - dx * 20 + 9, y2 - dy * 20, 'r', { strokeWidth: 1.6 });
      b.cross(x2 - dx * 20 + 9, y2 - dy * 20, 'r', 4);
    }
    b.text(138, 232, 'red: tried, wrong letter', { size: 14, c: 'r' });
    b.text(356, 32, 'visited[][]', { size: 14, c: 'm' });
    b.grid(306, 40, 3, 4, 26, { label: (r, c) => (onPath(r, c) >= 0 ? 'T' : ''), tc: () => 'b', tsize: 14 });
    ['dfs(C, 0)', 'dfs(O, 1)', 'dfs(R, 2)', 'dfs(E, 3)'].forEach((name, i) => b.box(300, 226 - i * 28, 116, 24, name, { size: 14, tc: i === 3 ? 'g' : 'k', e: { strokeWidth: 1.8 } }));
    b.text(358, 136, 'call stack', { size: 14, c: 'm' });
    b.text(240, 284, 'all 4 letters matched: true', { size: 18, c: 'g', bold: true });
    return b.svg('Backtracking with a visited array on the board C A T S, O R E A, D O G S and the word CORE. The path goes C at row 0 column 0, down to O, right to R, right to E. Wrong letters are tried on the way: D below O, and A above and O below R. A separate visited grid marks the four path cells, and the call stack holds one call per matched letter. All four letters match, so the answer is true.');
  },

  /* in place: overwrite the cell with # on the way in, put the letter back on the way out */
  inplace() {
    const b = board(1102);
    b.text(102, 30, 'on the way in', { size: 15, c: 'b', bold: true });
    letters(b, 30, 44, 36, {
      label: (r, c) => (onPath(r, c) >= 0 && onPath(r, c) < 3 ? '#' : ROWS[r][c]),
      fill: (r, c) => (onPath(r, c) === 3 ? 'bl' : onPath(r, c) >= 0 ? 'gl' : undefined),
      tc: (r, c) => (onPath(r, c) >= 0 && onPath(r, c) < 3 ? 'o' : 'k'), tsize: 17,
    });
    b.text(378, 30, 'on the way out', { size: 15, c: 'g', bold: true });
    letters(b, 306, 44, 36, { fill: () => undefined, tsize: 17 });
    b.arrow(188, 98, 292, 98, 'g', { strokeWidth: 2.2 });
    b.text(240, 88, 'E found', { size: 15, c: 'g' });
    b.text(240, 124, 'restore R, O, C', { size: 14, c: 'm' });
    b.text(102, 172, "C, O, R are '#': the path", { size: 14, c: 'o' });
    b.text(102, 190, 'is in the board itself', { size: 14, c: 'o' });
    b.text(240, 232, "'#' never matches a letter, so no cell is used twice", { size: 15 });
    b.text(240, 264, 'restore even on success:', { size: 15, c: 'r' });
    b.text(240, 286, 'the caller gets its board back unchanged', { size: 15, c: 'r' });
    return b.svg("In place on the same board and word. On the way in, the matched cells C, O and R are overwritten with a hash sign while E is checked, so the path lives in the board itself. After E is found, each call puts its letter back as it returns, and the board ends unchanged. A hash sign never matches a letter, so no cell is used twice.");
  },

  /* pruned: count letters first, and start from the rarer end */
  pruned() {
    const b = board(1103);
    b.text(240, 24, "count the board's letters before any search", { size: 15, c: 'm' });
    const L = ['A', 'C', 'D', 'E', 'G', 'O', 'R', 'S', 'T'], N = [2, 1, 1, 1, 1, 2, 1, 2, 1];
    b.text(66, 60, 'letter', { size: 13, c: 'm', anchor: 'end' });
    b.text(66, 92, 'count', { size: 13, c: 'm', anchor: 'end' });
    b.cells(76, 40, L, { w: 42, h: 30, size: 17 });
    b.cells(76, 72, N, { w: 42, h: 30, size: 17, tc: { 0: 'o', 5: 'o', 7: 'o' } });
    const row = (y, word, note, c) => { b.text(30, y, word, { size: 18, anchor: 'start', bold: true }); b.text(110, y, note, { size: 15, c, anchor: 'start' }); };
    row(146, 'CAKE', 'no K on the board: false, 0 calls', 'r');
    row(182, 'ORE', 'O ×2 but E ×1: search ERO from the one E', 'b');
    row(218, 'CORE', 'all there, C ×1 and E ×1: search as is', 'g');
    b.text(240, 262, 'counting costs O(m·n + L),', { size: 14, c: 'm' });
    b.text(240, 284, 'far less than one search', { size: 14, c: 'm' });
    return b.svg('Pruned search: first count the letters on the board, A 2, C 1, D 1, E 1, G 1, O 2, R 1, S 2, T 1. CAKE needs a K, which is missing, so it is false with no search at all. ORE starts with O, which appears twice, and ends with E, which appears once, so it searches the reversed word ERO from the single E. CORE has every letter and C and E appear once each, so it is searched as it is.');
  },
};

module.exports = { page: 'lab/word-search.html', boards };
