// Whiteboards for IV.4 CAP and consistency on the System Design Casebook: the simulator's two replicas with
// x = 1, the network cable cut between them, Client A writing x + 1 to Node 1 and Client B reading x from
// Node 2, once in CP mode and once in AP mode (mod('cap') in casebook.js).
const { board } = require('./kit');

// the common picture: two clients, two nodes, the cut cable
function scene(b, n1, n2, { c1 = 'k', c2 = 'k' } = {}) {
  b.box(10, 62, 70, 40, 'Client A', { size: 13 });
  b.db(108, 52, 96, 62, '', { c: c1 });
  b.text(156, 82, 'Node 1', { size: 14 });
  b.text(156, 102, `x = ${n1}`, { size: 15, c: c1, bold: true });
  b.db(276, 52, 96, 62, '', { c: c2 });
  b.text(324, 82, 'Node 2', { size: 14 });
  b.text(324, 102, `x = ${n2}`, { size: 15, c: c2, bold: true });
  b.box(400, 62, 70, 40, 'Client B', { size: 13 });
  b.line(206, 84, 274, 84, 'm', { strokeWidth: 1.6, strokeLineDash: [6, 5] });
  b.cross(240, 84, 'r', 9);
  b.text(240, 50, 'cable cut', { size: 12, c: 'r' });
  b.arrow(82, 76, 106, 76, 'k', { strokeWidth: 1.8 });
  b.arrow(398, 76, 374, 76, 'k', { strokeWidth: 1.8 });
  b.text(45, 46, 'write x + 1', { size: 12, c: 'm' });
  b.text(435, 46, 'read x', { size: 12, c: 'm' });
}

const boards = {
  /* CP: refuse rather than let the replicas disagree */
  'cap-cp'() {
    const b = board(6201);
    b.text(240, 20, 'CP: consistency first', { size: 16, bold: true });
    scene(b, 1, 1);
    b.curve(108, 110, 50, 110, -16, 'r', { strokeWidth: 1.8 });
    b.text(66, 146, 'error: cannot reach\nNode 2 to copy it', { size: 12, c: 'r' });
    b.curve(372, 110, 430, 110, 16, 'r', { strokeWidth: 1.8 });
    b.text(414, 146, 'error: cannot\nconfirm x is latest', { size: 12, c: 'r' });
    b.text(240, 214, 'no wrong answers, but no answers', { size: 16, c: 'r', bold: true });
    b.text(240, 244, 'until the cable is fixed', { size: 14 });
    b.text(240, 280, 'balances, stock, unique names', { size: 13, c: 'm' });
    return b.svg('CP during a partition. Node 1 and Node 2 both hold x = 1 when the cable between them is cut. Client A writes x + 1 to Node 1: rejected, because Node 1 cannot reach Node 2 to copy it. Client B reads x from Node 2: refused, because Node 2 cannot confirm it has the latest value. No wrong answers, but no answers until the cable is fixed. Right for balances, stock and unique names.');
  },

  /* AP: answer with what you have, reconcile after the heal */
  'cap-ap'() {
    const b = board(6202);
    b.text(240, 20, 'AP: availability first', { size: 16, bold: true });
    scene(b, 2, 1, { c1: 'g', c2: 'o' });
    b.curve(108, 110, 50, 110, -16, 'g', { strokeWidth: 1.8 });
    b.text(62, 146, 'ok: Node 1 only', { size: 12, c: 'g' });
    b.curve(372, 110, 430, 110, 16, 'o', { strokeWidth: 1.8 });
    b.text(420, 146, 'x = 1: stale', { size: 12, c: 'o', bold: true });
    b.curve(170, 134, 300, 134, -22, 'g', { strokeWidth: 2, strokeLineDash: [6, 4] });
    b.text(236, 180, 'heal: Node 2 syncs to x = 2', { size: 13, c: 'g' });
    b.text(240, 222, 'always answers, sometimes old', { size: 16, c: 'o', bold: true });
    b.text(240, 250, 'writes on both sides must be reconciled', { size: 14 });
    b.text(240, 282, 'carts, likes, feeds, DNS', { size: 13, c: 'm' });
    return b.svg('AP during a partition. With the cable cut, Client A writes x + 1 and Node 1 accepts it alone: x = 2 on Node 1, while Node 2 still has x = 1. Client B reads x = 1 from Node 2: an answer, but a stale one. When the network heals, Node 2 syncs to x = 2. Always answers, sometimes old, and writes made on both sides must be reconciled. Right for carts, likes, feeds and DNS.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
