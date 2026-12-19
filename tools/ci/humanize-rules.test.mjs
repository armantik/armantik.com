/* Tests for humanize-rules.mjs: node --test humanize-rules.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import { britishSpellings, aiPatterns, quotedCode, pageUnits, textUnits, compareUnits, namesIn, numbersIn } from "./humanize-rules.mjs";

const words = (t) => britishSpellings(t).map((h) => `${h.word}>${h.american}`);
const ids = (t, kind) => aiPatterns(t, kind).map((h) => h.id);

test("British spelling: the forms cleverhumanizer.ai writes", () => {
  assert.deepEqual(words("The map is serialised whilst threads synchronise."), ["whilst>while", "serialised>serialized", "synchronise>synchronize"]);
  assert.deepEqual(words("Standardised colours, a labelled metric, the behaviour of the centre."), ["labelled>labeled", "centre>center", "colours>colors", "behaviour>behavior", "Standardised>Standardized"]);
  assert.deepEqual(words("We analysed it and cancelled the order; maths per cent"), ["cancelled>canceled", "maths>math", "analysed>analyzed", "per cent>percent"]);
  assert.deepEqual(words("eg summarisation, criticise, categorised, theorise; it fulfils that"), ["fulfils>fulfills", "summarisation>summarization", "criticise>criticize", "categorised>categorized", "theorise>theorize"]);
});

test("British spelling: American words that look like -ise are left alone", () => {
  for (const ok of ["advise", "exercise", "promising", "otherwise", "bitwise", "pairwise", "surprise", "enterprise", "revised",
    "precise", "noise", "raise", "arising", "disable", "analyses", "crises", "this", "basis", "expertise", "televised", "supervisors", "franchise",
    "comprises", "compromise", "premises", "sunrise", "arise", "concise", "exercising", "excise", "four", "your", "hour", "tour", "detour", "metric", "genre", "acre"]) {
    assert.deepEqual(words(`A ${ok} here.`), [], ok);
  }
});

test("AI patterns: staged contrasts, closers, run-ups and chatbot leftovers", () => {
  assert.ok(ids("It's not just a cache, but a promise.").includes("not-just-but"));
  assert.ok(ids("The fix wasn't just one line, but a swap.").includes("not-just-but"));
  assert.ok(ids("It is not magic, it is inspectable.").includes("its-not-its"));
  assert.ok(ids("This does not mean every choice is equal. It means no one checks.").includes("does-not-mean-it-means"));
  assert.ok(ids("Caching cuts repeat work. That is the real win.").includes("thats-the-real"));
  assert.ok(ids("No nostalgia. No prior. No taste.").includes("no-no-no"));
  assert.ok(ids("Let's dive into how caching works.").includes("dive-in"));
  assert.ok(ids("Is it worth it? Honestly? It depends.").includes("staged-candor"));
  assert.ok(ids("Great question! Here it is. I hope this helps.").includes("chatbot"));
  assert.ok(ids("At its core, it is a queue.").includes("at-its-core"));
  assert.ok(ids("To be clear, this is fine.").includes("to-be-clear"));
});

test("AI patterns: the word list, with technical uses left alone", () => {
  assert.ok(ids("We delve into the intricate interplay.").includes("delve"));
  assert.ok(ids("A robust system.").includes("robust"));
  assert.deepEqual(ids("Robust to broken HTML and slow servers."), []);
  assert.ok(ids("This plays a crucial role.").includes("plays-a-role"));
  assert.ok(ids("Moreover, people click recent links.").includes("transition-opener"));
  assert.ok(ids("The lock quietly drops one.").includes("quietly"));
  assert.ok(ids("One key takeaway is simple.").includes("key-adjective"));
  assert.deepEqual(ids("The partition key difference matters less than the sort key points."), []);
  assert.deepEqual(ids("A gateway owns cross-cutting edge concerns."), []);
  assert.deepEqual(ids("Without bytecode enhancement, the class is CGLIB-enhanced, so use Hibernate's enhancement plugin."), []);
  assert.ok(ids("These changes enhance the experience.").includes("enhance"));
  assert.deepEqual(ids("Commit every N rows, aligned with the batch size."), []);
  assert.ok(ids("This aligns with our goals.").includes("align-with"));
  assert.deepEqual(ids("Turn the phone to landscape mode."), []);
  assert.ok(ids("In today's evolving landscape, teams adapt.").includes("landscape"));
});

test("AI patterns: an emoji in a heading", () => {
  assert.ok(ids("🚀 Launch plan", "heading").includes("emoji-heading"));
  assert.deepEqual(ids("Launch plan", "heading"), []);
});

test("code in quotes", () => {
  assert.deepEqual(quotedCode("Call ‘getValue()’ then ‘map.put’ and 'putIfAbsent'.").map((h) => h.word), ["getValue()", "map.put", "putIfAbsent"]);
  assert.deepEqual(quotedCode("The tool wrote ‘home’ here.", new Set(["home"])).map((h) => h.word), ["home"]);
  assert.deepEqual(quotedCode("Both screens read “aXbY”. Java's 'fine' word."), []);
});

test("reading a page: blocks, inline code and links", () => {
  const { units, code, meta } = pageUnits(`<html><head><title>T</title><meta name="description" content="D"></head><body>
    <h2>Heading</h2><p>Use <code>put()</code> and see <a href="/x">this</a>.</p><ul><li>One</li><li>Two <b>bold</b></li></ul>
    <pre><code>int x = 1;</code></pre><table><tr><td>cell</td></tr></table><script>var s = "delve";</script></body></html>`);
  assert.equal(meta.title, "T");
  assert.deepEqual(units.map((u) => [u.kind, u.text]), [["heading", "Heading"], ["prose", "Use CODE and see this."], ["prose", "One"], ["prose", "Two bold"], ["pre", "int x = 1;"], ["table", "cell"]]);
  assert.deepEqual([...code], ["put()"]);
  assert.deepEqual(units[1].links, ["/x"]);
});

test("names and numbers", () => {
  assert.deepEqual(namesIn("The HashMap in Java. Then three Kafka topics."), ["HashMap", "Java", "Kafka"]);
  assert.deepEqual(numbersIn("three collections, 3 threads, 99% and 10ms"), ["three", "3", "99%", "10ms"]);
});

test("before and after: the slips seen in real humanized text", () => {
  const before = pageUnits(`<h2>Queue</h2><p>The fourth <code>put()</code> waits.</p><p>There are three concurrent collections in Java.</p><p>Standfirst stays.</p>`);
  const after = pageUnits(`<h2>The queue</h2><p>The fourth ‘put()’ cannot be added.</p><p>There are 3 parallel solutions.</p>`);
  const { errors, warnings } = compareUnits(before, after);
  const all = errors.map((e) => e.message).join("\n");
  assert.match(all, /heading changed/);
  assert.match(all, /1 paragraph\(s\) fewer/);
  assert.match(all, /names gone: "Java"/);
  assert.match(all, /code gone: "put\(\)"/);
  /* "three" became "3": the number is still there, written another way */
  assert.deepEqual(warnings, [{ id: "compare-numbers", message: 'numbers written another way: "three" (now "3"); keep the old form' }]);
  assert.deepEqual([...new Set(errors.map((e) => e.id))], ["compare-heading", "compare-paragraphs", "compare-names", "compare-code"]);
});

