// Whiteboards for the payment system case study: a timed out charge retried with the page's idempotency key
// ord_7f3a, and the double entry ledger for the page's €50 payment.
const { board } = require('./kit');

const boards = {
  'pay-retry'() {
    const b = board(5901);
    b.text(70, 22, 'payment service', { size: 13, c: 'm' });
    b.text(400, 22, 'PSP', { size: 15, bold: true });
    b.line(70, 32, 70, 250, 'm', { strokeWidth: 1.2, strokeLineDash: [4, 6] });
    b.line(400, 32, 400, 250, 'm', { strokeWidth: 1.2, strokeLineDash: [4, 6] });
    b.arrow(74, 60, 394, 60, 'k', { strokeWidth: 1.8 });
    b.text(234, 52, 'charge €50, key ord_7f3a', { size: 13 });
    b.text(420, 86, 'charged', { size: 13, c: 'g', anchor: 'start' });
    b.tick(412, 82);
    b.arrow(394, 100, 240, 100, 'k', { strokeWidth: 1.6, strokeLineDash: [5, 5] });
    b.cross(226, 100, 'r', 7);
    b.text(150, 126, 'answer lost: timeout', { size: 14, c: 'r', bold: true });
    b.arrow(74, 160, 394, 160, 'o', { strokeWidth: 1.8 });
    b.text(234, 152, 'retry, same key ord_7f3a', { size: 13, c: 'o' });
    b.arrow(394, 196, 74, 196, 'g', { strokeWidth: 1.8 });
    b.text(234, 188, 'seen it: here is the first result', { size: 13, c: 'g' });
    b.text(240, 236, 'retry: at least once', { size: 15 });
    b.text(240, 262, 'same key: at most once', { size: 15 });
    b.text(240, 288, 'the buyer pays €50, once', { size: 16, c: 'g', bold: true });
    return b.svg('A timeout is not a failure. The payment service asks the PSP to charge €50 with the idempotency key ord_7f3a. The PSP charges, but the answer is lost and the call times out. The service retries with the same key; the PSP has seen it and returns the first result. Retrying gives at least once, the same key gives at most once, so the buyer pays €50, once.');
  },
  'pay-ledger'() {
    const b = board(5902);
    b.text(240, 22, 'one €50 payment', { size: 15, bold: true });
    b.table(30, 36, ['account', 'debit', 'credit'], [['buyer, card via PSP', '€50.00', ''], ['seller payable', '', '€45.00'], ['platform fee', '', '€5.00']], { colW: [190, 100, 100], rowH: 32, size: 14 });
    b.line(30, 170, 420, 170, 'k', { strokeWidth: 2.4 });
    b.text(125, 192, 'total', { size: 15, bold: true });
    b.text(270, 192, '€50.00', { size: 15, bold: true, c: 'g' });
    b.text(370, 192, '€50.00', { size: 15, bold: true, c: 'g' });
    b.text(450, 192, '=', { size: 18, c: 'g', bold: true });
    b.text(240, 232, 'debits and credits always balance', { size: 15, c: 'g' });
    b.text(240, 258, 'append only: a refund is a new pair', { size: 14 });
    b.text(240, 282, 'money in cents, never floats', { size: 13, c: 'm' });
    return b.svg('Every euro written twice. One €50 payment debits the buyer, by card via the PSP, €50.00, and credits the seller payable €45.00 and the platform fee €5.00. Both columns total €50.00, so debits and credits always balance. Entries are append only: a refund is a new pair. Money is stored in cents, never as floating point numbers.');
  },
};

module.exports = { page: 'lab/system-design/payment-system/index.html', boards };
