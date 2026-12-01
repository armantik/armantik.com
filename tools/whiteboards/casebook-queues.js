// Whiteboards for IV.5 Queues and streams on the System Design Casebook: the simulator's spike with its default
// settings (mod('queue') in casebook.js): 400 messages a second, 6 consumers at 100 a second each, and a 3×
// spike from 20 s to 35 s, which peaks at 9,000 waiting, a 15 s wait, and clears at 79 s. The second board
// draws ordering by partition key and the dead letter queue from the section's text.
const { board } = require('./kit');

const boards = {
  /* the queue absorbs a spike that the consumers cannot keep up with */
  'queue-spike'() {
    const b = board(6301);
    b.box(10, 34, 74, 40, 'producer', { size: 13 });
    b.arrow(86, 54, 116, 54, 'b', { strokeWidth: 2 });
    b.cells(120, 38, Array(6).fill(''), { w: 24, h: 32, hl: { 0: 'rl', 1: 'rl', 2: 'rl', 3: 'rl', 4: 'rl', 5: 'rl' } });
    b.text(190, 24, 'queue', { size: 13, c: 'm' });
    b.arrow(266, 54, 296, 54, 'g', { strokeWidth: 2 });
    for (let i = 0; i < 6; i++) b.node(312 + (i % 3) * 28, 40 + Math.floor(i / 3) * 28, '', { r: 10, c: 'g', fill: 'gl' });
    b.text(392, 50, '6 × 100/s', { size: 13, c: 'g', anchor: 'start' });
    b.text(392, 70, '= 600/s', { size: 13, c: 'g', bold: true, anchor: 'start' });
    b.text(48, 96, 'in: 400/s, then 1,200/s', { size: 12, c: 'b', anchor: 'start' });
    // backlog over time
    const X = (t) => 40 + t * 4.6, Y = (n) => 246 - n / 90;
    b.rect(X(20), 130, X(35) - X(20), 116, 'none', { ...b.shade('ol', { hachureGap: 6 }), stroke: 'none' });
    b.text((X(20) + X(35)) / 2, 124, '3× spike', { size: 12, c: 'o' });
    b.path(`M${X(0)} ${Y(0)} L${X(20)} ${Y(0)} L${X(35)} ${Y(9000)} L${X(79)} ${Y(0)} L${X(90)} ${Y(0)}`, 'r', { strokeWidth: 2.4, roughness: 0.6 });
    b.axis(X, 0, 90, 246, 266, ' s', 15);
    b.text(X(35) + 8, Y(9000) + 4, '9,000 waiting', { size: 14, c: 'r', bold: true, anchor: 'start' });
    b.text(X(56) + 6, 196, 'drains at 200/s', { size: 12, c: 'g', anchor: 'start' });
    b.dot(X(79), Y(0), 'g', 4.5);
    b.text(X(79), Y(0) - 12, 'empty at 79 s', { size: 12, c: 'g' });
    b.text(240, 292, 'longest wait: 9,000 ÷ 600/s = 15 s, and no request is dropped', { size: 13 });
    return b.svg('A queue absorbs a spike. Messages arrive at 400 a second and 6 consumers handle 100 a second each, 600 in all. From 20 s to 35 s arrivals triple to 1,200 a second, so the backlog grows by 600 a second and peaks at 9,000 waiting. Work arriving at the peak waits 9,000 ÷ 600 = 15 s. Afterwards the backlog drains at the spare 200 a second and is empty at 79 s. No request is dropped.');
  },

  /* order per key, and a dead letter queue for a message that keeps failing */
  'queue-order'() {
    const b = board(6302);
    b.box(10, 104, 84, 44, 'producer', { size: 13 });
    b.text(52, 166, 'key = order_id', { size: 12, c: 'b' });
    const rows = [['P0', ['42', '42', '8']], ['P1', ['17 created', '17 paid', '17 shipped']], ['P2', ['5', '9', '5']]];
    rows.forEach(([p, cells], r) => {
      const y = 44 + r * 60;
      b.text(132, y + 22, p, { size: 13, c: 'm', bold: true });
      b.arrow(96, 126, 116, y + 17, 'k', { strokeWidth: 1.3 });
      cells.forEach((t, i) => b.box(148 + i * (r === 1 ? 74 : 44), y, r === 1 ? 70 : 40, 32, t, { size: r === 1 ? 12 : 14, c: r === 1 ? 'g' : 'k', tc: r === 1 ? 'g' : 'k', fill: r === 1 ? 'gl' : undefined }));
    });
    b.text(260, 30, 'each partition keeps its order', { size: 12, c: 'g' });
    b.box(386, 104, 80, 44, 'consumer', { size: 13 });
    b.arrow(370, 120, 384, 120, 'k', { strokeWidth: 1.6 });
    b.box(386, 206, 80, 44, 'dead\nletters', { size: 13, c: 'r', tc: 'r' });
    b.arrow(426, 150, 426, 202, 'r', { strokeWidth: 1.8 });
    b.text(420, 176, 'failed 3×', { size: 12, c: 'r', anchor: 'end' });
    b.text(16, 238, 'same order_id, same partition:', { size: 14, anchor: 'start' });
    b.text(16, 260, 'created, paid, shipped stay in order', { size: 14, c: 'g', bold: true, anchor: 'start' });
    b.text(16, 288, 'a poison message is parked, not retried forever', { size: 13, c: 'r', anchor: 'start' });
    return b.svg('Ordering and dead letters. The producer uses order_id as the key, so every event for order 17 lands in partition P1: created, paid, shipped, in that order. Other orders go to P0 and P2. Order holds only within a partition. A message that fails 3 times is parked in a dead letter queue instead of blocking the partition forever.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
