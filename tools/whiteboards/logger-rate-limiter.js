// Whiteboards for the Logger Rate Limiter guide, on the guide's example calls:
// (1, "disk full") true, (2, "timeout") true, (5, "disk full") false,
// (11, "disk full") true, (12, "timeout") true, (15, "disk full") false.
const { board } = require('./kit');

const CALLS = [[1, 'disk full', true, 'new'], [2, 'timeout', true, 'new'], [5, 'disk full', false, '5 < 11'], [11, 'disk full', true, '11 ≥ 11'], [12, 'timeout', true, '12 ≥ 12'], [15, 'disk full', false, '15 < 21']];

const boards = {
  /* one map from message to the next time it may print */
  hashmap() {
    const b = board(1401);
    b.text(30, 30, 'calls', { size: 14, c: 'm', anchor: 'start' });
    CALLS.forEach(([t, m, ok, why], i) => {
      const y = 56 + i * 30;
      b.text(30, y, `t=${t}`, { size: 15, anchor: 'start' });
      b.text(74, y, m, { size: 15, anchor: 'start' });
      if (ok) b.tick(176, y - 5, 'g'); else b.cross(176, y - 5, 'r', 6);
      b.text(194, y, why, { size: 14, c: ok ? 'g' : 'r', anchor: 'start' });
    });
    b.text(378, 30, 'the map', { size: 14, c: 'm' });
    const t = b.table(290, 40, ['message', 'next'], [['disk full', ''], ['timeout', '']], { colW: [100, 80], rowH: 32 });
    b.text(414, t.rows[0] + 5, '11', { size: 15, c: 'm' }); b.line(403, t.rows[0], 425, t.rows[0] - 2, 'r', { strokeWidth: 1.6 });
    b.text(448, t.rows[0] + 5, '21', { size: 16, bold: true });
    b.text(414, t.rows[1] + 5, '12', { size: 15, c: 'm' }); b.line(403, t.rows[1], 425, t.rows[1] - 2, 'r', { strokeWidth: 1.6 });
    b.text(448, t.rows[1] + 5, '22', { size: 16, bold: true });
    b.text(378, 162, 'print: next = t + 10', { size: 15, c: 'b' });
    b.text(378, 186, 'suppress: next stays', { size: 15, c: 'b' });
    b.text(240, 254, 'the wait starts at a print, never at a suppressed call', { size: 14, c: 'm' });
    b.text(240, 282, 'nothing is ever removed: memory only grows', { size: 15, c: 'r' });
    return b.svg('HashMap: each message maps to the next time it may print. Disk full prints at 1, so next is 11; the call at 5 is suppressed because 5 is less than 11; at 11 it prints and next becomes 21; at 15 it is suppressed. Timeout prints at 2, next 12, and again at 12, next 22. A suppressed call does not move the wait, and nothing is ever removed from the map.');
  },

  /* a queue of recent prints, plus a set of their messages */
  queue() {
    const b = board(1402);
    const item = (x, y, text, { crossed = false, fill } = {}) => {
      b.box(x, y, 124, 30, text, { size: 15, c: crossed ? 'm' : 'k', tc: crossed ? 'm' : 'k', fill });
      if (crossed) b.cross(x + 62, y + 15, 'r', 12);
    };
    b.text(30, 30, 'after t = 2', { size: 15, c: 'm', anchor: 'start' });
    item(30, 40, '(1, disk full)'); item(160, 40, '(2, timeout)');
    b.text(300, 60, 'set: disk full, timeout', { size: 14, c: 'm', anchor: 'start' });
    b.text(30, 106, 't = 11: (1, disk full) is 10 s old, drop it, then push', { size: 14, c: 'b', anchor: 'start' });
    item(30, 116, '(1, disk full)', { crossed: true }); item(160, 116, '(2, timeout)'); item(290, 116, '(11, disk full)', { fill: 'gl' });
    b.text(30, 182, 't = 12: drop (2, timeout), then push (12, timeout)', { size: 14, c: 'b', anchor: 'start' });
    item(30, 192, '(11, disk full)'); item(160, 192, '(12, timeout)', { fill: 'gl' });
    b.text(300, 212, 'set: disk full, timeout', { size: 14, c: 'm', anchor: 'start' });
    b.text(240, 258, 't = 15: disk full is in the set, so suppress', { size: 15, c: 'r' });
    b.text(240, 286, 'only prints from the last 10 s are kept', { size: 14, c: 'm' });
    return b.svg('Queue and set: the queue holds the prints of the last 10 seconds, oldest first, and the set holds their messages. After t 2 it holds (1, disk full) and (2, timeout). At t 11 the front entry is 10 seconds old and is dropped, then (11, disk full) is pushed. At t 12, (2, timeout) is dropped and (12, timeout) is pushed. At t 15 disk full is still in the set, so it is suppressed.');
  },

  /* two maps that rotate every 10 s */
  twomaps() {
    const b = board(1403);
    b.text(110, 52, 'prev', { size: 16, c: 'm', bold: true });
    b.text(340, 52, 'cur', { size: 16, c: 'b', bold: true });
    b.curve(330, 34, 120, 34, -22, 'b', { strokeWidth: 1.8 });
    b.text(225, 18, 'at t = 11: cur becomes prev, cur starts empty', { size: 14, c: 'b' });
    b.table(30, 62, ['message', 'printed'], [['disk full', 1], ['timeout', 2]], { colW: [100, 60], rowH: 28, tc: { 0: 'm', 1: 'm' } });
    b.table(260, 62, ['message', 'printed'], [['disk full', 11], ['timeout', 12]], { colW: [100, 60], rowH: 28, hl: { 0: 'gl', 1: 'gl' } });
    b.text(30, 180, 't = 11: disk full last at 1 in prev, 11 − 1 = 10: print', { size: 14, c: 'g', anchor: 'start' });
    b.text(30, 204, 't = 12: timeout last at 2 in prev, 12 − 2 = 10: print', { size: 14, c: 'g', anchor: 'start' });
    b.text(30, 228, 't = 15: disk full last at 11 in cur, 15 − 11 = 4: suppress', { size: 14, c: 'r', anchor: 'start' });
    b.text(240, 262, 'every 10 s the old prev is thrown away whole', { size: 14, c: 'm' });
    b.text(240, 286, 'at most 20 s of messages in memory', { size: 15, c: 'b', bold: true });
    return b.svg('Two maps: cur holds prints since the last rotation, prev the 10 seconds before. At t 11 cur becomes prev, holding disk full at 1 and timeout at 2, and cur starts empty. At 11, disk full was last printed at 1 in prev, 10 seconds ago, so it prints. At 12 timeout prints the same way. At 15 disk full was printed at 11 in cur, 4 seconds ago, so it is suppressed.');
  },
};

module.exports = { page: 'lab/logger-rate-limiter.html', boards };
