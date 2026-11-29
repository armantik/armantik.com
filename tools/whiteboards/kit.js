// The whiteboard kit: marker style drawing pieces made with rough.js, shared by every page's boards.
// A board is a 480 by 300 SVG (or another size) that a page shows inside <figure class="wb">.
// Colors are marker keys, styled in assets/whiteboard.css so boards work in light and dark:
//   k ink, m muted, b blue, g green, r red, o orange,
//   bl gl rl ol: light blue, green, red and orange, for hachure shading.
// Path classes: s + key for a stroke, f + key for a solid fill. Text: t + key. Small dots: d + key.
const rough = require('roughjs');

const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(+(+n).toFixed(1)));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => String(+n.toFixed(1));

function board(seed, { w: W = 480, h: H = 300 } = {}) {
  const gen = rough.generator();
  const out = [];
  let s = seed;
  // a small repeatable wobble, so the same seed always draws the same board
  let w = seed;
  const wob = () => { w = (w * 16807) % 2147483647; return (w / 2147483647 - 0.5) * 1.6; };
  const opts = (c, extra) => ({ roughness: 1.1, bowing: 1.1, strokeWidth: 2.4, stroke: c, seed: s++, disableMultiStrokeFill: true, ...extra });
  const add = (drawable) => {
    for (const p of gen.toPaths(drawable)) {
      const cls = [];
      if (p.stroke && p.stroke !== 'none') cls.push('s' + p.stroke);
      if (p.fill && p.fill !== 'none') cls.push('f' + p.fill);
      const sw = p.stroke && p.stroke !== 'none' && p.strokeWidth ? ` stroke-width="${+(+p.strokeWidth).toFixed(2)}"` : '';
      out.push(`<path class="${cls.join(' ')}"${sw} d="${round(p.d)}"/>`);
    }
  };
  // hachure shading for a shape, in a light marker color
  const shade = (c, extra) => ({ fill: c, fillStyle: 'hachure', hachureGap: 7, fillWeight: 1.2, hachureAngle: -41, ...extra });

  const b = {
    W, H, wob, shade,
    line: (x1, y1, x2, y2, c = 'k', e) => add(gen.line(x1, y1, x2, y2, opts(c, e))),
    rect: (x, y, w, h, c = 'k', e) => add(gen.rectangle(x, y, w, h, opts(c, e))),
    circle: (x, y, d, c = 'k', e) => add(gen.circle(x, y, d, opts(c, e))),
    ellipse: (x, y, w, h, c = 'k', e) => add(gen.ellipse(x, y, w, h, opts(c, e))),
    arc: (x, y, w, h, a0, a1, c = 'k', e) => add(gen.arc(x, y, w, h, a0, a1, true, opts(c, e))),
    path: (d, c = 'k', e) => add(gen.path(d, opts(c, e))),

    // a straight marker arrow from (x1, y1) to (x2, y2)
    arrow(x1, y1, x2, y2, c = 'k', e) {
      b.line(x1, y1, x2, y2, c, e);
      b.head(x2, y2, Math.atan2(y2 - y1, x2 - x1), c, e);
    },
    // a curved arrow; bend pushes the middle sideways (positive bends to the left of the direction of travel)
    curve(x1, y1, x2, y2, bend = 30, c = 'k', e) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const cx = mx + (bend * (y2 - y1)) / len, cy = my - (bend * (x2 - x1)) / len;
      b.path(`M${f1(x1)} ${f1(y1)} Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}`, c, e);
      b.head(x2, y2, Math.atan2(y2 - cy, x2 - cx), c, e);
    },
    head(x, y, a, c = 'k', e) {
      for (const t of [a + Math.PI - 0.5, a + Math.PI + 0.5]) b.line(x, y, x + 10 * Math.cos(t), y + 10 * Math.sin(t), c, e);
    },
    // a bracket that opens up, under the span x1 to x2
    bracket: (x1, x2, y, c = 'k') => b.path(`M${x1} ${y - 8} L${x1} ${y} L${x2} ${y} L${x2} ${y - 8}`, c, { strokeWidth: 2.2 }),
    // a loose ring around something, to point at it
    ring: (x, y, w, h, c = 'r') => b.ellipse(x, y, w, h, c, { strokeWidth: 2, roughness: 1.4 }),
    underline: (x1, x2, y, c = 'b') => b.line(x1, y, x2, y + 1, c, { strokeWidth: 2.6 }),

    // small marks: allowed requests are dots, rejected ones crosses, stacked upward from y.
    // Plain SVG with a little wobble: rough.js paths for marks this small would be most of the file.
    dot(x, y, c = 'g', r = 4.3) { out.push(`<circle class="d${c}" cx="${f1(x + wob())}" cy="${f1(y + wob())}" r="${r}"/>`); },
    cross(x, y, c = 'r', size = 4) {
      out.push(`<path class="s${c}" stroke-width="2.4" d="M${f1(x - size + wob())} ${f1(y - size)}L${f1(x + size)} ${f1(y + size + wob())}M${f1(x + size + wob())} ${f1(y - size)}L${f1(x - size)} ${f1(y + size + wob())}"/>`);
    },
    tick(x, y, c = 'g') { out.push(`<path class="s${c}" stroke-width="2.6" d="M${f1(x - 6)} ${f1(y + wob())}L${f1(x - 1)} ${f1(y + 5)}L${f1(x + 8 + wob())} ${f1(y - 7)}"/>`); },
    stack(x, y, n, ok) {
      for (let k = 0; k < n; k++) {
        const cx = x + wob(), cy = y - k * 11 + wob();
        if (ok) b.dot(cx, cy); else b.cross(cx, cy);
      }
    },
    // a time axis with whole number ticks; X maps a value to x
    axis(X, from, to, y, labelY, unit = ' s', step = 1) {
      b.arrow(X(from) - 10, y, X(to) + 25, y, 'k', { strokeWidth: 2 });
      for (let t = from; t <= to + 1e-9; t += step) { b.line(X(t), y - 6, X(t), y + 6, 'k', { strokeWidth: 2 }); b.text(X(t), labelY, `${t}${unit}`, { size: 15, c: 'm' }); }
    },

    // a box with a label in the middle; lines split on \n
    box(x, y, w, h, label, { c = 'k', tc = c, size = 17, fill, bold = false, e } = {}) {
      b.rect(x, y, w, h, c, { ...(fill ? shade(fill) : {}), ...e });
      if (label !== undefined && label !== '') b.text(x + w / 2, y + h / 2, label, { size, c: tc, bold, middle: true });
    },
    // a row of array cells; values[i] is the label, hl maps an index to a shading color. Returns cell centers.
    cells(x, y, values, { w = 40, h = 36, c = 'k', size = 17, hl = {}, tc = {} } = {}) {
      return values.map((v, i) => {
        b.box(x + i * w, y, w - 4, h, String(v), { c, size, fill: hl[i], tc: tc[i] || 'k' });
        return x + i * w + (w - 4) / 2;
      });
    },
    // a round node with a label, for graphs, trees and linked lists
    node(x, y, label, { r = 18, c = 'k', fill, tc = 'k', size = 17, bold = false } = {}) {
      b.circle(x, y, r * 2, c, fill ? shade(fill, { hachureGap: 5 }) : {});
      if (label !== undefined && label !== '') b.text(x, y, label, { size, c: tc, bold, middle: true });
    },
    // a line between two nodes, stopping at their edges; arrow adds a head at the second node
    edge(x1, y1, x2, y2, { r1 = 18, r2 = 18, c = 'k', arrow = false, e } = {}) {
      const a = Math.atan2(y2 - y1, x2 - x1);
      const ax = x1 + r1 * Math.cos(a), ay = y1 + r1 * Math.sin(a), bx = x2 - r2 * Math.cos(a), by = y2 - r2 * Math.sin(a);
      if (arrow) b.arrow(ax, ay, bx, by, c, { strokeWidth: 2, ...e }); else b.line(ax, ay, bx, by, c, { strokeWidth: 2, ...e });
    },
    // a table, for hash maps and the like: header is a list of column titles, rows a list of lists.
    // hl maps a row index to a shading color. Returns the center y of each row and the right edge.
    table(x, y, header, rows, { colW = [70, 70], rowH = 28, hl = {}, size = 16, tc = {}, c = 'k' } = {}) {
      const width = colW.reduce((a, v) => a + v, 0), height = rowH * (rows.length + 1);
      rows.forEach((_, i) => { if (hl[i]) b.rect(x + 3, y + rowH * (i + 1) + 3, width - 6, rowH - 6, 'none', { ...shade(hl[i], { hachureGap: 5 }), stroke: 'none' }); });
      b.rect(x, y, width, height, c, { strokeWidth: 2 });
      b.line(x, y + rowH, x + width, y + rowH, c, { strokeWidth: 2 });
      let cx = x;
      colW.slice(0, -1).forEach((cw) => { cx += cw; b.line(cx, y, cx, y + height, c, { strokeWidth: 1.6 }); });
      const centers = [];
      const put = (cells, row, color, bold) => { let left = x; cells.forEach((v, k) => { b.text(left + colW[k] / 2, y + rowH * row + rowH / 2, String(v), { size, c: color, bold, middle: true }); left += colW[k]; }); };
      put(header, 0, 'm', false);
      rows.forEach((r, i) => { put(r, i + 1, tc[i] || 'k', false); centers.push(y + rowH * (i + 1) + rowH / 2); });
      return { rows: centers, right: x + width, bottom: y + height };
    },
    // a database cylinder
    db(x, y, w, h, label, { c = 'k', size = 16 } = {}) {
      b.ellipse(x + w / 2, y + 8, w, 16, c, { strokeWidth: 2.2 });
      b.path(`M${x} ${y + 8} L${x} ${y + h - 8} Q${x + w / 2} ${y + h + 8} ${x + w} ${y + h - 8} L${x + w} ${y + 8}`, c, { strokeWidth: 2.2 });
      if (label) b.text(x + w / 2, y + h / 2 + 6, label, { size, middle: true });
    },
    // a grid of square cells; fill(r, c) returns a shading color or nothing, label(r, c) a label
    grid(x, y, rows, cols, size, { fill = () => undefined, label = () => '', c = 'k', tsize = 16, tc = () => 'k' } = {}) {
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        b.box(x + q * size, y + r * size, size - 3, size - 3, label(r, q), { c, size: tsize, fill: fill(r, q), tc: tc(r, q), e: { strokeWidth: 1.8, roughness: 0.9 } });
      }
    },

    // text; lines split on \n; middle centers it vertically on y
    text(x, y, str, { size = 17, c = 'k', anchor = 'middle', bold = false, middle = false } = {}) {
      const lines = String(str).split('\n');
      const lh = Math.round(size * 1.2);
      const y0 = middle ? y + size * 0.35 - ((lines.length - 1) * lh) / 2 : y;
      const attrs = `class="t${c}" font-size="${size}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}`;
      if (lines.length === 1) { out.push(`<text ${attrs} x="${f1(x)}" y="${f1(y0)}">${esc(str)}</text>`); return; }
      out.push(`<text ${attrs} x="${f1(x)}" y="${f1(y0)}">${lines.map((l, i) => `<tspan x="${f1(x)}"${i ? ` dy="${lh}"` : ''}>${esc(l)}</tspan>`).join('')}</text>`);
    },
    svg: (label) => `<svg class="wb-draw" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${out.join('')}</svg>`,
  };
  return b;
}

module.exports = { board, esc };
