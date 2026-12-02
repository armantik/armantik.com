// Whiteboards for the news feed case study: the publish path and the read path, and the cost of
// push, pull and hybrid with the page's calculator defaults (1,000 followers, 300 follows, 5 celebrities).
const { board } = require('./kit');

const boards = {
  /* the first sketch: publish path and read path */
  sketch() {
    const b = board(2201);
    b.box(12, 36, 64, 34, 'author', { size: 14 });
    b.box(98, 30, 100, 46, 'post\nservice', { size: 14, fill: 'bl' });
    b.db(232, 16, 92, 62, 'posts');
    b.box(98, 118, 100, 46, 'fan-out\nworkers', { size: 14, fill: 'bl' });
    // two cards behind the front one: only their top and right edges show, so no line crosses the label
    for (const d of [12, 6]) b.path(`M${232 + d} 120 L${232 + d} ${120 - d} L${352 + d} ${120 - d} L${352 + d} ${172 - d} L352 ${172 - d}`, 'k', { strokeWidth: 1.4 });
    b.box(232, 120, 120, 52, 'feed caches\n500 IDs each', { size: 13, fill: 'gl' });
    b.box(12, 232, 64, 34, 'reader', { size: 14 });
    b.box(98, 226, 100, 46, 'feed\nservice', { size: 14, fill: 'bl' });
    b.box(232, 240, 120, 42, 'post + user\ncaches', { size: 13 });
    // publish path
    b.arrow(78, 53, 96, 53, 'b', { strokeWidth: 2 });
    b.arrow(200, 50, 230, 48, 'b', { strokeWidth: 2 });
    b.arrow(148, 78, 148, 116, 'b', { strokeWidth: 2 });
    b.arrow(200, 142, 230, 144, 'b', { strokeWidth: 2 });
    b.text(156, 100, 'one push per follower', { size: 12, c: 'b', anchor: 'start' });
    // read path
    b.arrow(78, 249, 96, 249, 'g', { strokeWidth: 2 });
    b.arrow(176, 224, 248, 176, 'g', { strokeWidth: 2 });
    b.text(222, 214, '1 IDs', { size: 13, c: 'g', anchor: 'start' });
    b.path('M200 236 Q384 238 384 150 Q384 56 330 52', 'o', { strokeWidth: 1.8 });
    b.head(330, 52, Math.atan2(52 - 56, 330 - 384), 'o', { strokeWidth: 1.8 });
    b.text(394, 140, '2 celebrity\nposts', { size: 13, c: 'o', anchor: 'start' });
    b.arrow(200, 260, 230, 260, 'g', { strokeWidth: 2 });
    b.text(292, 298, '3 fill in posts', { size: 13, c: 'g' });
    b.curve(98, 268, 46, 268, -24, 'g', { strokeWidth: 2 });
    b.text(72, 298, 'page + cursor', { size: 13, c: 'g', bold: true });
    b.text(420, 30, '35,000 reads/s', { size: 13, c: 'm' });
    b.text(420, 50, '7,000 posts/s', { size: 13, c: 'm' });
    return b.svg('Publish path in blue: the author’s post is stored once in the posts store, then fan-out workers push its ID into the feed cache of every follower, each capped at 500 IDs. Read path: the feed service takes the reader’s IDs from the feed cache, merges in recent posts from celebrities who skip fan-out, fills in the posts from the post and user caches, and returns a page with a cursor. 35,000 reads and 7,000 posts a second.');
  },

  /* push, pull or hybrid */
  cost() {
    const b = board(2202);
    b.text(240, 22, 'an author with 1,000 followers, a reader following 300 (5 celebrities)', { size: 13, c: 'm' });
    b.table(14, 38, ['', 'push', 'pull', 'hybrid'], [
      ['writes per post', '1,000', '1', '1,000'],
      ['lookups per open', '1', '300', '1 + 5'],
      ['a 50M celebrity', '50M writes', '1', '1'],
    ], { colW: [138, 100, 90, 120], rowH: 36, size: 15, hl: { 2: 'rl' } });
    b.ring(202, 164, 104, 40, 'r');
    b.text(202, 206, 'about 50 s of fan-out', { size: 13, c: 'r' });
    b.text(240, 242, 'hybrid: push for most accounts,', { size: 16, c: 'g', bold: true });
    b.text(240, 266, 'merge the few celebrities in at read time', { size: 16, c: 'g', bold: true });
    b.text(240, 292, 'reads are 5 to 1 over posts, so make reads cheap', { size: 13, c: 'm' });
    return b.svg('Push, pull or hybrid for an author with 1,000 followers and a reader who follows 300 accounts, 5 of them celebrities. Push costs 1,000 writes per post and 1 lookup per feed open. Pull costs 1 write and 300 lookups. Hybrid costs 1,000 writes and 1 plus 5 lookups. A celebrity with 50 million followers would need 50 million writes with push, about 50 seconds of fan-out, so hybrid skips fan-out for celebrities and merges their posts in at read time.');
  },
};

module.exports = { page: 'lab/system-design/news-feed/index.html', boards };
