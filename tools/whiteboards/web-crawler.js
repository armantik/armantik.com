// Whiteboards for the web crawler case study: the crawl loop with its Bloom filter, and the frontier with
// front queues by priority and one back queue per host. Rates are the page's own (385 pages a second).
const { board } = require('./kit');

const boards = {
  'crawl-loop'() {
    const b = board(5301);
    b.text(90, 22, 'URL frontier', { size: 14, bold: true });
    b.cells(30, 34, ['', '', '', '', ''], { w: 24, h: 30, hl: { 0: 'bl' } });
    b.arrow(152, 49, 276, 49, 'k', { strokeWidth: 1.8 });
    b.box(280, 30, 96, 40, 'fetch', { size: 16 });
    b.arrow(378, 52, 404, 86, 'k', { strokeWidth: 1.6 });
    b.db(390, 92, 80, 60, 'pages', { size: 14 });
    b.arrow(328, 72, 328, 196, 'k', { strokeWidth: 1.8 });
    b.box(270, 200, 116, 40, 'extract links', { size: 15 });
    b.arrow(268, 220, 176, 220, 'k', { strokeWidth: 1.8 });
    b.text(222, 210, 'normalize', { size: 12, c: 'm' });
    b.box(40, 200, 134, 40, 'seen before?', { size: 15, c: 'b', tc: 'b' });
    b.arrow(96, 196, 96, 70, 'g', { strokeWidth: 1.8 });
    b.text(104, 140, 'no: queue it', { size: 13, c: 'g', anchor: 'start' });
    b.cross(60, 266, 'r', 6); b.text(74, 271, 'yes: drop it', { size: 13, c: 'r', anchor: 'start' });
    b.text(107, 292, 'a Bloom filter of 10B URLs, 12 GB', { size: 12, c: 'b' });
    b.text(250, 120, '385 pages', { size: 16, bold: true });
    b.text(250, 140, 'a second', { size: 14, c: 'm' });
    return b.svg('The crawl loop. Take a URL from the frontier and fetch it; store the page; extract its links and normalize them; ask a Bloom filter of 10B URLs, 12 GB, whether each was seen before. If not, queue it in the frontier; if so, drop it. The loop runs at 385 pages a second.');
  },
  'crawl-polite'() {
    const b = board(5302);
    b.text(90, 18, 'front: what matters', { size: 13, c: 'm' });
    b.text(352, 18, 'back: when', { size: 13, c: 'm' });
    const front = [['high', 32], ['mid', 72], ['low', 112]];
    front.forEach(([t, y], i) => { b.text(46, y + 14, t, { size: 12, anchor: 'end' }); b.cells(52, y, ['', '', '', ''], { w: 22, h: 26, hl: i === 0 ? { 0: 'ol', 1: 'ol' } : {} }); b.arrow(142, y + 13, 168, 82, 'k', { strokeWidth: 1.4 }); });
    b.box(172, 60, 70, 44, 'router', { size: 15 });
    const back = [['a.com', 32], ['b.org', 72], ['c.net', 112]];
    back.forEach(([t, y]) => { b.text(300, y + 14, t, { size: 12, anchor: 'end' }); b.cells(306, y, ['', '', '', ''], { w: 22, h: 26 }); b.arrow(244, 82, 270, y + 13, 'k', { strokeWidth: 1.4 }); });
    b.text(140, 172, 'heap of next allowed times', { size: 13, c: 'm' });
    b.table(40, 182, ['host', 'next fetch'], [['b.org', 'now'], ['a.com', 'in 1 s'], ['c.net', 'in 3 s']], { colW: [90, 100], rowH: 26, size: 14, hl: { 0: 'gl' } });
    b.arrow(234, 221, 316, 221, 'g', { strokeWidth: 2 });
    b.box(320, 200, 120, 42, 'fetcher', { size: 16 });
    b.text(380, 268, 'takes b.org’s next URL', { size: 13, c: 'g' });
    return b.svg('One queue per host. Front queues order URLs by priority: high, mid and low. A router moves each URL into the back queue for its host: a.com, b.org and c.net. A heap of next allowed times says b.org may be fetched now, a.com in 1 s and c.net in 3 s, so the fetcher takes b.org’s next URL and no host is overloaded.');
  },
};

module.exports = { page: 'lab/system-design/web-crawler/index.html', boards };
