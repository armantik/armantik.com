/* Opens the System Design Casebook in headless Chromium and checks the building block sections added
   from IV.7 on: each section's structure and rail link, the terms it defines, its glossary entries,
   its Review additions (most asked questions, quiz, tradeoff sheet) and what its simulator shows for
   fixed inputs. Also checks the page as a whole: the hero topic count matches the rail, count words
   that would drift are gone, and the new CSS uses the theme's color variables only.
   Fails on any JavaScript error while it clicks through the simulators. */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { ROOT, Report, startStaticServer } from "./lib.mjs";

const r = new Report("System Design Casebook");
const PAGE = "lab/system-design-casebook.html";
const CSS = "lab/system-design/casebook.css";

/* ---------- helpers the section checks use ---------- */
const errors = [];
const fail = (where, message) => r.error(where, message);
const seg = (page, groupId, label) => page.locator(`#${groupId} button`, { hasText: new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) }).first().click();
const click = (page, id) => page.click(`#${id}`);
const text = async (page, id) => ((await page.locator(`#${id}`).first().textContent()) || "").replace(/\s+/g, " ").trim();
const tick = (page, id, on) => page.locator(`#${id}`).setChecked(on);
const pick = (page, id, value) => page.selectOption(`#${id}`, value);
const type = (page, id, value) => page.fill(`#${id}`, value);
const expectText = async (page, where, id, expected) => {
  const got = await text(page, id);
  if (got !== expected) fail(where, `#${id} shows "${got}", expected "${expected}"`);
  return got;
};
const expectContains = async (page, where, id, part) => {
  const got = await text(page, id);
  if (!got.includes(part)) fail(where, `#${id} shows "${got}", expected it to contain "${part}"`);
  return got;
};

/* ---------- one entry per new section, in rail order ---------- */
const SECTIONS = [];

