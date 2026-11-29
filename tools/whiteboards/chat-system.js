// Whiteboards for the chat system case study: the boxes and the path of one message from Alice to Bob,
// in the same steps as the page's stepper, and how Snowflake IDs give one order to every device.
const { board } = require('./kit');

const boards = {
  /* the first sketch: Alice to Bob */
  sketch() {
    const b = board(2101);
    const n = (x, y, k) => { b.circle(x, y, 20, 'o', { strokeWidth: 1.6 }); b.text(x, y, String(k), { size: 13, c: 'o', bold: true, middle: true }); };
    b.box(10, 126, 60, 38, 'Alice', { size: 15 });
    b.box(112, 118, 92, 54, 'chat\nserver 1', { size: 14, fill: 'bl' });
    b.box(112, 26, 92, 40, 'ID service', { size: 14, fill: 'ol' });
    b.db(112, 222, 92, 62, 'messages');
    b.box(246, 26, 96, 40, 'presence', { size: 14 });
    b.box(250, 126, 96, 38, "Bob's inbox", { size: 14, fill: 'gl' });
    b.box(380, 118, 90, 54, 'chat\nserver 2', { size: 14, fill: 'bl' });
    b.box(398, 236, 62, 38, 'Bob', { size: 15 });
    b.box(254, 236, 92, 38, 'push', { size: 14, c: 'm', tc: 'm' });
    // 1: up the WebSocket
    b.line(72, 140, 110, 140, 'k', { strokeWidth: 1.6 }); b.line(72, 148, 110, 148, 'k', { strokeWidth: 1.6 });
    b.text(90, 112, 'socket', { size: 12, c: 'm' });
    n(90, 176, 1);
    // 2: an ID, 3: persist first
    b.arrow(158, 116, 158, 70, 'k', { strokeWidth: 1.8 }); n(144, 94, 2);
    b.arrow(158, 174, 158, 218, 'k', { strokeWidth: 1.8 }); n(144, 196, 3);
    // 4: where is Bob?
    b.arrow(206, 124, 244, 62, 'k', { strokeWidth: 1.8 }); n(236, 98, 4);
    // 5: deliver
    b.arrow(206, 146, 248, 146, 'g', { strokeWidth: 2.2 });
    b.arrow(348, 146, 378, 146, 'g', { strokeWidth: 2.2 });
    b.arrow(428, 174, 428, 234, 'g', { strokeWidth: 2.2 });
    n(364, 124, 5);
    b.text(450, 208, 'online', { size: 12, c: 'g', anchor: 'start' });
    // offline: push
    b.arrow(298, 166, 298, 234, 'm', { strokeWidth: 1.6 });
    b.arrow(348, 256, 396, 256, 'm', { strokeWidth: 1.6 });
    b.text(300, 290, 'offline: wake the phone', { size: 12, c: 'm' });
    b.text(240, 14, '23,000 messages/s, 10M open sockets', { size: 13, c: 'm' });
    return b.svg('Alice to Bob. 1: Alice sends up her open WebSocket to chat server 1. 2: the server gets a time sortable ID from the ID service. 3: it writes the message to the message store before telling anyone. 4: presence says where Bob is connected. 5: the message goes onto Bob’s inbox queue, chat server 2 consumes it and pushes it down Bob’s socket. If Bob is offline, the push service wakes his phone instead.');
  },

  /* Snowflake IDs: one order for everyone */
  snowflake() {
    const b = board(2102);
    b.text(240, 22, 'one 64 bit ID per message', { size: 14, c: 'm' });
    const segs = [[18, 16, '0', 'k'], [34, 248, 'timestamp, 41 bits', 'b'], [282, 82, 'machine', 'o'], [364, 98, 'sequence', 'g']];
    segs.forEach(([x, w, label, c]) => b.box(x, 34, w, 40, label, { size: 15, tc: c, fill: c === 'k' ? undefined : c + 'l' }));
    b.text(158, 94, 'ms since an epoch, about 69 years', { size: 13, c: 'b' });
    b.text(323, 94, '1,024 servers', { size: 13, c: 'o' });
    b.text(413, 94, '4,096 per ms', { size: 13, c: 'g' });
    b.text(30, 136, 'same ms, same server: sequence 0, then 1', { size: 15, anchor: 'start' });
    b.text(30, 162, 'a later millisecond always makes a bigger ID', { size: 15, anchor: 'start' });
    b.text(30, 194, 'sort by ID = sort by send time', { size: 18, c: 'g', anchor: 'start', bold: true });
    b.box(20, 236, 92, 44, "Bob's\nlaptop", { size: 14 });
    b.db(360, 228, 100, 60, 'messages');
    b.arrow(116, 252, 356, 252, 'b', { strokeWidth: 2 });
    b.text(236, 244, 'everything after the last ID I saw', { size: 13, c: 'b' });
    b.arrow(356, 270, 116, 270, 'g', { strokeWidth: 2 });
    b.text(236, 288, 'missed messages, in order', { size: 13, c: 'g' });
    return b.svg('Snowflake IDs: each message gets a 64 bit ID made of a 0 bit, a 41 bit timestamp in milliseconds since an epoch, a 10 bit machine number for up to 1,024 servers and a 12 bit sequence for 4,096 IDs per millisecond. Two messages in the same millisecond on the same server get sequence 0 and 1, and a later millisecond always gives a bigger ID, so sorting by ID sorts by send time. A device that reconnects asks for everything after the last ID it saw and gets the missed messages in order.');
  },
};

module.exports = { page: 'lab/system-design/chat-system/index.html', boards };
