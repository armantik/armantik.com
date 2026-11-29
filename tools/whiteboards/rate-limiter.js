// Whiteboards for the Rate Limiter guide: one board per limiter, all on the guide's boundary burst
// (5 requests at 0.9 s, 1.0 s, 1.6 s and 2.6 s, limit 5 per 1 s).
const { board } = require('./kit');

const boards = {
  /* fixed window: three whole second windows, each with its own count */
  fixed() {
    const b = board(101), X = (t) => 40 + t * 130;
    for (let i = 0; i < 3; i++) {
      b.rect(X(i) + 3, 46, 124, 126, 'b');
      b.text(X(i) + 65, 72, `second ${i}`, { size: 16, c: 'b' });
      b.text(X(i) + 65, 100, 'count 5/5', { size: 17 });
    }
    b.axis(X, 0, 3, 184, 206);
    // 0.9 s and 1.0 s are 13 px apart; nudge them so each stack sits clearly in its own window
    b.stack(X(0.9) - 3, 164, 5, true);
    b.stack(X(1.0) + 9, 164, 5, true);
    b.stack(X(1.6), 164, 5, false);
    b.stack(X(2.6), 164, 5, true);
    b.text(X(1.6) + 14, 146, '429', { size: 15, c: 'r', anchor: 'start' });
    b.arrow(226, 25, X(1) + 3, 42, 'k', { strokeWidth: 2 });
    b.text(232, 30, 'count resets to 0', { size: 16, anchor: 'start' });
    b.bracket(X(0.9) - 7, X(1.0) + 7, 230, 'r');
    b.text(X(0.95), 256, '10 pass in 0.1 s!', { size: 19, c: 'r', bold: true });
    b.text(X(0.95), 284, 'they sit in different windows', { size: 15, c: 'm' });
    return b.svg('Fixed window: a timeline from 0 to 3 seconds cut into three one second windows, each with a count of 5 of 5. Five requests at 0.9 s and five at 1.0 s are all allowed because they fall in different windows, so 10 pass in 0.1 s. The five at 1.6 s are rejected with 429 and the five at 2.6 s are allowed.');
  },

  /* sliding window log: the last 1 s slides with now, the log is a queue of times */
  log() {
    const b = board(202), X = (t) => 40 + t * 130;
    b.rect(X(0.6), 36, X(1.6) - X(0.6), 78, 'b', { fill: 'bl', fillStyle: 'hachure', hachureGap: 7, fillWeight: 1.2, hachureAngle: -41, strokeWidth: 1.8 });
    b.text((X(0.6) + X(1.6)) / 2, 26, 'last 1 s', { size: 17, c: 'b', bold: true });
    b.line(X(1.6), 22, X(1.6), 128, 'b', { strokeWidth: 2.6 });
    b.text(X(1.6) + 8, 26, 'now 1.6 s', { size: 15, c: 'b', anchor: 'start' });
    b.axis(X, 0, 3, 122, 144);
    b.stack(X(0.9), 106, 5, true);
    b.stack(X(1.0), 106, 5, false);
    b.stack(X(1.6), 106, 5, false);
    b.stack(X(2.6), 106, 5, true);
    b.text(235, 168, 'the log: times of allowed requests', { size: 15, c: 'm' });
    for (let i = 0; i < 5; i++) { b.rect(112 + i * 50, 178, 46, 34, 'k'); b.text(135 + i * 50, 201, '0.9', { size: 17 }); }
    b.arrow(106, 195, 50, 195, 'r');
    b.text(74, 186, 'pop', { size: 16, c: 'r' });
    b.arrow(424, 195, 366, 195, 'g');
    b.text(398, 186, 'push', { size: 16, c: 'g' });
    b.text(112, 232, 'front: oldest', { size: 14, c: 'm', anchor: 'start' });
    b.text(360, 232, 'back: newest', { size: 14, c: 'm', anchor: 'end' });
    b.text(240, 262, 'at 1.6 s: still 5 in the last 1 s, so reject', { size: 16, c: 'r' });
    b.text(240, 288, 'at 2.6 s: pop the five 0.9s, push 2.6', { size: 16, c: 'g' });
    return b.svg('Sliding window log at 1.6 s: a shaded span covers the last 1 second, from 0.6 s to 1.6 s. The five requests from 0.9 s are inside it, so the requests at 1.0 s and 1.6 s are rejected. Below, the log is a queue of five times, all 0.9: old times are popped from the front and new times are pushed on the back. At 2.6 s the five 0.9 entries are popped and 2.6 is pushed.');
  },

  /* sliding window counter: two counts, and the part of the previous second the last 1 s still covers */
  counter() {
    const b = board(303), X = (t) => 50 + t * 190;
    b.rect(X(0.6), 34, X(1.6) - X(0.6), 120, 'b', { fill: 'bl', fillStyle: 'hachure', hachureGap: 7, fillWeight: 1.2, hachureAngle: -41, strokeWidth: 1.8 });
    b.text((X(0.6) + X(1.6)) / 2, 24, 'last 1 s', { size: 17, c: 'b', bold: true });
    b.rect(X(0) + 3, 50, 184, 96, 'k');
    b.rect(X(1) + 3, 50, 184, 96, 'k');
    b.text(108, 88, 'prev', { size: 17, c: 'm' });
    b.text(108, 120, '= 5', { size: 24, bold: true });
    b.text(392, 88, 'cur', { size: 17, c: 'm' });
    b.text(392, 120, '= 0', { size: 24, bold: true });
    b.stack(X(0.9), 136, 5, true);
    b.line(X(1.6), 20, X(1.6), 170, 'b', { strokeWidth: 2.6 });
    b.axis(X, 0, 2, 162, 184);
    b.text(X(1.6), 186, 'now 1.6 s', { size: 15, c: 'b' });
    b.bracket(X(0.6), X(1), 206, 'b');
    b.text((X(0.6) + X(1)) / 2, 228, 'overlap 0.4', { size: 17, c: 'b' });
    b.text(240, 258, 'estimate = 0 + 5 × 0.4 = 2', { size: 19, bold: true });
    b.text(240, 286, '2 < 5: allow, room for 3 more', { size: 17, c: 'g' });
    return b.svg('Sliding window counter at 1.6 s: two boxes, the previous second with count 5 and the current second with count 0. The last 1 second, from 0.6 s to 1.6 s, still covers 0.4 of the previous second. The estimate is 0 plus 5 times 0.4, which is 2, below the limit of 5, so it allows 3 more requests.');
  },

  /* token bucket: tokens drip in, each request takes one */
  bucket() {
    const b = board(404);
    b.text(120, 22, '+1 token every 0.2 s', { size: 16, c: 'b', bold: true });
    b.circle(120, 48, 18, 'b', { fill: 'bl', fillStyle: 'hachure', hachureGap: 3.5, fillWeight: 1.4, strokeWidth: 2 });
    b.arrow(120, 62, 120, 90, 'b', { strokeWidth: 2 });
    b.ellipse(120, 104, 170, 22, 'k');
    b.path('M35 104 L62 262 Q120 276 178 262 L205 104', 'k');
    b.text(120, 140, 'holds 5', { size: 15, c: 'm' });
    for (const x of [92, 120, 148]) b.circle(x, 246, 26, 'k', { fill: 'g', fillStyle: 'hachure', hachureGap: 4, fillWeight: 1.5, strokeWidth: 2 });
    // the half token: a faint outline with only its left half filled
    b.circle(106, 222, 26, 'm', { strokeWidth: 1.6, roughness: 0.8 });
    b.arc(106, 222, 26, 26, Math.PI / 2, 1.5 * Math.PI, 'none', { fill: 'g', fillStyle: 'hachure', hachureGap: 4, fillWeight: 1.5 });
    b.text(120, 293, 'at 1.6 s: 3.5 tokens', { size: 15, c: 'm' });
    b.text(262, 44, 'the burst from above:', { size: 15, c: 'm', anchor: 'start' });
    b.text(262, 74, '0.9 s: 5 tokens, 5 pass', { size: 16, c: 'g', anchor: 'start' });
    b.text(262, 102, '1.0 s: 0.5, none pass', { size: 16, c: 'r', anchor: 'start' });
    b.text(262, 130, '1.6 s: 3.5, 3 pass', { size: 16, c: 'g', anchor: 'start' });
    b.text(262, 158, '2.6 s: full again, 5 pass', { size: 16, c: 'g', anchor: 'start' });
    b.arrow(186, 238, 256, 238);
    b.text(262, 232, '1 token per request', { size: 16, anchor: 'start' });
    b.text(262, 258, 'none left? 429', { size: 16, c: 'r', anchor: 'start', bold: true });
    return b.svg('Token bucket: a bucket that holds 5 tokens, with a new token dripping in every 0.2 s. At 1.6 s it holds 3.5 tokens. Each request takes 1 token, and with none left the request gets 429. For the burst: at 0.9 s 5 tokens, 5 pass; at 1.0 s 0.5 tokens, none pass; at 1.6 s 3.5 tokens, 3 pass; at 2.6 s the bucket is full again and 5 pass.');
  },
};

module.exports = { page: 'lab/rate-limiter.html', boards };
