// Whiteboards for the ride sharing (Uber) case study: driver locations in a grid of cells and why the
// match ranks by road time, and the driver status compare and set that makes double assignment impossible.
const { board } = require('./kit');

const boards = {
  /* nearby drivers: the rider's cell and its neighbors, ranked by road time */
  cells() {
    const b = board(2401);
    b.grid(20, 32, 4, 5, 50, { fill: (r, c) => (r >= 1 && r <= 3 && c >= 1 && c <= 3 ? (r === 2 && c === 2 ? 'ol' : 'bl') : undefined), c: 'm' });
    b.path('M170 30 Q160 60 172 90 Q184 120 170 150 Q158 180 170 210 Q178 226 172 232', 'b', { strokeWidth: 3, roughness: 0.6 });
    b.text(178, 250, 'river', { size: 12, c: 'b' });
    b.ring(143, 156, 28, 28, 'o');
    b.text(143, 161, 'R', { size: 15, c: 'o', bold: true });
    const car = (x, y, name, c) => { b.dot(x, y, c === 'm' ? 'k' : c, 6); b.text(x + 10, y + 5, name, { size: 15, c, anchor: 'start', bold: true }); };
    // each driver sits left in its cell, so the letter fits before the cell's right edge
    car(188, 150, 'A', 'r');
    car(84, 96, 'B', 'g');
    car(234, 62, 'C', 'm');
    car(36, 212, 'D', 'm');
    b.text(292, 46, "search the rider's cell", { size: 14, c: 'b', anchor: 'start' });
    b.text(292, 66, 'and its 8 neighbors', { size: 14, c: 'b', anchor: 'start' });
    b.text(292, 104, 'A: 2 min by air,', { size: 14, c: 'r', anchor: 'start' });
    b.text(292, 124, '12 by road', { size: 14, c: 'r', anchor: 'start' });
    b.text(292, 150, 'B: 4 min by road', { size: 14, c: 'g', anchor: 'start', bold: true });
    b.text(292, 186, 'C, D: outside, skipped', { size: 13, c: 'm', anchor: 'start' });
    b.text(292, 222, '250,000 updates/s', { size: 13, c: 'm', anchor: 'start' });
    b.text(292, 240, 'in memory, sharded by city', { size: 13, c: 'm', anchor: 'start' });
    b.text(240, 276, 'rank by arrival time on roads: B gets the offer', { size: 15, c: 'g', bold: true });
    b.text(240, 296, 'history goes to a stream, never a row per update', { size: 13, c: 'm' });
    return b.svg('Nearby drivers: the city is a grid of cells. The rider R sits in one cell, and the search covers that cell and its 8 neighbors. Driver A is 2 minutes away by air but across a river, 12 minutes by road. Driver B is 4 minutes by road, so B gets the offer. Drivers C and D are outside the searched cells. Locations arrive 250,000 times a second and live in memory, sharded by city.');
  },

  /* the driver state machine and the compare and set */
  match() {
    const b = board(2402);
    b.box(14, 42, 124, 36, 'AVAILABLE', { size: 15, fill: 'gl' });
    b.box(180, 42, 112, 36, 'OFFERED', { size: 15, fill: 'ol' });
    b.box(334, 42, 120, 36, 'ON_TRIP', { size: 15, fill: 'bl' });
    b.arrow(140, 60, 178, 60, 'k', { strokeWidth: 2 });
    b.arrow(294, 60, 332, 60, 'k', { strokeWidth: 2 });
    b.text(313, 34, 'accept', { size: 12, c: 'm' });
    b.curve(206, 40, 92, 40, -30, 'r', { strokeWidth: 1.8 });
    b.text(150, 14, 'timeout 15 s or decline', { size: 13, c: 'r' });
    b.curve(394, 80, 76, 80, 50, 'm', { strokeWidth: 1.6 });
    b.text(236, 122, 'trip ends', { size: 13, c: 'm' });
    b.box(14, 156, 98, 34, 'matcher 1', { size: 14 });
    b.box(14, 220, 98, 34, 'matcher 2', { size: 14 });
    b.box(196, 184, 120, 44, 'driver D\nAVAILABLE', { size: 14, fill: 'gl' });
    b.arrow(114, 172, 194, 196, 'g', { strokeWidth: 2 });
    b.arrow(114, 236, 194, 216, 'r', { strokeWidth: 2 });
    b.text(196, 150, "SET status = 'OFFERED'", { size: 13, c: 'b', anchor: 'start' });
    b.text(196, 168, "WHERE status = 'AVAILABLE'", { size: 13, c: 'b', anchor: 'start' });
    b.text(330, 200, '1: 1 row ✓ offer', { size: 14, c: 'g', anchor: 'start', bold: true });
    b.text(330, 224, '2: 0 rows ✗', { size: 14, c: 'r', anchor: 'start', bold: true });
    b.text(330, 244, 'next driver', { size: 13, c: 'r', anchor: 'start' });
    b.text(240, 290, 'compare and set: only one matcher can win', { size: 16, bold: true });
    return b.svg("Driver states: AVAILABLE, then OFFERED, then ON_TRIP, then back to AVAILABLE when the trip ends. An offer that times out after 15 seconds or is declined goes back to AVAILABLE. Two matchers race for driver D with the same update: set status to OFFERED where status is AVAILABLE. The first changes 1 row and sends the offer; the second changes 0 rows and moves on to the next driver, so no driver is ever offered two rides.");
  },
};

module.exports = { page: 'lab/system-design/ride-sharing/index.html', boards };
