/* Spelling of everything a visitor reads: the text of every page (not code), titles and descriptions, alt
   and aria-label text, the strings in content.js and the Java guide's questions and answers.
   1. Unknown words: checked against American English plus dictionaries of software, company and
      language names. Names and terms the dictionaries do not know go in words.txt, one per line.
   2. One spelling per name: "GitHub" on one page and "Github" on another is reported, because the same name
      should look the same everywhere. All capitals and all lowercase forms are not compared. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "cheerio";
import { spellCheckDocument } from "cspell-lib";
import { Report, listFiles, read, exists, loadSite, loadGuide, GUIDE_DATA } from "./lib.mjs";

const r = new Report("Spelling");
const here = path.dirname(fileURLToPath(import.meta.url));
const WORDS = fs.readFileSync(path.join(here, "words.txt"), "utf8").split("\n").map((w) => w.replace(/#.*/, "").trim()).filter(Boolean);

const settings = {
  language: "en",
  dictionaries: ["en_us", "softwareTerms", "companies", "fullstack", "java", "golang", "python", "rust", "kotlin", "scala",
    "typescript", "node", "npm", "k8s", "aws", "docker", "sql", "data-science", "google", "css", "html", "bash", "filetypes", "cryptocurrencies"],
  words: WORDS,
  minWordLength: 4,
  allowCompoundWords: false,
  ignoreRegExpList: [
    "/https?:\\/\\/\\S+/g",          /* addresses */
    "/\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+/g", /* email-like text */
    "/`[^`]*`/g",                    /* `code` in content.js and the Java guide */
    "/\\b[0-9a-f]{7,}\\b/gi",        /* hashes */
    "/\\b[a-z]*\\d[a-z\\d]*\\b/gi",     /* codes that mix letters and digits, like the short code zn9edcu */
  ],
};

/* the text of a page a visitor reads, one line per text node so words from neighbouring elements stay apart */
const SKIP = "script, style, pre, code, kbd, samp, svg, template, noscript, textarea, [translate='no'], [lang]:not([lang^='en']):not(html)";
function pageText(page) {
  const $ = load(read(page));
  const lines = [$("title").first().text()];
  $('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]').each((_, el) => lines.push($(el).attr("content")));
  $("[alt], [title], [aria-label], [placeholder]").each((_, el) => { for (const a of ["alt", "title", "aria-label", "placeholder"]) if ($(el).attr(a)) lines.push($(el).attr(a)); });
  $(SKIP).remove();
  (function walk(node) { for (const c of node.children || []) { if (c.type === "text") lines.push(c.data); else walk(c); } })($("body")[0] || $.root()[0]);
  return lines.map((s) => String(s || "").replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

/* every string in an object, except addresses and the scrambled contact bytes */
function strings(v, skipKeys = /^(href|url|src|image|emailBytes|id|level|group|yt|thumb|post)$/) {
  const out = [];
  (function walk(x, key) {
    if (typeof x === "string") { if (!skipKeys.test(key || "")) out.push(x); }
    else if (Array.isArray(x)) x.forEach((y) => walk(y, key));
    else if (x && typeof x === "object") for (const k of Object.keys(x)) walk(x[k], k);
  })(v, "");
  return out.join("\n");
}

/* curly apostrophes become straight ones, and "Kleppmann's" is checked as "Kleppmann" */
const tidy = (t) => t.replace(/[\u2018\u2019]/g, "'").replace(/(\w)'s\b/g, "$1");
const sources = listFiles([".html"]).map((p) => ({ file: p, text: pageText(p) }));
try { sources.push({ file: "content.js", text: strings(loadSite()) }); } catch (e) { r.error("content.js", `could not be loaded: ${e.message}`); }
/* the guide's examples are code, so only its prose is checked */
if (exists(GUIDE_DATA)) try { sources.push({ file: GUIDE_DATA, text: strings(loadGuide().map(({ examples, ...rest }) => rest), /^(id|level)$/) }); } catch (e) { r.error(GUIDE_DATA, `could not be loaded: ${e.message}`); }

/* 1. unknown words */
let words = 0;
const forms = new Map(); /* lowercased word → Map(spelling → { count, file }) */
for (const source of sources) {
  const file = source.file, text = tidy(source.text);
  const result = await spellCheckDocument({ uri: "file:///" + file.replace(/\W/g, "_") + ".txt", text, languageId: "plaintext", locale: "en" },
    { generateSuggestions: true, numSuggestions: 3, noConfigSearch: true }, settings);
  const unknown = new Map();
  for (const issue of result.issues) {
    const w = issue.text;
    if (!unknown.has(w)) {
      const at = issue.offset, line = text.slice(text.lastIndexOf("\n", at) + 1, (text.indexOf("\n", at) + 1 || text.length + 1) - 1);
      const i = line.indexOf(w), ctx = line.slice(Math.max(0, i - 30), i + w.length + 30).trim();
      const sugg = (issue.suggestions || []).slice(0, 3).map((s) => (typeof s === "string" ? s : s.word));
      unknown.set(w, { count: 0, ctx, sugg });
    }
    unknown.get(w).count++;
  }
  for (const [w, u] of unknown) r.error(file, `"${w}" is not a known word${u.sugg.length ? ` (did you mean ${u.sugg.map((s) => `"${s}"`).join(", ")}?)` : ""}: …${u.ctx}…${u.count > 1 ? ` (${u.count} times)` : ""}. If it is right, add it to tools/ci/words.txt`);

  /* collect spellings of names for 2 */
  for (const m of text.replace(/`[^`]*`/g, " ").matchAll(/\b[A-Za-z][A-Za-z0-9]*[A-Za-z]\b/g)) {
    words++;
    const w = m[0];
    const key = w.toLowerCase();
    if (!forms.has(key)) forms.set(key, new Map());
    const f = forms.get(key);
    if (!f.has(w)) f.set(w, { count: 0, file });
    f.get(w).count++;
  }
}

/* 2. one spelling per name: a name written with inner capitals somewhere (GitHub, LinkedIn, LangGraph) must not
   also appear with just a first capital (Github). All capitals (SQL keywords like SELECT) and all lowercase
   (package names, the link labels, "hotspot" as a plain word) are left alone. */
const DIFFERENT_WORDS = new Set(["react"]); /* ReAct (the agent pattern) and React (the library) are both right */
for (const [key, f] of forms) {
  if (DIFFERENT_WORDS.has(key)) continue;
  /* "UPDATEs" and "POSTs" are plurals of all-capital words */
  const mixed = [...f.entries()].filter(([w]) => /[A-Z]/.test(w.slice(1)) && /[a-z]/.test(w) && !/^[A-Z]+s$/.test(w));
  const capital = [...f.entries()].filter(([w]) => /^[A-Z][a-z0-9]+$/.test(w));
  if (!mixed.length) continue;
  const main = mixed.sort((a, b) => b[1].count - a[1].count)[0];
  /* "pgJDBC" and "PgJDBC" differ only by a capital at the start of a sentence */
  const shape = (w) => w[0].toLowerCase() + w.slice(1);
  for (const [w, info] of [...capital, ...mixed.filter(([w]) => shape(w) !== shape(main[0]))]) {
    r.error(info.file, `"${w}" is written "${main[0]}" elsewhere on the site (${main[1].count} times against ${info.count}); pick one`);
  }
}

r.note(`Checked ${sources.length} sources, about ${words.toLocaleString("en")} words, against ${WORDS.length} words in words.txt.`);
r.finish();
