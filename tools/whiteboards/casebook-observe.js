// Whiteboards for IV.9 Observability on the System Design Casebook: the traced checkout simulator
// (mod('observe') in casebook.js, pinned by tools/ci/check-casebook.mjs) with "Payments is slow" ticked:
// payments takes 930 ms, the checkout 1.06 s, and the 500 ms alert fires. Trace ID 4bf92f3577b34da6.
const { board } = require('./kit');

const TRACE = '4bf92f3577b34da6';

const boards = {
  /* the trace of one slow checkout */
  'ob-trace'() {
    const b = board(6601);
    const X = (t) => 122 + t * 0.28;
    b.text(16, 22, `trace ${TRACE}`, { size: 13, c: 'm', anchor: 'start' });
    const spans = [['gateway', 0, 1060, '1.06 s'], ['orders', 15, 1035, '1.04 s'], ['payments', 60, 930, '930 ms', 'r'], ['inventory', 995, 45, '45 ms'], ['notifications', 1055, 50, '50 ms', 'b', true]];
    spans.forEach(([n, s, d, t, c = 'b', async], i) => {
      const y = 38 + i * 32;
      b.text(114, y + 15, n, { size: 13, c: c === 'r' ? 'r' : 'k', anchor: 'end', bold: c === 'r' });
      b.rect(X(s), y, Math.max(6, d * 0.28), 20, c, async ? { strokeWidth: 1.4, strokeLineDash: [5, 4] } : { ...b.shade(c + 'l', { hachureGap: 4 }), strokeWidth: 1.6 });
      b.text(X(s + d) + 5, y + 15, t, { size: 12, c: c === 'r' ? 'r' : 'm', anchor: 'start' });
    });
    b.line(X(500), 32, X(500), 200, 'r', { strokeWidth: 1.4, strokeLineDash: [6, 5] });
    b.text(X(500), 214, 'alert: over 500 ms', { size: 12, c: 'r' });
    [[0, '0'], [500, '500 ms'], [1000, '1 s']].forEach(([t, s]) => b.text(X(t), 230, s, { size: 11, c: 'm' }));
    b.text(240, 262, 'checkout took 1.06 s: the alert fires', { size: 15, c: 'r', bold: true });
    b.text(240, 286, 'the trace shows why: payments, 930 ms, and the rest waited', { size: 13 });
    return b.svg(`One checkout, traced, with payments slow. Trace ${TRACE}: the gateway span takes 1.06 s, orders 1.04 s, payments 930 ms, inventory 45 ms after payments, and notifications 50 ms after the response, asynchronously. The checkout is over the 500 ms goal, so the alert fires, and the trace shows why at a glance: payments took 930 ms and everything after it waited.`);
  },

  /* one ID joins the signals */
  'ob-id'() {
    const b = board(6602);
    b.text(240, 22, `the gateway creates trace ${TRACE}`, { size: 13, c: 'b' });
    const svc = [['gateway', 'POST /checkout\n200 in 1.06 s', 'k'], ['orders', 'order 7731\ncreated', 'k'], ['payments', 'card charged\nin 930 ms', 'r'], ['inventory', '2 items\nreserved', 'k']];
    svc.forEach(([n, log, c], i) => {
      const x = 10 + i * 118;
      b.box(x, 36, 98, 38, n, { size: 14, c: c === 'r' ? 'r' : 'k', tc: c === 'r' ? 'r' : 'k' });
      if (i < 3) b.arrow(x + 100, 55, x + 116, 55, 'b', { strokeWidth: 1.8 });
      b.rect(x, 96, 98, 66, 'm', { strokeWidth: 1.2 });
      b.text(x + 49, 114, 'trace=4bf92f…', { size: 11, c: 'b', bold: true });
      b.text(x + 49, 134, log, { size: 11, c });
      b.line(x + 49, 76, x + 49, 94, 'm', { strokeWidth: 1.2 });
    });
    b.text(240, 186, 'the ID travels in a traceparent header on every call', { size: 13, c: 'b' });
    b.box(84, 202, 312, 34, `search the logs: trace=${TRACE}`, { size: 13, c: 'g', tc: 'g' });
    b.text(240, 262, 'every line this one checkout wrote, from every service', { size: 13, c: 'g' });
    b.text(240, 288, 'metrics say it is slow, the trace says where, logs say why', { size: 13, bold: true });
    return b.svg(`One ID joins the signals. The gateway creates trace ${TRACE} and passes it in a traceparent header on every call: to orders, payments and inventory. Each service writes it into its log lines: the gateway logs POST /checkout 200 in 1.06 s, orders logs order 7731 created, payments logs card charged in 930 ms, inventory logs 2 items reserved. Searching the logs for that one ID returns every line the checkout wrote. Metrics say it is slow, the trace says where, the logs say why.`);
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
