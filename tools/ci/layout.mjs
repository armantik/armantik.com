/* Opens every page in headless Chromium in the light and the dark theme, at phone (390px), tablet (768px)
   and desktop (1280px) width, with the real web fonts, and checks how it looks:
   1. Overlap: text lying on top of other text, or on an image, icon or form control.
   2. Cut off: text clipped by the box it sits in (a box with overflow: hidden that is too small for it).
      Text shortened on purpose with an ellipsis or a line clamp is fine.
   3. Off screen: text, images or controls sticking out past the left or right edge of the screen, outside
      anything that scrolls sideways (code blocks and wide tables scroll, so they are fine).
   4. Contrast: text too faint to read against its background (WCAG AA: 4.5 to 1, or 3 to 1 for large text).
   5. Theme: the page really switched to the theme asked for.
   With SCREENSHOTS=<folder> it also saves a full page picture of every page in every theme and width;
   on GitHub they are attached to the run as "screenshots" (Actions → the run → Artifacts). */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { Report, listFiles, read, startStaticServer, browserOptions } from "./lib.mjs";

const r = new Report("Layout and contrast");
const server = await startStaticServer();
const BASE = server.base;
const SHOTS = process.env.SCREENSHOTS ? path.resolve(process.env.SCREENSHOTS) : null;
const PER_KIND = 4; /* problems of one kind shown per page and view; the rest are counted */

/* text that is faded on purpose: the step drawings in the Lab guides dim what is done or past, and label grid
   cells with small coordinates. Low contrast there is listed as a warning, not an error. Take a line out to hold
   that text to the normal rule. */
const FADED_ON_PURPOSE = [
  ".coord",      /* the small "row,column" labels on the grid cells (Number of Islands, Word Search) */
  ".chip.past",  /* intervals already merged (Merge Intervals) */
  ".box.done",   /* numbers already looked at (Two Sum) */
  ".dp-skip",    /* stages a query never reaches (System Design Casebook, IV.16 Database performance) */
];

/* the web fonts load, so text is measured as visitors see it; every other outside request is blocked */
const ALLOWED = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const WIDTHS = [["phone", 390, 844], ["tablet", 768, 1024], ["desktop", 1280, 900]];
const THEMES = ["light", "dark"];