test("before and after: a number that is gone, a date that moved, a plural name", () => {
  const { errors, warnings } = compareUnits(
    pageUnits(`<p>Updated <time datetime="2026-11-29">29 Nov 2026</time></p><p>Each server leases 1,000 IDs from the coordinator, and the CDN serves them.</p>`),
    pageUnits(`<p>Updated <time datetime="2026-12-17">17 Dec 2026</time></p><p>Each server requests a batch of IDs from the coordinator, and CDNs serve them.</p>`));
  assert.deepEqual(errors.map((e) => e.message), ['numbers gone: "1000"']);
  assert.deepEqual(warnings, []);
});

test("before and after: a British spelling put right in a heading or table is not a change", () => {
  const { errors } = compareUnits(pageUnits("<h2>Cancelling an order</h2><table><tr><td>Quality is prioritised</td></tr></table>"),
    pageUnits("<h2>Canceling an order</h2><table><tr><td>Quality is prioritized</td></tr></table>"));
  assert.deepEqual(errors, []);
});

test("before and after: a changed negation is a warning", () => {
  const { errors, warnings } = compareUnits(pageUnits("<p>The fourth call waits for a free slot.</p>"), pageUnits("<p>The fourth call cannot get a free slot.</p>"));
  assert.deepEqual(errors, []);
  assert.match(warnings.map((w) => w.message).join("\n"), /0 negation\(s\) before, 1 after/);
});

test("before and after: a clean rewrite passes", () => {
  const { errors, warnings } = compareUnits(
    pageUnits(`<p>Java has three concurrent collections, and <code>put()</code> blocks.</p>`),
    pageUnits(`<p>In Java there are three concurrent collections; <code>put()</code> blocks.</p>`));
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});

test("posts: paragraphs, backtick code and links", () => {
  const p = textUnits("First line with `map.get()`.\n\nSee https://armantik.com/lab/ now.");
  assert.equal(p.units.length, 2);
  assert.deepEqual(p.units[0].code, ["map.get()"]);
  assert.deepEqual(p.units[1].links, ["https://armantik.com/lab/"]);
});
