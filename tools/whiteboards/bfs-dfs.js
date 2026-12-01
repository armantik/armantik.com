// Whiteboards for the BFS and DFS guide, on the guide's graph (edges 1-2, 1-3, 2-4, 2-5, 3-4, 4-6,
// start at 1) and its binary search tree (50, 30, 70, 20, 40, 60, 80).
// BFS order 1, 2, 3, 4, 5, 6. DFS order 1, 2, 4, 3, 6, 5.
const { board } = require('./kit');

const POS = { 1: [60, 112], 2: [150, 62], 3: [150, 172], 5: [240, 46], 4: [240, 152], 6: [330, 152] };
const EDGES = [[1, 2], [1, 3], [2, 4], [2, 5], [3, 4], [4, 6]];
const R = 19;

function graph(b, { fill = {}, edgeColor = () => 'k' } = {}) {
  for (const [a, z] of EDGES) {
    const [x1, y1] = POS[a], [x2, y2] = POS[z];
    b.edge(x1, y1, x2, y2, { r1: R, r2: R, c: edgeColor(a, z), e: { strokeWidth: edgeColor(a, z) === 'm' ? 1.4 : 2 } });
  }
  for (const [v, [x, y]] of Object.entries(POS)) b.node(x, y, v, { r: R, fill: fill[v], bold: true, size: 18 });
}

// a row of small queue snapshots: [[1], [2, 3], ...]
function chips(b, x, y, snaps) {
  let left = x;
  snaps.forEach((items, i) => {
    const w = 12 + items.length * 16;
    b.rect(left, y - 16, w, 24, 'k', { strokeWidth: 1.6, roughness: 0.8 });
    b.text(left + w / 2, y + 1, items.join(' ') || ' ', { size: 15 });
    left += w;
    if (i < snaps.length - 1) { b.arrow(left + 3, y - 4, left + 15, y - 4, 'm', { strokeWidth: 1.4 }); left += 18; }
  });
}

