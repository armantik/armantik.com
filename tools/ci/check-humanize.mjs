/* Humanize check: the text people read stays free of British spelling and of the obvious AI writing patterns,
   and a humanized rewrite keeps every fact of the text it replaced. The rules are in humanize-rules.mjs.

   node check-humanize.mjs                        every page, content.js and the Java guide's prose
   node check-humanize.mjs --base origin/main     also compares each page changed since that commit with its old
                                                  version (numbers, names, code, links, paragraphs, headings);
                                                  the workflow does this on pull requests whose branch name
                                                  contains "humaniz"
   node check-humanize.mjs --text post.txt [--before draft.txt]
                                                  a LinkedIn or X post: the same rules, dashes too, and the
                                                  fact comparison when the draft is given

   A real exception (a page that discusses a phrase, a quote) goes in humanize-allow.txt, one line per file and
   rule, with the reason after a #. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Report, ROOT, listFiles, read, exists, loadSite, loadGuide, GUIDE_DATA, dashInProse } from "./lib.mjs";
import { britishSpellings, aiPatterns, quotedCode, pageUnits, textUnits, compareUnits } from "./humanize-rules.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const base = opt("--base"), textFile = opt("--text"), beforeFile = opt("--before");

const r = new Report(textFile ? "Humanize check (post)" : "Humanize check");

/* humanize-allow.txt: "file rule-id  # reason" */
const allowPath = path.join(here, "humanize-allow.txt");
const allow = new Map(); /* "file rule" → { line, used } */
if (fs.existsSync(allowPath)) {
  fs.readFileSync(allowPath, "utf8").split("\n").forEach((raw, i) => {
    const [body, ...why] = raw.split("#");
    const parts = body.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    if (parts.length !== 2) return r.error("tools/ci/humanize-allow.txt", `line ${i + 1} should be "file rule-id  # reason": ${raw.trim()}`);
    if (!why.join("#").trim()) r.error("tools/ci/humanize-allow.txt", `line ${i + 1} has no reason after a #: ${raw.trim()}`);
    allow.set(parts.join(" "), { line: i + 1, used: false });
  });
}
const allowed = (file, id) => { const a = allow.get(`${file} ${id}`); if (a) a.used = true; return !!a; };

/* findings are grouped per file and rule, so a page with three "crucial" shows one line */
const found = new Map(); /* file → Map(id → { why, words: Map, snippets: [] }) */
function hit(file, id, why, word, snippet) {
  if (allowed(file, id)) return;
  if (!found.has(file)) found.set(file, new Map());
  const f = found.get(file);
  if (!f.has(id)) f.set(id, { why, count: 0, words: new Set(), snippets: [] });
  const h = f.get(id);
  h.count++;
  h.words.add(word);
  if (h.snippets.length < 2 && !h.snippets.includes(snippet)) h.snippets.push(snippet);
}
function checkText(file, text, kind = "prose", code = new Set()) {
  if (!text) return;
  for (const b of britishSpellings(text)) hit(file, `british:${b.word.toLowerCase()}`, `British spelling, write "${b.american}"`, b.word, b.snippet);
  for (const a of aiPatterns(text, kind)) hit(file, a.id, a.why, a.word, a.snippet);
  for (const q of quotedCode(text, code)) hit(file, "quoted-code", "code in quotes, put it in <code> without the quotes", q.word, q.snippet);
}
function flush() {
  for (const [file, ids] of found) for (const [id, h] of ids) {
    const words = [...h.words].slice(0, 4).map((w) => `"${w}"`).join(", ");
    r.error(file, `${words}${h.count > 1 ? ` (${h.count} times)` : ""}: ${h.why}. …${h.snippets.join("… / …")}… [${id}]`);
  }
}

