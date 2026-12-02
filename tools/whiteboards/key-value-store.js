// Whiteboards for the key value store case study: where a key lives on the ring with its three copies and a
// hinted handoff, and the quorum rule R + W > N with N = 3.
const { board } = require('./kit');

const boards = {
  'kv-ring'() {
    const b = board(5801);
    const cx = 150, cy = 150, R = 100;
    const nodes = [['A', -90], ['B', -30], ['C', 30], ['D', 90], ['E', 150], ['F', 210]];
    const at = (deg) => [cx + R * Math.cos(deg * Math.PI / 180), cy + R * Math.sin(deg * Math.PI / 180)];
    // the ring, one arc between each pair of nodes, so it stops at a node instead of running through its letter
    nodes.forEach(([, d]) => { const [x1, y1] = at(d + 11), [x2, y2] = at(d + 49); b.path(`M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`, 'k', { strokeWidth: 2 }); });
    nodes.forEach(([t, d]) => { const [x, y] = at(d); const copy = ['B', 'C', 'D'].includes(t); b.node(x, y, t, { r: 16, size: 15, c: copy ? 'g' : 'k', fill: copy ? 'gl' : undefined, tc: copy ? 'g' : 'k', bold: copy }); });
    const [kx, ky] = at(-60);
    b.dot(kx, ky, 'o', 6);
    b.text(kx + 14, ky - 14, 'key', { size: 15, c: 'o', bold: true, anchor: 'start' });
    b.curve(cx + 40, cy - 74, cx + 92, cy + 30, -26, 'o', { strokeWidth: 1.6 });
    b.text(cx, cy - 6, 'clockwise:', { size: 14, c: 'm' });
    b.text(cx, cy + 14, 'B, C, D', { size: 16, c: 'g', bold: true });
    b.cross(at(30)[0] + 20, at(30)[1] - 14, 'r', 6);
    b.text(370, 60, 'N = 3 copies', { size: 16, bold: true });
    b.text(370, 84, 'on 3 different nodes', { size: 13, c: 'm' });
    b.text(370, 132, 'C is down:', { size: 15, c: 'r' });
    b.text(370, 154, 'E keeps the write', { size: 15 });
    b.text(370, 176, 'with a hint for C', { size: 15, c: 'o' });
    b.text(370, 220, 'C is back:', { size: 15, c: 'g' });
    b.text(370, 242, 'E hands it over', { size: 15, c: 'g' });
    return b.svg('Where a key lives. A ring of nodes A to F; the key hashes to a point between A and B, and its N = 3 copies go to the next nodes clockwise: B, C and D. When C is down, E keeps the write with a hint naming C, and hands it over when C is back.');
  },
  'kv-quorum'() {
    const b = board(5802);
    b.box(16, 110, 110, 44, 'coordinator', { size: 15 });
    const reps = [['B', 40, 'new'], ['C', 120, 'new'], ['D', 200, 'old']];
    reps.forEach(([t, y, v]) => { b.node(250, y + 20, t, { r: 18, size: 15 }); b.arrow(128, 132, 228, y + 20, v === 'new' ? 'g' : 'm', { strokeWidth: 1.6 }); b.text(282, y + 25, v === 'new' ? 'has the write' : 'stale', { size: 13, c: v === 'new' ? 'g' : 'm', anchor: 'start' }); });
    b.text(70, 90, 'W = 2', { size: 16, c: 'g', bold: true });
    b.text(412, 52, 'R = 2', { size: 18, c: 'b', bold: true });
    b.text(412, 80, 'reads any two:', { size: 13, c: 'm' });
    b.text(412, 100, 'one is always new', { size: 13, c: 'b' });
    b.ring(412, 190, 110, 60, 'g');
    b.text(412, 186, 'R + W > N', { size: 18, bold: true });
    b.text(412, 206, '2 + 2 > 3', { size: 15, c: 'm' });
    b.text(240, 270, 'lower R or W for speed, raise them for freshness', { size: 14 });
    b.text(240, 292, 'chosen per request', { size: 14, c: 'g', bold: true });
    return b.svg('N, R and W. The coordinator writes the key to N = 3 replicas, B, C and D, and waits for W = 2: B and C have the write, D is stale. A read asks R = 2 replicas; any two include at least one that has the write, because R + W > N, 2 + 2 > 3. Lower R or W for speed, raise them for freshness, chosen per request.');
  },
};

module.exports = { page: 'lab/system-design/key-value-store/index.html', boards };
