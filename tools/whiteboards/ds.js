// Small hand-drawn sketches of the basic data structures, 320 by 180, shared by the Java Collections
// Field Guide (one in each collection card) and the Basic Data Structures guide.
// Each function draws on a board made with board(seed, { w: 320, h: 180 }) and returns nothing.
const S = { strokeWidth: 1.8 };

// a small padlock
function lock(b, x, y, c = 'o') {
  b.arc(x, y - 3, 10, 12, Math.PI, 2 * Math.PI, c, { strokeWidth: 1.6, roughness: 0.6 });
  b.rect(x - 7, y - 3, 14, 11, c, { strokeWidth: 1.6, roughness: 0.6, ...b.shade(c + 'l', { hachureGap: 3 }) });
}

// key boxes chained from a bucket
function chain(b, x, y, items, { w = 54, h = 22, fill } = {}) {
  let left = x;
  items.forEach((it, i) => {
    b.box(left, y, w, h, it, { size: 13, fill: fill && fill[i], e: { strokeWidth: 1.6 } });
    if (i < items.length - 1) b.arrow(left + w + 2, y + h / 2, left + w + 14, y + h / 2, 'k', { strokeWidth: 1.4 });
    left += w + 16;
  });
}

const DS = {
  /* an array in memory: one block, an address you can compute */
  arrayMemory(b) {
    const xs = b.cells(62, 40, [7, 2, 9, 4, 9, 1], { w: 42, h: 34, size: 16 });
    xs.forEach((x, i) => { b.text(x, 32, `[${i}]`, { size: 12, c: 'm' }); b.text(x, 92, String(100 + 4 * i), { size: 12, c: 'b' }); });
    b.text(56, 92, 'address', { size: 11, c: 'b', anchor: 'end' });
    b.ring(xs[3], 57, 48, 48, 'g');
    b.text(160, 124, 'a[3] lives at 100 + 4 × 3 = 112', { size: 15, c: 'g', bold: true });
    b.text(160, 148, 'one calculation, no search: O(1)', { size: 13, c: 'm' });
    b.text(160, 170, 'insert in the middle: shift everything after it', { size: 13, c: 'r' });
  },

  /* ArrayList: a resizable array */
  dynamicArray(b) {
    b.cells(14, 24, [3, 8, 5, 1, 7, ''], { w: 34, h: 28, size: 15, hl: { 4: 'gl' }, tc: { 4: 'g' } });
    b.text(226, 36, 'size 5', { size: 13, c: 'm', anchor: 'start' });
    b.text(226, 52, 'capacity 6', { size: 13, c: 'm', anchor: 'start' });
    b.text(14, 72, 'add(7) at the end: O(1)', { size: 13, c: 'g', anchor: 'start' });
    b.text(14, 98, 'full? copy into an array 1.5 × as big', { size: 13, c: 'o', anchor: 'start' });
    b.cells(14, 106, [3, 8, 5, 1, 7, 2, '', '', ''], { w: 30, h: 28, size: 14, hl: { 6: 'bl', 7: 'bl', 8: 'bl' } });
    b.text(160, 164, 'the copy is rare, so add is O(1) on average', { size: 13, c: 'm' });
  },

  /* LinkedList: nodes that point both ways */
  linkedList(b) {
    const xs = [24, 128, 232];
    ['A', 'B', 'C'].forEach((v, i) => {
      b.box(xs[i], 50, 62, 34, v, { size: 17, fill: 'bl' });
      if (i < 2) { b.arrow(xs[i] + 64, 60, xs[i + 1] - 2, 60, 'k', S); b.arrow(xs[i + 1] - 2, 74, xs[i] + 64, 74, 'k', S); }
    });
    b.text(55, 24, 'head', { size: 13, c: 'b' }); b.arrow(55, 28, 55, 47, 'b', S);
    b.text(263, 24, 'tail', { size: 13, c: 'b' }); b.arrow(263, 28, 263, 47, 'b', S);
    b.text(110, 32, 'next', { size: 11, c: 'm' }); b.text(110, 96, 'prev', { size: 11, c: 'm' });
    b.text(160, 126, 'add or remove at either end: O(1)', { size: 14, c: 'g' });
    b.text(160, 150, 'get(i): walk i nodes: O(n)', { size: 14, c: 'r' });
    b.text(160, 172, 'every node is its own object on the heap', { size: 12, c: 'm' });
  },

  /* ArrayDeque, a queue: a ring buffer */
  ringBuffer(b) {
    const xs = b.cells(24, 56, ['C', 'D', '', '', '', '', 'A', 'B'], { w: 34, h: 30, size: 16, hl: { 0: 'bl', 1: 'bl', 6: 'bl', 7: 'bl' } });
    xs.forEach((x, i) => b.text(x, 100, String(i), { size: 11, c: 'm' }));
    b.arrow(xs[6], 128, xs[6], 108, 'b', S); b.text(xs[6], 142, 'head', { size: 13, c: 'b' });
    b.arrow(xs[2], 128, xs[2], 108, 'g', S); b.text(xs[2], 142, 'tail', { size: 13, c: 'g' });
    b.curve(296, 52, 26, 52, -46, 'o', S);
    b.text(160, 22, 'the end wraps round to the start', { size: 13, c: 'o' });
    b.text(160, 168, 'add or remove at either end: O(1)', { size: 14, c: 'g' });
  },

  /* a stack: last in, first out */
  stack(b) {
    ['A', 'B', 'C'].forEach((v, i) => b.box(40, 128 - i * 34, 90, 30, v, { size: 16, fill: i === 2 ? 'gl' : 'bl' }));
    b.line(34, 54, 34, 162, 'k', S); b.line(136, 54, 136, 162, 'k', S); b.line(34, 162, 136, 162, 'k', S);
    b.curve(196, 40, 104, 52, 22, 'g', S); b.text(210, 36, 'push(C)', { size: 14, c: 'g', anchor: 'start' });
    b.curve(66, 52, 196, 72, 34, 'r', S); b.text(210, 76, 'pop() gives C', { size: 14, c: 'r', anchor: 'start' });
    b.text(176, 116, 'last in, first out', { size: 15, bold: true, anchor: 'start' });
    b.text(176, 140, 'push, pop, peek: O(1)', { size: 13, c: 'm', anchor: 'start' });
    b.text(176, 162, 'undo, brackets, DFS', { size: 13, c: 'm', anchor: 'start' });
  },

  /* PriorityQueue: a binary heap, a tree stored in an array */
  heap(b) {
    const P = [[70, 30], [36, 84], [104, 84], [18, 138], [56, 138]];
    [[0, 1], [0, 2], [1, 3], [1, 4]].forEach(([p, c]) => b.edge(...P[p], ...P[c], { r1: 15, r2: 15 }));
    [1, 3, 5, 7, 4].forEach((v, i) => b.node(...P[i], String(v), { r: 15, size: 15, fill: i === 0 ? 'gl' : undefined, bold: i === 0 }));
    const xs = b.cells(150, 40, [1, 3, 5, 7, 4], { w: 32, h: 28, size: 15, hl: { 0: 'gl' } });
    xs.forEach((x, i) => b.text(x, 84, String(i), { size: 11, c: 'm' }));
    b.text(230, 24, 'the same heap as an array', { size: 12, c: 'm' });
    b.text(150, 112, 'children of i: 2i + 1, 2i + 2', { size: 13, c: 'b', anchor: 'start' });
    b.text(150, 140, 'peek the smallest: O(1)', { size: 13, c: 'g', anchor: 'start' });
    b.text(150, 162, 'offer, poll: O(log n)', { size: 13, anchor: 'start' });
  },

  /* HashMap, HashSet, LinkedHashMap, LinkedHashSet: an array of buckets */
  hashTable(b, { set = false, order = false, tree = false } = {}) {
    for (let i = 0; i < 5; i++) { b.box(20, 30 + i * 24, 28, 22, '', { e: { strokeWidth: 1.6 } }); b.text(12, 46 + i * 24, String(i), { size: 11, c: 'm', anchor: 'end' }); }
    const rows = set ? [[1, ['cat', 'dog']], [3, ['ant']], [4, ['bee']]] : [[1, ['cat: 3', 'dog: 7']], [3, ['ant: 1']], [4, ['bee: 5']]];
    for (const [i, items] of rows) { b.arrow(50, 41 + i * 24, 67, 41 + i * 24, 'k', { strokeWidth: 1.4 }); chain(b, 70, 30 + i * 24, items); }
    b.text(160, 18, 'hash(key) % 5 picks the bucket', { size: 13, c: 'b' });
    if (order) {
      // the order list: a number on each entry, in the order it was added
      // cat's number sits above its box: the arrow to dog takes the space to its right
      [[97, 40, 2], [202, 65, 4], [132, 113, 1], [132, 137, 3]].forEach(([x, y, n]) => { b.circle(x, y, 15, 'o', { strokeWidth: 1.4 }); b.text(x, y, String(n), { size: 11, c: 'o', bold: true, middle: true }); });
      b.text(316, 98, 'plus a list in', { size: 12, c: 'o', anchor: 'end' });
      b.text(316, 114, 'insertion order:', { size: 12, c: 'o', anchor: 'end' });
      b.text(316, 130, 'ant, cat, bee, dog', { size: 12, c: 'o', anchor: 'end' });
    }
    b.text(160, 160, 'get, put, contains: O(1) on average', { size: 13, c: 'g' });
    if (tree) b.text(160, 176, 'one bucket over 8 long becomes a small tree', { size: 12, c: 'm' });
    else if (set) b.text(160, 176, 'a HashMap that keeps only the keys', { size: 12, c: 'm' });
    else b.text(160, 176, 'over 75% full: double the buckets', { size: 12, c: 'm' });
  },

  /* TreeMap, TreeSet, a binary search tree: kept balanced as a red-black tree */
  bst(b, { ask = 'ceiling(17)', answer = '20', rb = true } = {}) {
    const T = { 20: [160, 26], 10: [90, 74], 30: [230, 74], 5: [50, 122], 15: [130, 122], 25: [190, 122], 40: [270, 122] };
    for (const [p, c] of [[20, 10], [20, 30], [10, 5], [10, 15], [30, 25], [30, 40]]) b.edge(...T[p], ...T[c], { r1: 15, r2: 15 });
    for (const [v, [x, y]] of Object.entries(T)) {
      const red = rb && [5, 15, 25, 40].includes(+v);
      b.node(x, y, v, { r: 15, size: 14, c: red ? 'r' : 'k', tc: red ? 'r' : 'k', fill: red ? 'rl' : undefined });
    }
    b.curve(150, 38, 98, 62, 8, 'g', { strokeWidth: 2.2 });
    b.curve(100, 86, 124, 108, -8, 'g', { strokeWidth: 2.2 });
    b.text(160, 158, `${ask}: 17 < 20 left, 17 > 10 right, 17 > 15: ${answer}`, { size: 12, c: 'g' });
    b.text(160, 176, rb ? 'smaller left, bigger right; red-black keeps it O(log n)' : 'smaller left, bigger right: O(height) per step', { size: 12, c: 'm' });
  },

  /* int[] counts */
  counts(b) {
    const L = ['a', 'b', 'c', 'd', '…', 'm', 'n', 'o'], N = [3, 1, 0, 0, '', 0, 2, 0];
    const xs = b.cells(24, 50, N, { w: 34, h: 30, size: 16, hl: { 0: 'gl', 1: 'gl', 6: 'gl' }, tc: { 2: 'm', 3: 'm', 5: 'm', 7: 'm' } });
    xs.forEach((x, i) => b.text(x, 42, L[i], { size: 13, c: 'b' }));
    b.text(160, 20, 'count the letters of "banana"', { size: 14, c: 'm' });
    b.text(160, 112, "count[c − 'a']++", { size: 16, c: 'b', bold: true });
    b.text(160, 140, 'the value is the index: no hashing, no boxing', { size: 13, c: 'g' });
    b.text(160, 164, 'int[26] beats a HashMap<Character, Integer>', { size: 13, c: 'm' });
  },

  /* EnumSet and BitSet: one bit per possible value */
  bits(b) {
    const D = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], B = [1, 0, 1, 0, 1, 0, 0];
    const xs = b.cells(20, 54, B, { w: 40, h: 30, size: 16, hl: { 0: 'gl', 2: 'gl', 4: 'gl' }, tc: { 1: 'm', 3: 'm', 5: 'm', 6: 'm' } });
    xs.forEach((x, i) => b.text(x, 46, D[i], { size: 11, c: 'b' }));
    b.text(160, 22, 'EnumSet.of(MON, WED, FRI)', { size: 14, c: 'b', bold: true });
    b.text(160, 114, 'one long, one bit per constant', { size: 14 });
    b.text(160, 140, 'contains, add, union: a bit operation', { size: 13, c: 'g' });
    b.text(160, 164, 'EnumMap: an array indexed by ordinal()', { size: 13, c: 'm' });
  },

  /* ConcurrentHashMap: a lock per bucket, reads without locks */
  concurrent(b) {
    for (let i = 0; i < 5; i++) b.box(130, 24 + i * 24, 60, 22, '', { e: { strokeWidth: 1.6 } });
    lock(b, 204, 40, 'o'); lock(b, 204, 112, 'o');
    b.box(14, 26, 60, 24, 'thread 1', { size: 12 }); b.arrow(76, 38, 128, 36, 'g', S);
    b.box(14, 102, 60, 24, 'thread 2', { size: 12 }); b.arrow(76, 114, 128, 110, 'g', S);
    b.box(246, 70, 60, 24, 'reader', { size: 12 }); b.arrow(244, 80, 192, 84, 'b', S);
    b.text(160, 154, 'two writers, two buckets: both go at once', { size: 13, c: 'g' });
    b.text(160, 174, 'reads take no lock at all', { size: 13, c: 'b' });
  },

  /* BlockingQueue: producers wait when full, consumers when empty */
  blocking(b) {
    b.box(12, 52, 70, 32, 'producer', { size: 13 });
    b.cells(118, 52, ['job', 'job', 'job'], { w: 30, h: 32, size: 11, hl: { 0: 'bl', 1: 'bl', 2: 'bl' } });
    b.box(238, 52, 70, 32, 'consumer', { size: 13 });
    b.arrow(84, 68, 114, 68, 'r', S); b.arrow(208, 68, 236, 68, 'k', S);
    b.text(160, 40, 'capacity 3, full', { size: 12, c: 'm' });
    b.text(47, 106, 'put() waits', { size: 13, c: 'r' });
    b.text(160, 140, 'put() waits while full, take() while empty', { size: 13, c: 'b' });
    b.text(160, 164, 'the bound is your back pressure', { size: 13, c: 'm' });
  },

  /* CopyOnWriteArrayList: every write copies the array */
  copyOnWrite(b) {
    b.cells(110, 30, ['A', 'B', 'C'], { w: 34, h: 28, size: 15 });
    b.text(66, 48, 'old', { size: 12, c: 'm', anchor: 'end' });
    b.cells(110, 96, ['A', 'B', 'C', 'D'], { w: 34, h: 28, size: 15, hl: { 3: 'gl' } });
    b.text(66, 114, 'new', { size: 12, c: 'g', anchor: 'end' });
    b.arrow(160, 62, 160, 92, 'o', S); b.text(172, 82, 'add(D): copy all, then add', { size: 12, c: 'o', anchor: 'start' });
    b.box(250, 24, 62, 26, 'reader', { size: 12 }); b.arrow(248, 38, 214, 42, 'b', S);
    b.text(160, 148, 'readers keep their old snapshot, never locked', { size: 12, c: 'b' });
    b.text(160, 170, 'each write is O(n): for read-mostly lists', { size: 12, c: 'r' });
  },

  /* Stack, Vector, Hashtable: locks on everything, use the modern ones */
  legacy(b) {
    [['Stack', 'ArrayDeque'], ['Vector', 'ArrayList'], ['Hashtable', 'HashMap']].forEach(([old, now], i) => {
      const y = 22 + i * 44;
      b.box(18, y, 92, 30, old, { size: 14, c: 'm', tc: 'm' });
      lock(b, 124, y + 16, 'o');
      b.arrow(142, y + 15, 188, y + 15, 'g', S);
      b.box(192, y, 112, 30, now, { size: 14, fill: 'gl', tc: 'g' });
    });
    b.text(160, 162, 'a lock on every call, even with one thread', { size: 13, c: 'o' });
  },

  /* a graph: who connects to whom, as an adjacency list */
  graph(b) {
    const P = { A: [40, 40], B: [130, 30], C: [52, 128], D: [138, 120] };
    for (const [u, v] of [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']]) b.edge(...P[u], ...P[v], { r1: 16, r2: 16 });
    for (const [v, [x, y]] of Object.entries(P)) b.node(x, y, v, { r: 16, size: 15, fill: 'bl', bold: true });
    const list = [['A', 'B, C'], ['B', 'A, D'], ['C', 'A, D'], ['D', 'B, C']];
    list.forEach(([v, ns], i) => { b.box(186, 22 + i * 28, 28, 24, v, { size: 14, e: { strokeWidth: 1.6 } }); b.arrow(216, 34 + i * 28, 232, 34 + i * 28, 'k', { strokeWidth: 1.4 }); b.text(238, 39 + i * 28, ns, { size: 14, anchor: 'start' }); });
    b.text(160, 158, 'adjacency list: O(V + E) memory', { size: 13, c: 'g' });
    b.text(160, 176, 'a V × V matrix only when the graph is dense', { size: 12, c: 'm' });
  },

  /* a trie: one node per letter, words share their prefix */
  trie(b) {
    const N = { root: [150, 18], c: [100, 58], d: [200, 58], a: [100, 98], o: [200, 98], r: [70, 140], t: [130, 140], g: [200, 140] };
    for (const [p, c] of [['root', 'c'], ['root', 'd'], ['c', 'a'], ['d', 'o'], ['a', 'r'], ['a', 't'], ['o', 'g']]) b.edge(...N[p], ...N[c], { r1: p === 'root' ? 7 : 13, r2: 13 });
    b.dot(150, 18, 'k', 5);
    for (const k of ['c', 'd', 'a', 'o', 'r', 't', 'g']) { const end = ['r', 't', 'g'].includes(k); b.node(...N[k], k, { r: 13, size: 14, fill: end ? 'gl' : k === 'c' || k === 'a' ? 'bl' : undefined, c: end ? 'g' : 'k', bold: end }); }
    b.text(244, 40, 'car, cat, dog', { size: 13, c: 'm', anchor: 'start' });
    b.text(244, 64, 'green: a word', { size: 12, c: 'g', anchor: 'start' });
    b.text(244, 82, 'ends here', { size: 12, c: 'g', anchor: 'start' });
    b.text(244, 116, 'prefix "ca"', { size: 12, c: 'b', anchor: 'start' });
    b.text(244, 134, '→ car, cat', { size: 12, c: 'b', anchor: 'start' });
    b.text(160, 172, 'find a word: one step per letter, O(length)', { size: 13, c: 'g' });
  },
};

module.exports = { DS, lock };
