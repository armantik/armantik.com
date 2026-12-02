// Whiteboards for IV.6 Rate limiting on the System Design Casebook: the token bucket simulator with its default
// settings (mod('tokenbucket') in casebook.js), a bucket of 5 that refills 1 token a second hit by a burst of 10,
// and where the limiter runs, from the section's text: gateway nodes sharing one counter in Redis.
const { board } = require('./kit');

const boards = {
  /* a burst of 10 on a full bucket of 5 */
  'tb-burst'() {
    const b = board(6401);
    b.text(70, 24, '+1 token/s', { size: 14, c: 'b', bold: true });
    b.arrow(70, 32, 70, 56, 'b', { strokeWidth: 2 });
    b.path('M20 62 L30 160 L110 160 L120 62', 'k', { strokeWidth: 2.4 });
    for (let i = 0; i < 5; i++) b.node(44 + (i % 3) * 26, 142 - Math.floor(i / 3) * 26, '', { r: 11, c: 'g', fill: 'gl' });
    b.text(70, 184, 'holds 5', { size: 14, c: 'm' });
    b.text(300, 30, 'a burst of 10 requests', { size: 15, bold: true });
    const xs = b.cells(150, 44, ['200', '200', '200', '200', '200', '429', '429', '429', '429', '429'], { w: 31, h: 30, size: 12, hl: { 0: 'gl', 1: 'gl', 2: 'gl', 3: 'gl', 4: 'gl', 5: 'rl', 6: 'rl', 7: 'rl', 8: 'rl', 9: 'rl' }, tc: { 0: 'g', 1: 'g', 2: 'g', 3: 'g', 4: 'g', 5: 'r', 6: 'r', 7: 'r', 8: 'r', 9: 'r' } });
    b.bracket(xs[0] - 13, xs[4] + 13, 92, 'g');
    b.text((xs[0] + xs[4]) / 2, 112, '5 tokens: allowed', { size: 13, c: 'g' });
    b.bracket(xs[5] - 13, xs[9] + 13, 92, 'r');
    b.text((xs[5] + xs[9]) / 2, 112, 'empty: rejected', { size: 13, c: 'r' });
    b.text(150, 150, 'Retry-After: 1 s', { size: 15, c: 'r', bold: true, anchor: 'start' });
    b.text(150, 172, 'the time to drip back one token', { size: 13, c: 'm', anchor: 'start' });
    b.line(14, 206, 466, 208, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(240, 236, 'a full bucket lets a burst of 5 through,', { size: 15 });
    b.text(240, 260, 'then the limiter settles to 1 request a second', { size: 15, c: 'g', bold: true });
    b.text(240, 286, 'two settings: the burst size and the average rate', { size: 13, c: 'm' });
    return b.svg('A token bucket with room for 5 tokens that refills 1 token a second. A burst of 10 requests arrives at a full bucket: the first 5 each spend a token and are allowed with 200, the other 5 find it empty and get 429 with Retry-After: 1 s, the time to drip back one token. A full bucket lets a burst of 5 through, then the limiter settles to 1 request a second.');
  },

  /* where it runs: every gateway node checks one shared counter */
  'tb-where'() {
    const b = board(6402);
    b.box(10, 104, 74, 44, 'client\nuser 42', { size: 13 });
    b.box(140, 52, 96, 40, 'gateway 1', { size: 14 });
    b.box(140, 160, 96, 40, 'gateway 2', { size: 14 });
    b.arrow(86, 118, 136, 76, 'k', { strokeWidth: 1.6 });
    b.arrow(86, 134, 136, 176, 'k', { strokeWidth: 1.6 });
    b.db(330, 82, 136, 82, '', {});
    b.text(398, 116, 'Redis', { size: 15, bold: true });
    b.text(398, 138, 'user 42: 1 token', { size: 13, c: 'o' });
    b.arrow(238, 70, 326, 104, 'g', { strokeWidth: 1.8 });
    b.arrow(238, 180, 326, 144, 'r', { strokeWidth: 1.8 });
    b.text(286, 66, 'takes it: 200', { size: 13, c: 'g', anchor: 'start' });
    b.text(240, 214, 'none left: 429', { size: 13, c: 'r', anchor: 'start' });
    b.text(406, 190, 'check and take in', { size: 12, c: 'm' });
    b.text(406, 206, 'one Lua script', { size: 12, c: 'm' });
    b.line(14, 226, 466, 228, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 252, 'one counter for every node, keyed by user, API key or IP', { size: 14, anchor: 'start' });
    b.text(16, 278, 'a 429 says when to retry; good clients back off: 1 s, 2 s, 4 s', { size: 13, c: 'b', anchor: 'start' });
    return b.svg('Where the limiter runs. User 42 sends two requests that land on gateway 1 and gateway 2. Both check the same counter in Redis, which has 1 token left for user 42. The check and the take run in one Lua script, so only one gateway gets the token and answers 200; the other finds none left and answers 429. Counters are keyed by user, API key or IP, and a 429 tells the client when to retry; good clients back off 1 s, 2 s, 4 s.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
