// Whiteboards for the URL shortener case study: the first sketch with its two paths, and how a
// unique ID becomes a 7 character code. The ID 2,009,215,674,938 is the one the page's lab starts with.
const { board } = require('./kit');

const ALPH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const boards = {
  /* the first sketch: one box per part, the redirect path and the shorten path */
  sketch() {
    const b = board(2001);
    b.text(240, 22, 'writes 40/s, redirects 4,000/s: 100 reads per write', { size: 14, c: 'm' });
    b.box(14, 128, 64, 40, 'client', { size: 15 });
    b.box(104, 128, 50, 40, 'LB', { size: 15 });
    b.rect(190, 104, 84, 74, 'k', { strokeWidth: 1.6 });
    b.rect(184, 110, 84, 74, 'k', { strokeWidth: 1.6 });
    b.box(178, 116, 84, 74, 'web\nservers', { size: 15, fill: 'bl' });
    b.box(318, 48, 90, 38, 'cache', { size: 15, fill: 'gl' });
    b.text(363, 102, 'code → URL', { size: 12, c: 'm' });
    b.db(318, 196, 90, 62, 'URL store');
    b.box(404, 126, 66, 40, 'IDs', { size: 15, fill: 'ol' });
    b.arrow(80, 140, 102, 140, 'k', { strokeWidth: 2 });
    b.arrow(156, 146, 176, 146, 'k', { strokeWidth: 2 });
    // redirect path, green
    b.arrow(264, 128, 316, 76, 'g', { strokeWidth: 2.2 });
    b.text(274, 92, '1 hit?', { size: 13, c: 'g', anchor: 'end' });
    b.arrow(264, 176, 320, 204, 'g', { strokeWidth: 2.2 });
    b.text(300, 178, '2 miss', { size: 13, c: 'g', anchor: 'start' });
    b.curve(104, 178, 44, 178, -26, 'g', { strokeWidth: 2.2 });
    b.text(76, 214, '302 + URL', { size: 14, c: 'g', bold: true });
    // shorten path, blue
    b.arrow(266, 150, 400, 146, 'b', { strokeWidth: 2 });
    b.text(334, 140, 'lease 1,000', { size: 13, c: 'b' });
    b.curve(214, 194, 314, 240, 22, 'b', { strokeWidth: 2 });
    b.text(262, 262, 'write code, URL', { size: 13, c: 'b' });
    b.text(66, 252, 'redirect path', { size: 15, c: 'g', bold: true });
    b.text(66, 274, 'shorten path', { size: 15, c: 'b', bold: true });
    b.text(330, 292, 'clicks → queue → analytics', { size: 13, c: 'm' });
    return b.svg('The first sketch: client, load balancer, a row of stateless web servers, a cache, the URL store and an ID service. Writes are 40 per second and redirects 4,000 per second. Redirect path in green: the web server asks the cache first, reads the store only on a miss, and answers 302 with the long URL. Shorten path in blue: the server leases IDs 1,000 at a time and writes the code and URL to the store. Click events go to a queue for analytics.');
  },

  /* from a unique ID to a 7 character code */
  code() {
    const b = board(2002);
    b.box(16, 34, 168, 34, 'ID coordinator', { size: 15, fill: 'ol' });
    b.arrow(60, 70, 52, 108, 'o', { strokeWidth: 1.8 });
    b.arrow(140, 70, 148, 108, 'o', { strokeWidth: 1.8 });
    b.box(16, 110, 72, 30, 'server A', { size: 14 });
    b.box(112, 110, 72, 30, 'server B', { size: 14 });
    b.text(52, 160, '…674000 to\n…674999', { size: 12, c: 'm' });
    b.text(148, 160, '…675000 to\n…675999', { size: 12, c: 'm' });
    b.text(16, 218, 'next ID at A', { size: 14, c: 'm', anchor: 'start' });
    b.text(16, 240, '2,009,215,674,938', { size: 16, anchor: 'start', bold: true });
    b.arrow(178, 236, 222, 236, 'b', { strokeWidth: 1.8 });
    // repeated division by 62
    let n = 2009215674938; const rows = [];
    while (n > 0) { rows.push([n, n % 62, ALPH[n % 62]]); n = Math.floor(n / 62); }
    const t = b.table(226, 20, ['number ÷ 62', 'rest', 'char'], rows, { colW: [136, 46, 46], rowH: 25, size: 14, tc: Object.fromEntries(rows.map((_, i) => [i, 'k'])) });
    b.arrow(466, t.bottom - 8, 466, 46, 'g', { strokeWidth: 2 });
    b.text(330, 270, 'read bottom up: zn9edcu', { size: 17, c: 'g', bold: true });
    b.text(330, 292, '7 chars cover 62⁷ ≈ 3.5 trillion IDs', { size: 13, c: 'm' });
    return b.svg('From a unique ID to a short code: an ID coordinator leases blocks of 1,000 IDs, so server A holds the block ending 674000 to 674999 and server B the next block. The next ID at A is 2,009,215,674,938. Dividing by 62 again and again leaves the remainders 30, 12, 13, 14, 9, 23 and 35, which are the characters u, c, d, e, 9, n and z. Read bottom up, the code is zn9edcu. Seven characters cover about 3.5 trillion IDs.');
  },
};

module.exports = { page: 'lab/system-design/url-shortener/index.html', boards };
