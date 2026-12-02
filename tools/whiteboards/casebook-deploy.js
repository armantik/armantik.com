// Whiteboards for IV.13 Deploying safely on the System Design Casebook: the buggy release simulator with its
// default settings (mod('deploy') in casebook.js, pinned by tools/ci/check-casebook.mjs): version 2 fails 10% of
// requests, each stage serves 100,000 requests, and a check rolls back above 1.1%. A canary stops after its 1%
// stage with 100 requests hit; blue green switches everyone and 10,000 are hit.
const { board } = require('./kit');

const boards = {
  /* a canary stops the bad version at its first, small stage */
  'dp-canary'() {
    const b = board(6801);
    b.text(240, 22, 'version 2 fails 10% of requests', { size: 15, bold: true, c: 'r' });
    const stages = [['1%', 8], ['5%', 26], ['25%', 70], ['100%', 130]];
    stages.forEach(([t, h], i) => {
      const x = 36 + i * 108, y = 186 - h;
      if (i === 0) b.rect(x, y, 64, h, 'r', { ...b.shade('rl', { hachureGap: 3 }), strokeWidth: 2 });
      else b.rect(x, y, 64, h, 'm', { strokeWidth: 1.4 });
      b.text(x + 32, 206, t, { size: 15, c: i === 0 ? 'r' : 'm', bold: i === 0 });
      if (i > 0) b.text(x + 32, y + Math.min(h / 2, 40) + 4, 'not reached', { size: 12, c: 'm' });
    });
    b.line(20, 186, 460, 186, 'k', { strokeWidth: 1.6 });
    b.text(28, 62, '1,000 requests on v2', { size: 13, anchor: 'start' });
    b.text(28, 82, '100 hit the bug: 10%', { size: 13, c: 'r', anchor: 'start' });
    b.text(28, 102, 'check: over 1.1%', { size: 13, c: 'r', anchor: 'start' });
    b.arrow(68, 110, 68, 168, 'r', { strokeWidth: 1.6 });
    b.curve(104, 176, 104, 140, 22, 'g', { strokeWidth: 1.8 });
    b.text(116, 146, 'roll back: seconds', { size: 13, c: 'g', anchor: 'start' });
    b.text(240, 248, 'only 100 requests hit the bug', { size: 17, c: 'g', bold: true });
    b.text(240, 278, 'small first, compare with v1, widen or undo automatically', { size: 13 });
    return b.svg('A canary release of a version 2 that fails 10% of requests. Each stage serves 100,000 requests and the rollout goes 1%, 5%, 25%, then 100%. At the 1% stage, 1,000 requests go to version 2 and 100 hit the bug: 10%, over the 1.1% check, so the rollout rolls back in seconds and the 5%, 25% and 100% stages are never reached. Only 100 requests hit the bug.');
  },

  /* blue green: the undo is instant, but everyone meets the bug first */
  'dp-bluegreen'() {
    const b = board(6802);
    b.box(10, 104, 64, 44, 'users', { size: 14 });
    b.arrow(76, 126, 104, 126, 'k', { strokeWidth: 1.8 });
    b.box(108, 100, 96, 52, 'load\nbalancer', { size: 14 });
    b.box(330, 36, 140, 52, 'blue: version 1', { size: 14, c: 'b', tc: 'b', fill: 'bl' });
    b.box(330, 164, 140, 52, 'green: version 2', { size: 14, c: 'g', tc: 'g', fill: 'gl' });
    b.arrow(206, 136, 326, 186, 'r', { strokeWidth: 2.6 });
    b.text(206, 196, 'all traffic at once', { size: 13, c: 'r', anchor: 'start' });
    b.curve(206, 112, 326, 62, 24, 'g', { strokeWidth: 1.8 });
    b.text(196, 58, 'switch back: seconds', { size: 13, c: 'g', anchor: 'start' });
    b.text(400, 236, '100,000 requests', { size: 13 });
    b.text(400, 254, '10,000 hit the bug', { size: 14, c: 'r', bold: true });
    b.text(16, 236, 'everyone met the bug', { size: 14, c: 'r', anchor: 'start' });
    b.text(16, 254, 'before the check ran', { size: 14, c: 'r', anchor: 'start' });
    b.text(240, 288, 'instant to undo, but not smaller: 10,000 against a canary’s 100', { size: 13, bold: true });
    return b.svg('Blue green with the same version 2 that fails 10% of requests. The load balancer switches all traffic from blue, version 1, to green, version 2, at once. 100,000 requests go to version 2 and 10,000 hit the bug before the check runs. Switching back takes seconds, so the undo is instant, but not smaller: 10,000 requests hit the bug, against 100 with a canary.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
