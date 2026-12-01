// Whiteboards for the ticket booking case study: two fans racing for one seat through the page's conditional
// update, and the virtual waiting room for an on-sale of 2M fans for 50,000 seats.
const { board } = require('./kit');

const boards = {
  'ticket-race'() {
    const b = board(5501);
    b.box(10, 30, 92, 40, 'fan 1', { size: 15, c: 'g', tc: 'g' });
    b.box(10, 120, 92, 40, 'fan 2', { size: 15, c: 'r', tc: 'r' });
    b.text(56, 22, 'same second', { size: 12, c: 'm' });
    b.arrow(104, 50, 176, 84, 'g', { strokeWidth: 1.8 });
    b.arrow(104, 140, 176, 106, 'r', { strokeWidth: 1.8 });
    b.db(180, 60, 120, 70, 'seat A12', { size: 15 });
    b.text(240, 158, 'UPDATE ... WHERE status = FREE', { size: 12, c: 'm' });
    b.text(392, 40, '1 row changed', { size: 15, c: 'g', bold: true });
    b.text(392, 62, 'fan 1 holds A12', { size: 14, c: 'g' });
    b.text(392, 120, '0 rows changed', { size: 15, c: 'r', bold: true });
    b.text(392, 142, 'seat taken', { size: 14, c: 'r' });
    b.arrow(302, 84, 330, 52, 'g', { strokeWidth: 1.6 });
    b.arrow(302, 104, 330, 128, 'r', { strokeWidth: 1.6 });
    b.line(14, 184, 466, 186, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(30, 212, 'FREE', { size: 15, anchor: 'start', bold: true });
    b.arrow(78, 207, 128, 207, 'k', { strokeWidth: 1.6 });
    b.text(136, 212, 'HELD', { size: 15, anchor: 'start', bold: true, c: 'o' });
    b.arrow(186, 207, 236, 207, 'k', { strokeWidth: 1.6 });
    b.text(244, 212, 'SOLD', { size: 15, anchor: 'start', bold: true, c: 'g' });
    b.text(158, 236, 'hold: 10 min', { size: 13, c: 'o' });
    b.curve(150, 226, 52, 226, -30, 'm', { strokeWidth: 1.4 });
    b.text(100, 272, 'expired: free again', { size: 13, c: 'm' });
    b.text(264, 236, 'when paid', { size: 13, c: 'g' });
    return b.svg('Two fans, one seat. Fan 1 and fan 2 both try to hold seat A12 in the same second with the same conditional update, which only changes the seat if it is free. Fan 1’s update changes 1 row, so fan 1 holds A12; fan 2’s changes 0 rows, so the seat is taken. A seat goes from FREE to HELD for 10 minutes and to SOLD when paid; a hold that expires makes it free again.');
  },
  'ticket-room'() {
    const b = board(5502);
    b.text(110, 22, '2M fans', { size: 16, bold: true });
    for (let i = 0; i < 26; i++) b.dot(20 + (i % 13) * 14, 40 + Math.floor(i / 13) * 14, 'b', 4);
    b.text(110, 86, '40 per seat', { size: 14, c: 'r' });
    b.arrow(110, 96, 110, 120, 'k', { strokeWidth: 1.8 });
    b.box(30, 124, 160, 46, 'waiting room', { size: 16, c: 'o', tc: 'o' });
    b.text(110, 192, 'a place in line', { size: 13, c: 'm' });
    b.arrow(194, 147, 266, 147, 'g', { strokeWidth: 2 });
    b.text(230, 136, 'token', { size: 13, c: 'g', bold: true });
    b.text(230, 168, 'in batches', { size: 12, c: 'm' });
    b.box(270, 124, 120, 46, 'booking', { size: 16 });
    b.text(330, 192, 'valid token only', { size: 13, c: 'g' });
    b.db(410, 120, 60, 56, 'seats', { size: 12 });
    b.arrow(392, 147, 408, 147, 'k', { strokeWidth: 1.6 });
    b.text(330, 40, 'seat map', { size: 15, bold: true });
    b.text(330, 62, 'from a cache, changes pushed', { size: 13, c: 'm' });
    b.text(330, 82, '400,000 reads a second', { size: 13, c: 'r' });
    b.text(240, 236, 'admit at the rate booking can serve', { size: 15, c: 'g', bold: true });
    b.text(240, 262, '50,000 seats, one hot event:', { size: 14 });
    b.text(240, 282, 'split its seats by section', { size: 14 });
    return b.svg('The line in front of the on-sale. 2M fans want 50,000 seats, 40 per seat. They join a virtual waiting room and get a place in line, and are admitted in batches with a signed token at the rate booking can serve; booking only accepts a valid token. The seat map, 400,000 reads a second, comes from a cache with changes pushed. One hot event cannot be sharded by event, so its seats are split by section.');
  },
};

module.exports = { page: 'lab/system-design/ticket-booking/index.html', boards };
