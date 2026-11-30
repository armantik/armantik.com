/* Facts that are written in more than one place must agree. The pages themselves are the source of truth,
   so there is no list to keep up to date: add a sixth help page and every check below expects six.
   1. How I help: the home page, /help/ and the card list every help page, once each, in the same order and
      under the same name (the short ticks under "Let's talk" may use shorter names, but not skip or reorder),
      and every "five ways" or "All five" says how many there really are.
   2. Lab: "All 14 guides" matches the guides in content.js; a guide's "4 solutions" tag, its
      "Four ways to solve it" heading and the rows of its comparison table give the same number; the problem
      links at the top of a guide are the ones in content.js; every "14 case studies" matches the casebook.
   3. About you: every "twenty years of ..." gives the same number, the job title is the same in every byline
      and in the structured data, and the card page leaves out what you asked to keep off it.
   4. Dates: a page's "Updated" date, its structured data dateModified, its article:modified_time and its
      sitemap lastmod are the same day. */
import path from "node:path";
import { load } from "cheerio";
import { SITE_URL, Report, listFiles, read, exists, loadSite } from "./lib.mjs";

const r = new Report("Facts agree across pages");

/* words the card page must not contain, with the reason shown when it does */
const NOT_ON_CARD = [
  { re: /0\s*\+\s*X/i, why: "the card leaves 0+X out for now (remove this rule in tools/ci/check-facts.mjs when that changes)" },
];

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty"];
const NUMBER_VALUES = [...Array(21).keys(), 30, 40, 50];
/* "Four", "four", "4" and "20" all become numbers; anything else is null */
function toNumber(word) {
  const w = String(word).toLowerCase();
  if (/^\d+$/.test(w)) return Number(w);
  const i = NUMBER_WORDS.indexOf(w);
  return i >= 0 ? NUMBER_VALUES[i] : null;
}
const NUM = `(\\d+|${NUMBER_WORDS.join("|")})`;

const pages = listFiles([".html"]);
const dom = new Map();
const $of = (page) => { if (!dom.has(page)) dom.set(page, load(read(page))); return dom.get(page); };
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();

/* the text a visitor reads, plus the title and descriptions search results and link previews show */
function visibleText(page) {
  const $ = load(read(page));
  const meta = [$("title").first().text()];
  $('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').each((_, el) => meta.push($(el).attr("content")));
  $("script, style, svg, template, noscript, pre, code").remove();
  return clean(meta.join(" . ") + " . " + $("body").text());
}

