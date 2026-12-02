// Whiteboards for IV.1 Load balancing on the System Design Casebook: the simulator's four servers A to D,
// two new requests a tick, and server C three times slower. The open request counts are what the simulator
// shows on average after its 40 warm up ticks (mod('lb') in casebook.js): about 3 on A, B and D and about 9
// on C with round robin, and 3 to 4 on every server with least connections.
const { board } = require('./kit');

// one server row: its name, a cell per open request, and the count
function row(b, y, name, open, { c = 'k', fill = 'bl', note } = {}) {
  b.box(176, y, 34, 32, name, { size: 16, c, tc: c, bold: true });
  b.cells(218, y + 3, Array(open).fill(''), { w: 20, h: 26, hl: Object.fromEntries([...Array(open).keys()].map((i) => [i, fill])) });
  b.text(226 + open * 20, y + 21, String(open), { size: 15, c, anchor: 'start', bold: true });
  if (note) b.text(258 + open * 20, y + 21, note, { size: 13, c, anchor: 'start' });
}

const boards = {
  /* round robin: every server gets the same share, the slow one piles up */
  'lb-rr'() {
    const b = board(5901);
    b.text(66, 66, '2 new requests\na tick', { size: 13, c: 'm' });
    b.box(14, 110, 104, 52, 'balancer\nround robin', { size: 14 });
    b.text(300, 22, 'open requests', { size: 13, c: 'm' });
    const ys = [34, 84, 134, 184];
    ys.forEach((y, i) => {
      b.arrow(120, 136, 172, y + 16, 'k', { strokeWidth: 1.6 });
      // the turn number beside its arrow, on the outer side, 60% of the way along
      const dx = 52, dy = y + 16 - 136, len = Math.hypot(dx, dy), side = dy < 0 ? -1 : 1;
      b.text(120 + dx * 0.6 + side * (-dy / len) * 11, 136 + dy * 0.6 + side * (dx / len) * 11 + 5, String(i + 1), { size: 13, c: 'o', bold: true });
    });
    row(b, ys[0], 'A', 3);
    row(b, ys[1], 'B', 3);
    row(b, ys[2], 'C', 9, { c: 'r', fill: 'rl' });
    row(b, ys[3], 'D', 3);
    b.text(392, 128, '3× slower', { size: 13, c: 'r', anchor: 'start' });
    b.text(240, 254, 'each server gets 1 in 4 new requests, in turn', { size: 15 });
    b.text(240, 282, 'C finishes them 3× slower, so it holds 3× as many', { size: 15, c: 'r', bold: true });
    return b.svg('Round robin with server C 3× slower. The balancer takes 2 new requests a tick and hands them to A, B, C and D in turn, so each server gets 1 in 4. A, B and D hold about 3 open requests each. C finishes its requests 3× slower, so it holds about 9: 3× as many as the others.');
  },

  /* least connections: the balancer counts open requests and sends new work to the fewest */
  'lb-least'() {
    const b = board(5902);
    b.box(14, 76, 104, 52, 'balancer\nleast conn.', { size: 14 });
    b.text(66, 150, 'it knows the counts', { size: 12, c: 'm' });
    b.table(14, 160, ['', 'open'], [['A', '3'], ['B', '3'], ['C', '4'], ['D', '3']], { colW: [38, 52], rowH: 22, size: 13, hl: { 0: 'gl' } });
    const ys = [34, 84, 134, 184];
    b.arrow(120, 102, 172, ys[0] + 16, 'g', { strokeWidth: 2.4 });
    [1, 2, 3].forEach((i) => b.line(120, 102, 168, ys[i] + 16, 'm', { strokeWidth: 1.2, strokeLineDash: [5, 5] }));
    row(b, ys[0], 'A', 3, { c: 'g', fill: 'gl', note: 'fewest: gets it' });
    row(b, ys[1], 'B', 3);
    row(b, ys[2], 'C', 4, { c: 'r', fill: 'rl', note: '3× slower' });
    row(b, ys[3], 'D', 3);
    b.text(300, 254, 'C gets about 1 in 8 new requests, not 1 in 4', { size: 15, c: 'g', bold: true });
    b.text(300, 282, 'so every server stays near 3 open', { size: 15 });
    return b.svg('Least connections with server C 3× slower. The balancer knows how many requests are open on each server: A 3, B 3, C 4 and D 3. Each new request goes to a server with the fewest, here A. Because C keeps its requests longer, it gets about 1 in 8 new requests instead of 1 in 4, so every server stays near 3 open requests.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
