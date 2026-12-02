// Whiteboards for the nearby places case study: why an index on latitude finds a strip around the planet,
// and the search over a cell and its eight neighbors.
const { board } = require('./kit');

const boards = {
  'geo-strips'() {
    const b = board(5401);
    b.ellipse(150, 120, 260, 200, 'k', { strokeWidth: 2, seed: 41 });
    b.rect(24, 104, 252, 30, 'b', { ...b.shade('bl', { hachureGap: 6 }), strokeWidth: 1.4 });
    b.rect(136, 24, 30, 192, 'r', { ...b.shade('rl', { hachureGap: 6 }), strokeWidth: 1.4 });
    b.rect(136, 104, 30, 30, 'g', { strokeWidth: 3 });
    b.dot(151, 119, 'g', 5);
    b.text(150, 238, 'latitude index: the blue band', { size: 14, c: 'b' });
    b.text(150, 258, 'longitude index: the red band', { size: 14, c: 'r' });
    b.text(150, 280, 'we only want the green square', { size: 14, c: 'g', bold: true });
    b.text(390, 50, 'geohash', { size: 16, bold: true });
    b.cells(318, 64, ['u', '0', '9', 't', 'u', 'n'], { w: 24, h: 30, size: 15, hl: { 0: 'ol', 1: 'ol', 2: 'ol', 3: 'ol' } });
    b.text(390, 118, 'each letter shrinks the cell', { size: 13, c: 'm' });
    b.text(390, 150, 'close on the map,', { size: 14 });
    b.text(390, 170, 'same prefix', { size: 14, bold: true });
    b.text(390, 202, 'one index range:', { size: 14, c: 'g' });
    b.text(390, 222, "WHERE hash LIKE 'u09t%'", { size: 13, c: 'g' });
    return b.svg('Two strips, not one square. An index on latitude returns a band around the whole planet, and an index on longitude returns another band; the database must intersect two huge sets to find the small square around the user. A geohash such as u09tun turns the square into a key prefix: each letter shrinks the cell, places close on the map share a prefix, and one index range such as hash starting with u09t finds them.');
  },
  'geo-nine'() {
    const b = board(5402);
    b.grid(30, 40, 3, 3, 64, { fill: (r, c) => (r === 1 && c === 1 ? 'ol' : 'bl'), c: 'k' });
    b.circle(126, 136, 150, 'g', { strokeWidth: 2, strokeLineDash: [6, 5] });
    b.dot(126, 136, 'o', 6);
    b.text(126, 254, 'the user’s cell, plus 8', { size: 14, c: 'o' });
    b.dot(172, 112, 'k', 5); b.dot(80, 176, 'k', 5); b.dot(150, 182, 'k', 5);
    b.cross(204, 52, 'r', 6);
    b.text(214, 36, 'outside', { size: 12, c: 'r', anchor: 'start' });
    b.dot(204, 52, 'k', 4);
    b.text(242, 112, 'café across', { size: 12, anchor: 'start' });
    b.text(242, 128, 'the street', { size: 12, anchor: 'start' });
    b.line(240, 118, 178, 114, 'k', { strokeWidth: 1.2 });
    b.text(370, 60, '1. find the cell', { size: 15, anchor: 'middle' });
    b.text(370, 90, '2. fetch 9 cells', { size: 15 });
    b.text(370, 120, '3. exact distance', { size: 15 });
    b.text(370, 150, '4. drop, then sort', { size: 15 });
    b.text(370, 200, 'index: 200M places', { size: 14, c: 'm' });
    b.text(370, 220, 'about 3 GB in memory', { size: 14, c: 'm' });
    b.text(240, 290, 'too few? drop one letter and search bigger cells', { size: 13, c: 'g' });
    return b.svg('The cell and its eight neighbors. The user stands in the middle cell of a three by three grid; the search radius crosses into the neighboring cells, where a café across the street sits. The search finds the user’s cell, fetches the nine cells, computes exact distances, drops places outside the radius and sorts the rest. The index of 200M places is about 3 GB and fits in memory. Too few results? Drop one letter and search bigger cells.');
  },
};

module.exports = { page: 'lab/system-design/nearby-places/index.html', boards };