/* pages that only forward to another page are checked there */
const pages = listFiles([".html"]).filter((p) => !/<meta[^>]+http-equiv=["']?refresh/i.test(read(p)));

/* runs inside the page: returns a list of { kind, where, text } */
function probe(faded) {
  const vw = document.documentElement.clientWidth;
  const out = [];
  const SKIP = "script, style, template, noscript, svg, textarea, [aria-hidden='true'] *";
  const desc = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) {
      let s = e.tagName.toLowerCase();
      if (e.id) { parts.unshift(s + "#" + e.id); break; }
      if (e.classList.length) s += "." + [...e.classList].slice(0, 2).join(".");
      parts.unshift(s);
    }
    return parts.join(" > ");
  };
  const short = (s) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > 40 ? s.slice(0, 38) + "…" : s; };
  const styles = new Map();
  const cs = (el) => { let s = styles.get(el); if (!s) { s = getComputedStyle(el); styles.set(el, s); } return s; };

  /* nearest ancestor that scrolls sideways, and the ancestors that clip their content */
  const scrollsX = new Map();
  function inSideScroller(el) {
    if (scrollsX.has(el)) return scrollsX.get(el);
    let v = false;
    for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      const o = cs(e).overflowX;
      if (o === "auto" || o === "scroll") { v = true; break; }
    }
    scrollsX.set(el, v);
    return v;
  }
  /* visually hidden helpers (1px boxes, clip rect) are meant to be invisible */
  const srOnly = (e) => { const b = e.getBoundingClientRect(); const s = cs(e); return (b.width <= 2 && b.height <= 2) || (s.clip && s.clip !== "auto") || (s.clipPath && s.clipPath !== "none"); };

  /* the part of the screen an element's content can show in: its clipping and scrolling ancestors, intersected */
  const clips = new Map();
  function clipOf(el) {
    if (!el || el === document.documentElement) return { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
    if (clips.has(el)) return clips.get(el);
    let c = clipOf(el.parentElement);
    const s = cs(el);
    if (s.overflowX !== "visible" || s.overflowY !== "visible") {
      const b = el.getBoundingClientRect();
      c = {
        left: s.overflowX !== "visible" ? Math.max(c.left, b.left) : c.left, right: s.overflowX !== "visible" ? Math.min(c.right, b.right) : c.right,
        top: s.overflowY !== "visible" ? Math.max(c.top, b.top) : c.top, bottom: s.overflowY !== "visible" ? Math.min(c.bottom, b.bottom) : c.bottom,
      };
    }
    clips.set(el, c);
    return c;
  }
  const visiblePart = (b, el) => { const c = clipOf(el); const v = { left: Math.max(b.left, c.left), top: Math.max(b.top, c.top), right: Math.min(b.right, c.right), bottom: Math.min(b.bottom, c.bottom) }; v.width = v.right - v.left; v.height = v.bottom - v.top; return v; };

  /* every line of visible text, as rectangles */
  const runs = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const t = walker.currentNode;
    if (!t.data.trim()) continue;
    const el = t.parentElement;
    if (!el || el.closest(SKIP)) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    range.selectNodeContents(t);
    for (const b of range.getClientRects()) {
      if (b.width <= 1 || b.height <= 1) continue;
      const v = visiblePart(b, el);
      /* a line hidden in a box that scrolls, or in a visually hidden label, is not on screen */
      if (v.width <= 2 || v.height <= 2) continue;
      runs.push({ el, node: t, b, v, text: t.data });
    }
  }

  const seen = new Set();
  const add = (kind, el, text) => { const k = kind + "|" + desc(el); if (seen.has(k)) return; seen.add(k); out.push({ kind, where: desc(el), text }); };

  for (const run of runs) {
    const { el, b } = run;
    /* 3. off screen */
    if ((b.right > vw + 1 || b.left < -1) && !inSideScroller(el) && cs(el).position !== "fixed") {
      add("off screen", el, `"${short(run.text)}"`);
      continue;
    }
    /* 2. cut off by a box that clips */
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = cs(e);
      const clipX = s.overflowX === "hidden" || s.overflowX === "clip";
      const clipY = s.overflowY === "hidden" || s.overflowY === "clip";
      if (!clipX && !clipY) continue;
      if (s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none") || srOnly(e)) break;
      const box = e.getBoundingClientRect();
      const cut = (clipX && (b.right > box.right + 1 || b.left < box.left - 1)) || (clipY && (b.bottom > box.bottom + 2 || b.top < box.top - 2));
      if (cut) { add("cut off", el, `"${short(run.text)}"`); break; }
    }
  }

  /* 1. overlap: text on text, found with a grid so big pages stay fast */
  const CELL = 64, grid = new Map();
  runs.forEach((run, i) => {
    for (let x = Math.floor(run.v.left / CELL); x <= Math.floor(run.v.right / CELL); x++)
      for (let y = Math.floor(run.v.top / CELL); y <= Math.floor(run.v.bottom / CELL); y++) {
        const k = x + "," + y; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i);
      }
  });
  const checked = new Set();
  /* a text box is taller than its letters (room for accents and descenders), so compare the middle of it */
  const core = (r) => ({ left: r.left, right: r.right, top: r.top + 0.18 * r.height, bottom: r.bottom - 0.22 * r.height, height: 0.6 * r.height });
  const hit = (a, c) => {
    a = core(a); c = core(c);
    const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
    return w > 2 && h > 0.4 * Math.min(a.height, c.height);
  };
  for (const list of grid.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = runs[list[i]], c = runs[list[j]];
    if (a.node === c.node) continue;
    const key = list[i] < list[j] ? list[i] + ":" + list[j] : list[j] + ":" + list[i];
    if (checked.has(key)) continue; checked.add(key);
    if (hit(a.v, c.v)) add("overlap", a.el, `"${short(a.text)}" and "${short(c.text)}" (${desc(c.el)})`);
  }
  /* text on an image, icon or control that is not part of the same element */
  const solids = [...document.querySelectorAll("img, video, canvas, input, select, button, svg.ico, svg[data-logo]")]
    .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest("[aria-hidden='true'] svg *"));
  for (const s of solids) {
    const sb = visiblePart(s.getBoundingClientRect(), s.parentElement);
    if (sb.width < 4 || sb.height < 4) continue;
    for (const run of runs) {
      if (s.contains(run.el) || run.el.contains(s)) continue;
      const w = Math.min(sb.right, run.v.right) - Math.max(sb.left, run.v.left), h = Math.min(sb.bottom, run.v.bottom) - Math.max(sb.top, run.v.top);
      if (w > 3 && h > 0.5 * run.v.height) { add("overlap", run.el, `"${short(run.text)}" lies on top of ${desc(s)}`); break; }
    }
  }

  /* 4. contrast, from the computed colors; text on a picture or a gradient is skipped */
  const rgba = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgCache = new Map();
  function background(el) {
    if (bgCache.has(el)) return bgCache.get(el);
    const layers = [];
    let e = el, result;
    for (; e; e = e.parentElement) {
      const s = cs(e);
      if (s.backgroundImage && s.backgroundImage !== "none") { result = null; break; }
      const c = rgba(s.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    if (result !== null) {
      let base = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
      result = base;
    }
    bgCache.set(el, result);
    return result;
  }
  const owners = new Map();
  for (const run of runs) if (!owners.has(run.el)) owners.set(run.el, run.text);
  for (const [el, text] of owners) {
    if (el.closest("button:disabled, input:disabled, [aria-disabled='true']")) continue;
    const s = cs(el);
    const bg = background(el);
    if (!bg) continue;
    let fg = rgba(s.color);
    if (!fg) continue;
    let alpha = fg.a;
    for (let e = el; e; e = e.parentElement) alpha *= Number(cs(e).opacity);
    fg = over({ ...fg, a: alpha }, bg);
    const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(s.fontSize), weight = Number(s.fontWeight) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    if (ratio < need) add(faded.length && el.closest(faded.join(",")) ? "faded on purpose" : "low contrast", el, `"${short(text)}" is ${ratio.toFixed(2)} to 1, needs ${need}`);
  }
  return out;
}

const browser = await chromium.launch(browserOptions());
let views = 0, shots = 0;
try {
  for (const theme of THEMES) for (const [label, width, height] of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce", deviceScaleFactor: 1 });
    await context.addInitScript((t) => { try { localStorage.setItem("aa-theme", t); } catch { /* storage off */ } }, theme);
    await context.route((url) => !url.href.startsWith(BASE) && !ALLOWED.test(url.href), (route) => route.abort());
    for (const page of pages) {
      const tab = await context.newPage();
      const view = `${theme}, ${label} ${width}px`;
      try {
        await tab.goto(BASE + page, { waitUntil: "load", timeout: 30000 });
        await tab.evaluate(() => Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 3000))]));
        await tab.waitForTimeout(150);
      } catch (e) { r.error(page, `did not load (${view}): ${e.message.split("\n")[0]}`); await tab.close(); continue; }
      views++;

      /* 5. the theme really switched (pages without the theme script follow the system setting) */
      const usesTheme = await tab.evaluate(() => !!document.querySelector('script[src*="theme.js"]'));
      if (usesTheme) {
        const got = await tab.evaluate(() => document.documentElement.getAttribute("data-theme"));
        if (got !== theme) r.error(page, `asked for the ${theme} theme, but the page shows "${got}" (${view})`);
      }

      const found = await tab.evaluate(probe, FADED_ON_PURPOSE).catch((e) => { r.error(page, `layout probe failed (${view}): ${e.message.split("\n")[0]}`); return []; });
      const byKind = new Map();
      for (const f of found) { if (!byKind.has(f.kind)) byKind.set(f.kind, []); byKind.get(f.kind).push(f); }
      for (const [kind, list] of byKind) {
        const report = kind === "faded on purpose" ? r.warn.bind(r) : r.error.bind(r);
        for (const f of list.slice(0, PER_KIND)) report(page, `${kind}: ${f.text} at ${f.where} (${view})`);
        if (list.length > PER_KIND) report(page, `${kind}: ${list.length - PER_KIND} more like this (${view})`);
      }

      if (SHOTS) {
        const file = path.join(SHOTS, `${theme}-${label}`, page.replace(/\//g, "__").replace(/\.html$/, "") + ".jpg");
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await tab.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 60 })
          .catch(() => tab.screenshot({ path: file, type: "jpeg", quality: 60 }))
          .then(() => shots++, () => {});
      }
      await tab.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

r.note(`Checked ${pages.length} pages in ${THEMES.length} themes at ${WIDTHS.map((w) => w[1] + "px").join(", ")}: ${views} views.`);
if (SHOTS) r.note(`Saved ${shots} screenshots to ${path.relative(process.cwd(), SHOTS) || "."}.`);
r.finish();
