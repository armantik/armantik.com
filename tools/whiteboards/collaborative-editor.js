// Whiteboards for the collaborative editor case study: two concurrent inserts transformed into one text,
// using the page's own operation (insert X at 1, base version 4182), and one server per document.
const { board } = require('./kit');

const boards = {
  'docs-transform'() {
    const b = board(5701);
    b.text(240, 20, 'both start from “ab”, version 4182', { size: 13, c: 'm' });
    b.box(20, 36, 130, 40, 'Alice: X at 1', { size: 15, c: 'b', tc: 'b' });
    b.box(330, 36, 130, 40, 'Bob: Y at 2', { size: 15, c: 'o', tc: 'o' });
    b.arrow(100, 78, 206, 116, 'b', { strokeWidth: 1.8 });
    b.arrow(380, 78, 276, 116, 'o', { strokeWidth: 1.8 });
    b.box(170, 118, 140, 44, 'server', { size: 16 });
    b.text(240, 184, 'Alice’s first, version 4183', { size: 13, c: 'b' });
    b.text(240, 204, 'Bob’s shifted past her X: Y at 3', { size: 13, c: 'o' });
    b.cells(150, 222, ['a', 'X', 'b', 'Y'], { w: 46, h: 40, size: 20, hl: { 1: 'bl', 3: 'ol' } });
    b.text(240, 286, 'every screen reads “aXbY”', { size: 16, c: 'g', bold: true });
    return b.svg('Two edits, one text. Alice and Bob both start from ab at version 4182. Alice inserts X at position 1 and Bob inserts Y at position 2, at the same moment. The server applies Alice’s first as version 4183, then shifts Bob’s past her X, so Y goes in at position 3. Every screen reads aXbY.');
  },
  'docs-server'() {
    const b = board(5702);
    ['Alice', 'Bob', 'Lin'].forEach((t, i) => { b.box(10, 30 + i * 60, 80, 38, t, { size: 15 }); b.arrow(92, 49 + i * 60, 162, 106, 'k', { strokeWidth: 1.5 }); });
    b.text(120, 22, 'doc_id = d_71', { size: 13, c: 'm', anchor: 'start' });
    b.box(166, 80, 132, 54, 'server for d_71', { size: 15, c: 'g', tc: 'g', bold: true });
    b.text(232, 156, 'holds it in memory', { size: 12, c: 'm' });
    b.text(232, 174, 'decides the order', { size: 12, c: 'g' });
    b.arrow(300, 106, 340, 106, 'k', { strokeWidth: 1.8 });
    b.text(404, 26, 'operation log', { size: 13, c: 'm' });
    b.cells(344, 38, ['4181', '4182', '4183'], { w: 42, h: 30, size: 12, hl: { 2: 'gl' } });
    b.text(404, 92, 'append only', { size: 12, c: 'm' });
    b.db(360, 110, 90, 60, 'snapshot', { size: 13 });
    b.text(405, 196, 'replay from here', { size: 12, c: 'm' });
    b.line(14, 216, 466, 218, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(240, 244, 'route by doc_id: 100+ servers,', { size: 15 });
    b.text(240, 268, 'about 10,000 open documents each', { size: 15 });
    b.text(240, 292, 'cursors are broadcast, never stored', { size: 13, c: 'm' });
    return b.svg('One document, one server. Alice, Bob and Lin all edit d_71, so they are routed by doc_id to the same server, which holds the document in memory and decides the order. It appends each operation to an append only log, versions 4181, 4182 and 4183, and takes snapshots so history can be replayed from the nearest one. Routing by doc_id spreads documents over 100+ servers, about 10,000 open documents each. Cursors are broadcast, never stored.');
  },
};

module.exports = { page: 'lab/system-design/collaborative-editor/index.html', boards };
