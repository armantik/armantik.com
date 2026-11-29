// Whiteboards for IV.15 Probabilistic data structures on the System Design Casebook: the simulator's
// 32 bit Bloom filter with apple, pear, plum and cherry, and its 64 register HyperLogLog. The bits,
// registers and estimates are the simulator's (mod('sketches') in casebook.js, hash = fnv then mix).
const { board } = require('./kit');

// register maxima after the simulator's first 1,000 visitors
const REGS = [6, 8, 9, 5, 6, 7, 6, 2, 2, 3, 3, 4, 4, 5, 3, 4, 5, 10, 3, 4, 4, 3, 7, 6, 6, 7, 3, 9, 8, 4, 4, 6, 3, 7, 5, 3, 6, 6, 5, 5, 3, 5, 5, 4, 4, 4, 4, 8, 2, 9, 4, 6, 3, 5, 4, 6, 10, 2, 6, 5, 6, 4, 6, 5];

const boards = {
  /* a Bloom filter: three bits per word */
  'sketches-bloom'() {
    const b = board(4801);
    const APPLE = [0, 6, 17], PEAR = [12, 3, 25];
    b.text(240, 18, '32 bits, 3 hashes per word', { size: 13, c: 'm' });
    const at = (i) => ({ x: 24 + (i % 16) * 27, y: i < 16 ? 30 : 68 });
    for (let i = 0; i < 32; i++) {
      const { x, y } = at(i), fill = APPLE.includes(i) ? 'bl' : PEAR.includes(i) ? 'gl' : undefined;
      b.box(x, y, 24, 30, String(i), { size: 11, fill, tc: fill ? 'k' : 'm', e: { strokeWidth: 1.6, roughness: 0.9 } });
    }
    // rings: plum's empty bit 8, cherry's three borrowed bits
    b.ring(at(8).x + 12, at(8).y + 15, 34, 40, 'r');
    [0, 3, 25].forEach((i) => b.ring(at(i).x + 12, at(i).y + 15, 34, 40, 'o'));
    b.text(20, 130, 'add apple: bits 0, 6, 17', { size: 15, c: 'b', anchor: 'start' });
    b.text(250, 130, 'add pear: 12, 3, 25', { size: 15, c: 'g', anchor: 'start' });
    b.line(14, 144, 466, 146, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(20, 170, 'check plum: 8, 6, 23', { size: 15, anchor: 'start' });
    b.text(20, 194, 'bit 8 is 0: definitely not', { size: 17, c: 'g', bold: true, anchor: 'start' });
    b.text(20, 230, 'check cherry: 0, 3, 25', { size: 15, anchor: 'start' });
    b.text(20, 254, 'all 1: maybe. Never added!', { size: 17, c: 'r', bold: true, anchor: 'start' });
    b.text(330, 182, 'a no is', { size: 14, c: 'g' });
    b.text(330, 200, 'always right', { size: 14, c: 'g' });
    b.text(370, 242, 'a yes means', { size: 14, c: 'r' });
    b.text(370, 260, 'probably', { size: 14, c: 'r' });
    b.text(466, 292, 'with 2 words, a false yes 0.5% of the time', { size: 13, c: 'm', anchor: 'end' });
    return b.svg('A Bloom filter of 32 bits with 3 hashes per word. Adding apple sets bits 0, 6 and 17; adding pear sets 12, 3 and 25. Checking plum looks at bits 8, 6 and 23: bit 8 is 0, so plum was definitely never added, and a no is always right. Checking cherry looks at bits 0, 3 and 25, all set by apple and pear, so the filter says maybe although cherry was never added: a false positive. With 2 words in the filter the chance of a false yes is 0.5%.');
  },

  /* HyperLogLog: guess the count from the longest run of zeros */
  'sketches-hll'() {
    const b = board(4802);
    b.text(16, 18, 'visitor 9, hashed', { size: 13, c: 'm', anchor: 'start' });
    const hl6 = { 0: 'ol', 1: 'ol', 2: 'ol', 3: 'ol', 4: 'ol', 5: 'ol' };
    b.cells(16, 28, ['1', '0', '0', '1', '0', '1'], { w: 17, h: 28, size: 13, hl: hl6 });
    b.cells(124, 28, ['0', '0', '0', '0', '0', '1', '1', '1', '1', '1', '0', '0'], { w: 17, h: 28, size: 13, hl: { 0: 'bl', 1: 'bl', 2: 'bl', 3: 'bl', 4: 'bl' } });
    b.text(334, 48, '…', { size: 16, c: 'm' });
    b.bracket(16, 114, 64, 'o');
    b.text(65, 82, 'register 37', { size: 14, c: 'o', bold: true });
    b.bracket(124, 206, 64, 'b');
    b.text(165, 82, '5 zeros', { size: 14, c: 'b', bold: true });
    b.text(414, 40, '1 hash in 32', { size: 13, c: 'm' });
    b.text(414, 58, 'starts with 5 zeros', { size: 13, c: 'm' });
    // the 64 registers, each a bar as tall as the longest run it has seen
    const base = 176, X = (j) => 18 + j * 7;
    b.line(12, base + 2, 468, base + 3, 'k', { strokeWidth: 1.6 });
    REGS.forEach((r, j) => b.line(X(j), base, X(j), base - r * 5.5, j === 37 ? 'o' : 'b', { strokeWidth: j === 37 ? 3.4 : 2.4, roughness: 0.6 }));
    b.curve(104, 90, X(37) - 4, base - REGS[37] * 5.5 - 6, -26, 'o', { strokeWidth: 1.6 });
    b.text(240, 198, '64 registers, each keeps the longest run it has seen', { size: 13, c: 'm' });
    // what it estimates
    b.text(16, 226, '1,000 visitors: estimate 780', { size: 16, c: 'b', bold: true, anchor: 'start' });
    b.text(16, 250, 'the same 1,000 again: still 780', { size: 15, c: 'g', anchor: 'start' });
    b.text(16, 274, '2,000 visitors: estimate 1,699', { size: 16, c: 'b', bold: true, anchor: 'start' });
    b.text(466, 294, '64 registers: about 13% off', { size: 13, c: 'm', anchor: 'end' });
    return b.svg('HyperLogLog with 64 registers. Visitor 9 is hashed: the first 6 bits, 100101, pick register 37, and the rest starts with 5 zeros. Only 1 hash in 32 starts with 5 zeros, so long runs mean many visitors. Each of the 64 registers keeps the longest run it has seen, and the estimate comes from those maxima: 780 after 1,000 visitors, still 780 when the same 1,000 come again, and 1,699 after 2,000. With 64 registers the estimate is typically about 13% off.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
