// Whiteboards for IV.10 Event driven architecture on the System Design Casebook: the order flow from the
// section's intro as calls and as an event, and the simulator's bank account as an append only log with a
// replay and a read model that lags. The numbers are the simulator's (mod('events') in casebook.js).
const { board } = require('./kit');

const boards = {
  /* calls that wait, or one event that many read */
  'events-calls'() {
    const b = board(4751);
    // request driven: order calls each service and waits
    b.text(14, 20, 'call and wait', { size: 14, c: 'm', anchor: 'start' });
    b.box(14, 52, 80, 44, 'order', { size: 16 });
    b.box(150, 28, 92, 30, 'billing', { size: 14 });
    b.box(150, 66, 92, 30, 'shipping', { size: 14, c: 'r', tc: 'r' });
    b.box(150, 104, 92, 30, 'email', { size: 14, c: 'm', tc: 'm' });
    b.arrow(96, 66, 146, 44, 'k', { strokeWidth: 1.8 });
    b.arrow(96, 74, 146, 81, 'k', { strokeWidth: 1.8 });
    b.arrow(96, 82, 146, 117, 'm', { strokeWidth: 1.6 });
    b.tick(258, 44);
    b.cross(258, 81, 'r', 7);
    b.text(278, 50, 'waits for each, in turn', { size: 13, c: 'm', anchor: 'start' });
    b.text(278, 86, 'shipping is down:', { size: 15, c: 'r', anchor: 'start' });
    b.text(278, 110, 'the whole order fails', { size: 16, c: 'r', bold: true, anchor: 'start' });
    b.text(278, 132, 'email never runs', { size: 13, c: 'm', anchor: 'start' });
    b.line(14, 150, 466, 152, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    // event driven: one event on the log, each consumer reads it in its own time
    b.text(14, 172, 'announce and move on', { size: 14, c: 'm', anchor: 'start' });
    b.box(14, 196, 80, 44, 'order', { size: 16 });
    b.text(54, 262, 'answers at once', { size: 13, c: 'g' });
    b.arrow(96, 218, 116, 218, 'k', { strokeWidth: 1.8 });
    b.cells(120, 202, ['', '', ''], { w: 22, h: 32 });
    b.box(186, 202, 100, 32, 'OrderPlaced', { size: 14, fill: 'bl', tc: 'b' });
    b.text(203, 254, 'the log', { size: 13, c: 'm' });
    b.box(330, 172, 92, 30, 'billing', { size: 14 });
    b.box(330, 212, 92, 30, 'shipping', { size: 14, c: 'r', tc: 'r' });
    b.box(330, 252, 92, 30, 'email', { size: 14 });
    b.arrow(290, 212, 326, 188, 'b', { strokeWidth: 1.8 });
    b.arrow(290, 218, 326, 227, 'b', { strokeWidth: 1.6, strokeLineDash: [6, 6] });
    b.arrow(290, 224, 326, 265, 'b', { strokeWidth: 1.8 });
    b.tick(440, 187);
    b.text(428, 222, 'catches', { size: 12, c: 'r', anchor: 'start' });
    b.text(428, 236, 'up later', { size: 12, c: 'r', anchor: 'start' });
    b.tick(440, 267);
    return b.svg('Call and wait, or announce. Request driven: the order service calls billing, then shipping, then email, and waits for each. Shipping is down, so the whole order fails and email never runs. Event driven: the order service appends OrderPlaced to a log and answers at once. Billing, shipping and email each read the log in their own time; while shipping is down the event waits, and shipping catches up later.');
  },

  /* the log is the source of truth, the read model lags */
  'events-log'() {
    const b = board(4752);
    b.text(14, 20, 'append only log', { size: 14, c: 'm', anchor: 'start' });
    b.text(422, 20, 'new: Deposit 50', { size: 13, c: 'o' });
    const xs = b.cells(12, 30, ['Opened', 'Deposited\n100', 'Withdrew\n30', 'Deposited\n50', 'Deposited\n50'], { w: 92, h: 46, size: 13, hl: { 4: 'ol' } });
    [0, 100, 70, 120, 170].forEach((v, i) => {
      b.arrow(xs[i], 80, xs[i], 92, i === 4 ? 'o' : 'b', { strokeWidth: 1.4 });
      b.text(xs[i], 114, String(v), { size: 18, bold: true, c: i === 4 ? 'o' : 'b' });
    });
    b.text(240, 140, 'replay from 0: the balance is whatever the events add up to', { size: 13, c: 'm' });
    // the projector and the read model the screens query
    b.arrow(70, 152, 70, 178, 'k', { strokeWidth: 1.8 });
    b.box(16, 182, 108, 40, 'projector', { size: 15 });
    b.text(70, 244, 'has not run yet', { size: 12, c: 'm' });
    b.arrow(128, 202, 168, 202, 'k', { strokeWidth: 1.8 });
    b.db(172, 168, 112, 70, 'read\nmodel', { size: 15 });
    b.text(228, 262, 'screens query this', { size: 12, c: 'm' });
    b.text(386, 184, 'log: 170', { size: 18, c: 'b', bold: true });
    b.text(386, 212, 'read model: 120', { size: 18, c: 'r', bold: true });
    b.text(386, 240, '1 event behind', { size: 16, c: 'r' });
    b.text(386, 268, 'run the projector', { size: 13, c: 'm' });
    b.text(386, 286, 'to catch up', { size: 13, c: 'm' });
    return b.svg('The log is the source of truth. An append only log holds Opened, Deposited 100, Withdrew 30 and Deposited 50. Replaying them from 0 gives 100, 70 and then 120. A new Deposit 50 appends Deposited 50, and the log now says 170. A projector reads new events into the read model that screens query; it has not run yet, so the read model still says 120 and is 1 event behind until the projector catches up.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
