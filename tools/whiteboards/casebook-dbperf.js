// Whiteboards for IV.16 Database performance on the System Design Casebook: the two simulators
// (mod('dbperf') in casebook.js, pinned by tools/ci/check-casebook.mjs). The orders table has 1,000,000 rows,
// 100 per customer and 10 of them from the last 30 days: no index reads 1,000,000 rows in about 400 ms,
// (customer_id) reads 100 in about 2 ms, (customer_id, created_at) reads 10 in about 0.3 ms. Fifty orders
// with their customers take 51 queries one by one, about 51 ms, or 1 query with a join, about 1 ms.
const { board } = require('./kit');

const boards = {
  /* the same query with three indexes */
  'db-index'() {
    const b = board(6901);
    b.text(16, 22, 'orders of customer 42 from the last 30 days: 10 rows', { size: 13, c: 'm', anchor: 'start' });
    // no index
    b.text(16, 64, 'no index', { size: 14, bold: true, anchor: 'start' });
    b.rect(150, 46, 250, 30, 'r', { ...b.shade('rl', { hachureGap: 5 }), strokeWidth: 1.8 });
    b.text(275, 66, 'every one of 1,000,000 rows', { size: 13, c: 'r' });
    b.text(408, 66, '400 ms', { size: 14, c: 'r', bold: true, anchor: 'start' });
    // index on customer_id
    b.text(16, 132, '(customer_id)', { size: 14, bold: true, anchor: 'start' });
    const xs = b.cells(150, 114, Array(10).fill(''), { w: 24, h: 28, hl: { 9: 'gl' } });
    xs.slice(0, 9).forEach((x) => b.cross(x, 128, 'm', 6));
    b.text(150, 162, '100 read, 90 thrown away: too old', { size: 12, c: 'm', anchor: 'start' });
    b.text(408, 134, '2 ms', { size: 14, c: 'o', bold: true, anchor: 'start' });
    // composite index
    b.text(16, 206, '(customer_id,', { size: 14, bold: true, anchor: 'start' });
    b.text(24, 224, 'created_at)', { size: 14, bold: true, anchor: 'start' });
    b.cells(150, 196, [''], { w: 24, h: 28, hl: { 0: 'gl' } });
    b.text(184, 216, 'reads just the 10 it returns', { size: 13, c: 'g', anchor: 'start' });
    b.text(408, 216, '0.3 ms', { size: 14, c: 'g', bold: true, anchor: 'start' });
    b.text(150, 240, 'one box = 10 rows', { size: 11, c: 'm', anchor: 'start' });
    b.text(240, 286, 'an index that matches the whole filter: 400 ms becomes 0.3 ms', { size: 14, c: 'g', bold: true });
    return b.svg('One query, three indexes. The query asks for customer 42’s orders from the last 30 days: 10 rows of a 1,000,000 row table that has 100 orders per customer. With no index the database reads every one of the 1,000,000 rows: about 400 ms. With an index on (customer_id) it reads customer 42’s 100 orders and throws 90 away as too old: about 2 ms. With an index on (customer_id, created_at) it reads just the 10 it returns: about 0.3 ms.');
  },

  /* fifty orders and their customers */
  'db-n1'() {
    const b = board(6902);
    b.text(16, 22, 'N+1: load each order’s customer one by one', { size: 14, c: 'r', bold: true, anchor: 'start' });
    b.box(14, 40, 70, 44, 'app', { size: 15 });
    b.db(376, 32, 90, 62, 'database', { size: 13 });
    b.arrow(86, 46, 372, 46, 'b', { strokeWidth: 2 });
    b.text(230, 40, '1 query: the 50 orders', { size: 12, c: 'b' });
    for (let i = 0; i < 9; i++) b.line(86, 58 + i * 3.4, 372, 58 + i * 3.4, 'r', { strokeWidth: 1, roughness: 0.6 });
    b.text(230, 108, '50 more: one per customer', { size: 12, c: 'r' });
    b.text(240, 134, '51 queries, about 51 ms', { size: 16, c: 'r', bold: true });
    b.line(14, 152, 466, 154, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 178, 'one query with a join', { size: 14, c: 'g', bold: true, anchor: 'start' });
    b.box(14, 192, 70, 44, 'app', { size: 15 });
    b.db(376, 184, 90, 62, 'database', { size: 13 });
    b.arrow(86, 214, 372, 214, 'g', { strokeWidth: 2.4 });
    b.text(230, 206, 'orders JOIN customers', { size: 12, c: 'g' });
    b.text(240, 268, '1 query, about 1 ms', { size: 16, c: 'g', bold: true });
    b.text(240, 292, 'each query is quick; 1 ms round trips add up', { size: 13, c: 'm' });
    return b.svg('Fifty orders and their customers. Loaded one by one, as lazy loading in an ORM does, it is 1 query for the 50 orders and then 50 more, one per customer: 51 queries, about 51 ms at 1 ms a round trip. One query with orders JOIN customers brings them back together: 1 query, about 1 ms.');
  },
};

module.exports = { page: 'lab/system-design-casebook.html', boards };
