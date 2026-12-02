// Whiteboards for IV.3 Consistent hashing on the System Design Casebook: the ring simulator's 48 keys on
// servers A, B and C, and what adding D does with one and with 64 positions per server. Positions, owners and
// counts come from the simulator's own hash (mod('ring') in casebook.js), copied below so they match exactly.
const { board } = require('./kit');

function h32(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const KEYS = Array.from({ length: 48 }, (_, i) => `key-${i + 1}`);
const points = (list, V) => list.flatMap((s) => Array.from({ length: V }, (_, v) => ({ s, pos: h32(`${s}#${v}`) }))).sort((a, b) => a.pos - b.pos);
const owner = (pts, pos) => (pts.find((p) => p.pos >= pos) || pts[0]).s;
const COLOR = { A: 'b', B: 'g', C: 'o', D: 'r' };
const at = (cx, cy, r, pos) => [cx + r * Math.cos(pos * 2 * Math.PI - Math.PI / 2), cy + r * Math.sin(pos * 2 * Math.PI - Math.PI / 2)];

const boards = {
  /* one position per server: adding D moves only the keys on one arc */
  'ring-add'() {
    const b = board(6101);
    const cx = 130, cy = 152, R = 104;
    const before = points(['A', 'B', 'C'], 1), after = points(['A', 'B', 'C', 'D'], 1);
    // the ring, each arc in the color of the server that owns it after D joins
    after.forEach((p, i) => {
      const prev = after[(i - 1 + after.length) % after.length].pos;
      const [x1, y1] = at(cx, cy, R, prev), [x2, y2] = at(cx, cy, R, p.pos);
      const big = ((p.pos - prev + 1) % 1) > 0.5 ? 1 : 0;
      b.path(`M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${big} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`, COLOR[p.s], { strokeWidth: 2.6, roughness: 0.7 });
    });
    after.forEach((p) => {
      const [x, y] = at(cx, cy, R, p.pos), [lx, ly] = at(cx, cy, R + 20, p.pos);
      b.box(x - 7, y - 7, 14, 14, '', { c: COLOR[p.s], fill: COLOR[p.s] + 'l', e: { strokeWidth: 1.8 } });
      b.text(lx, ly + 6, p.s, { size: 16, c: COLOR[p.s], bold: true });
    });
    KEYS.forEach((k) => {
      const pos = h32(k), was = owner(before, pos), now = owner(after, pos), [x, y] = at(cx, cy, R - 24, pos);
      b.dot(x, y, COLOR[now], 3.4);
      if (was !== now) b.circle(x, y, 13, 'r', { strokeWidth: 1.4, roughness: 0.6 });
    });
    b.text(cx, cy - 4, '48 keys', { size: 14, bold: true });
    b.text(cx, cy + 16, 'clockwise to', { size: 12, c: 'm' });
    b.text(cx, cy + 32, 'the next server', { size: 12, c: 'm' });
    b.text(272, 40, 'A 17, B 7, C 24', { size: 15, anchor: 'start' });
    b.text(272, 62, 'one spot each: uneven', { size: 13, c: 'o', anchor: 'start' });
    b.text(272, 112, 'add D:', { size: 16, bold: true, anchor: 'start' });
    b.text(272, 136, '2 of 48 keys move,', { size: 15, c: 'g', bold: true, anchor: 'start' });
    b.text(272, 158, 'both from C to D', { size: 15, c: 'g', anchor: 'start' });
    b.text(272, 206, 'hash mod N instead:', { size: 15, anchor: 'start' });
    b.text(272, 230, '36 of 48 move', { size: 15, c: 'r', bold: true, anchor: 'start' });
    b.text(272, 276, 'circled: the keys that moved', { size: 12, c: 'm', anchor: 'start' });
    return b.svg('The ring with one position per server. The simulator’s 48 keys each go to the next server clockwise: A owns 17, B 7 and C 24, so the arcs are uneven. Adding D at one spot moves only the keys on the arc just before it: 2 of 48 keys, both from C to D. With hash mod N, going from 3 to 4 servers would move 36 of 48 keys.');
  },

  /* 64 virtual positions per server: even load, and a new server takes a little from everyone */
  'ring-virtual'() {
    const b = board(6102);
    const cx = 104, cy = 142, R = 78;
    b.circle(cx, cy, R * 2, 'm', { strokeWidth: 1.2, roughness: 0.5 });
    points(['A', 'B', 'C', 'D'], 64).forEach((p) => { const [x, y] = at(cx, cy, R, p.pos); b.dot(x, y, COLOR[p.s], 2.6); });
    b.text(cx, cy - 2, '64 spots', { size: 14, bold: true });
    b.text(cx, cy + 16, 'per server', { size: 12, c: 'm' });
    b.text(cx, 254, 'A blue, B green,', { size: 12, c: 'm' });
    b.text(cx, 270, 'C orange, D red', { size: 12, c: 'm' });
    const bars = (y0, title, counts, ideal) => {
      b.text(206, y0, title, { size: 14, bold: true, anchor: 'start' });
      Object.entries(counts).forEach(([s, n], i) => {
        const y = y0 + 12 + i * 22;
        b.text(214, y + 13, s, { size: 13, c: COLOR[s], bold: true });
        b.rect(226, y + 2, n * 9, 14, COLOR[s], { ...b.shade(COLOR[s] + 'l', { hachureGap: 4 }), strokeWidth: 1.4 });
        b.text(232 + n * 9, y + 14, String(n), { size: 13, c: COLOR[s], anchor: 'start' });
      });
      const h = Object.keys(counts).length * 22;
      b.line(226 + ideal * 9, y0 + 8, 226 + ideal * 9, y0 + 16 + h, 'k', { strokeWidth: 1.2, strokeLineDash: [4, 4] });
    };
    bars(30, '3 servers: even share 16', { A: 18, B: 13, C: 17 }, 16);
    bars(126, 'add D: even share 12', { A: 15, B: 12, C: 11, D: 10 }, 12);
    b.text(206, 254, '10 of 48 move, from all three:', { size: 14, c: 'g', bold: true, anchor: 'start' });
    b.text(206, 276, 'C gives 6, A 3, B 1', { size: 14, c: 'g', anchor: 'start' });
    return b.svg('Virtual nodes: 64 positions per server on the ring. The simulator’s 48 keys now split A 18, B 13 and C 17, close to the even share of 16. Adding D takes 10 of the 48 keys, from all three servers: 6 from C, 3 from A and 1 from B, leaving A 15, B 12, C 11 and D 10, close to the even share of 12.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards, h32 };
