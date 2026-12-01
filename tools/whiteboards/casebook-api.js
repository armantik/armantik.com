// Whiteboards for IV.8 API design on the System Design Casebook: the paging simulator (mod('api') in casebook.js,
// pinned by tools/ci/check-casebook.mjs): posts 1 to 30, newest first, five a page; page 1 shows 30 to 26, two
// new posts arrive, and page 2 is 27 to 23 with OFFSET but 25 to 21 with a cursor. The second board is the
// section's advice on REST, GraphQL and gRPC, drawn for one screen.
const { board } = require('./kit');

const boards = {
  /* offset or cursor while new posts arrive */
  'api-paging'() {
    const b = board(6501);
    const feed = [32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21];
    const W = 37, X0 = 18, X = (i) => X0 + i * W + (W - 4) / 2;
    b.text(16, 22, 'the feed, newest first, after 2 new posts', { size: 13, c: 'm', anchor: 'start' });
    b.cells(X0, 32, feed, { w: W, h: 30, size: 14, hl: { 0: 'ol', 1: 'ol', 2: 'bl', 3: 'bl', 4: 'bl', 5: 'bl', 6: 'bl' }, tc: { 0: 'o', 1: 'o' } });
    b.text(X(0.5), 80, 'new', { size: 12, c: 'o' });
    b.bracket(X(2) - 16, X(6) + 16, 76, 'b');
    b.text(X(4), 94, 'page 1, already shown', { size: 12, c: 'b' });
    // offset: skips five rows, which are now 32 to 28
    b.text(16, 124, 'OFFSET 5: skip 5 rows, take 5', { size: 14, anchor: 'start' });
    b.cells(X0 + 5 * W, 134, [27, 26, 25, 24, 23], { w: W, h: 30, size: 14, hl: { 0: 'rl', 1: 'rl' }, tc: { 0: 'r', 1: 'r' } });
    b.text(X(0) - 12, 154, 'skipped: 32 to 28', { size: 12, c: 'm', anchor: 'start' });
    b.text(X(5.5), 182, '27, 26 again', { size: 13, c: 'r', bold: true });
    // cursor: everything older than the last post shown
    b.text(16, 214, 'WHERE id < 26: older than the last one shown', { size: 14, anchor: 'start' });
    b.cells(X0 + 7 * W, 224, [25, 24, 23, 22, 21], { w: W, h: 30, size: 14, hl: { 0: 'gl', 1: 'gl', 2: 'gl', 3: 'gl', 4: 'gl' }, tc: { 0: 'g', 1: 'g', 2: 'g', 3: 'g', 4: 'g' } });
    b.text(X(9), 274, 'no repeats', { size: 13, c: 'g', bold: true });
    b.text(16, 292, 'the cursor is the last ID the client saw', { size: 12, c: 'm', anchor: 'start' });
    return b.svg('Offset or cursor paging on a feed of posts, newest first, five a page. Page 1 showed posts 30 to 26. Then 2 new posts, 31 and 32, arrive at the top. With OFFSET 5 the next page skips 5 rows, which are now 32 to 28, and returns 27 to 23, so 27 and 26 are shown again. With a cursor the next page asks for posts with id < 26, the last one shown, and returns 25 to 21 with no repeats.');
  },

  /* one screen, three styles */
  'api-styles'() {
    const b = board(6502);
    b.text(16, 24, 'REST', { size: 15, bold: true, c: 'b', anchor: 'start' });
    b.box(16, 34, 60, 44, 'app', { size: 14 });
    ['GET /users/42', 'GET /users/42/orders', 'GET /recs?user=42'].forEach((t, i) => {
      b.arrow(78, 56, 150, 34 + i * 22, 'b', { strokeWidth: 1.4 });
      b.text(156, 38 + i * 22, t, { size: 12, c: 'b', anchor: 'start' });
    });
    b.text(398, 62, '3 round trips', { size: 13, c: 'b', bold: true });
    b.text(16, 118, 'GraphQL', { size: 15, bold: true, c: 'g', anchor: 'start' });
    b.box(16, 128, 60, 44, 'app', { size: 14 });
    b.arrow(78, 150, 150, 150, 'g', { strokeWidth: 1.8 });
    b.box(154, 124, 196, 54, '{ user(id: 42) { name\n  orders { id } recs } }', { size: 12, c: 'g', tc: 'g' });
    b.text(410, 146, '1 round trip,', { size: 13, c: 'g', bold: true });
    b.text(410, 164, 'just these fields', { size: 13, c: 'g' });
    b.text(16, 212, 'gRPC', { size: 15, bold: true, c: 'o', anchor: 'start' });
    b.box(70, 200, 96, 38, 'orders', { size: 14 });
    b.box(262, 200, 96, 38, 'payments', { size: 14 });
    b.arrow(168, 212, 258, 212, 'o', { strokeWidth: 1.8 });
    b.arrow(258, 228, 168, 228, 'o', { strokeWidth: 1.8 });
    b.text(214, 254, 'Protobuf over HTTP/2', { size: 12, c: 'o' });
    b.text(418, 214, 'typed, fast,', { size: 13, c: 'o' });
    b.text(418, 232, 'can stream', { size: 13, c: 'o' });
    b.text(240, 286, 'REST for public APIs, GraphQL for many screens, gRPC inside', { size: 13, bold: true });
    return b.svg('One screen, three styles. With REST the app makes 3 round trips: GET /users/42, GET /users/42/orders and GET /recs?user=42. With GraphQL it sends 1 query naming just the fields it needs: the user’s name, order IDs and recommendations. Between services, orders calls payments with gRPC: Protobuf over HTTP/2, typed, fast and able to stream. REST for public APIs, GraphQL when many screens need different shapes, gRPC inside.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