/* ---------- run ---------- */
const server = await startStaticServer();
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await context.route((url) => !url.href.startsWith(server.base), (route) => route.abort());
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`JavaScript error: ${e.message.split("\n")[0]}`));
  page.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(`console error: ${m.text().split("\n")[0]}`); });
  await page.goto(server.base + PAGE, { waitUntil: "load" });
  await page.waitForTimeout(200);

  /* the page as a whole */
  const whole = await page.evaluate(() => {
    const rail = [...document.querySelectorAll(".toc a[data-sheet]")];
    const hero = [...document.querySelectorAll(".eyebrow")].map((e) => e.textContent).find((t) => /topics/.test(t)) || "";
    const route = [...document.querySelectorAll(".route .rd")].map((e) => e.textContent.replace(/\s+/g, " ").trim());
    const quizSub = (document.querySelector("#quiz .sub") || {}).textContent || "";
    const iv = rail.map((a) => (a.querySelector(".code") || {}).textContent || "").filter((c) => /^IV\./.test(c));
    return { railCount: rail.length, hero, route, quizSub, iv, progTotal: (document.getElementById("prog-total") || {}).textContent };
  });
  const heroTopics = Number((whole.hero.match(/(\d+)\s+topics/) || [])[1]);
  if (heroTopics !== whole.railCount) fail(PAGE, `the hero says ${heroTopics} topics, the rail has ${whole.railCount} links`);
  if (Number(whole.progTotal) !== whole.railCount) fail(PAGE, `"of ${whole.progTotal} done" does not match the ${whole.railCount} rail links`);
  for (const line of [...whole.route, whole.quizSub]) {
    const word = (line.match(/\b(Fifty|Fifteen|Twenty|Thirty|Forty|Sixty|Seventy)\b/) || [])[1];
    if (word) fail(PAGE, `"${word}" is a count that goes stale as questions are added: "${line.slice(0, 80)}"`);
  }
  whole.iv.forEach((code, i) => { if (code !== `IV.${i + 1}`) fail(PAGE, `rail code ${code} is out of order, expected IV.${i + 1}`); });

  const css = fs.readFileSync(path.join(ROOT, CSS), "utf8");
  const mark = css.indexOf("/* IV.7 to IV.16 */");
  if (mark >= 0) {
    const tail = css.slice(mark);
    const hard = tail.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    if (hard) fail(CSS, `the IV.7 to IV.16 styles hard code a color (${hard[0]}); use the theme variables`);
  }

  /* each new section */
  for (const s of SECTIONS) {
    const where = `${s.code} ${s.id}`;
    const info = await page.evaluate((id) => {
      const sec = document.querySelector(`section.sheet#${id}`);
      if (!sec) return null;
      const link = document.querySelector(`.toc a[data-sheet="${id}"]`);
      const q = (sel) => (sec.querySelector(sel) || {}).textContent || "";
      return {
        code: q(".code-tag").trim(), h2: q("h2").replace(/\s+/g, " ").trim(), level: q(".level"), done: !!sec.querySelector(".done-btn"),
        link: link ? { href: link.getAttribute("href"), code: (link.querySelector(".code") || {}).textContent } : null,
        dts: [...sec.querySelectorAll("dt")].map((d) => d.textContent.replace(/\s+/g, " ").trim()),
        groups: [...sec.querySelectorAll("[role=group]")].filter((g) => !g.getAttribute("aria-label")).length,
      };
    }, s.id);
    if (!info) { fail(where, "section missing"); continue; }
    if (info.code !== s.code) fail(where, `code tag "${info.code}", expected "${s.code}"`);
    if (info.h2 !== s.title) fail(where, `heading "${info.h2}", expected "${s.title}"`);
    if (!info.level.includes(s.level)) fail(where, `level "${info.level.trim()}", expected ${s.level}`);
    if (!info.done) fail(where, "no Mark done button");
    if (!info.link) fail(where, "no rail link");
    else {
      if (info.link.href !== `#${s.id}`) fail(where, `rail link goes to ${info.link.href}`);
      if (info.link.code !== s.code) fail(where, `rail link code "${info.link.code}"`);
    }
    for (const t of s.terms) if (!info.dts.includes(t)) fail(where, `no <dt> "${t}" in the section`);
    if (info.groups) fail(where, `${info.groups} control group(s) without an aria-label`);

    const data = await page.evaluate(() => ({
      gloss: [...document.querySelectorAll("#gl-list .g-item")].map((it) => {
        const dt = it.querySelector("dt");
        return { t: dt.firstChild ? dt.firstChild.textContent : "", c: (dt.querySelector(".tag") || {}).textContent, l: (it.querySelector(".g-link") || { getAttribute: () => "" }).getAttribute("href") };
      }),
      faq: [...document.querySelectorAll("#faq-list .faq-qt")].map((e) => e.textContent),
      quiz: [...document.querySelectorAll("#qz .qt")].map((e) => e.textContent),
      trade: [...document.querySelectorAll("#tradeoffs td b")].map((e) => e.textContent.trim()),
    }));
    for (const [title, cat] of s.glossary) {
      const g = data.gloss.find((x) => x.t === title);
      if (!g) fail(where, `no glossary entry "${title}"`);
      else {
        if (g.c !== cat) fail(where, `glossary "${title}" is in ${g.c}, expected ${cat}`);
        if (g.l !== `#${s.id}`) fail(where, `glossary "${title}" links to ${g.l || "nothing"}, expected #${s.id}`);
      }
    }
    for (const q of s.faq) if (!data.faq.includes(q)) fail(where, `no most asked question "${q}"`);
    if (s.quiz && !data.quiz.some((q) => q.startsWith(s.quiz))) fail(where, `no quiz question starting "${s.quiz}"`);
    if (s.tradeoff && !data.trade.includes(s.tradeoff)) fail(where, `no tradeoff row "${s.tradeoff}"`);

    if (s.sim) {
      try { await s.sim(page, (m) => fail(where, m), where); }
      catch (e) { fail(where, `simulator check stopped: ${e.message.split("\n")[0]}`); }
    }
  }

  for (const e of new Set(errors)) fail(PAGE, e);
  r.note(`Checked ${SECTIONS.length} new section(s) on the Casebook.`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
r.finish();
