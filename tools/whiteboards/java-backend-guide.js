// Whiteboards for the Senior Java Backend Guide: four answers that are easier to draw than to say.
// #60 how a ThreadPoolExecutor grows (core, queue, max, reject), #102 why this.saveAudit() skips @Transactional,
// #73 generational garbage collection, and #78 sizing a HikariCP pool for 6 replicas of 200 threads.
// The facts and numbers are the answers' own, in lab/data/java-backend-guide.js.
const { board } = require('./kit');

const step = (b, x, y, n, c = 'o') => { b.circle(x, y, 20, c, { strokeWidth: 1.4 }); b.text(x, y, String(n), { size: 12, c, bold: true, middle: true }); };

const boards = {
  /* #60: core threads, then the queue, then up to max, then reject */
  'jg-pool'() {
    const b = board(7001);
    b.text(240, 22, 'ThreadPoolExecutor: core 4, max 8, a queue of 10', { size: 14, bold: true });
    b.text(16, 74, 'tasks', { size: 13, c: 'm', anchor: 'start' });
    b.arrow(16, 90, 50, 90, 'k', { strokeWidth: 1.6 });
    // 1 core threads
    step(b, 76, 50, 1);
    [[64, 78], [88, 78], [64, 102], [88, 102]].forEach(([x, y]) => b.node(x, y, '', { r: 9, c: 'g', fill: 'gl' }));
    b.text(76, 132, 'core 4', { size: 12, c: 'g' });
    // 2 the queue
    b.arrow(104, 90, 132, 90, 'k', { strokeWidth: 1.6 });
    step(b, 206, 50, 2);
    b.cells(136, 78, Array(10).fill(''), { w: 14, h: 24, hl: Object.fromEntries([...Array(10).keys()].map((i) => [i, 'bl'])) });
    b.text(206, 132, 'queue of 10', { size: 12, c: 'b' });
    b.text(206, 150, 'if all 4 are busy', { size: 11, c: 'm' });
    // 3 extra threads
    b.arrow(278, 90, 302, 90, 'k', { strokeWidth: 1.6 });
    step(b, 334, 50, 3);
    [[322, 78], [346, 78], [322, 102], [346, 102]].forEach(([x, y]) => b.node(x, y, '', { r: 9, c: 'o', fill: 'ol' }));
    b.text(334, 132, 'up to max 8', { size: 12, c: 'o' });
    b.text(334, 150, 'if the queue is full', { size: 11, c: 'm' });
    // 4 reject
    b.arrow(362, 90, 390, 90, 'k', { strokeWidth: 1.6 });
    step(b, 428, 50, 4, 'r');
    b.cross(428, 90, 'r', 10);
    b.text(428, 132, 'reject: 503', { size: 12, c: 'r' });
    b.text(428, 150, 'or CallerRuns', { size: 11, c: 'm' });
    b.line(14, 170, 466, 172, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 196, 'an unbounded LinkedBlockingQueue never fills:', { size: 14, anchor: 'start' });
    b.text(16, 218, 'steps 3 and 4 never happen, max 8 is ignored', { size: 14, c: 'r', bold: true, anchor: 'start' });
    b.text(16, 240, 'under a spike, latency grows first, then the heap', { size: 13, c: 'r', anchor: 'start' });
    b.text(16, 280, 'a bounded queue and a chosen rejection policy = backpressure', { size: 14, c: 'g', bold: true, anchor: 'start' });
    return b.svg('How a ThreadPoolExecutor with core 4, max 8 and a queue of 10 takes a task. 1: below 4 threads, start a core thread. 2: if all 4 are busy, put the task in the queue. 3: only if the queue of 10 is full, start an extra thread, up to max 8. 4: if max is reached too, reject the task, as a 503 or by running it on the caller with CallerRuns. An unbounded LinkedBlockingQueue never fills, so steps 3 and 4 never happen and max 8 is ignored: under a spike latency grows first, then the heap. A bounded queue and a chosen rejection policy turn overload into backpressure.');
  },

  /* #102: a call from inside the bean skips the proxy */
  'jg-proxy'() {
    const b = board(7002);
    b.box(10, 74, 86, 44, 'caller', { size: 15 });
    b.rect(126, 40, 134, 112, 'b', { strokeWidth: 2 });
    b.text(193, 62, 'proxy', { size: 15, c: 'b', bold: true });
    b.text(193, 86, 'begin a', { size: 12, c: 'b' });
    b.text(193, 102, 'transaction,', { size: 12, c: 'b' });
    b.text(193, 118, 'call, commit', { size: 12, c: 'b' });
    b.rect(290, 40, 178, 112, 'k', { strokeWidth: 2 });
    b.text(379, 62, 'AuditService', { size: 14, bold: true });
    b.box(304, 76, 150, 26, 'save()', { size: 13 });
    b.box(304, 114, 150, 26, '@Transactional saveAudit()', { size: 11, c: 'o', tc: 'o' });
    b.arrow(98, 96, 122, 96, 'g', { strokeWidth: 2.2 });
    b.arrow(262, 89, 300, 89, 'g', { strokeWidth: 2.2 });
    step(b, 110, 66, 1, 'g');
    step(b, 281, 66, 2, 'g');
    // the call from save() to saveAudit() loops inside the object, on the side facing the proxy, and never enters it
    b.curve(306, 92, 306, 124, -24, 'r', { strokeWidth: 2.2 });
    b.text(300, 176, 'this.saveAudit(): a plain Java call,', { size: 13, c: 'r', bold: true });
    b.text(300, 194, 'it never goes through the proxy', { size: 12, c: 'r' });
    b.text(16, 226, 'only calls that come in through the proxy are advised', { size: 14, bold: true, anchor: 'start' });
    b.text(16, 250, 'saveAudit runs without a new transaction, and no error says so', { size: 13, c: 'r', anchor: 'start' });
    b.text(16, 274, 'fix: move saveAudit to its own bean, and call that bean', { size: 13, c: 'g', anchor: 'start' });
    b.text(16, 294, '@Async has the same trap: it runs on the caller’s thread', { size: 12, c: 'm', anchor: 'start' });
    return b.svg('Why this.saveAudit() skips @Transactional. Spring injects a proxy in place of AuditService. 1: the caller calls save() on the proxy. 2: the proxy begins a transaction, calls the real save(), then commits. Inside the real object, this.saveAudit() is a plain Java call that never passes through the proxy, so saveAudit runs without a new transaction, and no error says so. Only calls that come in through the proxy are advised. The fix is to move saveAudit to its own bean and call that bean. @Async has the same trap: a call from inside runs on the caller’s thread.');
  },

  /* #73: most objects die young */
  'jg-gc'() {
    const b = board(7003);
    b.text(240, 22, 'the heap, split by age', { size: 14, bold: true });
    b.rect(16, 40, 196, 66, 'g', { strokeWidth: 2 });
    b.text(114, 58, 'eden: every new object', { size: 12, c: 'g' });
    for (let i = 0; i < 14; i++) { const x = 32 + (i % 7) * 26, y = 76 + Math.floor(i / 7) * 18; if (i === 3 || i === 10) b.dot(x, y, 'g', 5); else b.cross(x, y, 'm', 4); }
    b.rect(220, 40, 46, 66, 'b', { strokeWidth: 2 });
    b.text(243, 58, 'S0', { size: 12, c: 'b' });
    b.rect(272, 40, 46, 66, 'b', { strokeWidth: 2 });
    b.text(295, 58, 'S1', { size: 12, c: 'b' });
    b.dot(288, 80, 'g', 5); b.dot(302, 90, 'g', 5);
    b.rect(326, 40, 140, 66, 'o', { strokeWidth: 2 });
    b.text(396, 58, 'old', { size: 12, c: 'o' });
    [[350, 78], [372, 86], [396, 76], [420, 90]].forEach(([x, y]) => b.dot(x, y, 'o', 5));
    b.curve(114, 108, 292, 108, -22, 'g', { strokeWidth: 1.8 });
    b.text(200, 150, 'minor GC: copy the 2 survivors,', { size: 13, c: 'g' });
    b.text(200, 168, 'free all of eden at once', { size: 13, c: 'g' });
    b.curve(304, 38, 380, 38, 22, 'o', { strokeWidth: 1.8 });
    b.text(410, 22, 'survived many: promoted', { size: 11, c: 'o' });
    b.text(16, 198, 'most objects die young: request DTOs, JSON buffers', { size: 13, c: 'm', anchor: 'start' });
    b.line(14, 210, 466, 212, 'm', { strokeWidth: 1.2, roughness: 1.6 });
    b.text(16, 236, 'Parallel: best throughput, longer stop the world pauses', { size: 13, anchor: 'start' });
    b.text(16, 258, 'G1: regions, aims at a 200 ms pause goal by default', { size: 13, c: 'b', anchor: 'start' });
    b.text(16, 280, 'ZGC: works alongside your threads, pauses under 1 ms', { size: 13, c: 'g', anchor: 'start' });
    return b.svg('Generational garbage collection. Every new object goes into eden. Most objects die young, such as request DTOs and JSON buffers, so a minor GC copies the few survivors, here 2, into a survivor space and frees all of eden at once. Objects that survive many minor collections are promoted to the old generation. Parallel GC gives the best throughput with longer stop the world pauses, G1 splits the heap into regions and aims at a 200 ms pause goal by default, and ZGC works alongside the application threads with pauses under 1 ms.');
  },

  /* #78: size the pool from the database, not from the threads */
  'jg-hikari'() {
    const b = board(7004);
    for (let i = 0; i < 6; i++) {
      const y = 34 + i * 34;
      b.box(14, y, 150, 28, '', { e: { strokeWidth: 1.6 } });
      b.text(22, y + 19, '200 threads', { size: 12, c: 'm', anchor: 'start' });
      b.text(156, y + 19, 'pool 10', { size: 12, c: 'g', bold: true, anchor: 'end' });
      b.line(166, y + 14, 300, 140, 'g', { strokeWidth: 1.2, roughness: 0.6 });
    }
    b.text(89, 254, '6 replicas', { size: 13, c: 'm' });
    b.db(304, 100, 162, 82, '', {});
    b.text(385, 136, 'PostgreSQL', { size: 15, bold: true });
    b.text(385, 158, 'max_connections 100', { size: 12, c: 'm' });
    b.text(385, 208, '6 × 10 = 60 connections', { size: 14, c: 'g', bold: true });
    b.text(385, 30, '1,000 tx/s × 10 ms', { size: 13, c: 'b' });
    b.text(385, 48, '= about 10 busy', { size: 13, c: 'b', bold: true });
    b.text(385, 66, 'Little’s law', { size: 11, c: 'm' });
    b.text(385, 230, 'not 6 × 200 = 1,200', { size: 13, c: 'r', bold: true });
    b.text(16, 282, 'threads wait a moment in the pool, not inside the database', { size: 13, c: 'g', anchor: 'start' });
    return b.svg('Sizing a HikariCP pool for 6 replicas that each run 200 Tomcat threads against one PostgreSQL primary with max_connections 100. By Little’s law, 1,000 transactions a second at 10 ms each keep about 10 connections busy. A pool of 10 per replica gives 6 × 10 = 60 connections, under the limit, not 6 × 200 = 1,200. The threads wait a moment in the pool, not inside the database.');
  },
};

module.exports = { page: 'lab/java-backend-guide.html', boards };
