// Whiteboards for the LRU and LFU Cache guide, on the guide's example: capacity 3, then
// put(1, A), put(2, B), put(3, C), get(1), get(1), get(2), get(3), and put(4, D) when the cache is full.
const { board } = require('./kit');

// a doubly linked list of boxes; returns the x of each box's left edge
function list(b, x0, y, labels, { w = 72, gap = 30, h = 36, fill = {} } = {}) {
  return labels.map((label, i) => {
    const x = x0 + i * (w + gap);
    b.box(x, y, w, h, label, { size: 17, fill: fill[i] });
    if (i < labels.length - 1) {
      b.arrow(x + w + 3, y + 12, x + w + gap - 3, y + 12, 'k', { strokeWidth: 1.8 });
      b.arrow(x + w + gap - 3, y + 25, x + w + 3, y + 25, 'k', { strokeWidth: 1.8 });
    }
    return x;
  });
}

const boards = {
  /* LRU: a hash map whose entries sit on a list in use order */
  lru() {
    const b = board(601);
    b.text(240, 22, 'after 7 calls; every use moves a key to the newest end', { size: 15, c: 'm' });
    const t = b.table(20, 46, ['key', 'node'], [['1', '•'], ['2', '•'], ['3', '•']], { colW: [44, 64], rowH: 28 });
    const xs = list(b, 172, 70, ['1: A', '2: B', '3: C']);
    b.text(xs[0] + 36, 60, 'oldest', { size: 14, c: 'r' });
    b.text(xs[2] + 36, 60, 'newest', { size: 14, c: 'g' });
    b.arrow(t.right + 2, t.rows[0], xs[0] - 4, 88, 'b', { strokeWidth: 1.8 });
    b.curve(t.right + 2, t.rows[1], xs[1] + 36, 110, -30, 'b', { strokeWidth: 1.8 });
    b.curve(t.right + 2, t.rows[2], xs[2] + 36, 110, -46, 'b', { strokeWidth: 1.8 });
    b.text(20, 186, 'put(4, D), cache full:', { size: 16, anchor: 'start', bold: true });
    b.box(20, 200, 72, 36, '1: A', { size: 17, c: 'm', tc: 'm' });
    b.cross(56, 218, 'r', 16);
    b.text(56, 258, 'evict oldest', { size: 15, c: 'r' });
    list(b, 172, 200, ['2: B', '3: C', '4: D'], { fill: { 2: 'gl' } });
    b.text(448, 258, 'add at the newest end', { size: 15, c: 'g', anchor: 'end' });
    b.text(240, 290, 'get(1) now returns -1: three uses did not save it', { size: 15, c: 'r' });
    return b.svg('LRU cache after seven calls: a hash map from keys 1, 2 and 3 to nodes on a doubly linked list ordered 1, 2, 3 from oldest to newest use. On put(4, D) with the cache full, key 1 at the oldest end is evicted and 4 is added at the newest end, so get(1) now returns -1.');
  },

  /* LFU: one row of keys per use count, and minCount */
  lfu() {
    const b = board(602);
    const rows = [['count 1', ['4']], ['count 2', ['2', '3']], ['count 3', ['1']]];
    const cy = [];
    rows.forEach(([label, keys], i) => {
      const y = 34 + i * 48;
      b.text(20, y + 25, label, { size: 16, c: 'm', anchor: 'start' });
      b.rect(96, y, 204, 38, 'k', { strokeWidth: 2 });
      b.cells(104, y + 5, keys, { w: 44, h: 28, size: 17, hl: i === 0 ? { 0: 'gl' } : {}, tc: i === 0 ? { 0: 'g' } : {} });
      cy.push(y + 19);
    });
    b.text(176, 58, 'new', { size: 15, c: 'g', anchor: 'start' });
    b.cross(124, cy[1], 'r', 13);
    b.arrow(360, cy[1], 306, cy[1], 'b', { strokeWidth: 2 });
    b.text(366, cy[1] + 6, 'minCount = 2', { size: 16, c: 'b', anchor: 'start', bold: true });
    b.arrow(360, cy[0], 306, cy[0], 'g', { strokeWidth: 2 });
    b.text(366, cy[0] + 6, 'after put(4): 1', { size: 16, c: 'g', anchor: 'start' });
    b.text(240, 196, 'put(4, D): evict 2, the oldest of the tied keys', { size: 16, c: 'r' });
    [['values', ['1: A', '3: C', '4: D'], 228], ['counts', ['1: 3', '3: 2', '4: 1'], 254]].forEach(([name, items, y]) => {
      b.text(110, y, name, { size: 16, c: 'm', anchor: 'end' });
      items.forEach((it, i) => b.text(130 + i * 70, y, it, { size: 16, anchor: 'start' }));
    });
    b.text(240, 288, 'get(1) still returns A', { size: 17, c: 'g', bold: true });
    return b.svg('LFU cache: keys grouped in rows by use count. Count 3 holds key 1, count 2 holds keys 2 and 3, and minCount is 2. On put(4, D) the first key in the minCount row, key 2, is evicted because it is the least recently used of the tied keys. Key 4 joins the count 1 row and minCount becomes 1, so get(1) still returns A.');
  },
};

module.exports = { page: 'lab/lru-lfu-cache.html', boards };