/* a link's target as a repo path, or null for outside links */
function target(from, href) {
  if (!href || /^(#|mailto:|tel:|https?:|\/\/)/i.test(href)) {
    if (href && href.startsWith(SITE_URL + "/")) href = "/" + href.slice(SITE_URL.length + 1);
    else return null;
  }
  let p = href.split("#")[0].split("?")[0];
  p = p.startsWith("/") ? p.slice(1) : path.posix.join(path.posix.dirname(from), p);
  p = path.posix.normalize(p);
  if (p === "." || p.endsWith("/")) p = (p === "." ? "" : p) + "index.html";
  return p;
}
const quoteList = (xs) => xs.map((x) => `"${x}"`).join(", ");

let site = {};
try { site = loadSite(); } catch (e) { r.error("content.js", `could not be loaded: ${e.message}`); }

/* ---------- 1. How I help ---------- */
const helpPages = pages.filter((p) => /^help\/[^/]+\/index\.html$/.test(p));
const slugOf = (from, href) => { const t = target(from, href); const m = t && t.match(/^help\/([^/]+)\/index\.html$/); return m ? m[1] : null; };
const helpOn = (page) => (site.show && site.show.help === false ? false : exists(page));

/* each place that lists the help pages: where it is, how to find its links, and where the name sits */
const places = [
  { page: "help/index.html", label: "the tiles on /help/", links: "a.tile", name: ".tile-title" },
  { page: "index.html", label: 'the "How I help" section on the home page', links: "#help .title a", name: null },
  { page: "card/index.html", label: "the list on the card", links: ".offers a", name: ".t" },
  { page: "index.html", label: 'the ticks under "Let\'s talk" on the home page', links: ".help-ticks nav a", name: null, shortNames: true },
];

if (helpPages.length && helpOn("help/index.html")) {
  const lists = places.filter((pl) => exists(pl.page)).map((pl) => {
    const $ = $of(pl.page);
    const items = [];
    $(pl.links).each((_, a) => {
      const slug = slugOf(pl.page, $(a).attr("href"));
      if (!slug) return;
      const $n = pl.name ? $(a).find(pl.name).first() : $(a);
      const $c = $n.clone(); $c.find("svg, [aria-hidden='true']").remove();
      items.push({ slug, name: clean($c.text()) });
    });
    return { ...pl, items };
  });
  const ref = lists[0];
  const refSlugs = ref.items.map((i) => i.slug);
  const refName = new Map(ref.items.map((i) => [i.slug, i.name]));

  /* /help/ itself lists every help page there is */
  const all = helpPages.map((p) => p.split("/")[1]);
  for (const s of all) if (!refSlugs.includes(s)) r.error(ref.page, `${ref.label}: no link to help/${s}/, which exists`);
  for (const s of refSlugs) if (!all.includes(s)) r.error(ref.page, `${ref.label}: a link to help/${s}/, which does not exist`);
  for (const s of new Set(refSlugs)) if (refSlugs.filter((x) => x === s).length > 1) r.error(ref.page, `${ref.label}: help/${s}/ is listed more than once`);

  for (const pl of lists.slice(1)) {
    if (!pl.items.length) { r.error(pl.page, `${pl.label}: no links to the help pages were found (did the markup change?)`); continue; }
    const slugs = pl.items.map((i) => i.slug);
    const missing = refSlugs.filter((s) => !slugs.includes(s));
    const extra = slugs.filter((s) => !refSlugs.includes(s));
    if (missing.length) r.error(pl.page, `${pl.label}: ${quoteList(missing.map((s) => refName.get(s)))} missing, though /help/ lists it`);
    if (extra.length) r.error(pl.page, `${pl.label}: a link to help/${extra.join("/, help/")}/, which /help/ does not list`);
    const common = refSlugs.filter((s) => slugs.includes(s));
    const mine = slugs.filter((s) => refSlugs.includes(s));
    if (!missing.length && !extra.length && common.join() !== mine.join()) {
      r.error(pl.page, `${pl.label}: not in the same order as /help/: ${quoteList(mine.map((s) => refName.get(s)))} instead of ${quoteList(common.map((s) => refName.get(s)))}`);
    }
    if (!pl.shortNames) for (const it of pl.items) {
      const want = refName.get(it.slug);
      if (want && it.name !== want) r.error(pl.page, `${pl.label}: help/${it.slug}/ is called "${it.name}", but /help/ calls it "${want}"`);
    }
  }

  /* "five ways I can help", "All five" */
  const n = refSlugs.length;
  for (const page of ["index.html", "help/index.html", "card/index.html", ...helpPages]) {
    if (!exists(page)) continue;
    const text = visibleText(page);
    for (const m of text.matchAll(new RegExp(`\\b${NUM} ways I can help\\b`, "gi"))) {
      if (toNumber(m[1]) !== n) r.error(page, `says "${m[0]}", but there are ${n} help pages`);
    }
    const $ = $of(page);
    $("a").each((_, a) => {
      if (target(page, $(a).attr("href")) !== "help/index.html") return;
      const m = clean($(a).text()).match(new RegExp(`^All ${NUM}\\b`, "i"));
      if (m && toNumber(m[1]) !== n) r.error(page, `the link "${m[0]}" to /help/ says ${m[1]}, but there are ${n} help pages`);
    });
  }
  r.note(`How I help: ${n} pages, checked on ${lists.length} lists.`);
}

/* ---------- 2. Lab ---------- */
const guides = (site.lab || []).filter((g) => !g.hidden);
if (guides.length) {
  /* "All 14 guides" */
  for (const page of ["index.html", "lab/index.html"]) {
    if (!exists(page)) continue;
    const $ = $of(page);
    $("a").each((_, a) => {
      const m = clean($(a).text()).match(new RegExp(`\\bAll ${NUM} guides\\b`, "i"));
      if (m && toNumber(m[1]) !== guides.length) r.error(page, `the link "${m[0]}" says ${m[1]}, but content.js lists ${guides.length} guides`);
    });
  }

  for (const g of guides) {
    const page = (g.href || "").replace(/^\//, "");
    if (!page.endsWith(".html") || !exists(page)) continue; /* a missing guide is reported by the site checks */
    const $ = $of(page);
    const text = visibleText(page);

    /* the same count in the content.js tag, the "Four ways to solve it" heading and the comparison table */
    const counts = [];
    for (const t of g.tags || []) { const m = String(t).match(/^(\d+) (solutions|algorithms|ways)$/i); if (m) counts.push({ n: Number(m[1]), where: `the tag "${t}" in content.js` }); }
    const ways = text.match(new RegExp(`\\b${NUM} ways to solve it\\b`, "i"));
    if (ways) counts.push({ n: toNumber(ways[1]), where: `"${ways[0]}" on the page` });
    const compared = text.match(new RegExp(`\\bAll ${NUM} compared\\b`, "i"));
    if (compared) counts.push({ n: toNumber(compared[1]), where: `"${compared[0]}" on the page` });
    /* the first table whose first column is "Algorithm" compares the solutions, one row each */
    if (counts.length) $("table").filter((_, tbl) => /^algorithms?$/i.test(clean($(tbl).find("thead th, tr:first-child th").first().text()))).first().each((_, tbl) => {
      const rows = $(tbl).find("tbody tr").length;
      if (rows) counts.push({ n: rows, where: `the comparison table on the page (${rows} rows)` });
    });
    if (new Set(counts.map((c) => c.n)).size > 1) r.error(page, `${g.title}: the number of solutions differs: ${counts.map((c) => `${c.where} says ${c.n}`).join("; ")}`);

    /* the problem links at the top of the guide are the ones in content.js. Only links to other sites count:
       the "Related in the Lab" line at the end of a guide reuses the aa-prob style for links between guides. */
    const want = (g.problems || []).map((p) => p.href);
    const have = $(".aa-prob a[href^='http']").map((_, a) => $(a).attr("href")).get();
    if (want.length || have.length) {
      const miss = want.filter((h) => !have.includes(h));
      const extra = have.filter((h) => !want.includes(h));
      if (miss.length) r.error(page, `${g.title}: content.js links to ${miss.join(", ")}, but the problem line at the top of the guide does not`);
      if (extra.length) r.error(page, `${g.title}: the problem line at the top of the guide links to ${extra.join(", ")}, which content.js does not list`);
    }
  }
  r.note(`Lab: ${guides.length} guides.`);
}

/* "14 case studies" everywhere matches the case studies in the casebook */
const HUB = "lab/system-design-casebook.html";
if (exists(HUB)) {
  const $ = $of(HUB);
  const cases = new Set($('[data-sheet^="c-"]').map((_, el) => $(el).attr("data-sheet")).get());
  const n = cases.size;
  if (n) {
    const re = new RegExp(`\\b${NUM} case studies\\b`, "gi");
    for (const page of pages) for (const m of visibleText(page).matchAll(re)) {
      if (toNumber(m[1]) !== n) r.error(page, `says "${m[0]}", but the casebook has ${n} case studies`);
    }
    (function walk(v, where) {
      if (typeof v === "string") { for (const m of v.matchAll(re)) if (toNumber(m[1]) !== n) r.error("content.js", `${where} says "${m[0]}", but the casebook has ${n} case studies`); }
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
      else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], where ? `${where}.${k}` : k);
    })(site, "");
    r.note(`Casebook: ${n} case studies.`);
  }
}

