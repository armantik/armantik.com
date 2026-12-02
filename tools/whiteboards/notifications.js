// Whiteboards for the notification system case study: one queue per channel with a fast lane, and one
// message that is published twice and then fails. Volumes are the page's own (16M a day, 10M campaigns).
const { board } = require('./kit');

const boards = {
  'notify-lanes'() {
    const b = board(5101);
    // the key for the two lanes, in the empty corner above the services box
    b.text(87, 62, 'orange: login codes', { size: 12, c: 'o' });
    b.text(87, 80, 'blue: campaigns', { size: 12, c: 'b' });
    b.box(8, 120, 66, 44, 'services', { size: 14 });
    b.arrow(76, 142, 96, 142, 'k', { strokeWidth: 1.8 });
    b.box(100, 120, 66, 44, 'API', { size: 15 });
    b.db(102, 196, 62, 56, 'rows', { size: 13 });
    b.arrow(133, 166, 133, 192, 'k', { strokeWidth: 1.6 });
    b.text(133, 276, 'written first', { size: 12, c: 'm' });
    const lanes = [['push', 36, 'APNs, FCM'], ['SMS', 126, 'Twilio'], ['email', 216, 'SES']];
    lanes.forEach(([name, y, prov]) => {
      b.text(232, y - 6, name, { size: 13, bold: true });
      b.cells(206, y, ['', ''], { w: 22, h: 18, hl: { 0: 'ol', 1: 'ol' } });
      b.cells(206, y + 24, ['', '', '', ''], { w: 22, h: 18, hl: { 0: 'bl', 1: 'bl', 2: 'bl', 3: 'bl' } });
      b.arrow(168, 142, 202, y + 22, 'k', { strokeWidth: 1.5 });
      b.arrow(298, y + 22, 344, y + 22, 'k', { strokeWidth: 1.6 });
      b.box(348, y + 2, 112, 40, prov, { size: 14, c: name === 'SMS' ? 'r' : 'k', tc: name === 'SMS' ? 'r' : 'k' });
    });
    b.text(404, 182, 'slow today', { size: 13, c: 'r', bold: true });
    b.text(312, 292, 'only SMS backs up; push and email keep going', { size: 13, c: 'g' });
    return b.svg('One queue per channel. Services send to one API, which writes the notification row first and then queues it. Push, SMS and email each have their own queue, and each queue has a fast lane for login codes next to the lane for campaigns. Workers send to APNs and FCM, Twilio and SES. When the SMS provider is slow, only SMS backs up; push and email keep going.');
  },
  'notify-once'() {
    const b = board(5102);
    b.box(10, 26, 92, 34, 'evt_8812', { size: 14 });
    b.box(10, 84, 92, 34, 'evt_8812', { size: 14, c: 'r', tc: 'r' });
    b.text(56, 136, 'published twice', { size: 12, c: 'm' });
    b.db(170, 34, 132, 76, 'event_id\nUNIQUE', { size: 14 });
    b.arrow(104, 43, 166, 58, 'g', { strokeWidth: 1.8 });
    b.arrow(104, 101, 166, 86, 'r', { strokeWidth: 1.8 });
    b.tick(140, 40); b.cross(140, 108, 'r', 6);
    b.text(388, 60, 'one row', { size: 15, c: 'g', bold: true });
    b.text(388, 82, 'one push', { size: 15, c: 'g', bold: true });
    b.line(14, 152, 466, 154, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    const xs = [44, 140, 236];
    xs.forEach((x, i) => { b.circle(x, 200, 40, 'r', { strokeWidth: 1.8 }); b.cross(x, 200, 'r', 7); b.text(x, 240, `try ${i + 1}`, { size: 13 }); });
    b.curve(66, 196, 118, 196, 22, 'k', { strokeWidth: 1.5 }); b.text(92, 172, 'wait', { size: 12, c: 'm' });
    b.curve(162, 196, 214, 196, 22, 'k', { strokeWidth: 1.5 }); b.text(188, 172, 'longer', { size: 12, c: 'm' });
    b.arrow(258, 200, 318, 200, 'r', { strokeWidth: 1.8 });
    b.box(322, 180, 140, 42, 'dead letter', { size: 15, c: 'r', tc: 'r' });
    b.text(392, 244, 'and an alert', { size: 13, c: 'r' });
    b.text(16, 286, 'backoff doubles the wait, plus random jitter', { size: 14, anchor: 'start' });
    return b.svg('Retry without sending twice. The event evt_8812 is published twice. The first insert succeeds; the second hits the unique event_id and is dropped, so there is one row and one push. A send that fails is tried again after a wait that doubles each time, plus random jitter; after the third try the message moves to a dead letter queue and an alert goes out.');
  },
};

module.exports = { page: 'lab/system-design/notifications/index.html', boards };
