// Whiteboards for the Kth Largest Element guide: one board per approach, all on the guide's example
// nums = [7, 2, 9, 4, 9, 1], k = 3, answer 7. The quickselect pivots (4, 9, 7) are the ones the
// guide's visualizer picks with its fixed seed.
const { board } = require('./kit');

const NUMS = [7, 2, 9, 4, 9, 1];

const boards = {
  /* sort, then read index n - k */
  sort() {
    const b = board(701);
    b.text(96, 64, 'nums', { size: 15, c: 'm', anchor: 'end' });
    b.cells(110, 40, NUMS, { w: 48, h: 36, size: 18 });
    b.arrow(240, 90, 240, 128, 'b', { strokeWidth: 2 });
    b.text(254, 116, 'sort, smallest first', { size: 15, c: 'b', anchor: 'start' });
    const xs = b.cells(110, 140, [1, 2, 4, 7, 9, 9], { w: 48, h: 36, size: 18, hl: { 3: 'gl' } });
    xs.forEach((x, i) => b.text(x, 196, String(i), { size: 14, c: 'm' }));
    b.ring(xs[3], 158, 54, 52, 'g');
    b.text(240, 236, 'index n − k = 6 − 3 = 3', { size: 17, c: 'b' });
    b.text(240, 270, 'nums[3] = 7 ✓', { size: 19, c: 'g', bold: true });
    return b.svg('Sort: nums 7, 2, 9, 4, 9, 1 sorted smallest first becomes 1, 2, 4, 7, 9, 9. The 3rd largest sits at index n minus k, 6 minus 3, which is 3, and holds 7.');
  },

  /* a min-heap that never holds more than k values */
  heap() {
    const b = board(702);
    const xs = b.cells(40, 26, NUMS, { w: 44, h: 34, size: 17 });
    xs.forEach((x, i) => { if ([1, 3, 5].includes(i)) b.cross(x, 84, 'r', 6); else b.tick(x, 84, 'g'); });
    b.text(320, 50, 'kept or polled', { size: 14, c: 'm', anchor: 'start' });
    b.text(110, 124, 'min-heap, size 3', { size: 14, c: 'm' });
    b.node(110, 160, '7', { r: 21, fill: 'gl', c: 'g', size: 18, bold: true });
    b.node(66, 236, '9', { r: 21, size: 18 });
    b.node(154, 236, '9', { r: 21, size: 18 });
    b.edge(110, 160, 66, 236, { r1: 21, r2: 21 });
    b.edge(110, 160, 154, 236, { r1: 21, r2: 21 });
    b.text(222, 140, '+7, +2, +9: size 3', { size: 16, anchor: 'start' });
    b.text(222, 168, '+4: size 4 > 3, poll 2', { size: 16, c: 'r', anchor: 'start' });
    b.text(222, 196, '+9: poll 4', { size: 16, c: 'r', anchor: 'start' });
    b.text(222, 224, '+1: poll 1', { size: 16, c: 'r', anchor: 'start' });
    b.text(222, 262, 'root 7 = 3rd largest ✓', { size: 18, c: 'g', anchor: 'start', bold: true });
    b.arrow(216, 256, 136, 170, 'g', { strokeWidth: 1.8 });
    return b.svg('Min-heap of size 3: the values 7, 2, 9, 4, 9, 1 go in one at a time. Whenever the heap holds 4 values the smallest is polled: first 2, then 4, then 1. The heap ends with 7 at the root and 9 and 9 below it, and the root 7 is the 3rd largest.');
  },

  /* quickselect: partition around a pivot, keep only the side that holds index n - k */
  quick() {
    const b = board(703);
    const x0 = 70, w = 44;
    const row = (y, arr, range, kind, note, noteColor) => {
      arr.forEach((v, i) => {
        const inside = i >= range[0] && i <= range[1];
        b.box(x0 + i * w, y, w - 4, 32, String(v), { size: 17, c: inside ? 'k' : 'm', tc: inside ? 'k' : 'm', fill: inside ? kind[i] : undefined, e: inside ? {} : { strokeWidth: 1.4 } });
      });
      b.text(x0 + 3 * w + 20, y + 50, '★', { size: 15, c: 'o' });
      b.text(344, y + 12, note, { size: 15, c: noteColor, anchor: 'start' });
    };
    b.text(240, 20, 'target: index n − k = 3, marked ★', { size: 15, c: 'm' });
    row(34, [1, 2, 4, 9, 9, 7], [0, 5], { 0: 'bl', 1: 'bl', 2: 'gl', 3: 'ol', 4: 'ol', 5: 'ol' }, 'pivot 4:\n★ is in the right part', 'k');
    row(110, [1, 2, 4, 7, 9, 9], [3, 5], { 3: 'bl', 4: 'gl', 5: 'gl' }, 'pivot 9:\n★ is in the left part', 'k');
    row(186, [1, 2, 4, 7, 9, 9], [3, 3], { 3: 'gl' }, 'pivot 7:\n★ landed on it ✓', 'g');
    b.text(110, 284, 'less', { size: 16, c: 'b' });
    b.text(200, 284, '= pivot', { size: 16, c: 'g' });
    b.text(300, 284, 'greater', { size: 16, c: 'o' });
    return b.svg('Quickselect on 7, 2, 9, 4, 9, 1 looking for index 3. Pivot 4 splits the array into 1, 2, then 4, then 9, 9, 7, and index 3 is in the greater part. Inside it, pivot 9 leaves 7 on the left with index 3, and pivot 7 lands on index 3, so the answer is 7.');
  },

  /* counting: a count per value, walked from the top */
  count() {
    const b = board(704);
    b.text(56, 44, 'nums', { size: 15, c: 'm', anchor: 'end' });
    b.cells(70, 20, NUMS, { w: 38, h: 32, size: 16 });
    b.arrow(240, 64, 240, 94, 'b', { strokeWidth: 2 });
    b.text(254, 86, 'count each value', { size: 15, c: 'b', anchor: 'start' });
    const counts = [1, 1, 0, 1, 0, 0, 1, 0, 2];
    const xs = b.cells(30, 120, counts, { w: 46, h: 34, size: 17, hl: { 6: 'gl', 8: 'bl' }, tc: { 2: 'm', 4: 'm', 5: 'm', 7: 'm' } });
    xs.forEach((x, i) => b.text(x, 112, `${i + 1}`, { size: 14, c: 'm' }));
    b.text(20, 112, 'value', { size: 13, c: 'm', anchor: 'end' });
    b.curve(xs[8], 160, xs[7], 160, 26, 'b', { strokeWidth: 1.8 });
    b.curve(xs[7], 160, xs[6], 160, 26, 'b', { strokeWidth: 1.8 });
    b.text(30, 210, 'walk down from 9 with k = 3:', { size: 15, c: 'm', anchor: 'start' });
    b.text(30, 238, '9: two of them, 3 − 2 = 1 left', { size: 16, anchor: 'start' });
    b.text(30, 264, '8: none, skip', { size: 16, c: 'm', anchor: 'start' });
    b.text(30, 290, '7: one, 1 − 1 = 0, so the answer is 7 ✓', { size: 16, c: 'g', anchor: 'start', bold: true });
    return b.svg('Counting: the values of 7, 2, 9, 4, 9, 1 are counted in slots for 1 to 9, giving 9 twice and 7, 4, 2 and 1 once. Walking down from 9 with k equal to 3: the two 9s leave 1, 8 does not occur, and the single 7 brings it to 0, so the answer is 7.');
  },
};

module.exports = { page: 'lab/kth-largest.html', boards };
