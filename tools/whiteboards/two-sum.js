// Whiteboards for the Two Sum guide: one board per approach, all on the guide's example
// nums = [3, 8, 5, 1, 10], target = 9, answer [1, 3].
const { board } = require('./kit');

const NUMS = [3, 8, 5, 1, 10];

const boards = {
  /* brute force: every pair, nested loops */
  brute() {
    const b = board(501);
    const xs = b.cells(90, 116, NUMS, { w: 60, h: 40, size: 19, hl: { 1: 'gl', 3: 'gl' } });
    xs.forEach((x, i) => b.text(x, 174, String(i), { size: 14, c: 'm' }));
    b.text(60, 140, 'nums', { size: 15, c: 'm', anchor: 'end' });
    // i = 0: four tries above the cells, none add up to 9
    [40, 70, 100, 130].forEach((bend, k) => b.curve(xs[0], 112, xs[k + 1], 112, bend, 'r', { strokeWidth: 1.8 }));
    b.text(240, 30, 'i = 0: 3 + 8, 3 + 5, 3 + 1, 3 + 10, never 9', { size: 16, c: 'r' });
    // i = 1: two tries below
    b.curve(xs[1], 184, xs[2], 184, -40, 'r', { strokeWidth: 1.8 });
    b.curve(xs[1], 184, xs[3], 184, -70, 'g', { strokeWidth: 2.4 });
    b.text(150, 252, '8 + 5 = 13', { size: 17, c: 'r' });
    b.text(330, 252, '8 + 1 = 9 ✓', { size: 18, c: 'g', bold: true });
    b.text(240, 286, '6 pairs checked before the answer [1, 3]', { size: 15, c: 'm' });
    return b.svg('Brute force on nums 3, 8, 5, 1, 10 with target 9. From index 0, the value 3 is tried with 8, 5, 1 and 10, and none add up to 9. From index 1, 8 plus 5 is 13, then 8 plus 1 is 9, so the answer is indexes 1 and 3 after 6 pairs.');
  },

  /* sort a copy of (value, index) pairs, then squeeze two pointers */
  sort() {
    const b = board(502);
    const vals = [1, 3, 5, 8, 10], idx = [3, 0, 2, 1, 4];
    const row = (y, L, R, hl) => {
      const xs = b.cells(110, y, vals, { w: 56, h: 34, size: 18, hl });
      xs.forEach((x, i) => b.text(x, y + 50, `#${idx[i]}`, { size: 14, c: 'm' }));
      for (const [k, name, c] of [[L, 'L', 'b'], [R, 'R', 'o']]) {
        b.arrow(xs[k], y + 82, xs[k], y + 60, c, { strokeWidth: 2 });
        b.text(xs[k] + 10, y + 80, name, { size: 16, c, anchor: 'start', bold: true });
      }
      return xs;
    };
    b.text(96, 52, 'sorted', { size: 14, c: 'm', anchor: 'end' });
    b.text(96, 80, 'was at', { size: 14, c: 'm', anchor: 'end' });
    row(30, 0, 4, {});
    b.text(240, 140, '1 + 10 = 11, too big: move R left', { size: 16, c: 'r' });
    row(154, 0, 3, { 0: 'gl', 3: 'gl' });
    b.text(240, 270, '1 + 8 = 9 ✓ they were at #3 and #1', { size: 17, c: 'g', bold: true });
    b.text(240, 294, 'return [1, 3]', { size: 15, c: 'm' });
    return b.svg('Sort and two pointers: the values sorted as 1, 3, 5, 8, 10, each remembering its original index 3, 0, 2, 1 and 4. L starts at 1 and R at 10: 11 is too big, so R moves left. Then 1 plus 8 is 9, and their original indexes 3 and 1 give the answer [1, 3].');
  },

  /* two passes: fill a map, then look up each partner */
  twopass() {
    const b = board(503);
    const xs = b.cells(40, 26, NUMS, { w: 46, h: 34, size: 17 });
    xs.forEach((x, i) => b.text(x, 76, String(i), { size: 13, c: 'm' }));
    b.curve(150, 84, 92, 118, -25, 'b', { strokeWidth: 2 });
    b.text(160, 104, 'pass 1: store all', { size: 15, c: 'b', anchor: 'start' });
    const t = b.table(36, 122, ['value', 'index'], NUMS.map((v, i) => [v, i]), { colW: [70, 64], rowH: 28, hl: { 3: 'gl' } });
    b.text(310, 150, 'pass 2: look up the partner', { size: 16, c: 'b', bold: true });
    b.text(200, 184, '3 needs 9 − 3 = 6: not there', { size: 16, c: 'r', anchor: 'start' });
    b.text(200, 216, '8 needs 9 − 8 = 1: index 3 ✓', { size: 16, c: 'g', anchor: 'start' });
    b.arrow(196, 222, t.right + 4, t.rows[3], 'g', { strokeWidth: 2 });
    b.text(200, 262, 'return [1, 3]', { size: 18, c: 'g', anchor: 'start', bold: true });
    return b.svg('Hash map, two passes: the first pass stores every value with its index, 3 at 0, 8 at 1, 5 at 2, 1 at 3 and 10 at 4. The second pass looks up each partner: 3 needs 6, which is not there; 8 needs 1, which is at index 3, so the answer is [1, 3].');
  },

  /* one pass: check first, then store */
  onepass() {
    const b = board(504);
    const xs = b.cells(40, 34, NUMS, { w: 46, h: 34, size: 17, hl: { 3: 'bl' }, tc: { 4: 'm' } });
    xs.forEach((x, i) => b.text(x, 84, String(i), { size: 13, c: 'm' }));
    b.text(xs[4], 22, 'never read', { size: 13, c: 'm' });
    b.arrow(xs[3], 112, xs[3], 92, 'b', { strokeWidth: 2 });
    b.text(xs[3] + 10, 110, 'i', { size: 16, c: 'b', anchor: 'start', bold: true });
    const t = b.table(36, 130, ['value', 'index'], [[3, 0], [8, 1], [5, 2]], { colW: [70, 64], rowH: 28, hl: { 1: 'gl' } });
    b.text(85, 270, 'map after 3 steps', { size: 14, c: 'm' });
    b.text(200, 140, 'i = 0: need 6? no. store 3', { size: 15, anchor: 'start' });
    b.text(200, 168, 'i = 1: need 1? no. store 8', { size: 15, anchor: 'start' });
    b.text(200, 196, 'i = 2: need 4? no. store 5', { size: 15, anchor: 'start' });
    b.text(200, 226, 'i = 3: need 8? yes, index 1', { size: 16, c: 'g', anchor: 'start', bold: true });
    b.arrow(196, 220, t.right + 4, t.rows[1], 'g', { strokeWidth: 2 });
    b.text(200, 262, 'return [1, 3]', { size: 18, c: 'g', anchor: 'start', bold: true });
    return b.svg('Hash map, one pass: for each index, check the map for the partner first, then store the value. At i 0, 1 and 2 the partners 6, 1 and 4 are missing, so 3, 8 and 5 are stored. At i 3 the value 1 needs 8, which is in the map at index 1, so the answer is [1, 3] and 10 is never read.');
  },
};

module.exports = { page: 'lab/two-sum.html', boards };
