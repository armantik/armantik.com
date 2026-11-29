// Whiteboards for IV.12 Batch and stream processing on the System Design Casebook: MapReduce counting
// words, the classic example the section names, and the simulator's minute of clicks in six 10 s windows
// with the one click that arrives late. The click numbers are the simulator's (mod('dataproc') in casebook.js).
const { board } = require('./kit');

const boards = {
  /* MapReduce: split, map, shuffle, reduce */
  'dataproc-mapreduce'() {
    const b = board(4851);
    [[56, 'input'], [170, 'map'], [298, 'shuffle'], [424, 'reduce']].forEach(([x, t]) => b.text(x, 18, t, { size: 14, c: 'm' }));
    b.box(10, 44, 92, 40, 'to be or', { size: 15 });
    b.box(10, 166, 92, 40, 'not to be', { size: 15 });
    b.arrow(104, 64, 120, 64, 'k', { strokeWidth: 1.8 });
    b.arrow(104, 186, 120, 186, 'k', { strokeWidth: 1.8 });
    // two mappers, one (word, 1) pair per word
    b.rect(122, 28, 96, 74, 'k', { strokeWidth: 2 });
    b.rect(122, 150, 96, 74, 'k', { strokeWidth: 2 });
    const pairs = [['to, 1', 'b', 46], ['be, 1', 'g', 66], ['or, 1', 'o', 86], ['not, 1', 'r', 168], ['to, 1', 'b', 188], ['be, 1', 'g', 208]];
    pairs.forEach(([t, c, y]) => b.text(170, y + 5, t, { size: 14, c }));
    // the shuffle: every pair with the same word goes to the same reducer
    const groups = { b: [30, 'to: 1, 1'], g: [80, 'be: 1, 1'], o: [130, 'or: 1'], r: [180, 'not: 1'] };
    Object.entries(groups).forEach(([c, [y, t]]) => b.box(252, y, 92, 30, t, { size: 14, c, tc: c }));
    pairs.forEach(([, c, y]) => b.arrow(220, y, 250, groups[c][0] + 15, c, { strokeWidth: 1.4 }));
    // reduce: add up each word's ones
    [['to 2', 'b', 30], ['be 2', 'g', 80], ['or 1', 'o', 130], ['not 1', 'r', 180]].forEach(([t, c, y]) => {
      b.arrow(346, y + 15, 384, y + 15, c, { strokeWidth: 1.6 });
      b.box(388, y, 78, 30, t, { size: 16, c, tc: c, bold: true });
    });
    b.text(240, 254, 'many mappers and reducers run at once', { size: 14, c: 'm' });
    b.text(240, 278, 'the shuffle sends every pair over the network', { size: 14, c: 'm' });
    return b.svg('MapReduce counting the words in to be or not to be. The input is split into two lines, to be or, and not to be, one per mapper. Map turns each word into a pair of the word and 1. The shuffle sends every pair with the same word to the same reducer. Reduce adds them up: to 2, be 2, or 1, not 1. Many mappers and reducers run at once, and the shuffle sends every pair over the network.');
  },

  /* six 10 s windows, one late click */
  'dataproc-window'() {
    const b = board(4852);
    const X = (t) => 34 + t * 6.9;
    b.text(240, 18, '120 clicks in a minute, 2 a second', { size: 13, c: 'm' });
    for (let w = 0; w < 6; w++) {
      const short = w === 1;
      b.box(X(w * 10) + 3, 72, 63, 40, short ? '19' : '20', { size: 18, bold: true, c: short ? 'r' : 'b', tc: short ? 'r' : 'b', fill: short ? 'rl' : 'bl' });
    }
    b.axis(X, 0, 60, 136, 158, ' s', 10);
    // the window from 10 to 20 s closes at 20 s
    b.line(X(20), 48, X(20), 140, 'r', { strokeWidth: 1.6, strokeLineDash: [5, 6] });
    b.line(X(20), 166, X(20), 204, 'r', { strokeWidth: 1.6, strokeLineDash: [5, 6] });
    b.text(X(20), 42, 'closes at 20 s', { size: 13, c: 'r' });
    // the late click: it happened at 12.25 s and arrives at 27 s
    b.dot(X(12.25), 186, 'r', 5);
    b.curve(X(12.25) + 8, 188, X(27) - 8, 188, -18, 'r', { strokeWidth: 1.8 });
    b.cross(X(27), 186, 'r', 6);
    b.text(X(12.25) - 10, 191, 'from 12.25 s', { size: 13, c: 'r', anchor: 'end' });
    b.text(X(27) + 12, 192, 'arrives at 27 s', { size: 14, c: 'r', bold: true, anchor: 'start' });
    b.text(16, 238, '0 s allowed: window closed, click dropped', { size: 15, c: 'r', anchor: 'start' });
    b.text(16, 262, 'stream 119, batch 120', { size: 16, bold: true, anchor: 'start' });
    b.text(16, 288, '10 s allowed: open until 30 s, click kept', { size: 15, c: 'g', anchor: 'start' });
    return b.svg('Windows and a late click. 120 clicks arrive over one minute, 2 a second, and the stream counts them in six 10 s windows of 20 each. One click from 12.25 s arrives at 27 s. With no allowed lateness its window closed at 20 s, so the stream drops it and counts 19 in that window, 119 in all, while the batch job counts everything after the minute and gets 120. With 10 s of allowed lateness the window stays open until 30 s and the click is kept, but every final count comes 10 s later.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
