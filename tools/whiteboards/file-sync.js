// Whiteboards for the file sync (Dropbox) case study: blocks named by their hash so an edit uploads
// one block, and the commit check that turns a race between two devices into a conflicted copy.
const { board } = require('./kit');

const boards = {
  /* blocks named by hash: an edit uploads only what changed */
  blocks() {
    const b = board(2301);
    b.text(30, 30, 'report.pdf, 12 MB = 3 blocks of 4 MB', { size: 14, c: 'm', anchor: 'start' });
    b.cells(40, 40, ['a3f…', '9c1…', '77e…'], { w: 96, h: 34, size: 15 });
    b.text(340, 62, 'version 7', { size: 14, c: 'm', anchor: 'start' });
    b.cells(40, 100, ['a3f…', 'b2d…', '77e…'], { w: 96, h: 34, size: 15, hl: { 1: 'ol' }, tc: { 1: 'o' } });
    b.text(340, 122, 'after an edit', { size: 14, c: 'o', anchor: 'start' });
    b.text(30, 160, 'each block is named by its SHA-256 hash', { size: 14, c: 'm', anchor: 'start' });
    b.box(16, 196, 80, 42, 'laptop', { size: 15 });
    b.box(184, 196, 100, 42, 'block\nservice', { size: 14, fill: 'bl' });
    b.db(352, 186, 110, 64, 'blocks');
    b.arrow(98, 208, 182, 208, 'b', { strokeWidth: 1.8 });
    b.text(140, 196, 'have these 3?', { size: 12, c: 'b' });
    b.arrow(182, 228, 98, 228, 'b', { strokeWidth: 1.8 });
    b.text(140, 250, 'missing: b2d', { size: 12, c: 'b' });
    b.arrow(286, 216, 350, 216, 'g', { strokeWidth: 2.2 });
    b.text(318, 268, 'upload b2d only: 4 MB, not 12', { size: 15, c: 'g', bold: true });
    b.text(240, 293, 'the same block from a million users is stored once', { size: 13, c: 'm' });
    return b.svg('Blocks named by hash: report.pdf is 12 MB, three blocks of 4 MB named a3f, 9c1 and 77e by their SHA-256 hashes. After an edit only the middle block changes, to b2d. The laptop asks the block service which of the three hashes it already has, hears that b2d is missing, and uploads only that block: 4 MB instead of 12. The same block from a million users is stored once.');
  },

  /* the commit check: only one device wins a race */
  commit() {
    const b = board(2302);
    b.text(280, 30, 'folder journal, on one shard', { size: 14, c: 'm' });
    b.table(200, 40, ['ver', 'change'], [['6', 'edit report'], ['7', 'add photo'], ['8', 'edit report']], { colW: [40, 120], rowH: 30, hl: { 2: 'gl' } });
    b.box(16, 108, 84, 40, 'laptop', { size: 15 });
    b.box(16, 196, 84, 40, 'phone', { size: 15 });
    b.arrow(102, 124, 196, 142, 'g', { strokeWidth: 2.2 });
    b.text(148, 112, 'base 7 ✓', { size: 14, c: 'g', bold: true });
    b.arrow(102, 210, 186, 176, 'r', { strokeWidth: 2 });
    b.cross(190, 172, 'r', 7);
    b.text(110, 252, 'base 7, but latest is now 8: rejected', { size: 14, c: 'r', anchor: 'start' });
    b.text(110, 274, 'save "report (conflicted copy)"', { size: 14, c: 'o', anchor: 'start' });
    b.arrow(410, 145, 364, 145, 'b', { strokeWidth: 1.8 });
    b.text(414, 150, 'latest', { size: 14, c: 'b', anchor: 'start', bold: true });
    b.text(372, 196, 'one transaction:\ncheck the base,\nappend, bump', { size: 13, c: 'm', anchor: 'start' });
    b.text(240, 296, 'every device long polls the journal with a cursor', { size: 13, c: 'm' });
    return b.svg('The commit check: a folder journal on one shard holds versions 6, 7 and 8. The laptop and the phone both edited version 7. The laptop commits first with base 7, so it is accepted as version 8. The phone also commits with base 7, but the latest is now 8, so it is rejected and the phone saves its edit as a conflicted copy. Checking the base, appending and bumping the latest version happen in one transaction, and every device long polls the journal with a cursor.');
  },
};

module.exports = { page: 'lab/system-design/file-sync/index.html', boards };
