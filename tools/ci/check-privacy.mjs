/* Privacy and security: what the privacy page promises, checked on every page.
   1. Nothing loads from another site: no font, script, stylesheet, image, video or frame from outside
      armantik.com in any page or stylesheet, and no mention of Google Fonts in any page, stylesheet or script.
      Links people click (<a href>) are their own choice and are not counted.
   2. Every page carries the security policy (the Content-Security-Policy tag) before anything that loads
      or runs, and the policy lets the browser load from this site only.
   3. Whatever the site saves in a visitor's browser (local storage) is named on the privacy page, and no
      script sets a cookie.
   4. In a real browser, page by page: no request leaves the site and the security policy blocks nothing.
   See "Fonts and the security tag" in README.md. */
import { load } from "cheerio";
import { chromium } from "playwright";
import { SITE_URL, Report, listFiles, read, exists, startStaticServer } from "./lib.mjs";

/* Other sites a page may load from. Only the visit counter's two hosts, which the privacy page names; otherwise
   everything loads from armantik.com. To allow one (an embedded video, say): add its host here, for example "www.youtube-nocookie.com",
   add it to the security tag of the pages that need it, and name it on the privacy page. */
const OUTSIDE_SITES = [
  "static.cloudflareinsights.com", "cloudflareinsights.com", /* Cloudflare Web Analytics, see assets/analytics.js */
  "www.youtube-nocookie.com", /* YouTube videos: the casebook's IV.11, AI Engineering Patterns and the Java concurrent collections post (assets/yt.js); loaded only after the visitor presses play */
];

const PRIVACY_PAGE = "privacy/index.html";
const OWN_HOSTS = new Set([new URL(SITE_URL).host, "www." + new URL(SITE_URL).host]);
const FONT_HOSTS = /fonts\.(googleapis|gstatic)\.com/i;

const r = new Report("Privacy and security");
const pages = listFiles([".html"]);
const sheets = listFiles([".css"]);
/* the site's own scripts; lab/data/ holds guide text (code samples as words), not code that runs */
const scripts = listFiles([".js"]).filter((f) => !f.startsWith("tools/") && !f.startsWith("lab/data/"));

/* the host a URL would contact, or null when it stays on this site (or is on the allowed list) */
function outsideHost(url) {
  const u = String(url || "").trim();
  if (!/^(https?:)?\/\//i.test(u)) return null;
  let host;
  try { host = new URL(u.startsWith("//") ? "https:" + u : u).host.toLowerCase(); } catch { return null; }
  return OWN_HOSTS.has(host) || OUTSIDE_SITES.includes(host) ? null : host;
}
/* every url(...) and @import in a piece of CSS */
function cssUrls(css) {
  const out = [];
  for (const m of String(css || "").matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)|@import\s+["']([^"']+)["']/gi)) out.push(m[1] || m[2]);
  return out;
}

/* ---------- 1. nothing loads from another site ---------- */
/* <link rel> values that only describe the page and never make the browser fetch anything */
const QUIET_RELS = new Set(["canonical", "alternate", "author", "license", "me", "next", "prev"]);
const inlineScripts = new Map(); /* page -> the code of its inline scripts, for step 3 */
let loadCount = 0;

