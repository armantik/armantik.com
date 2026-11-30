// Whiteboards for the video streaming case study: following the bytes from a 300 MB upload to 100 PB of
// views a day, and the player choosing the next segment. Numbers are the page's own estimates.
const { board } = require('./kit');

const boards = {
  'video-bytes'() {
    const b = board(5601);
    b.box(10, 40, 90, 44, 'upload', { size: 15 });
    b.text(55, 104, '300 MB, in chunks', { size: 12, c: 'm' });
    b.arrow(102, 62, 128, 62, 'k', { strokeWidth: 1.8 });
    b.cells(132, 44, ['1', '2', '3', '4'], { w: 26, h: 36, size: 14 });
    b.text(184, 104, 'segments', { size: 12, c: 'm' });
    ['240p', '720p', '1080p', '4K'].forEach((t, i) => { b.arrow(234, 62, 272, 24 + i * 30, 'b', { strokeWidth: 1.3 }); b.box(276, 10 + i * 30, 64, 26, t, { size: 13, c: 'b', tc: 'b' }); });
    b.text(308, 140, 'encoded in parallel', { size: 12, c: 'm' });
    b.arrow(342, 62, 372, 62, 'k', { strokeWidth: 1.8 });
    b.box(376, 40, 92, 44, 'CDN', { size: 17, bold: true, c: 'g', tc: 'g' });
    b.line(14, 160, 466, 162, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(120, 190, 'in: 300 TB a day', { size: 16 });
    b.text(120, 214, '1M uploads', { size: 13, c: 'm' });
    b.text(350, 190, 'out: 100 PB a day', { size: 17, c: 'r', bold: true });
    b.text(350, 214, '1B views, about 9 Tbps', { size: 13, c: 'm' });
    b.text(240, 262, 'bandwidth dwarfs everything:', { size: 15 });
    b.text(240, 284, 'the CDN is the core of the design', { size: 15, c: 'g', bold: true });
    return b.svg('Follow the bytes. An upload of 300 MB arrives in chunks, is split into segments and encoded in parallel into renditions from 240p to 4K, which go to the CDN. In: 300 TB a day from 1M uploads. Out: 100 PB a day from 1B views, about 9 Tbps. Bandwidth dwarfs everything, so the CDN is the core of the design.');
  },
  'video-abr'() {
    const b = board(5602);
    b.text(20, 24, 'manifest', { size: 14, anchor: 'start', bold: true });
    ['1080p', '720p', '480p'].forEach((t, i) => { b.text(66, 54 + i * 40, t, { size: 13, anchor: 'end', c: 'm' }); b.cells(74, 38 + i * 40, ['', '', '', '', '', ''], { w: 30, h: 28 }); });
    const pick = [0, 0, 1, 2, 1, 0];
    pick.forEach((r, k) => b.rect(76 + k * 30, 40 + r * 40, 24, 24, 'o', { ...b.shade('ol', { hachureGap: 4 }), strokeWidth: 1.4 }));
    b.text(150, 172, 'the player’s picks, one segment at a time', { size: 13, c: 'o' });
    b.text(330, 44, 'measures', { size: 14, c: 'm' });
    b.text(330, 68, 'throughput', { size: 16, bold: true });
    b.text(330, 92, 'and buffer', { size: 16, bold: true });
    b.text(330, 130, 'buffer drains: go down', { size: 14, c: 'r' });
    b.text(330, 154, 'buffer grows: go up', { size: 14, c: 'g' });
    b.line(14, 192, 466, 194, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(240, 224, 'segments of a few seconds, HLS or DASH', { size: 14 });
    b.text(240, 252, 'the video never stops,', { size: 15, c: 'g' });
    b.text(240, 274, 'it gets blurrier for a moment', { size: 15, c: 'g', bold: true });
    return b.svg('Pick the next segment. The manifest lists each rendition, 1080p, 720p and 480p, cut into segments of a few seconds for HLS or DASH. The player measures throughput and how much video is buffered and picks the quality of each next segment: 1080p, 1080p, 720p, 480p, 720p, 1080p. When the buffer drains it goes down, when it grows it goes up, so the video gets blurrier for a moment instead of stopping.');
  },
};

module.exports = { page: 'lab/system-design/video-streaming/index.html', boards };
