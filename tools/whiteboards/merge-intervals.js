// Whiteboards for the Merge Intervals guide: one board per approach, all on the guide's example
// [[6,8], [1,3], [2,4], [9,12], [10,11]] (A to E in input order), answer [[1,4], [6,8], [9,12]].
const { board } = require('./kit');

const IV = { A: [6, 8], B: [1, 3], C: [2, 4], D: [9, 12], E: [10, 11] };
const fmt = ([s, e]) => `[${s},${e}]`;

function bar(b, X, s, e, y, c, fill) {
  b.rect(X(s), y - 6, X(e) - X(s), 12, c, { ...b.shade(fill, { hachureGap: 4 }), strokeWidth: 2 });
}

const boards = {
  /* sort by start, then one scan that grows or emits the current block */
  sort() {
    const b = board(801), X = (t) => 30 + t * 26;
    const rows = [
      ['B', 'start with [1,3]', 'k'],
      ['C', '2 ≤ 3: grow to 4', 'g'],
      ['A', '6 > 4: emit [1,4]', 'b'],
      ['D', '9 > 8: emit [6,8]', 'b'],
      ['E', '10 ≤ 12: inside', 'g'],
    ];
    b.text(30, 20, 'sorted by start', { size: 14, c: 'm', anchor: 'start' });
    rows.forEach(([name, note, c], i) => {
      const y = 46 + i * 30, [s, e] = IV[name];
      bar(b, X, s, e, y, 'k', 'bl');
      b.text((X(s) + X(e)) / 2, y - 10, `${name} ${fmt(IV[name])}`, { size: 13, c: 'm' });
      b.text(352, y + 5, note, { size: 14, c, anchor: 'start' });
    });
    b.axis(X, 0, 12, 196, 218, '', 4);
    [[1, 4], [6, 8], [9, 12]].forEach(([s, e]) => { bar(b, X, s, e, 246, 'g', 'gl'); b.text((X(s) + X(e)) / 2, 272, fmt([s, e]), { size: 15, c: 'g', bold: true }); });
    b.text(352, 251, 'end: emit [9,12]', { size: 14, c: 'b', anchor: 'start' });
    b.text(240, 294, 'once sorted, each range is decided in one look', { size: 14, c: 'm' });
    return b.svg('Sort and scan: the ranges sorted by start are B 1 to 3, C 2 to 4, A 6 to 8, D 9 to 12 and E 10 to 11. C starts at 2, before the current end 3, so the block grows to 4. A starts at 6, after 4, so 1 to 4 is emitted. D starts after 8, so 6 to 8 is emitted. E lies inside 9 to 12. At the end 9 to 12 is emitted.');
  },

  /* overlap graph: an edge per overlapping pair, a merged range per connected group */
  graph() {
    const b = board(802);
    b.text(240, 24, 'a node per range, an edge when two overlap', { size: 15, c: 'm' });
    const pos = { B: [70, 84, 'bl'], C: [160, 84, 'bl'], A: [250, 84, 'gl'], D: [340, 84, 'ol'], E: [430, 84, 'ol'] };
    for (const [name, [x, y, fill]] of Object.entries(pos)) {
      b.node(x, y, name, { r: 20, fill, bold: true });
      b.text(x, y + 42, fmt(IV[name]), { size: 14, c: 'm' });
    }
    b.edge(70, 84, 160, 84, { r1: 20, r2: 20, e: { strokeWidth: 2.6 } });
    b.edge(340, 84, 430, 84, { r1: 20, r2: 20, e: { strokeWidth: 2.6 } });
    b.text(240, 172, 'overlap: a.start ≤ b.end and b.start ≤ a.end', { size: 15, c: 'b' });
    b.text(240, 202, '10 pairs checked, 2 edges found', { size: 14, c: 'm' });
    b.text(250, 244, 'A → [6,8]', { size: 16, c: 'g', bold: true });
    b.text(100, 244, 'B, C → [1,4]', { size: 16, c: 'b', bold: true });
    b.text(400, 244, 'D, E → [9,12]', { size: 16, c: 'o', bold: true });
    b.text(240, 282, 'each connected group becomes one range', { size: 14, c: 'm' });
    return b.svg('Overlap graph: the ranges A to E are nodes. All 10 pairs are checked and two edges are found, B with C and D with E. Each connected group becomes one range: B and C give 1 to 4, A alone gives 6 to 8, and D and E give 9 to 12.');
  },

  /* sweep line: +1 at each start, -1 at each end, a block while the count is above 0 */
  sweep() {
    const b = board(803), X = (t) => 40 + t * 34, Y = (n) => 168 - n * 38;
    [1, 2, 6, 9, 10].forEach((x) => b.text(X(x), 42, '+1', { size: 14, c: 'g', bold: true }));
    [3, 4, 8, 11, 12].forEach((x) => b.text(X(x), 42, '−1', { size: 14, c: 'r', bold: true }));
    const steps = [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0], [6, 1], [8, 0], [9, 1], [10, 2], [11, 1], [12, 0]];
    let d = `M${X(0)} ${Y(0)}`;
    steps.forEach(([x, n], i) => { const prev = i ? steps[i - 1][1] : 0; d += ` L${X(x)} ${Y(prev)} L${X(x)} ${Y(n)}`; });
    d += ` L${X(12.6)} ${Y(0)}`;
    b.path(d, 'b', { strokeWidth: 2.4, roughness: 0.8 });
    b.text(30, Y(2) + 5, '2', { size: 14, c: 'm', anchor: 'end' });
    b.text(30, Y(1) + 5, '1', { size: 14, c: 'm', anchor: 'end' });
    b.text(X(2.5), Y(2) - 10, 'open', { size: 14, c: 'b' });
    b.axis(X, 0, 12, 186, 208, '', 2);
    [[1, 4], [6, 8], [9, 12]].forEach(([s, e]) => { bar(b, X, s, e, 232, 'g', 'gl'); b.text((X(s) + X(e)) / 2, 258, fmt([s, e]), { size: 15, c: 'g', bold: true }); });
    b.text(240, 290, 'count back to 0: emit the block', { size: 14, c: 'm' });
    return b.svg('Sweep line: every start adds 1 and every end takes 1 away, at 1, 2, 6, 9, 10 and 3, 4, 8, 11, 12. The open count climbs to 2 and falls back to 0 three times, and each stretch where it stays above 0 is one merged range: 1 to 4, 6 to 8 and 9 to 12.');
  },
};

module.exports = { page: 'lab/merge-intervals.html', boards };
