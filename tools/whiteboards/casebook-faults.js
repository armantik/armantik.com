// Whiteboards for IV.7 Fault tolerance on the System Design Casebook: the simulator's server with
// 40 threads and a payment provider that slows to 5 s, the same server with a bulkhead and a timeout,
// and the circuit breaker's three states. The numbers are the simulator's (mod('faults') in casebook.js).
const { board } = require('./kit');

const boards = {
  /* the problem: checkout holds every thread while it waits */
  'faults-pool'() {
    const b = board(4701);
    b.text(240, 18, 'the provider now answers in 5 s', { size: 13, c: 'm' });
    // arrivals and the one queue in front of the pool
    b.text(72, 50, '20 browse/s', { size: 14, c: 'b' });
    b.text(72, 72, '20 checkout/s', { size: 14, c: 'o' });
    b.arrow(72, 80, 72, 104, 'k', { strokeWidth: 1.8 });
    b.rect(12, 110, 122, 30, 'k', { strokeWidth: 2 });
    [22, 34, 46, 58, 70, 82, 94, 106, 118].forEach((x, i) => b.dot(x, 125, i % 3 === 2 ? 'o' : 'b', 4));
    b.text(72, 160, 'queue: 720', { size: 15, c: 'r', bold: true });
    b.arrow(136, 125, 152, 125, 'k', { strokeWidth: 1.8 });
    // the pool: every one of the 40 threads holds a checkout
    b.text(234, 40, '40 threads', { size: 15, bold: true });
    b.grid(156, 48, 5, 8, 20, { fill: () => 'ol' });
    b.rect(160, 160, 14, 14, 'o', { ...b.shade('ol', { hachureGap: 4 }), strokeWidth: 1.6 });
    b.text(180, 172, 'checkout, waiting', { size: 13, c: 'o', anchor: 'start' });
    // the slow provider
    b.arrow(318, 98, 368, 98, 'o', { strokeWidth: 2 });
    b.text(343, 88, 'waits', { size: 12, c: 'o' });
    b.box(372, 70, 98, 56, 'payment\nprovider', { size: 14 });
    b.circle(410, 152, 28, 'r', { strokeWidth: 1.8 });
    b.line(410, 152, 410, 142, 'r', { strokeWidth: 1.8 }); b.line(410, 152, 418, 156, 'r', { strokeWidth: 1.8 });
    b.text(432, 158, '5 s', { size: 16, c: 'r', bold: true, anchor: 'start' });
    // the arithmetic and what browse feels
    b.text(20, 208, 'checkout holds a thread 5.1 s', { size: 16, anchor: 'start' });
    b.text(20, 234, '20/s × 5.1 s = 102 wanted, 40 exist', { size: 16, anchor: 'start' });
    b.text(20, 264, 'browse never calls the provider, yet', { size: 16, anchor: 'start' });
    b.text(20, 290, 'only 6.7% answer within 1 s', { size: 19, c: 'r', bold: true, anchor: 'start' });
    return b.svg('One slow provider, every thread. A server with 40 threads gets 20 browse and 20 checkout requests a second, and the payment provider now answers in 5 s. Each checkout holds its thread for 5.1 s, so 20 a second times 5.1 s wants 102 threads: all 40 are stuck on checkout. Browse requests wait behind them in one queue that grows to 720, and only 6.7% of browse requests answer within 1 s, although browse never calls the provider.');
  },

  /* the fix: a bulkhead wall and a timeout clock */
  'faults-wall'() {
    const b = board(4702);
    // 30 threads for browse on the left, 10 for checkout on the right, a thick wall between
    b.text(171, 26, 'bulkhead', { size: 13 });
    b.grid(40, 40, 5, 8, 22, { fill: (r, c) => (c >= 6 ? 'ol' : r === 0 && c < 2 ? 'bl' : undefined), c: 'k' });
    b.line(171, 34, 171, 154, 'k', { strokeWidth: 4.2 });
    b.text(106, 172, '30', { size: 17, c: 'b', bold: true });
    b.text(106, 190, 'browse', { size: 13, c: 'b' });
    b.text(194, 172, '10', { size: 17, c: 'o', bold: true });
    b.text(194, 190, 'checkout', { size: 13, c: 'o' });
    // checkout to the provider, through a 1 s clock
    b.arrow(220, 86, 268, 86, 'o', { strokeWidth: 2 });
    b.circle(288, 86, 32, 'r', { strokeWidth: 1.8 });
    b.line(288, 86, 288, 75, 'r', { strokeWidth: 1.8 }); b.line(288, 86, 297, 82, 'r', { strokeWidth: 1.8 });
    b.text(288, 56, 'timeout 1 s', { size: 14, c: 'r', bold: true });
    b.text(288, 124, 'give up,\nfree the thread', { size: 12, c: 'm' });
    b.arrow(306, 86, 356, 86, 'o', { strokeWidth: 2 });
    b.box(360, 58, 106, 56, 'payment\nprovider', { size: 14 });
    b.text(413, 134, 'answers in 5 s', { size: 13, c: 'r' });
    // what each side gets
    b.text(20, 220, 'browse needs 20/s × 100 ms = 2 threads', { size: 15, anchor: 'start' });
    b.text(20, 248, 'browse: 100% within 1 s', { size: 18, c: 'g', bold: true, anchor: 'start' });
    b.text(300, 248, 'checkout: 10%', { size: 18, c: 'o', bold: true, anchor: 'start' });
    b.text(20, 272, 'checkout fills its 10, the rest fail fast', { size: 15, anchor: 'start' });
    b.text(20, 294, 'with the clock no thread waits more than 1.1 s', { size: 15, anchor: 'start' });
    return b.svg('A wall and a clock. A bulkhead splits the 40 threads: checkout may use at most 10 threads, and browse keeps the other 30. Browse needs only 2 of them, because 20 browse requests a second each take 100 ms, so browse answers 100% within 1 s. Checkout fills its 10 threads and the rest fail fast: about 2 checkouts a second get through, 10%. A timeout of 1 s on the provider call gives each checkout thread back after 1.1 s at most, while the provider answers in 5 s.');
  },

  /* the circuit breaker's three states */
  'faults-breaker'() {
    const b = board(4703);
    b.node(90, 110, 'closed', { r: 42, c: 'g', fill: 'gl', tc: 'g', size: 18, bold: true });
    b.node(390, 110, 'open', { r: 42, c: 'r', fill: 'rl', tc: 'r', size: 18, bold: true });
    b.node(240, 236, 'half\nopen', { r: 44, c: 'o', fill: 'ol', tc: 'o', size: 17, bold: true });
    b.text(90, 52, 'calls go through', { size: 13, c: 'g' });
    b.text(395, 52, 'fail at once', { size: 13, c: 'r' });
    // closed to open, over the top
    b.curve(134, 96, 346, 96, 30, 'r', { strokeWidth: 2 });
    b.text(240, 52, 'failures pile up', { size: 14, c: 'r' });
    // open to half open, then the trial call
    b.arrow(364, 146, 276, 212, 'k', { strokeWidth: 2 });
    b.text(316, 172, 'after a cooldown', { size: 14, anchor: 'end' });
    b.arrow(200, 214, 116, 146, 'g', { strokeWidth: 2 });
    b.text(126, 210, 'trial works', { size: 14, c: 'g', anchor: 'end' });
    b.curve(288, 250, 410, 154, -40, 'r', { strokeWidth: 2 });
    b.text(428, 238, 'trial fails', { size: 14, c: 'r' });
    b.text(470, 292, 'a 1 s timeout counts as a failure', { size: 13, c: 'm', anchor: 'end' });
    return b.svg('Circuit breaker, three states: closed, open and half open. Closed: calls go through and the breaker counts failures. When failures pile up it opens: calls fail at once without touching the provider. After a cooldown it goes half open and lets one trial call through. If the trial works it closes again; if the trial fails it opens again. A 1 s timeout counts as a failure.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
