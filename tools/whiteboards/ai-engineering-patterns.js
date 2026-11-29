// Whiteboards for the AI Engineering Patterns guide: one board inside each of the sections on RAG,
// workflows and agents, agent collaboration, and the ticket to PR pipeline.
const { board } = require('./kit');

const boards = {
  /* RAG: index once, retrieve on every question */
  rag() {
    const b = board(2501);
    b.text(14, 24, 'index time, once', { size: 14, c: 'm', anchor: 'start' });
    b.rect(20, 34, 60, 44, 'k', { strokeWidth: 1.4 }); b.box(14, 40, 60, 44, 'docs', { size: 15 });
    b.box(104, 40, 84, 44, '', {});
    [0, 1, 2].forEach((k) => b.line(104 + 21 * (k + 1), 42, 104 + 21 * (k + 1), 82, 'm', { strokeWidth: 1.4 }));
    b.text(146, 100, 'chunks', { size: 14, c: 'm' });
    b.box(214, 40, 76, 44, 'embed', { size: 15, fill: 'bl' });
    b.db(318, 28, 110, 64, 'vectors');
    b.arrow(78, 62, 102, 62, 'k', { strokeWidth: 1.8 });
    b.arrow(190, 62, 212, 62, 'k', { strokeWidth: 1.8 });
    b.arrow(292, 62, 316, 62, 'k', { strokeWidth: 1.8 });
    b.text(14, 152, 'query time, every question', { size: 14, c: 'm', anchor: 'start' });
    b.box(14, 168, 84, 44, 'question', { size: 15 });
    b.box(124, 168, 76, 44, 'embed', { size: 15, fill: 'bl' });
    b.arrow(100, 190, 122, 190, 'k', { strokeWidth: 1.8 });
    b.arrow(196, 166, 318, 90, 'b', { strokeWidth: 2 });
    b.text(232, 118, 'nearest', { size: 13, c: 'b' });
    b.box(300, 176, 84, 44, 'rerank\nto 5', { size: 14, fill: 'ol' });
    b.arrow(372, 96, 348, 174, 'o', { strokeWidth: 2 });
    b.text(394, 140, 'top 50', { size: 13, c: 'o', anchor: 'start' });
    b.box(406, 176, 62, 44, 'LLM', { size: 15, fill: 'gl' });
    b.arrow(386, 198, 404, 198, 'k', { strokeWidth: 1.8 });
    b.curve(56, 214, 420, 222, -46, 'm', { strokeWidth: 1.4 });
    b.text(236, 270, 'the question goes in the prompt too', { size: 13, c: 'm' });
    b.arrow(437, 222, 437, 252, 'g', { strokeWidth: 2 });
    b.text(437, 270, 'answer +', { size: 14, c: 'g', bold: true });
    b.text(437, 288, 'sources', { size: 14, c: 'g', bold: true });
    b.text(14, 294, 'hybrid search adds keywords (BM25)', { size: 13, c: 'b', anchor: 'start' });
    return b.svg('RAG in two halves. At index time, once: documents are split into chunks, each chunk is embedded, and the vectors are stored. At query time: the question is embedded, the nearest 50 chunks come back from the vector store, a reranker keeps the best 5, and the model answers from those chunks and the question, citing its sources. Hybrid search adds keyword matching.');
  },

  /* workflow or agent: who draws the arrows */
  loop() {
    const b = board(2502);
    b.text(116, 26, 'workflow: you draw the arrows', { size: 15, c: 'b', bold: true });
    [['outline', 46], ['draft', 118], ['edit', 190]].forEach(([name, y], i) => {
      b.box(56, y, 120, 44, `LLM: ${name}`, { size: 15, fill: 'bl' });
      if (i < 2) b.arrow(116, y + 46, 116, y + 70, 'k', { strokeWidth: 2 });
    });
    b.line(240, 30, 240, 250, 'm', { strokeWidth: 1.2, roughness: 0.6 });
    b.text(362, 26, 'agent: the model picks', { size: 15, c: 'o', bold: true });
    b.box(316, 54, 92, 40, 'reason', { size: 15, fill: 'ol' });
    b.box(386, 164, 84, 40, 'act: tool', { size: 14, fill: 'ol' });
    b.box(254, 164, 88, 40, 'observe', { size: 15, fill: 'ol' });
    b.curve(404, 96, 432, 160, -20, 'o', { strokeWidth: 2 });
    b.curve(384, 196, 346, 196, -18, 'o', { strokeWidth: 2 });
    b.curve(292, 160, 322, 96, -20, 'o', { strokeWidth: 2 });
    b.arrow(410, 66, 462, 40, 'g', { strokeWidth: 2 });
    b.text(462, 62, 'done', { size: 13, c: 'g' });
    b.text(116, 268, 'predictable, easy to debug', { size: 14, c: 'g' });
    b.text(362, 240, 'flexible, but costly', { size: 14, c: 'o' });
    b.text(362, 258, 'and it can wander', { size: 14, c: 'o' });
    b.text(240, 292, "know the steps? workflow. don't? agent.", { size: 16, bold: true });
    return b.svg('Workflow or agent. In a workflow you draw the arrows: one LLM call writes an outline, the next a draft, the next an edit, always in that order. In an agent the model picks the next step: it reasons, calls a tool, observes the result and repeats until it decides it is done. Workflows are predictable and easy to debug; agents are flexible but costly and can wander. If you know the steps, use a workflow; if you do not, an agent.');
  },

  /* fan-out, supervisor and swarm: who routes */
  team() {
    const b = board(2503);
    const node = (x, y, label, fill) => b.node(x, y, label, { r: 16, fill, size: 13 });
    // fan-out
    b.text(80, 24, 'fan-out', { size: 16, c: 'b', bold: true });
    b.box(46, 38, 68, 28, 'split', { size: 13 });
    [40, 80, 120].forEach((x) => { node(x, 118, 'w', 'bl'); b.arrow(80, 68, x, 100, 'k', { strokeWidth: 1.4 }); b.arrow(x, 136, 80, 166, 'k', { strokeWidth: 1.4 }); });
    b.box(46, 168, 68, 28, 'reduce', { size: 13 });
    // supervisor
    b.text(240, 24, 'supervisor', { size: 16, c: 'o', bold: true });
    node(240, 58, 'lead', 'ol');
    [200, 240, 280].forEach((x) => { node(x, 150, 'w', 'ol'); b.line(240, 74, x, 134, 'k', { strokeWidth: 1.4 }); });
    b.text(240, 190, 'workers never talk', { size: 12, c: 'm' });
    // swarm
    b.text(400, 24, 'swarm', { size: 16, c: 'r', bold: true });
    const S = [[400, 60], [356, 150], [444, 150]];
    S.forEach(([x, y]) => node(x, y, 'a', 'rl'));
    b.curve(386, 72, 360, 132, 14, 'r', { strokeWidth: 1.6 });
    b.curve(374, 156, 426, 156, 14, 'r', { strokeWidth: 1.6 });
    b.curve(440, 132, 412, 74, 14, 'r', { strokeWidth: 1.6 });
    b.text(400, 190, 'hand off the chat', { size: 12, c: 'm' });
    // the comparison
    const rows = [['who routes', 'your code', 'the lead', 'each agent'], ['determinism', 'high', 'medium', 'low'], ['debugging', 'easy', 'medium', 'hard']];
    rows.forEach(([label, ...vals], i) => {
      const y = 228 + i * 24;
      b.text(4, y, label, { size: 12, c: 'm', anchor: 'start' });
      vals.forEach((v, k) => b.text([128, 256, 404][k], y, v, { size: 14, c: ['b', 'o', 'r'][k] }));
    });
    return b.svg('Three ways for agents to work together. Fan-out: your code splits the work across parallel workers and reduces their results. Supervisor: a lead agent delegates to workers, and the workers never talk to each other. Swarm: peer agents hand the conversation to one another. Routing sits in your code, in the lead, or in each agent; determinism goes from high to medium to low, and debugging from easy to medium to hard.');
  },

  /* the ticket to PR pipeline */
  pipeline() {
    const b = board(2504);
    b.box(10, 44, 64, 40, 'ticket', { size: 14 });
    b.box(100, 36, 112, 56, '', { fill: 'bl' });
    b.text(156, 54, 'investigate', { size: 14 });
    [128, 156, 184].forEach((x) => b.node(x, 76, '', { r: 8, c: 'b' }));
    b.box(238, 44, 70, 40, 'plan', { size: 15, fill: 'bl' });
    b.box(334, 40, 134, 48, 'you approve\nthe plan', { size: 14, fill: 'ol', tc: 'o' });
    b.arrow(76, 64, 98, 64, 'k', { strokeWidth: 1.8 });
    b.arrow(214, 64, 236, 64, 'k', { strokeWidth: 1.8 });
    b.arrow(310, 64, 332, 64, 'k', { strokeWidth: 1.8 });
    b.text(156, 112, 'read-only, in parallel', { size: 12, c: 'b' });
    b.curve(400, 92, 90, 164, 30, 'k', { strokeWidth: 1.6 });
    b.box(20, 166, 130, 48, 'implement\none agent', { size: 14, fill: 'gl' });
    b.box(214, 160, 120, 60, '', { fill: 'rl' });
    b.text(274, 180, 'verify', { size: 14 });
    [246, 274, 302].forEach((x) => b.node(x, 202, '', { r: 8, c: 'r' }));
    b.arrow(152, 182, 212, 182, 'k', { strokeWidth: 1.8 });
    b.arrow(212, 202, 152, 202, 'r', { strokeWidth: 1.8 });
    b.text(182, 236, 'at most 2 or 3 rounds', { size: 12, c: 'r' });
    b.box(360, 166, 50, 44, 'PR', { size: 15 });
    b.arrow(336, 188, 358, 188, 'k', { strokeWidth: 1.8 });
    b.box(420, 160, 52, 56, 'you\nmerge', { size: 13, fill: 'ol', tc: 'o' });
    b.arrow(412, 188, 418, 188, 'k', { strokeWidth: 1.4 });
    b.text(300, 258, 'fresh agents, never the implementer', { size: 12, c: 'r' });
    b.text(240, 284, 'many readers, one writer, a fresh judge, two human gates', { size: 14, bold: true });
    return b.svg('The ticket to PR pipeline: a ticket goes to an investigation stage where read-only agents work in parallel, then to a plan, which a human approves. One agent implements it. Fresh evaluator agents, never the implementer, verify the work, and findings go back to the implementer for at most 2 or 3 rounds. Then a pull request, which a human merges. Many readers, one writer, a fresh judge and two human gates.');
  },
};

module.exports = { page: 'lab/ai-engineering-patterns.html', boards };
