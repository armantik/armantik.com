// Saves every whiteboard on the site as a PNG, for LinkedIn posts, slides and talks.
// It is not a check: nothing runs it on pull requests.
//
// Each board (an <article class="wb"> in a page) is drawn on its own, at a fixed width, with the
// address of its page in the corner, and saved as <page>-<board>.png. Light (a white board) by default.
//
//   cd tools/ci && npm ci && npx playwright install chromium   (once)
//   node export-whiteboards.mjs                      every board, light, into tools/ci/whiteboards-png/
//   node export-whiteboards.mjs two-sum rate-limiter only the pages whose path contains one of these words
//   node export-whiteboards.mjs --theme dark         the dark glass board
//   node export-whiteboards.mjs --width 600 --scale 2 --out ~/Desktop/boards
//
// The width is in CSS pixels; the PNG is width × scale pixels wide (540 × 2 = 1080, LinkedIn's width).
// The Kalam font comes from assets/fonts (through assets/whiteboard.css), so this works without an internet connection.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { ROOT } from "./lib.mjs";

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); if (i < 0) return fallback; const v = args[i + 1]; args.splice(i, 2); return v; };
const theme = opt("theme", "light");
const width = +opt("width", "540");
const scale = +opt("scale", "2");
const out = path.resolve(opt("out", path.join(ROOT, "tools/ci/whiteboards-png")).replace(/^~(?=$|\/)/, os.homedir()));
const only = args;
if (!["light", "dark"].includes(theme)) throw new Error(`--theme is light or dark, not ${theme}`);

// every page with boards: any HTML file under lab/ that has a <!-- wb:NAME --> marker
function pages(dir = path.join(ROOT, "lab"), found = []) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) pages(full, found);
    else if (d.name.endsWith(".html") && fs.readFileSync(full, "utf8").includes("<!-- wb:")) found.push(full);
  }
  return found.sort();
}

// whiteboard.css loads Kalam from assets/fonts; the font files go into the page itself, since it has no address to load them from
const css = fs.readFileSync(path.join(ROOT, "assets/whiteboard.css"), "utf8")
  .replace(/url\((fonts\/[\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "assets", f)).toString("base64")})`);
const bg = theme === "dark" ? "#0f1318" : "#eef1f4";
const shell = (board, url) => `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8">
<style>${css}
body { margin: 0; padding: 20px; background: ${bg}; }
.wb { width: ${width}px; box-sizing: border-box; }
.wb a { color: inherit; }
.wb-foot { margin: 2px 0 0 !important; font-size: 14px !important; color: var(--wb-m) !important; text-align: right; }
</style></head><body>${board.replace(/<\/article>\s*$/, `<p class="wb-foot">${url}</p></article>`)}</body></html>`;

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ deviceScaleFactor: scale, colorScheme: theme, viewport: { width: width + 40, height: 900 } });
const page = await context.newPage();
let saved = 0;
for (const file of pages()) {
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  if (only.length && !only.some((w) => rel.includes(w))) continue;
  const url = "armantik.com/" + rel.replace(/index\.html$/, "");
  const slug = rel.replace(/^lab\//, "").replace(/\/index\.html$|\.html$/, "").replace(/\//g, "-");
  const html = fs.readFileSync(file, "utf8");
  for (const [board] of html.matchAll(/<article class="wb"[\s\S]*?<\/article>/g)) {
    const name = (board.match(/<!-- wb:([\w-]+) -->/) || [])[1];
    if (!name) continue;
    await page.setContent(shell(board, url), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const target = path.join(out, `${slug}-${name}.png`);
    await page.locator(".wb").screenshot({ path: target });
    saved++;
    console.log(`  ${path.relative(process.cwd(), target)}`);
  }
}
await browser.close();
console.log(saved ? `Saved ${saved} whiteboard${saved === 1 ? "" : "s"} (${theme}, ${width * scale} px wide) in ${out}` : "No whiteboards matched.");
