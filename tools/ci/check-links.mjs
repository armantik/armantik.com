/* Outside links still work: every link to another site, on every page and in content.js (hidden items too,
   so they work the day you show them). Runs on a schedule as well as on pull requests, because a link can
   break without anyone touching the site.
   Fails on: a page that is gone (404, 410), a site that no longer exists, or a server error that stays after
   a retry. Some sites (LinkedIn, sometimes Medium) refuse automated visitors; those are listed as "could not
   check" warnings, not failures. Open them by hand now and then. */
import { load } from "cheerio";
import { SITE_URL, Report, listFiles, read, loadSite } from "./lib.mjs";

const r = new Report("Outside links");
const TIMEOUT = 20000;
const PARALLEL = 6;
/* addresses that are not pages to visit: font servers the pages preconnect to, and examples */
const SKIP = [/^https:\/\/fonts\.(googleapis|gstatic)\.com\/?/, /^https?:\/\/(www\.)?example\.(com|org)\b/, /^https:\/\/link-to-/];
/* status codes that mean "this site does not let robots in", not "this page is gone" */
const REFUSED = new Set([401, 403, 405, 406, 429, 451, 999]);

/* collect: url → [where it is used] */
const links = new Map();
const use = (url, where) => {
  url = String(url || "").trim();
  if (!/^https?:\/\//i.test(url) || url.startsWith(SITE_URL + "/") || url === SITE_URL || SKIP.some((re) => re.test(url))) return;
  url = url.split("#")[0];
  if (!links.has(url)) links.set(url, new Set());
  links.get(url).add(where);
};
for (const page of listFiles([".html"])) {
  if (page.startsWith("writing/_template")) continue; /* placeholders */
  const $ = load(read(page));
  $("a[href], img[src], iframe[src], video[src], source[src]").each((_, el) => use($(el).attr("href") || $(el).attr("src"), page));
}
try {
  (function walk(v, where) {
    if (typeof v === "string") use(v, `content.js (${where})`);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], where ? `${where}.${k}` : k);
  })(loadSite(), "");
} catch (e) { r.error("content.js", `could not be loaded: ${e.message}`); }

const HEADERS = {
  "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 (armantik.com link check)",
  accept: "text/html,application/xhtml+xml,*/*;q=0.8",
  "accept-language": "en",
};
async function visit(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, { method, headers: HEADERS, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT) });
      if (res.body) await res.body.cancel().catch(() => {});
      /* some servers answer HEAD badly; ask again with GET before believing them */
      if (method === "HEAD" && res.status >= 400) continue;
      return { status: res.status, final: res.url };
    } catch (e) {
      if (method === "GET") return { error: (e.cause && (e.cause.code || e.cause.message)) || e.name || e.message };
    }
  }
}
async function check(url) {
  let res = await visit(url);
  /* a timeout or a server error is often temporary: wait and try once more */
  if (res.error || (res.status >= 500 && !REFUSED.has(res.status))) { await new Promise((ok) => setTimeout(ok, 3000)); res = await visit(url); }
  return res;
}

const urls = [...links.keys()].sort();
const results = new Map();
let next = 0;
await Promise.all(Array.from({ length: PARALLEL }, async () => { while (next < urls.length) { const u = urls[next++]; results.set(u, await check(u)); } }));

let ok = 0;
const cannot = [];
/* when most links fail to connect, the machine running the check has no network: say so once */
const offline = urls.filter((u) => results.get(u).error).length;
if (urls.length >= 5 && offline > urls.length / 2) {
  r.warn("", `${offline} of ${urls.length} outside links could not be reached at all, so this machine seems to have no network; nothing was checked`);
  r.finish();
  process.exit();
}
for (const url of urls) {
  const res = results.get(url);
  const where = [...links.get(url)];
  const file = where[0].replace(/ \(.*$/, "");
  const also = where.length > 1 ? ` (also on ${where.length - 1} more)` : "";
  if (res.error) {
    if (/ENOTFOUND|EAI_AGAIN|ERR_NAME|getaddrinfo/i.test(res.error)) r.error(file, `links to ${url}, but that site does not exist any more (${res.error})${also}`);
    else { r.warn(file, `could not check ${url}: ${res.error}${also}`); cannot.push(url); }
  } else if (res.status === 404 || res.status === 410) r.error(file, `links to ${url}, which is gone (${res.status})${also}`);
  else if (REFUSED.has(res.status)) { r.warn(file, `could not check ${url}: the site refuses automated visitors (${res.status}); open it by hand${also}`); cannot.push(url); }
  else if (res.status >= 500) r.error(file, `links to ${url}, which answers with a server error (${res.status}) twice${also}`);
  else if (res.status >= 400) r.error(file, `links to ${url}, which answers ${res.status}${also}`);
  else ok++;
}
r.note(`Checked ${urls.length} outside links: ${ok} work, ${cannot.length} could not be checked.`);
r.finish();