const boards = {
  /* BFS: a queue, oldest first, one ring of distance at a time */
  bfs() {
    const b = board(1001);
    const lv = { 1: 'bl', 2: 'gl', 3: 'gl', 4: 'ol', 5: 'ol', 6: 'rl' };
    graph(b, { fill: lv });
    [[60, 'start'], [150, '1 step'], [240, '2 steps'], [330, '3 steps']].forEach(([x, t]) => b.text(x, 214, t, { size: 14, c: 'm' }));
    b.cross(195, 162, 'r', 7);
    b.text(372, 56, '✗ on 3-4:\nfrom 3, the 4\nis already seen,\nso skip it', { size: 14, c: 'r', anchor: 'start' });
    b.text(30, 250, 'queue', { size: 14, c: 'm', anchor: 'start' });
    chips(b, 78, 252, [[1], [2, 3], [3, 4, 5], [4, 5], [5, 6], [6]]);
    b.text(240, 288, 'order: 1, 2, 3, 4, 5, 6', { size: 18, c: 'g', bold: true });
    return b.svg('Breadth first search from 1 on the graph with edges 1-2, 1-3, 2-4, 2-5, 3-4 and 4-6. The vertices sit in rings by distance: 1 at the start, 2 and 3 one step away, 4 and 5 two steps, 6 three steps. From 3, vertex 4 is already seen, so it is skipped. The queue goes 1; 2 3; 3 4 5; 4 5; 5 6; 6. The order is 1, 2, 3, 4, 5, 6.');
  },

  /* DFS: follow one path as far as it goes, then back up */
  dfs() {
    const b = board(1002);
    const tree = new Set(['1-2', '2-4', '4-3', '4-6', '2-5']);
    graph(b, { edgeColor: (a, z) => (tree.has(`${a}-${z}`) || tree.has(`${z}-${a}`) ? 'k' : 'm') });
    const step = (a, z, n, bend) => {
      const [x1, y1] = POS[a], [x2, y2] = POS[z];
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      b.curve(x1 + ux * 24, y1 + uy * 24, x2 - ux * 24, y2 - uy * 24, bend, 'g', { strokeWidth: 2 });
      // the label sits just outside the curve's bulge (the bulge is on the side of the normal (uy, -ux) times bend)
      const out = Math.abs(bend) * 0.5 + 12, sg = Math.sign(bend);
      b.text((x1 + x2) / 2 + uy * sg * out, (y1 + y2) / 2 - ux * sg * out + 5, String(n), { size: 15, c: 'o', bold: true });
    };
    step(1, 2, 1, 22);
    step(2, 4, 2, -22);
    step(4, 3, 3, 22);
    step(4, 6, 4, -20);
    step(2, 5, 5, 20);
    b.text(150, 222, 'back up from 3 to 4, from 6 to 2', { size: 14, c: 'm' });
    b.text(418, 40, 'call stack\nat 3', { size: 14, c: 'm' });
    ['dfs(1)', 'dfs(2)', 'dfs(4)', 'dfs(3)'].forEach((name, i) => b.box(372, 204 - (i + 1) * 34, 92, 28, name, { size: 15, tc: i === 3 ? 'g' : 'k' }));
    b.text(240, 262, 'the edge 1-3 is never walked: 3 is seen first via 4', { size: 14, c: 'm' });
    b.text(240, 290, 'order: 1, 2, 4, 3, 6, 5', { size: 18, c: 'g', bold: true });
    return b.svg('Depth first search from 1 on the same graph. It goes 1 to 2, 2 to 4, 4 to 3, then backs up to 4 and goes to 6, then backs up to 2 and goes to 5. At vertex 3 the call stack holds dfs(1), dfs(2), dfs(4), dfs(3). The edge 1-3 is never walked because 3 is reached through 4 first. The order is 1, 2, 4, 3, 6, 5.');
  },

  /* the tree orders: walk around the tree, write a node at its left, bottom or right */
  tree() {
    const b = board(1003);
    const T = { 50: [196, 52], 30: [116, 116], 70: [276, 116], 20: [72, 184], 40: [160, 184], 60: [232, 184], 80: [320, 184] };
    for (const [p, c] of [[50, 30], [50, 70], [30, 20], [30, 40], [70, 60], [70, 80]]) b.edge(...T[p], ...T[c], { r1: 18, r2: 18 });
    // the walk around the tree, counter clockwise from the root's left
    const pts = [[166, 40], [94, 100], [46, 176], [72, 214], [98, 176], [116, 148], [134, 176], [160, 214], [186, 176], [146, 110], [196, 86], [246, 110], [206, 176], [232, 214], [258, 176], [276, 148], [294, 176], [320, 214], [348, 176], [306, 104], [226, 40]];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
    }
    d += ` L${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
    b.path(d, 'm', { strokeWidth: 1.4, roughness: 0.7 });
    b.head(226, 40, Math.atan2(40 - 104, 226 - 306), 'm', { strokeWidth: 1.4 });
    for (const [v, [x, y]] of Object.entries(T)) {
      b.node(x, y, v, { r: 18, size: 15, bold: true });
      b.dot(x - 22, y, 'b', 3.6); b.dot(x, y + 22, 'g', 3.6); b.dot(x + 22, y, 'o', 3.6);
    }
    b.text(364, 46, 'walk around it.\nwrite a node as\nyou pass its', { size: 14, c: 'm', anchor: 'start' });
    b.text(364, 112, 'left: pre', { size: 15, c: 'b', anchor: 'start', bold: true });
    b.text(364, 136, 'bottom: in', { size: 15, c: 'g', anchor: 'start', bold: true });
    b.text(364, 160, 'right: post', { size: 15, c: 'o', anchor: 'start', bold: true });
    [['pre', '50, 30, 20, 40, 70, 60, 80', 'b'], ['in', '20, 30, 40, 50, 60, 70, 80', 'g'], ['post', '20, 40, 30, 60, 80, 70, 50', 'o']].forEach(([name, order, c], i) => {
      b.text(70, 242 + i * 24, name, { size: 15, c, anchor: 'end', bold: true });
      b.text(84, 242 + i * 24, order, { size: 15, c, anchor: 'start' });
    });
    return b.svg('The binary search tree with root 50, children 30 and 70, and leaves 20, 40, 60 and 80, with a line walking around it from the left of the root. Writing each node as the walk passes its left side gives preorder 50, 30, 20, 40, 70, 60, 80; its bottom gives inorder 20, 30, 40, 50, 60, 70, 80; its right side gives postorder 20, 40, 30, 60, 80, 70, 50.');
  },
};

module.exports = { page: 'lab/bfs-dfs.html', boards };