for (const page of pages) {
  const html = read(page);
  const $ = load(html);
  const loads = []; /* [what, url] */
  $("link[href]").each((_, el) => {
    const rels = ($(el).attr("rel") || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (rels.length && rels.every((x) => QUIET_RELS.has(x))) return;
    loads.push([`<link rel="${rels.join(" ")}">`, $(el).attr("href")]);
  });
  for (const [sel, attr] of [["script", "src"], ["img", "src"], ["source", "src"], ["video", "src"], ["video", "poster"], ["audio", "src"],
    ["track", "src"], ["iframe", "src"], ["embed", "src"], ["object", "data"], ["input", "src"], ["image", "href"], ["image", "xlink:href"],
    ["use", "href"], ["use", "xlink:href"], ["form", "action"]]) {
    $(sel).each((_, el) => { const v = $(el).attr(attr); if (v) loads.push([`<${sel} ${attr}>`, v]); });
  }
  $("img[srcset], source[srcset]").each((_, el) => $(el).attr("srcset").split(",").forEach((s) => loads.push(["srcset", s.trim().split(/\s+/)[0]])));
  $("style").each((_, el) => cssUrls($(el).html()).forEach((u) => loads.push(["a <style> block", u])));
  $("[style]").each((_, el) => cssUrls($(el).attr("style")).forEach((u) => loads.push(["a style attribute", u])));
  loadCount += loads.length;
  const seen = new Set();
  for (const [what, url] of loads) {
    const host = outsideHost(url);
    if (!host || seen.has(what + host)) continue;
    seen.add(what + host);
    r.error(page, FONT_HOSTS.test(host)
      ? `loads fonts from Google (${host}). Link the font file in assets/fonts/ instead, as a page of the same kind does (README, "Fonts and the security tag")`
      : `loads from another site: ${what} points to ${host}. Keep a copy on this site, or allow the site on purpose (OUTSIDE_SITES in tools/ci/check-privacy.mjs, and name it on the privacy page)`);
  }
  if (FONT_HOSTS.test(html) && ![...seen].some((k) => FONT_HOSTS.test(k))) r.error(page, "mentions Google Fonts (fonts.googleapis.com or fonts.gstatic.com); fonts are served from assets/fonts/");

  const code = [];
  $("script:not([src])").each((_, el) => {
    const type = ($(el).attr("type") || "").toLowerCase();
    if (!type || /javascript|module/.test(type)) code.push($(el).html() || "");
  });
  inlineScripts.set(page, code.join("\n"));
}
for (const f of sheets) {
  for (const url of cssUrls(read(f))) {
    loadCount++;
    const host = outsideHost(url);
    if (host) r.error(f, `loads from another site (${host}); keep a copy on this site`);
  }
}
for (const f of scripts) if (FONT_HOSTS.test(read(f))) r.error(f, "mentions Google Fonts (fonts.googleapis.com or fonts.gstatic.com); fonts are served from assets/fonts/");

/* ---------- 2. the security policy on every page ---------- */
const NEEDED = { "default-src": "'self'", "object-src": "'none'", "base-uri": "'self'", "form-action": "'self'" };
const PLAIN_SOURCES = new Set(["'self'", "'none'", "'unsafe-inline'"]);
const allowedSource = (s) => PLAIN_SOURCES.has(s) || OUTSIDE_SITES.some((h) => s === "https://" + h);

for (const page of pages) {
  const html = read(page);
  const $ = load(html);
  const tags = $("meta[http-equiv]").filter((_, el) => ($(el).attr("http-equiv") || "").toLowerCase() === "content-security-policy");
  if (!tags.length) { r.error(page, 'has no security policy. Copy the <meta http-equiv="Content-Security-Policy"> tag from a page of the same kind and put it right after <meta charset>'); continue; }
  if (tags.length > 1) r.error(page, "has more than one security policy tag; keep one");
  if (!tags.first().closest("head").length) r.error(page, "has its security policy outside <head>, where browsers ignore it");
  const order = $("script, link, style, meta[http-equiv]").toArray(); /* in the order they appear in the page */
  const at = order.indexOf(tags.get(0));
  const first = order.findIndex((el) => /^(script|link|style)$/.test(el.tagName));
  if (first >= 0 && at > first) r.error(page,"has a script, stylesheet or link before the security policy tag; the policy only covers what comes after it, so move it right after <meta charset>");

  const policy = new Map();
  for (const part of (tags.first().attr("content") || "").split(";")) {
    const [name, ...sources] = part.trim().split(/\s+/).filter(Boolean);
    if (name) policy.set(name.toLowerCase(), sources);
  }
  for (const [name, want] of Object.entries(NEEDED)) {
    const got = (policy.get(name) || []).join(" ");
    if (got !== want) r.error(page, `security policy should say ${name} ${want}${got ? `, it says ${name} ${got}` : ", it does not mention " + name}`);
  }
  for (const [name, sources] of policy) {
    for (const s of sources) {
      if (!allowedSource(s)) r.error(page, `security policy lets ${name} load from ${s}. The site loads only from itself; to allow another site on purpose, see OUTSIDE_SITES in tools/ci/check-privacy.mjs`);
    }
  }
}

/* ---------- 3. what the site saves in the browser is named on the privacy page; no cookies ---------- */
const privacyText = exists(PRIVACY_PAGE) ? load(read(PRIVACY_PAGE))("body").text() : null;
if (privacyText === null) r.error(PRIVACY_PAGE, "is missing; the footer of every page links to it");
const saved = new Map(); /* key -> first file that uses it */
const sources = [...scripts.map((f) => [f, read(f)]), ...inlineScripts];
for (const [file, code] of sources) {
  if (/document\.cookie\s*=[^=]/.test(code)) r.error(file, "sets a cookie, but the privacy page says the site uses none");
  for (const m of code.matchAll(/\b(?:local|session)Storage\s*(?:\.\s*(?:getItem|setItem|removeItem)\s*\(\s*([^,)]+?)\s*[,)]|\[\s*([^\]]+?)\s*\])/g)) {
    const arg = (m[1] || m[2]).trim();
    let key = (arg.match(/^(["'`])([^"'`$]+)\1$/) || [])[2];
    if (!key && /^[A-Za-z_$][\w$]*$/.test(arg)) key = (code.match(new RegExp("\\b(?:var|let|const)\\s+" + arg.replace(/\$/g, "\\$") + "\\s*=\\s*([\"'])([^\"']+)\\1")) || [])[2];
    if (!key) r.warn(file, `saves something in the visitor's browser under a name this check cannot read (${arg}); make sure the privacy page names it`);
    else if (!saved.has(key)) saved.set(key, file);
  }
}
if (privacyText !== null) {
  for (const [key, file] of saved) {
    if (!privacyText.includes(key)) r.error(file, `saves "${key}" in the visitor's browser, but the privacy page does not name it. Add it to the list under "When you visit the site" in ${PRIVACY_PAGE}`);
  }
}

/* every outside site the pages may contact is named on the privacy page */
if (privacyText !== null) {
  for (const host of OUTSIDE_SITES) {
    if (!privacyText.includes(host)) r.error(PRIVACY_PAGE, `does not name ${host}, which pages are allowed to contact (OUTSIDE_SITES in tools/ci/check-privacy.mjs). Name it under "When you visit the site"`);
  }
}

/* ---------- 4. in a real browser: no request leaves the site, the policy blocks nothing ---------- */
const server = await startStaticServer();
const BASE = server.base;
const browser = await chromium.launch();
let opened = 0;
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  for (const page of pages) {
    const tab = await context.newPage();
    const problems = new Set();
    await tab.exposeFunction("__policyBlocked", (v) => {
      const what = /^(inline|eval)$/.test(v.uri) ? `${v.uri} code` : /^(data|blob)$/.test(v.uri) ? `a ${v.uri}: address` : String(v.uri || "something").replace(BASE, "");
      problems.add(`the security policy blocked ${what} (${v.directive}). If the page needs it, change the page so it loads from this site, or widen the tag on that page on purpose`);
    });
    await tab.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => window.__policyBlocked({ uri: e.blockedURI, directive: e.effectiveDirective }));
    });
    await tab.route((url) => !url.href.startsWith(BASE), (route) => {
      const u = new URL(route.request().url());
      if (OUTSIDE_SITES.includes(u.host.toLowerCase())) return route.abort(); /* allowed on purpose; nothing is sent in this test */
      if (/^https?:$/.test(u.protocol)) problems.add(`asks ${u.host} for a ${route.request().resourceType()} when it opens; visitors' browsers should only contact this site`);
      return route.abort();
    });
    try {
      await tab.goto(BASE + page, { waitUntil: "load", timeout: 30000 });
      await tab.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)).catch(() => {});
      await tab.waitForTimeout(300);
      opened++;
    } catch (e) { problems.add(`page did not load: ${e.message.split("\n")[0]}`); }
    for (const p of problems) r.error(page, p);
    await tab.close();
  }
  await context.close();
} finally {
  await browser.close();
  await server.close();
}

r.note(`Checked ${pages.length} pages and ${sheets.length} stylesheets (${loadCount} things they load) and ${scripts.length} scripts; ${saved.size} name${saved.size === 1 ? "" : "s"} saved in the browser (${[...saved.keys()].join(", ") || "none"}).`);
r.note(`Opened ${opened} pages in a browser.`);
r.finish();
