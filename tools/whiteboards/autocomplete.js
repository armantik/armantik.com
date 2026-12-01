// Whiteboards for the search autocomplete case study: the trie with the top 5 at every node (the page's
// own t and tw lists), and the offline pipeline that builds it.
const { board } = require('./kit');

const boards = {
  'auto-trie'() {
    const b = board(5201);
    b.node(50, 34, '', { r: 12 });
    b.node(50, 100, 't', { r: 20, size: 17 });
    b.node(50, 176, 'tw', { r: 22, c: 'o', fill: 'ol', tc: 'o', size: 17, bold: true });
    b.node(50, 256, 'twi', { r: 22, size: 15 });
    b.edge(50, 34, 50, 100, { r1: 12, r2: 20 }); b.edge(50, 100, 50, 176, { r1: 20, r2: 22, c: 'o' }); b.edge(50, 176, 50, 256, { r1: 22, r2: 22 });
    b.text(84, 92, 'twitter, twitch, tiktok,', { size: 13, c: 'm', anchor: 'start' });
    b.text(84, 110, 'target, translate', { size: 13, c: 'm', anchor: 'start' });
    b.rect(84, 132, 136, 110, 'o', { strokeWidth: 1.8 });
    ['twitter', 'twitch', 'twilight', 'twins', 'tweetdeck'].forEach((w, i) => b.text(98, 150 + i * 20, `${i + 1}. ${w}`, { size: 15, anchor: 'start' }));
    b.text(84, 262, 'twitter, twitch, twilight, twins, twine', { size: 12, c: 'm', anchor: 'start' });
    b.text(350, 40, 'user types', { size: 14, c: 'm' });
    b.box(300, 52, 100, 38, 'tw|', { size: 18, c: 'o', tc: 'o', bold: true });
    b.curve(298, 80, 224, 150, -24, 'o', { strokeWidth: 1.8 });
    b.text(350, 186, '2 steps down,', { size: 15 });
    b.text(350, 208, 'return the list', { size: 15 });
    b.text(350, 238, 'no search below', { size: 15, c: 'g', bold: true });
    return b.svg('The top 5 at every node. A trie from the root through t, tw and twi. The node t stores twitter, twitch, tiktok, target and translate. The user types tw, so the lookup walks two steps down to the node tw and returns its stored list: twitter, twitch, twilight, twins and tweetdeck, with no search below the node. The node twi stores twitter, twitch, twilight, twins and twine.');
  },
  'auto-pipeline'() {
    const b = board(5202);
    b.db(10, 30, 84, 64, 'search\nlogs', { size: 14 });
    b.box(130, 22, 112, 36, 'batch: weeks', { size: 14 });
    b.box(130, 74, 112, 36, 'stream: 1 hour', { size: 14, c: 'o', tc: 'o' });
    b.arrow(96, 52, 126, 42, 'k', { strokeWidth: 1.6 }); b.arrow(96, 70, 126, 90, 'o', { strokeWidth: 1.6 });
    b.box(276, 44, 82, 44, 'build trie', { size: 14 });
    b.arrow(244, 40, 272, 58, 'k', { strokeWidth: 1.6 }); b.arrow(244, 92, 272, 76, 'o', { strokeWidth: 1.6 });
    b.db(384, 30, 86, 70, 'object\nstorage', { size: 14 });
    b.arrow(360, 66, 380, 66, 'k', { strokeWidth: 1.6 });
    b.text(186, 132, 'trending terms within the hour', { size: 13, c: 'o' });
    b.arrow(427, 110, 427, 168, 'k', { strokeWidth: 1.8 });
    b.text(330, 150, 'load, then swap', { size: 13, c: 'm' });
    [60, 190, 320].forEach((x) => b.box(x, 176, 110, 44, 'serving node', { size: 14 }));
    b.bracket(60, 430, 238, 'g');
    b.text(245, 266, 'requests read the old trie until the swap', { size: 15, c: 'g' });
    b.text(245, 290, 'and never wait for a build', { size: 15, c: 'g', bold: true });
    return b.svg('Build offline, swap in. Search logs feed a batch count over the last weeks and a stream count over the last hour, which brings trending terms within the hour. A builder merges both into a new trie and writes it to object storage. Each serving node loads it and swaps it in at once; requests read the old trie until the swap and never wait for a build.');
  },
};

module.exports = { page: 'lab/system-design/autocomplete/index.html', boards };
