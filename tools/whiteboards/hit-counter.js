// Whiteboards for the Design Hit Counter guide, on the guide's example with the real 300 s window:
// hit(10), hit(10), hit(150), getHits(200) = 3, hit(305), getHits(309) = 4, getHits(310) = 2.
const { board } = require('./kit');

const boards = {
  /* a queue of every hit's timestamp, old ones dropped from the front */
  queue() {
    const b = board(1301);
    const row = (y, label, labelColor, items, crossed = [], answer, answerColor = 'g') => {
      b.text(30, y - 12, label, { size: 15, c: labelColor, anchor: 'start' });
      items.forEach((t, i) => {
        b.box(36 + i * 62, y, 56, 34, String(t), { size: 17, c: crossed.includes(i) ? 'm' : 'k', tc: crossed.includes(i) ? 'm' : 'k' });
        if (crossed.includes(i)) b.cross(64 + i * 62, y + 17, 'r', 13);
      });
      if (answer) b.text(310, y + 23, answer, { size: 18, c: answerColor, anchor: 'start', bold: true });
    };
    row(44, 'after hit 10, 10, 150 and 305:', 'm', [10, 10, 150, 305]);
    b.text(64, 96, 'front', { size: 13, c: 'm' });
    b.text(250, 96, 'back', { size: 13, c: 'm' });
    row(136, 'getHits(309): drop while front ≤ 9', 'b', [10, 10, 150, 305], [], 'size 4 ✓');
    row(220, 'getHits(310): drop while front ≤ 10', 'b', [10, 10, 150, 305], [0, 1], 'size 2 ✓');
    b.text(240, 284, 'one entry per hit: memory grows with traffic', { size: 15, c: 'r' });
    return b.svg('Queue of timestamps: after hits at 10, 10, 150 and 305 the queue holds those four times, oldest at the front. getHits(309) drops every front entry at or before 9, which is none, so the answer is 4. getHits(310) drops entries at or before 10, the two 10s, so the answer is 2. The queue keeps one entry per hit.');
  },

  /* a circle of 300 buckets, one per second of the window */
  buckets() {
    const b = board(1302);
    const cx = 92, cy = 112;
    b.circle(cx, cy, 128, 'k', { strokeWidth: 2 });
    b.circle(cx, cy, 72, 'k', { strokeWidth: 2 });
    for (let k = 0; k < 24; k++) {
      const a = -Math.PI / 2 + (k / 24) * 2 * Math.PI;
      b.line(cx + 36 * Math.cos(a), cy + 36 * Math.sin(a), cx + 64 * Math.cos(a), cy + 64 * Math.sin(a), 'm', { strokeWidth: 1, roughness: 0.6 });
    }
    const slot = (i, c) => { const a = -Math.PI / 2 + (i / 300) * 2 * Math.PI; b.dot(cx + 50 * Math.cos(a), cy + 50 * Math.sin(a), c, 5); };
    slot(5, 'g'); slot(10, 'r'); slot(150, 'g');
    b.text(cx, cy - 4, '300', { size: 16, c: 'm' });
    b.text(cx, cy + 14, 'slots', { size: 14, c: 'm' });
    b.text(cx, 198, 'slot = t % 300', { size: 15, c: 'b' });
    const t = b.table(188, 30, ['slot', 'time', 'hits', 'at 310'], [[5, 305, 1, 'in'], [10, 10, 2, 'out: 300 s'], [150, 150, 1, 'in']], { colW: [50, 58, 50, 110], rowH: 30, tc: { 1: 'r' }, hl: { 0: 'gl', 2: 'gl' } });
    b.text(323, t.bottom + 26, 'count a slot when', { size: 14, c: 'm' });
    b.text(323, t.bottom + 46, '310 − time < 300', { size: 16, c: 'b', bold: true });
    b.text(240, 242, 'getHits(310) = 1 + 1 = 2 ✓', { size: 18, c: 'g', bold: true });
    b.text(240, 272, 'hit(310) lands on slot 10: its time is old,', { size: 14, c: 'm' });
    b.text(240, 292, 'so reset the count to 0, then add 1', { size: 14, c: 'm' });
    return b.svg('Circle of 300 buckets, one per second: a hit at time t goes to slot t mod 300. Slot 5 holds time 305 with 1 hit, slot 10 holds time 10 with 2 hits, and slot 150 holds time 150 with 1 hit. getHits(310) adds the slots whose time is less than 300 seconds old: slots 5 and 150, so 2. Slot 10 is exactly 300 seconds old and is skipped. A later hit(310) lands on slot 10, sees an old time, resets the count and adds 1.');
  },
};

module.exports = { page: 'lab/hit-counter.html', boards };
