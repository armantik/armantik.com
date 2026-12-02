// Whiteboards for IV.2 Caching on the System Design Casebook: cache-aside with the strategy diagram's own
// steps (GET user:42, miss, read the database, SET with a TTL), why a small cache works, with the LRU
// simulator's traffic (mod('lru') in casebook.js: A 30%, B 20%, C 12%, D 8%, E to H 7.5% each, a cache of 4),
// and the stampede from the section's failure modes.
const { board } = require('./kit');

const boards = {
  /* cache-aside: the app fills the cache itself on a miss, and deletes the key on a write */
  'cache-aside'() {
    const b = board(6001);
    b.box(14, 80, 86, 46, 'app', { size: 16 });
    b.box(220, 80, 96, 46, 'cache', { size: 16, fill: 'bl' });
    b.text(268, 142, 'Redis', { size: 12, c: 'm' });
    b.db(378, 70, 88, 64, 'database', { size: 14 });
    b.arrow(102, 96, 216, 96, 'b', { strokeWidth: 2 });
    b.text(159, 88, '1 GET user:42', { size: 12, c: 'b' });
    b.arrow(216, 114, 102, 114, 'r', { strokeWidth: 1.8 });
    b.text(159, 130, '2 miss', { size: 12, c: 'r' });
    b.curve(58, 128, 420, 136, -46, 'b', { strokeWidth: 2 });
    b.text(300, 176, '3 read the database', { size: 12, c: 'b' });
    b.curve(58, 78, 262, 78, 44, 'g', { strokeWidth: 2 });
    b.text(160, 30, '4 SET user:42 with a TTL', { size: 12, c: 'g' });
    b.line(14, 200, 466, 202, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 228, 'on a write: update the database, then delete user:42', { size: 14, c: 'o', anchor: 'start' });
    b.text(16, 254, 'the next read misses and loads the new value', { size: 14, c: 'g', anchor: 'start' });
    b.text(16, 282, 'only keys that someone reads take cache space', { size: 13, c: 'm', anchor: 'start' });
    return b.svg('Cache-aside. 1: the app asks the cache for user:42. 2: a miss. 3: the app reads the database itself. 4: it stores user:42 in the cache with a TTL. On a write the app updates the database, then deletes user:42 from the cache, so the next read misses and loads the new value. Only keys that someone reads take cache space.');
  },

  /* why a small cache works: real traffic is skewed toward a few keys */
  'cache-skew'() {
    const b = board(6002);
    const keys = 'ABCDEFGH'.split('');
    const chart = (x0, title, shares, keep, c) => {
      b.text(x0 + 100, 26, title, { size: 15, bold: true, c });
      b.line(x0, 200, x0 + 204, 200, 'k', { strokeWidth: 1.8 });
      shares.forEach((p, i) => {
        const h = p * 4.2, x = x0 + 4 + i * 25;
        b.rect(x, 200 - h, 20, h, keep(i) ? 'g' : 'm', { ...b.shade(keep(i) ? 'gl' : 'bl', { hachureGap: 4 }), strokeWidth: 1.4 });
        b.text(x + 10, 216, keys[i], { size: 13, c: 'm' });
      });
    };
    const skew = [30, 20, 12, 8, 7.5, 7.5, 7.5, 7.5];
    chart(14, 'skewed', skew, (i) => i < 4, 'k');
    b.text(30, 66, '30%', { size: 13, c: 'g', anchor: 'start' });
    b.text(58, 108, '20%', { size: 13, c: 'g', anchor: 'start' });
    chart(262, 'uniform', Array(8).fill(12.5), (i) => i < 4, 'k');
    b.text(362, 134, '12.5% each', { size: 13, c: 'm' });
    b.text(114, 246, 'the 4 hottest: 70%', { size: 15, c: 'g', bold: true });
    b.text(362, 246, 'any 4: 50%', { size: 15, c: 'r', bold: true });
    b.text(240, 282, 'green: what a cache of 4 can hold', { size: 13, c: 'm' });
    return b.svg('Why a small cache works. With skewed traffic, keys A and B get 30% and 20% of the requests, C 12%, D 8% and E to H 7.5% each, so a cache of 4 that holds the 4 hottest keys can serve 70% of the requests. With uniform traffic every key gets 12.5%, and any 4 keys serve at most 50%.');
  },

  /* stampede: a hot key expires and every request misses at once */
  'cache-stampede'() {
    const b = board(6003);
    b.text(16, 22, 'a hot key expires', { size: 14, c: 'm', anchor: 'start' });
    // without protection
    for (let i = 0; i < 7; i++) b.dot(30, 44 + i * 12, 'k', 4);
    b.box(60, 52, 80, 40, 'cache', { size: 15, c: 'r', tc: 'r' });
    b.cross(132, 54, 'r', 6);
    b.db(372, 40, 92, 60, 'database', { size: 13 });
    for (let i = 0; i < 7; i++) b.line(142, 58 + i * 4, 368, 52 + i * 7, 'r', { strokeWidth: 1.4 });
    b.text(256, 38, 'every request misses: all of them query', { size: 12, c: 'r' });
    b.text(256, 122, 'the database slows down for everyone', { size: 13, c: 'r', bold: true });
    b.line(14, 144, 466, 146, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    // with one refresher
    for (let i = 0; i < 7; i++) b.dot(30, 164 + i * 12, 'k', 4);
    b.box(60, 172, 80, 40, 'cache', { size: 15 });
    b.db(372, 162, 92, 60, 'database', { size: 13 });
    b.arrow(142, 186, 368, 186, 'g', { strokeWidth: 2.2 });
    b.text(256, 178, 'one request holds a lock and refreshes', { size: 12, c: 'g' });
    b.text(256, 210, 'the rest wait or get the old copy', { size: 12, c: 'b' });
    b.text(240, 248, 'one query instead of one per request', { size: 15, c: 'g', bold: true });
    b.text(240, 276, 'add random jitter to TTLs so hot keys do not expire together', { size: 13 });
    return b.svg('Cache stampede. When a hot key expires, every request that arrives in that moment misses, and all of them query the database at once, which slows it down for everyone. The fix: one request takes a lock and refreshes the key, while the rest wait a moment or get the old copy, so there is one query instead of one per request. Random jitter on TTLs keeps hot keys from expiring together.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
