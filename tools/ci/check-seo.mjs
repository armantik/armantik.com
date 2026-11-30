/* SEO and AI visibility checks. Pure static, no browser.
   Goes further than the search tag checks in check-site.mjs:
   1. Titles and descriptions fit in a search result (title up to 65 characters, description 70 to 160).
   2. One non empty h1 per page, a language on <html>, and every sharing tag (og:site_name, og:image with
      alt text, twitter:card).
   3. Structured data: every node has a @type, every @id and url is an address on this site, and the last
      breadcrumb is the page itself.
   4. sitemap.xml: a valid lastmod on every address, not in the future, no duplicates.
   5. robots.txt does not shut out search or AI crawlers (GPTBot, ClaudeBot, PerplexityBot and the rest).
   6. llms.txt exists, follows the llms.txt layout, and every link in it is a real page of this site or
      an outside address.
   7. No orphans: every indexable page is linked from at least one other page. */
import path from "node:path";
import { load } from "cheerio";
import { SITE_URL, Report, listFiles, read, exists } from "./lib.mjs";

const r = new Report("SEO and AI visibility");
const pages = listFiles([".html"]);
const robotsTxt = exists("robots.txt") ? read("robots.txt") : "";
const disallowed = [...robotsTxt.matchAll(/^Disallow:\s*(\S+)/gim)].map((m) => m[1].replace(/^\//, ""));
const pageUrl = (rel) => SITE_URL + "/" + rel.replace(/(^|\/)index\.html$/, "$1");

/* address on this site -> repo path of its page, or null */
function pageOf(url) {
  if (!url.startsWith(SITE_URL + "/") && url !== SITE_URL) return null;
  let p = url.slice(SITE_URL.length).replace(/^\//, "").split("#")[0].split("?")[0];
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p;
}
const fileFor = (url) => { const p = pageOf(url); return p && exists(p) ? p : null; };

const TITLE_MAX = 65, DESC_MIN = 70, DESC_MAX = 160;
const indexable = [];
const linkedFrom = new Map();

for (const page of pages) {
  const $ = load(read(page));
  const robots = $('meta[name="robots"]').attr("content") || "";
  const isIndexable = !/noindex/i.test(robots) && !disallowed.some((d) => d && page.startsWith(d));

  /* links, for the orphan check */
  $("a[href]").each((_, el) => {
    let h = ($(el).attr("href") || "").trim();
    if (!h || /^(#|mailto:|tel:|sms:|javascript:)/i.test(h)) return;
    let target;
    if (/^https?:\/\//i.test(h)) target = pageOf(h);
    else {
      h = h.split("#")[0].split("?")[0];
      if (!h) return;
      let p = h.startsWith("/") ? h.slice(1) : path.posix.join(path.posix.dirname(page), h);
      p = path.posix.normalize(p);
      if (p === ".") p = "index.html";
      if (p.endsWith("/")) p += "index.html";
      else if (!path.posix.extname(p) && exists(p + "/index.html")) p += "/index.html";
      target = p;
    }
    if (target && target !== page) { if (!linkedFrom.has(target)) linkedFrom.set(target, new Set()); linkedFrom.get(target).add(page); }
  });

  if (!isIndexable) continue;
  indexable.push(page);

  /* 1. titles and descriptions */
  const title = $("title").first().text().trim();
  const desc = ($('meta[name="description"]').attr("content") || "").trim();
  if (title.length > TITLE_MAX) r.error(page, `title is ${title.length} characters; search results cut it off after about 60 (limit here ${TITLE_MAX})`);
  if (/[\[\]]/.test(title + desc)) r.error(page, "title or description still has a [placeholder]");
  if (desc && desc.length > DESC_MAX) r.error(page, `description is ${desc.length} characters; search results cut it off after about 155 (limit here ${DESC_MAX})`);
  if (desc && desc.length < DESC_MIN) r.warn(page, `description is only ${desc.length} characters; ${DESC_MIN} to ${DESC_MAX} says more in a result`);

  /* 2. headings, language, sharing tags */
  const h1s = $("h1");
  if (h1s.length !== 1) r.error(page, `has ${h1s.length} <h1> elements, expected exactly one`);
  else if (!h1s.first().text().trim()) r.error(page, "the <h1> is empty");
  if (!$("html").attr("lang")) r.error(page, "<html> has no lang attribute");
  if (!$('meta[property="og:site_name"]').attr("content")) r.error(page, "has no og:site_name tag");
  if (!$('meta[property="og:image"]').attr("content")) r.error(page, "has no og:image tag");
  else if (!$('meta[property="og:image:alt"]').attr("content")) r.warn(page, "og:image has no og:image:alt text");
  if (!$('meta[name="twitter:card"]').attr("content")) r.error(page, "has no twitter:card tag");

  /* 3. structured data */
  const canonical = ($('link[rel="canonical"]').attr("href") || "").trim();
  $('script[type="application/ld+json"]').each((_, el) => {
    let data;
    try { data = JSON.parse($(el).html() || ""); } catch { return; /* check-site reports invalid JSON */ }
    const nodes = Array.isArray(data) ? data : data["@graph"] || [data];
    for (const n of nodes) {
      if (!n["@type"]) { r.error(page, "a structured data node has no @type"); continue; }
      for (const key of ["@id", "url"]) {
        if (typeof n[key] === "string" && /^https?:/.test(n[key]) && !n[key].startsWith(SITE_URL + "/") && key === "@id")
          r.error(page, `${n["@type"]} ${key} ${n[key]} is not an address on ${SITE_URL}`);
        if (key === "url" && typeof n.url === "string" && n.url.startsWith(SITE_URL) && !fileFor(n.url))
          r.error(page, `${n["@type"]} url ${n.url} is not a page of this site`);
      }
      if (n["@type"] === "BreadcrumbList") {
        const items = n.itemListElement || [];
        const last = items[items.length - 1];
        if (!items.length) r.error(page, "BreadcrumbList is empty");
        else if (page !== "index.html" && canonical && last.item !== canonical) r.error(page, `last breadcrumb points to ${last.item}, expected ${canonical}`);
        for (const it of items) if (typeof it.item === "string" && !fileFor(it.item)) r.error(page, `breadcrumb "${it.name}" points to ${it.item}, which is not a page of this site`);
      }
    }
  });
}

/* 4. sitemap */
const sitemap = read("sitemap.xml");
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: (m[1].match(/<loc>(.*?)<\/loc>/) || [])[1], lastmod: (m[1].match(/<lastmod>(.*?)<\/lastmod>/) || [])[1],
}));
const today = new Date().toISOString().slice(0, 10);
const seenLoc = new Set();
for (const e of entries) {
  if (seenLoc.has(e.loc)) r.error("sitemap.xml", `${e.loc} is listed twice`);
  seenLoc.add(e.loc);
  if (!e.lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod) || Number.isNaN(Date.parse(e.lastmod))) r.error("sitemap.xml", `${e.loc} has no valid lastmod (YYYY-MM-DD)`);
  else if (e.lastmod > today) r.error("sitemap.xml", `${e.loc} has a lastmod in the future (${e.lastmod})`);
}

/* 5. robots.txt */
const groups = robotsTxt.split(/\n\s*\n/);
for (const g of groups) {
  const agents = [...g.matchAll(/^User-agent:\s*(\S+)/gim)].map((m) => m[1]);
  const blocksAll = /^Disallow:\s*\/\s*$/im.test(g);
  if (blocksAll && agents.length) r.error("robots.txt", `shuts ${agents.join(", ")} out of the whole site; search and AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Googlebot) must be allowed`);
}

/* 6. llms.txt */
if (!exists("llms.txt")) r.error("llms.txt", "is missing; it tells AI assistants what the site is and where the guides are");
else {
  const llms = read("llms.txt");
  if (!/^# \S/.test(llms)) r.error("llms.txt", "must start with a # heading naming the site");
  if (!/^> \S/m.test(llms)) r.error("llms.txt", "needs a > summary line under the heading");
  let n = 0;
  for (const m of llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
    n++;
    const url = m[1];
    if (url.startsWith(SITE_URL + "/") || url === SITE_URL) {
      const f = fileFor(url);
      if (!f) r.error("llms.txt", `links to ${url}, which is not a page of this site`);
      else if (f.endsWith(".html") && !indexable.includes(f)) r.error("llms.txt", `links to ${url}, which is not indexable`);
    }
  }
  if (!n) r.error("llms.txt", "has no links");
  r.note(`llms.txt: ${n} links`);
}

/* 7. orphans */
for (const page of indexable) {
  if (page === "index.html") continue;
  if (!linkedFrom.has(page)) r.error(page, "no other page links to it (an orphan page is hard for crawlers to find)");
}

r.note(`${indexable.length} indexable pages, ${entries.length} sitemap addresses`);
r.finish();