/* ---------- 3. About you ---------- */
const years = [];
const titles = [];
for (const page of pages) {
  const text = visibleText(page);
  for (const m of text.matchAll(new RegExp(`\\b${NUM}\\+? years of (?:building|backends?|java|experience|software|engineering)\\b`, "gi"))) years.push({ page, n: toNumber(m[1]), said: m[0] });
  /* "By Arman Ajabkhani, Senior Backend Engineer · Updated ..." */
  for (const m of text.matchAll(/\bBy Arman Ajabkhani, ([^·|.]+?)\s*(?:·|\||$)/g)) titles.push({ page, title: clean(m[1]), where: "the byline" });
  const $ = $of(page);
  $('script[type="application/ld+json"]').each((_, el) => {
    let data; try { data = JSON.parse($(el).html()); } catch { return; }
    (function walk(v) {
      if (Array.isArray(v)) return v.forEach(walk);
      if (!v || typeof v !== "object") return;
      if (v["@type"] === "Person" && v.name === "Arman Ajabkhani" && v.jobTitle) titles.push({ page, title: clean(v.jobTitle), where: "the structured data" });
      for (const k of Object.keys(v)) walk(v[k]);
    })(data);
  });
}
/* the number most pages use is the right one; the rest are reported */
function outliers(list, key) {
  const tally = new Map();
  for (const x of list) tally.set(x[key], (tally.get(x[key]) || 0) + 1);
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  return { value: top ? top[0] : null, off: top ? list.filter((x) => x[key] !== top[0]) : [] };
}
const y = outliers(years, "n");
for (const x of y.off) r.error(x.page, `says "${x.said}", but ${years.length - y.off.length} other places say ${y.value} years`);
const t = outliers(titles, "title");
for (const x of t.off) r.error(x.page, `${x.where} gives the job title "${x.title}", but ${titles.length - t.off.length} other places say "${t.value}"`);
if (years.length) r.note(`Years of experience: ${years.length} mentions, all ${y.off.length ? "but " + y.off.length + " " : ""}saying ${y.value}.`);
if (titles.length) r.note(`Job title: "${t.value}" in ${titles.length - t.off.length} of ${titles.length} bylines and structured data blocks.`);