/* every string of an object except addresses, ids and code examples; `code` becomes CODE */
function strings(v, skipKeys) {
  const out = [];
  (function walk(x, key) {
    if (typeof x === "string") { if (!skipKeys.test(key || "")) out.push(x.replace(/`[^`]*`/g, " CODE ")); }
    else if (Array.isArray(x)) x.forEach((y) => walk(y, key));
    else if (x && typeof x === "object") for (const k of Object.keys(x)) walk(x[k], k);
  })(v, "");
  return out;
}

if (textFile) {
  /* a post */
  const after = textUnits(fs.readFileSync(textFile, "utf8"));
  const name = path.basename(textFile);
  for (const u of after.units) {
    checkText(name, u.text, "prose", after.code);
    const dash = dashInProse(u.text);
    if (dash) hit(name, "dash", "dash used as punctuation, use a comma, a colon or \"to\"", "dash", dash);
  }
  flush();
  if (beforeFile) {
    const { errors, warnings } = compareUnits(textUnits(fs.readFileSync(beforeFile, "utf8")), after);
    errors.forEach((e) => r.error(name, `${e.message} [${e.id}]`));
    warnings.forEach((w) => r.warn(name, `${w.message} [${w.id}]`));
  }
  r.note(`Checked ${after.units.length} paragraphs${beforeFile ? ` against ${path.basename(beforeFile)}` : ""}.`);
} else {
  /* the site */
  const robots = exists("robots.txt") ? read("robots.txt") : "";
  const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)/gim)].map((m) => m[1].replace(/^\//, "")).filter(Boolean);
  const pages = listFiles([".html"]).filter((p) => !disallowed.some((d) => p.startsWith(d)));
  let units = 0;
  for (const page of pages) {
    const { units: us, meta, alt, code } = pageUnits(read(page));
    units += us.length;
    for (const u of us) if (u.kind !== "pre") checkText(page, u.text, u.kind, code);
    checkText(page, meta.title, "heading");
    checkText(page, meta.description);
    alt.forEach((a) => checkText(page, a));
  }
  let strCount = 0;
  try { const s = strings(loadSite(), /^(href|url|src|image|emailBytes|id|level|group)$/); strCount += s.length; s.forEach((t) => checkText("content.js", t)); }
  catch (e) { r.error("content.js", `could not be loaded: ${e.message}`); }
  if (exists(GUIDE_DATA)) {
    try { const s = strings(loadGuide().map(({ examples, ...rest }) => rest), /^(id|level)$/); strCount += s.length; s.forEach((t) => checkText(GUIDE_DATA, t)); }
    catch (e) { r.error(GUIDE_DATA, `could not be loaded: ${e.message}`); }
  }
  /* a British word must not be let through the spelling check either */
  const words = fs.readFileSync(path.join(here, "words.txt"), "utf8").split("\n").map((w) => w.replace(/#.*/, "").trim()).filter(Boolean);
  for (const w of words) for (const b of britishSpellings(w)) r.error("tools/ci/words.txt", `"${b.word}" is British spelling; remove it and write "${b.american}" in the text`);
  flush();
  r.note(`Checked ${pages.length} pages (${units} blocks of text), ${strCount} strings in content.js and the Java guide, and ${words.length} words in words.txt.`);

  /* before and after, for a humanize pull request */
  if (base) {
    const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    let changed = [];
    try { changed = git("diff", "--name-only", base, "--", "*.html").split("\n").filter(Boolean); }
    catch (e) { r.error("", `could not compare with ${base}: ${e.message.split("\n")[0]}`); }
    let compared = 0;
    for (const file of changed) {
      if (!exists(file)) continue;
      let old;
      try { old = git("show", `${base}:${file}`); } catch { r.note(`${file} is new, nothing to compare`); continue; }
      const { errors, warnings } = compareUnits(pageUnits(old), pageUnits(read(file)));
      errors.forEach((e) => { if (!allowed(file, e.id)) r.error(file, `compared with ${base}: ${e.message} [${e.id}]`); });
      warnings.forEach((w) => r.warn(file, `compared with ${base}: ${w.message} [${w.id}]`));
      compared++;
    }
    r.note(`Compared ${compared} changed page(s) with ${base}.`);
  }
}

if (!textFile) for (const [key, a] of allow) if (!a.used && (base || !key.split(" ")[1].startsWith("compare-"))) r.warn("tools/ci/humanize-allow.txt", `line ${a.line} ("${key}") no longer matches anything; remove it`);
r.finish();
