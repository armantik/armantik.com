// Whiteboards for IV.14 Identity and secrets on the System Design Casebook: the simulator's three people
// and three roles, and its six steps of signing in once for two apps. The people, roles, permissions and
// steps are the simulator's (mod('access') in casebook.js).
const { board } = require('./kit');

const boards = {
  /* role based access control: people get roles, roles get permissions */
  'access-rbac'() {
    const b = board(4901);
    [[54, 'people'], [225, 'roles'], [408, 'permissions']].forEach(([x, t]) => b.text(x, 20, t, { size: 14, c: 'm' }));
    const people = [['Omar', 44], ['Sara', 112], ['Lin', 180]];
    const roles = [['viewer', 44, 'b'], ['editor', 112, 'g'], ['admin', 180, 'o']];
    const perms = [['read', 34], ['edit', 80], ['delete', 126], ['manage users', 172]];
    people.forEach(([t, y]) => b.box(14, y, 80, 34, t, { size: 16 }));
    roles.forEach(([t, y, c]) => b.box(180, y, 90, 34, t, { size: 16, c, tc: c, fill: c + 'l' }));
    perms.forEach(([t, y]) => b.box(352, y, 116, 32, t, { size: 15 }));
    // each person has one role
    people.forEach(([, y], i) => b.arrow(96, y + 17, 176, roles[i][1] + 17, 'k', { strokeWidth: 1.8 }));
    // each role has its permissions
    const grant = { viewer: [0], editor: [0, 1], admin: [0, 1, 2, 3] };
    roles.forEach(([t, y, c]) => grant[t].forEach((k) => b.line(272, y + 17, 350, perms[k][1] + 16, c, { strokeWidth: 1.6 })));
    // Omar joins the editors: one line moves
    b.curve(96, 54, 176, 120, 22, 'o', { strokeWidth: 1.8, strokeLineDash: [6, 5] });
    b.text(134, 108, 'promote', { size: 12, c: 'o' });
    b.line(14, 232, 466, 234, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 258, 'Sara tries to delete: editors may not, denied', { size: 16, c: 'r', anchor: 'start' });
    b.text(16, 284, 'make Omar an editor: one line moves', { size: 16, c: 'o', anchor: 'start' });
    return b.svg('People, roles, permissions. Omar is a viewer, Sara an editor and Lin an admin. A viewer may read, an editor may read and edit, and an admin may read, edit, delete and manage users. Sara tries to delete a document: editors may not, so it is denied. Making Omar an editor moves one line, from viewer to editor.');
  },

  /* single sign on: six steps, one password */
  'access-sso'() {
    const b = board(4902);
    const n = (x, y, k) => { b.circle(x, y, 20, 'o', { strokeWidth: 1.6 }); b.text(x, y, String(k), { size: 13, c: 'o', bold: true, middle: true }); };
    const lanes = [['you', 50], ['wiki', 160], ['identity\nprovider', 290], ['ticket\ntracker', 418]];
    lanes.forEach(([t, x]) => {
      b.box(x - 44, 8, 88, 42, t, { size: 14, fill: t === 'identity\nprovider' ? 'bl' : undefined });
      b.line(x, 52, x, 290, 'm', { strokeWidth: 1.2, strokeLineDash: [4, 6] });
    });
    // 1 to 4: the first sign in, at the wiki
    b.arrow(164, 76, 284, 76, 'k', { strokeWidth: 1.8 }); n(176, 64, 1);
    b.text(236, 70, 'no session', { size: 12, c: 'm' });
    b.arrow(54, 110, 284, 110, 'k', { strokeWidth: 1.8 }); n(270, 98, 2);
    b.text(62, 88, 'password,', { size: 12, anchor: 'start' });
    b.text(62, 102, 'second factor', { size: 12, anchor: 'start' });
    b.arrow(286, 144, 166, 144, 'b', { strokeWidth: 2 }); n(274, 132, 3);
    b.text(222, 138, 'signed token', { size: 13, c: 'b', bold: true });
    n(150, 176, 4);
    b.text(166, 172, 'checks it,', { size: 12, anchor: 'start' });
    b.text(166, 188, 'groups to roles', { size: 12, anchor: 'start' });
    // 5 and 6: the second app, no password
    b.arrow(414, 220, 296, 220, 'k', { strokeWidth: 1.8 }); n(404, 208, 5);
    b.text(350, 214, 'no session', { size: 12, c: 'm' });
    b.arrow(294, 256, 412, 256, 'g', { strokeWidth: 2.2 }); n(306, 244, 6);
    b.text(356, 250, 'token', { size: 13, c: 'g', bold: true });
    b.text(352, 278, 'no password asked', { size: 13, c: 'g', bold: true });
    return b.svg('Sign in once, with four lanes: you, the wiki, the identity provider and the ticket tracker. 1: the wiki has no session for you and sends you to the identity provider. 2: you give it your password and a second factor, the only time you type them. 3: it sends you back to the wiki with a signed token that says who you are and your groups. 4: the wiki checks the token and maps your groups to roles. 5: later the ticket tracker has no session either and sends you to the identity provider. 6: the identity provider already knows you and returns a token with no password asked.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
