// Whiteboards for the System Design Casebook, IV.15 Probabilistic data structures: the Bloom filter.
// Same 32 bit filter and words as the section's simulator, whose hash gives
// apple 0, 6, 17; pear 12, 3, 25; cherry 0, 3, 25; plum 8, 6, 23.
const { board } = require('./kit');

const X0 = 16, CW = 14; // the 32 bits, 14 px each
const bitX = (i) => X0 + i * CW + CW / 2;

function bits(b, y, set) {
  for (const [i, c] of Object.entries(set)) b.rect(X0 + i * CW + 1.5, y + 2, CW - 3, 24, 'none', { ...b.shade(c, { hachureGap: 3 }), stroke: 'none' });
  b.rect(X0, y, 32 * CW, 28, 'k', { strokeWidth: 2 });
  for (let i = 1; i < 32; i++) b.line(X0 + i * CW, y + 1, X0 + i * CW, y + 27, 'm', { strokeWidth: 1, roughness: 0.4 });
  for (const i of Object.keys(set)) b.text(bitX(+i), y + 19, '1', { size: 13, bold: true });
}

const boards = {
  /* adding and checking */
  bloomadd() {
    const b = board(2601);
    const APPLE = [0, 6, 17], PEAR = [12, 3, 25];
    b.text(70, 30, 'add apple', { size: 16, c: 'b', bold: true });
    b.text(330, 30, 'add pear', { size: 16, c: 'g', bold: true });
    APPLE.forEach((i) => b.curve(70, 38, bitX(i), 104, i < 3 ? 14 : -14, 'b', { strokeWidth: 1.6 }));
    PEAR.forEach((i) => b.curve(330, 38, bitX(i), 104, i < 20 ? 18 : -10, 'g', { strokeWidth: 1.6 }));
    const set = {}; APPLE.forEach((i) => { set[i] = 'bl'; }); PEAR.forEach((i) => { set[i] = 'gl'; });
    bits(b, 108, set);
    [0, 3, 6, 8, 12, 17, 23, 25, 31].forEach((i) => b.text(bitX(i), 152, String(i), { size: 11, c: i === 8 || i === 23 ? 'r' : 'm' }));
    b.ring(bitX(8), 122, 22, 38, 'r');
    b.text(16, 186, 'check cherry: bits 0, 3, 25 are all 1', { size: 15, anchor: 'start' });
    b.text(16, 208, 'maybe in the set... but it was never added:', { size: 15, c: 'o', anchor: 'start' });
    b.text(16, 230, 'a false positive', { size: 15, c: 'o', anchor: 'start', bold: true });
    b.text(16, 262, 'check plum: bit 8 is 0', { size: 15, anchor: 'start' });
    b.text(16, 284, 'definitely not in the set ✓', { size: 15, c: 'g', anchor: 'start', bold: true });
    b.text(464, 262, '2 words, 6 bits set:', { size: 13, c: 'm', anchor: 'end' });
    b.text(464, 282, 'false positive ≈ 0.5%', { size: 13, c: 'm', anchor: 'end' });
    return b.svg('A Bloom filter of 32 bits. Adding apple hashes it to bits 0, 6 and 17 and sets them; adding pear sets bits 12, 3 and 25. Checking cherry looks at bits 0, 3 and 25: all are 1, so the answer is maybe, but cherry was never added, so this is a false positive. Checking plum looks at bits 8, 6 and 23: bit 8 is 0, so plum is definitely not in the set. With 2 words and 6 bits set, the chance of a false positive is about 0.5%.');
  },

  /* how big to make it */
  bloomsize() {
    const b = board(2602);
    b.text(20, 22, 'pick the error rate, then size it', { size: 15, c: 'm', anchor: 'start' });
    b.table(20, 32, ['error', 'bits per item', 'hashes'], [['10%', '4.8', '3'], ['1%', '9.6', '7'], ['0.1%', '14.4', '10']], { colW: [70, 110, 74], rowH: 28, hl: { 1: 'gl' }, size: 15 });
    b.text(300, 50, 'bits per item', { size: 14, c: 'b', anchor: 'start' });
    b.text(300, 72, '= −ln(error) ÷ 0.48', { size: 15, c: 'b', anchor: 'start', bold: true });
    b.text(300, 108, 'hashes', { size: 14, c: 'b', anchor: 'start' });
    b.text(300, 130, '= 0.7 × bits per item', { size: 15, c: 'b', anchor: 'start', bold: true });
    b.text(20, 174, 'a billion crawled URLs', { size: 14, c: 'm', anchor: 'start' });
    b.rect(20, 184, 380, 24, 'r', { ...b.shade('rl', { hachureGap: 5 }), strokeWidth: 1.8 });
    b.text(30, 201, 'exact set of URLs: about 100 GB', { size: 14, anchor: 'start' });
    b.rect(20, 216, 5, 24, 'g', { ...b.shade('gl', { hachureGap: 2 }), strokeWidth: 1.8 });
    b.text(34, 233, 'Bloom filter at 1%: 1.2 GB', { size: 14, c: 'g', anchor: 'start', bold: true });
    b.text(20, 270, 'no delete: a bit can belong to many items', { size: 14, c: 'r', anchor: 'start' });
    b.text(20, 292, 'need deletes? a counting Bloom filter keeps a small count per slot', { size: 13, c: 'm', anchor: 'start' });
    return b.svg('Sizing a Bloom filter: pick the error rate first. 10% needs about 4.8 bits per item and 3 hashes, 1% about 9.6 bits and 7 hashes, 0.1% about 14.4 bits and 10 hashes. Bits per item is minus the natural log of the error, divided by 0.48, and the number of hashes is 0.7 times the bits per item. For a billion crawled URLs, an exact set takes about 100 GB, a Bloom filter at 1% about 1.2 GB. Items cannot be deleted, because a bit can belong to many items; a counting Bloom filter keeps a small count per slot instead.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