if (exists("card/index.html")) {
  const text = visibleText("card/index.html");
  for (const rule of NOT_ON_CARD) { const m = text.match(rule.re); if (m) r.error("card/index.html", `mentions "${m[0]}": ${rule.why}`); }
}

/* ---------- 4. Dates ---------- */
const lastmod = new Map();
if (exists("sitemap.xml")) {
  for (const m of read("sitemap.xml").matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (m[1].match(/<loc>\s*([^<]+?)\s*<\/loc>/) || [])[1];
    const mod = (m[1].match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/) || [])[1];
    if (loc && mod && loc.startsWith(SITE_URL + "/")) lastmod.set(target("index.html", "/" + loc.slice(SITE_URL.length + 1)), mod);
  }
}
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
let dated = 0;
for (const page of pages) {
  const $ = $of(page);
  const $time = $(".byline time[datetime]").first();
  if (!$time.length) continue;
  dated++;
  const shown = $time.attr("datetime");
  const words = clean($time.text()).match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/);
  if (words) {
    const iso = `${words[3]}-${String(MONTHS.indexOf(words[2].toLowerCase()) + 1).padStart(2, "0")}-${words[1].padStart(2, "0")}`;
    if (iso !== shown) r.error(page, `the byline shows "${clean($time.text())}", but its datetime is ${shown}`);
  }
  $('script[type="application/ld+json"]').each((_, el) => {
    let data; try { data = JSON.parse($(el).html()); } catch { return; }
    const found = [];
    (function walk(v) { if (Array.isArray(v)) return v.forEach(walk); if (v && typeof v === "object") { if (v.dateModified) found.push(v.dateModified); Object.values(v).forEach(walk); } })(data);
    for (const d of found) if (String(d).slice(0, 10) !== shown) r.error(page, `the byline says updated ${shown}, but the structured data says dateModified ${d}`);
  });
  if (lastmod.has(page) && lastmod.get(page) !== shown) r.error(page, `the byline says updated ${shown}, but sitemap.xml says lastmod ${lastmod.get(page)}`);
  /* the date link previews show */
  const meta = $('meta[property="article:modified_time"]').attr("content");
  if (meta && meta.slice(0, 10) !== shown) r.error(page, `the byline says updated ${shown}, but <meta property="article:modified_time"> says ${meta}`);
}
if (dated) r.note(`Dates: ${dated} pages with an "Updated" byline.`);

r.finish();
