/* The System Design case studies: one page each, and one index of cards in the Casebook.
   1. The Casebook's Part V opens with a card for every case in the rail, in the rail's order: the same
      code, title, level and link, one line on what it teaches, one to three building blocks that link to
      sections of the Casebook, and a "Done" tag. The short stub sheets the cards replaced are gone.
   2. Every case that lives on its own page has a page under lab/system-design/<name>/ that names the
      same case, carries the parts every case page has, and links to its neighbours in the rail's order.
   3. Old links such as system-design-casebook.html#c-url still reach a case that moved: the redirect map
      at the top of the Casebook lists every case that has its own page, and only those. */
import path from "node:path";
import { load } from "cheerio";
import { Report, read, exists } from "./lib.mjs";

const r = new Report("Case studies");
const HUB = "lab/system-design-casebook.html";
const LEVELS = ["Basic", "Intermediate", "Advanced"];
const PAGE_PARTS = ["The short answer", "Requirements and estimates", "Whiteboard", "What the interviewer probes next", "Building blocks used here"];

/* a link written on page `from`, as a site path plus hash: "lab/system-design/file-sync/index.html#x" */
function resolve(from, href) {
  if (!href) return "";
  const [p, h] = href.split("#");
  const file = p ? path.posix.normalize(path.posix.join(path.posix.dirname(from), p)) : from;
  return h ? `${file}#${h}` : file;
}
const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();

const hubHtml = read(HUB);
const $ = load(hubHtml);
const ids = new Set($("[id]").map((_, el) => $(el).attr("id")).get());

/* the rail is the list of cases */
const cases = $('.toc a[data-sheet^="c-"]').map((_, a) => {
  const $a = $(a);
  return { id: $a.attr("data-sheet"), code: clean($a.find(".code").text()), title: clean($a.clone().children().remove().end().text()), href: resolve(HUB, $a.attr("href")) };
}).get();
if (cases.length !== 14) r.error(HUB, `the rail lists ${cases.length} case studies, expected 14`);
const v0 = clean($('.toc a[data-sheet="usecases"]').clone().children().remove().end().text());
if (v0 !== "Case studies") r.error(HUB, `the rail calls V.0 "${v0}", expected "Case studies"`);

/* 1. the cards */
const cards = $("#usecases .case-cards > article.case-card");
if (cards.length !== cases.length) r.error(HUB, `#usecases has ${cards.length} case cards, the rail has ${cases.length} case studies`);
cards.each((i, el) => {
  const c = cases[i]; if (!c) return;
  const $c = $(el), where = `${HUB} card ${i + 1}`;
  const code = clean($c.find(".code-tag").first().text());
  const link = $c.find("h3 a").first();
  const level = $c.attr("data-l"), shown = clean($c.find(".level").first().text());
  if (code !== c.code) r.error(where, `says ${code}, the rail says ${c.code} (${c.title})`);
  if (!link.length) r.error(where, "has no link in its <h3>");
  else if (resolve(HUB, link.attr("href")) !== c.href) r.error(where, `links to ${link.attr("href")}, the rail links ${c.code} to ${c.href}`);
  if (!LEVELS.includes(level)) r.error(where, `data-l="${level}" is not one of ${LEVELS.join(", ")}`);
  if (shown !== level) r.error(where, `shows the level "${shown}" but data-l is "${level}"`);
  if (clean($c.find(".cc-line").text()).length < 20) r.error(where, "needs a line (.cc-line) on what the case teaches");
  const blocks = $c.find(".cc-blocks a");
  if (blocks.length < 1 || blocks.length > 3) r.error(where, `has ${blocks.length} building blocks, expected 1 to 3`);
  blocks.each((_, b) => { const h = $(b).attr("href") || ""; if (!h.startsWith("#") || !ids.has(h.slice(1))) r.error(where, `building block link ${h} is not a section of the Casebook`); });
  if (!$c.find(`[data-done-for="${c.id}"]`).length) r.error(where, `has no Done tag (data-done-for="${c.id}")`);
});
if ($("section.sheet-link").length) r.error(HUB, `${$("section.sheet-link").length} stub sheets for moved case studies are left; the cards replace them`);

/* 2. the case pages */
const own = cases.filter((c) => !c.href.startsWith(HUB));
own.forEach((c, k) => {
  const page = c.href.replace(/#.*$/, "");
  if (!page.startsWith("lab/system-design/") || !exists(page)) { r.error(HUB, `${c.code} ${c.title} links to ${c.href}, which does not exist`); return; }
  const $p = load(read(page));
  const sheet = $p("section.case-sheet").first();
  if (sheet.attr("id") !== c.id) r.error(page, `its section.case-sheet has id "${sheet.attr("id")}", expected "${c.id}"`);
  const tag = clean($p(".case-head .code-tag").first().text());
  if (tag !== `Case study ${c.code}`) r.error(page, `its tag says "${tag}", expected "Case study ${c.code}"`);
  if (!$p(".case-head .done-btn").length) r.error(page, "has no Mark done button");
  const h2s = $p("main h2").map((_, h) => clean($p(h).text())).get();
  PAGE_PARTS.forEach((part) => { if (!h2s.includes(part)) r.error(page, `has no "${part}" heading`); });
  if (!$p(".blocks-list a").length) r.error(page, "lists no building blocks");
  const canon = $p('link[rel="canonical"]').attr("href") || "";
  const dir = page.replace(/index\.html$/, "");
  if (canon !== `https://armantik.com/${dir}`) r.error(page, `canonical is ${canon}, expected https://armantik.com/${dir}`);
  /* neighbours in the rail's order */
  const i = cases.indexOf(c);
  const want = { prev: cases[i - 1], next: cases[i + 1] };
  for (const dir of ["prev", "next"]) {
    const a = $p(`.case-nav a.${dir}`);
    if (!want[dir]) { if (a.length) r.error(page, `has a ${dir} link, but ${c.code} is the ${dir === "prev" ? "first" : "last"} case`); continue; }
    if (!a.length) { r.error(page, `has no ${dir} link to ${want[dir].code}`); continue; }
    const got = resolve(page, a.attr("href"));
    if (got !== want[dir].href) r.error(page, `its ${dir} link goes to ${got}, expected ${want[dir].code} at ${want[dir].href}`);
    const t = clean(a.find(".t").text());
    if (!t.startsWith(`${want[dir].code} · `)) r.error(page, `its ${dir} link says "${t}", expected it to start with "${want[dir].code} · "`);
  }
});

/* 3. old hash links */
const m = hubHtml.match(/var M=(\{[^}]*\})/);
const map = m ? JSON.parse(m[1]) : null;
if (!map) r.error(HUB, "has no redirect map (var M={...}) for case studies that moved");
else {
  own.forEach((c) => {
    const slug = c.href.match(/^lab\/system-design\/([^/]+)\//);
    if (!slug) return;
    if (map[c.id] !== slug[1]) r.error(HUB, `the redirect map sends #${c.id} to "${map[c.id] || "nowhere"}", expected "${slug[1]}"`);
  });
  Object.keys(map).forEach((id) => { if (!own.some((c) => c.id === id)) r.error(HUB, `the redirect map lists #${id}, which is not a case with its own page`); });
  own.forEach((c) => { if (ids.has(c.id)) r.error(HUB, `#${c.id} has its own page but is still a sheet in the Casebook`); });
}

r.note(`${cases.length} case studies, ${own.length} on their own pages, ${cards.length} cards.`);
r.finish();
