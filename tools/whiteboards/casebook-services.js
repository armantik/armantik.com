// Whiteboards for IV.11 Microservice plumbing on the System Design Casebook: the two simulators
// (mod('services') in casebook.js, pinned by tools/ci/check-casebook.mjs): a phone app loading an order in six
// steps, with orders running 3 instances of which 2 are healthy, and a router strangling a monolith with
// /catalog and /cart moved, 2 of 4 routes.
const { board } = require('./kit');

// a numbered step in an orange circle
const step = (b, x, y, n) => { b.circle(x, y, 18, 'o', { strokeWidth: 1.4 }); b.text(x, y, String(n), { size: 12, c: 'o', bold: true, middle: true }); };

const boards = {
  /* one request through the plumbing */
  'ms-path'() {
    const b = board(6701);
    b.box(8, 40, 64, 42, 'phone\napp', { size: 13 });
    b.box(92, 40, 82, 42, 'mobile\nBFF', { size: 13, fill: 'bl' });
    b.box(194, 40, 86, 42, 'API\ngateway', { size: 13 });
    b.box(300, 40, 70, 42, 'sidecar', { size: 13, c: 'g', tc: 'g' });
    b.box(396, 40, 76, 42, 'sidecar', { size: 13, c: 'g', tc: 'g' });
    b.arrow(74, 61, 90, 61, 'k', { strokeWidth: 1.8 }); step(b, 82, 24, 1);
    b.arrow(176, 61, 192, 61, 'k', { strokeWidth: 1.8 }); step(b, 184, 24, 2);
    b.arrow(282, 61, 298, 61, 'k', { strokeWidth: 1.8 }); step(b, 290, 24, 4);
    b.arrow(372, 61, 394, 61, 'g', { strokeWidth: 2 });
    b.text(384, 100, 'mutual TLS', { size: 11, c: 'g' });
    // discovery
    b.arrow(237, 84, 237, 120, 'b', { strokeWidth: 1.6 }); step(b, 222, 102, 3);
    b.db(186, 124, 104, 60, '', { c: 'b' });
    b.text(238, 154, 'discovery', { size: 13, c: 'b', bold: true });
    b.text(238, 174, 'orders: 2 of 3 ok', { size: 12, c: 'b' });
    // orders and its instances
    b.arrow(434, 84, 434, 120, 'g', { strokeWidth: 1.6 }); step(b, 452, 102, 5);
    b.box(396, 124, 76, 40, 'orders', { size: 14 });
    [0, 1, 2].forEach((i) => { b.node(410 + i * 24, 182, '', { r: 7, c: i === 2 ? 'r' : 'g', fill: i === 2 ? undefined : 'gl' }); });
    b.cross(458, 182, 'r', 5);
    // control plane
    b.box(300, 222, 172, 34, 'mesh control plane', { size: 13, c: 'm', tc: 'm' });
    b.line(335, 220, 335, 84, 'm', { strokeWidth: 1.3, strokeLineDash: [5, 5] });
    b.path('M474 238 L478 238 L478 72 L474 72', 'm', { strokeWidth: 1.3, strokeLineDash: [5, 5] });
    step(b, 318, 200, 6);
    b.text(16, 226, '1 one call per screen', { size: 12, anchor: 'start' });
    b.text(16, 244, '2 auth, limits, route', { size: 12, anchor: 'start' });
    b.text(16, 262, '4 retry, encrypt, measure', { size: 12, anchor: 'start' });
    b.text(16, 280, '6 rules and certificates', { size: 12, anchor: 'start' });
    b.text(240, 296, 'the service code stays plain', { size: 13, c: 'g', bold: true });
    return b.svg('One request through the plumbing. 1: the phone app makes one call to its mobile BFF. 2: the BFF calls the API gateway, which checks auth, applies limits and picks the route. 3: the gateway asks service discovery for orders: 3 instances are registered and 2 are healthy. 4: the call leaves through a sidecar proxy that retries, encrypts and measures, and crosses to the orders sidecar with mutual TLS. 5: that sidecar hands it to the orders service. 6: the mesh control plane pushes rules and certificates to every sidecar, so the service code stays plain.');
  },

  /* strangling a monolith one route at a time */
  'ms-strangler'() {
    const b = board(6702);
    b.box(10, 118, 64, 40, 'users', { size: 14 });
    b.arrow(76, 138, 104, 138, 'k', { strokeWidth: 1.8 });
    b.box(108, 112, 84, 52, 'router', { size: 15, fill: 'bl' });
    const routes = [['/catalog', 40, 'g'], ['/cart', 94, 'g'], ['/checkout', 168, 'm'], ['/account', 222, 'm']];
    // each route's arrow ends at the box that serves it; the route is written in the box
    routes.forEach(([, y, c]) => b.arrow(194, 138, 300, y + 18, c === 'g' ? 'g' : 'k', { strokeWidth: c === 'g' ? 2 : 1.4 }));
    b.box(304, 40, 166, 36, '/catalog: new service', { size: 13, c: 'g', tc: 'g', fill: 'gl' });
    b.box(304, 94, 166, 36, '/cart: new service', { size: 13, c: 'g', tc: 'g', fill: 'gl' });
    b.box(304, 160, 166, 84, '', { c: 'm' });
    b.text(387, 210, 'monolith', { size: 16, c: 'm', bold: true });
    b.text(387, 186, '/checkout', { size: 12, c: 'm' });
    b.text(387, 236, '/account', { size: 12, c: 'm' });
    b.text(16, 30, '2 of 4 routes moved', { size: 15, c: 'g', bold: true, anchor: 'start' });
    b.text(16, 270, 'users never see which side answers', { size: 14, anchor: 'start' });
    b.text(16, 292, 'when /account moves too, switch the monolith off', { size: 13, c: 'm', anchor: 'start' });
    return b.svg('Strangling a monolith. Users call a router in front of the old monolith. /catalog and /cart have moved to new catalog and cart services: 2 of 4 routes moved. The monolith still serves /checkout and /account. Users never see which side answers, and when the last route moves, the monolith can be switched off.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
