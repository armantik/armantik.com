/* Opens the System Design Casebook in headless Chromium and checks the building block sections added
   from IV.7 on: each section's structure and rail link, the terms it defines, its glossary entries,
   its Review additions (most asked questions, quiz, tradeoff sheet) and what its simulator shows for
   fixed inputs. Also checks the page as a whole: the hero topic count matches the rail, count words
   that would drift are gone, and the new CSS uses the theme's color variables only.
   A section with hand drawn boards gets a "Whiteboard" block: each named board is drawn
   between its markers, its picture carries the numbers of the section's own example, and it has a
   title, steps and a catch.
   Fails on any JavaScript error while it clicks through the simulators. */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { ROOT, Report, startStaticServer, browserOptions } from "./lib.mjs";

/* the 98 terms Arman listed, each mapped to the Core definitions entry that must answer it */
const TERMS = JSON.parse(fs.readFileSync(new URL("./data/system-design-terms.json", import.meta.url), "utf8"));
/* "Pub/Sub" becomes "pub sub", "SQL vs NoSQL" becomes "sql nosql", "LSM Trees" becomes "lsm tree" */
const termQuery = (t) => t.toLowerCase().replace(/[\/-]/g, " ").split(/\s+/).filter((w) => w && w !== "vs").map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w)).join(" ");

const r = new Report("System Design Casebook");
const PAGE = "lab/system-design-casebook.html";
const CSS = "lab/system-design/casebook.css";

/* ---------- helpers the section checks use ---------- */
const errors = [];
const fail = (where, message) => r.error(where, message);
const seg = (page, groupId, label) => page.locator(`#${groupId} button`, { hasText: new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) }).first().click();
const click = (page, id) => page.click(`#${id}`, { timeout: 5000 }).catch((e) => { throw new Error(`click #${id}: ${e.message.split("\n").slice(0, 8).join(" | ")}`); });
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

/* IV.7 Fault tolerance: the slow payment provider model, pinned by the plan's table */
SECTIONS.push({
  id: "faults", code: "IV.7", title: "Fault tolerance", level: "Intermediate",
  terms: ["Fault tolerance", "Timeout", "Retry budget", "Bulkhead", "Load shedding", "Graceful degradation"],
  glossary: [["Fault tolerance", "Reliability"], ["Timeout", "Reliability"], ["Bulkhead", "Reliability"], ["Load shedding", "Reliability"],
    ["Circuit breaker", "Reliability"], ["Graceful degradation", "Reliability"], ["Retry with backoff", "Reliability"]],
  faq: ["How do you stop one slow dependency from taking down the whole service?", "What is load shedding, and when should a service do it?"],
  quiz: "A payment provider starts taking 30 s to answer", tradeoff: "Fail fast or wait",
  boards: {
    "faults-pool": ["40 threads", "20 browse", "20 checkout", "5 s", "720"],
    "faults-wall": ["10 threads", "1 s", "30", "10%"],
    "faults-breaker": ["closed", "open", "half open"],
  },
  sim: async (page, bad, where) => {
    const rows = [
      ["100 ms", false, false, false, "100%", "100%", "0", "100 ms"],
      ["5 s", false, false, false, "6.7%", "73.3%", "720", "35.7 s"],
      ["5 s", true, false, false, "100%", "0%", "0", "100 ms"],
      ["5 s", false, true, false, "100%", "10%", "0", "100 ms"],
      ["5 s", false, false, true, "35.7%", "41.7%", "20", "3.6 s"],
      ["30 s", true, true, true, "100%", "0%", "0", "100 ms"],
    ];
    for (const [lat, to, bh, sh, browse, checkout, queue, p99] of rows) {
      await seg(page, "ft-lat", lat); await tick(page, "ft-timeout", to); await tick(page, "ft-bulkhead", bh); await tick(page, "ft-shed", sh);
      const label = `${lat}${to ? " timeout" : ""}${bh ? " bulkhead" : ""}${sh ? " shed" : ""}`;
      const got = [await text(page, "ft-browse"), await text(page, "ft-checkout"), await text(page, "ft-queue"), await text(page, "ft-p99")];
      const want = [browse, checkout, queue, p99];
      if (got.join("|") !== want.join("|")) bad(`${label}: shows ${got.join(", ")}, expected ${want.join(", ")}`);
    }
    /* Mark done survives a reload and the progress total matches the rail */
    await page.click("#faults .done-btn");
    await page.reload({ waitUntil: "load" });
    const done = ((await page.locator("#faults .done-btn").textContent()) || "").trim();
    if (!/Done/.test(done)) bad(`Mark done did not survive a reload (button says "${done}")`);
    const total = await text(page, "prog-total"), rail = await page.locator(".toc a[data-sheet]").count();
    if (Number(total) !== rail) bad(`progress total ${total} does not match ${rail} rail links`);
    await page.click("#faults .done-btn");
  },
});

/* IV.8 API design: offset and cursor pagination while new posts arrive */
SECTIONS.push({
  id: "api", code: "IV.8", title: "API design", level: "Basic",
  terms: ["Client server", "API design", "REST", "GraphQL", "gRPC", "Serialization", "Deserialization", "Idempotency key"],
  glossary: [["API design", "Networking"], ["Client server", "Networking"], ["REST", "Networking"], ["GraphQL", "Networking"], ["gRPC", "Networking"], ["Serialization", "Networking"]],
  faq: ["What makes a good REST API?", "JSON or Protobuf: how should services serialize data?"],
  quiz: "A client pages through a feed with OFFSET while new posts arrive", tradeoff: "Offset or cursor pagination",
  boards: {
    "api-paging": ["30 to 26", "27 to 23", "the last one shown", "25 to 21"],
    "api-styles": ["3 round trips", "1 query", "gRPC"],
  },
  sim: async (page, bad) => {
    const last = async (id) => ((await page.locator(`#${id} li`).last().textContent()) || "").replace(/\s+/g, " ").trim();
    const has = async (id, part) => { const t = await text(page, id); if (!t.includes(part)) bad(`#${id} shows "${t}", expected "${part}"`); };
    await has("api-offset-q", "LIMIT 5 OFFSET 5");
    await has("api-cursor-q", "WHERE id < 26");
    await click(page, "api-new"); await click(page, "api-next");
    const off = await last("api-offset-list"), cur = await last("api-cursor-list");
    if (!off.endsWith("27, 26, 25, 24, 23")) bad(`offset page 2 is "${off}", expected 27, 26, 25, 24, 23`);
    if (!cur.endsWith("25, 24, 23, 22, 21")) bad(`cursor page 2 is "${cur}", expected 25, 24, 23, 22, 21`);
    if ((await text(page, "api-offset-dup")) !== "2") bad(`offset duplicates "${await text(page, "api-offset-dup")}", expected 2`);
    if ((await text(page, "api-cursor-dup")) !== "0") bad(`cursor duplicates "${await text(page, "api-cursor-dup")}", expected 0`);
    await click(page, "api-reset");
    for (let i = 0; i < 10; i++) await click(page, "api-next");
    for (const id of ["api-offset-list", "api-cursor-list"]) if (!(await last(id)).includes("No more posts")) bad(`#${id} does not end with "No more posts" after the last page`);
    for (const id of ["api-offset-dup", "api-cursor-dup"]) if ((await text(page, id)) !== "0") bad(`#${id} is "${await text(page, id)}" after a reset, expected 0`);
  },
});

/* IV.9 Observability: one checkout traced across five services */
SECTIONS.push({
  id: "observe", code: "IV.9", title: "Observability", level: "Basic",
  terms: ["Observability", "Logging", "Metrics", "Distributed tracing", "Correlation ID", "Monitoring", "Alerting", "Time series database"],
  glossary: [["Observability", "Operations"], ["Logging", "Operations"], ["Metrics", "Operations"], ["Distributed tracing", "Operations"], ["Correlation ID", "Operations"], ["Monitoring", "Operations"], ["Alerting", "Operations"], ["Time series database", "Operations"]],
  faq: ["What is a correlation ID, and how do you pass it along?", "What should you alert on?"],
  quiz: "A checkout is slow, but every service's average latency looks normal", tradeoff: "Logs or metrics",
  boards: {
    "ob-trace": ["4bf92f3577b34da6", "1.06 s", "930 ms", "500 ms"],
    "ob-id": ["4bf92f3577b34da6", "traceparent", "order 7731"],
  },
  sim: async (page, bad, where) => {
    const TRACE = "trace=4bf92f3577b34da6";
    await expectText(page, where, "ob-total", "260 ms");
    await expectText(page, where, "ob-alert", "OK");
    await tick(page, "ob-slow", true);
    await expectText(page, where, "ob-total", "1.06 s");
    await expectText(page, where, "ob-alert", "Firing");
    await page.click('#ob-trace [data-span="payments"]');
    const logs = await text(page, "ob-logs");
    if (!logs.includes("payments") || !logs.includes(TRACE)) bad(`payments logs are "${logs}"`);
    await click(page, "ob-all");
    const lines = await page.locator("#ob-logs li").allTextContents();
    if (lines.length !== 5 || !lines.every((l) => l.includes(TRACE))) bad(`"All logs" shows ${lines.length} line(s), expected 5 that all carry ${TRACE}`);
    await tick(page, "ob-slow", false);
  },
});

/* IV.10 Event driven architecture: a bank account as a list of events */
SECTIONS.push({
  id: "events", code: "IV.10", title: "Event driven architecture", level: "Advanced",
  terms: ["Event", "Event driven architecture", "Event sourcing", "Snapshot", "CQRS", "Materialized view"],
  glossary: [["Event driven architecture", "Architecture"], ["Event sourcing", "Architecture"], ["CQRS", "Architecture"], ["Materialized view", "Architecture"]],
  faq: ["What is event sourcing, and when is it worth it?", "What is CQRS?"],
  quiz: "In an event sourced account, how is the current balance found", tradeoff: "Store state or store events",
  boards: {
    "events-calls": ["OrderPlaced", "billing", "shipping", "email"],
    "events-log": ["Deposited 100", "Withdrew 30", "Deposited 50", "120", "170", "1 event behind"],
  },
  sim: async (page, bad, where) => {
    const count = (id) => page.locator(`#${id} li`).count();
    const state = async () => `${await count("ev-log")} events, balance ${await text(page, "ev-balance")}, read ${await text(page, "ev-read")}, ${await text(page, "ev-behind")}`;
    const want = async (label, s) => { const got = await state(); if (got !== s) bad(`${label}: "${got}", expected "${s}"`); };
    await want("on start", "4 events, balance 120, read 120, 0 events behind");
    await click(page, "ev-dep");
    await want("after a deposit", "5 events, balance 170, read 120, 1 event behind");
    await click(page, "ev-proj");
    await want("after the projector", "5 events, balance 170, read 170, 0 events behind");
    await click(page, "ev-proj");
    await want("projector with nothing pending", "5 events, balance 170, read 170, 0 events behind");
    await click(page, "ev-replay");
    const steps = await page.locator("#ev-replay-out li").allTextContents();
    if (steps.length !== 5 || !steps[4].trim().endsWith("170")) bad(`replay shows ${steps.length} step(s), last "${(steps[4] || "").trim()}"`);
    await click(page, "ev-reset");
    for (let i = 0; i < 7; i++) await click(page, "ev-wd");
    await want("after seven withdrawals", "10 events, balance 0, read 120, 6 events behind");
    await expectContains(page, where, "ev-msg", "Rejected");
  },
});

/* IV.11 Microservice plumbing: one request through the plumbing, then strangling a monolith */
SECTIONS.push({
  id: "services", code: "IV.11", title: "Microservice plumbing", level: "Intermediate",
  terms: ["Monolith", "Microservices", "Backend for frontend (BFF)", "Service discovery", "Sidecar", "Service mesh", "Strangler pattern"],
  glossary: [["Monolith", "Architecture"], ["Microservices", "Architecture"], ["Service discovery", "Architecture"], ["Sidecar", "Architecture"], ["Service mesh", "Architecture"], ["Backend for frontend (BFF)", "Architecture"], ["Strangler pattern", "Architecture"]],
  faq: ["What is a service mesh, and do you need one?", "How do you move from a monolith to microservices without a big rewrite?"],
  quiz: "What does a sidecar proxy add to a service", tradeoff: "Client library or service mesh",
  boards: {
    "ms-path": ["BFF", "gateway", "2 are healthy", "mutual TLS", "control plane"],
    "ms-strangler": ["/catalog", "/cart", "2 of 4 routes moved", "/checkout", "/account"],
  },
  sim: async (page, bad, where) => {
    await expectText(page, where, "ms-step", "Step 1 of 6");
    for (let i = 0; i < 5; i++) await click(page, "ms-next");
    await expectText(page, where, "ms-step", "Step 6 of 6");
    await expectContains(page, where, "ms-cap", "control plane");
    /* the button is aria-disabled on the last step; a forced click must still change nothing */
    await page.click("#ms-next", { force: true });
    await expectText(page, where, "ms-step", "Step 6 of 6");
    await click(page, "ms-prev");
    await expectText(page, where, "ms-step", "Step 5 of 6");
    const routes = ["ms-r-catalog", "ms-r-cart", "ms-r-checkout", "ms-r-account"];
    await tick(page, "ms-r-catalog", true); await tick(page, "ms-r-cart", true);
    await expectText(page, where, "ms-strangler", "2 of 4 routes moved. The monolith still serves /checkout and /account.");
    for (const r of routes) await tick(page, r, true);
    await expectText(page, where, "ms-strangler", "4 of 4 routes moved. The monolith can be switched off.");
    for (const r of routes) await tick(page, r, false);
    await expectText(page, where, "ms-strangler", "0 of 4 routes moved. The monolith still serves everything.");
    /* the new Architecture area shows as a chip with its count */
    await page.locator("#gl-cat button", { hasText: /^Architecture/ }).click();
    const count = await text(page, "gl-count");
    if (!count.startsWith("11 of")) bad(`Architecture chip shows "${count}", expected 11 entries`);
    await page.locator("#gl-cat button", { hasText: /^All/ }).click();
  },
});

/* IV.12 Batch and stream processing: 120 clicks, six windows, one late click */
SECTIONS.push({
  id: "dataproc", code: "IV.12", title: "Batch and stream processing", level: "Intermediate",
  terms: ["Batch processing", "Stream processing", "Window", "Watermark", "MapReduce", "ETL", "Data pipeline", "Data lake", "Data warehouse"],
  glossary: [["Batch processing", "Data"], ["Stream processing", "Data"], ["MapReduce", "Data"], ["ETL", "Data"], ["Data pipeline", "Data"], ["Data lake", "Data"], ["Data warehouse", "Data"]],
  faq: ["Batch or stream processing: how do you choose?", "Data lake or data warehouse?"],
  quiz: "A streaming job closes each 10 s window as soon as it ends", tradeoff: "Batch or stream",
  boards: {
    "dataproc-mapreduce": ["to be or not to be", "Map", "shuffle", "Reduce", "to 2", "be 2"],
    "dataproc-window": ["120 clicks", "six 10 s windows", "12.25 s", "27 s", "19", "119", "10 s"],
  },
  sim: async (page, bad) => {
    const read = async () => [await text(page, "bs-counts"), await text(page, "bs-stream"), await text(page, "bs-dropped"), await text(page, "bs-batch")].join(" | ");
    const want = async (label, s) => { const got = await read(); if (got !== s) bad(`${label}: "${got}", expected "${s}"`); };
    await want("on time", "20, 20, 20, 20, 20, 20 | 120 | 0 | 120");
    await tick(page, "bs-late", true);
    await seg(page, "bs-lateness", "0 s");
    await want("late click, no lateness allowed", "20, 19, 20, 20, 20, 20 | 119 | 1 | 120");
    await seg(page, "bs-lateness", "10 s");
    await want("late click, 10 s allowed", "20, 20, 20, 20, 20, 20 | 120 | 0 | 120");
    await seg(page, "bs-lateness", "20 s");
    await want("late click, 20 s allowed", "20, 20, 20, 20, 20, 20 | 120 | 0 | 120");
    await seg(page, "bs-lateness", "0 s"); await tick(page, "bs-late", false);
  },
});

/* IV.13 Deploying safely: a buggy version under three rollout strategies */
SECTIONS.push({
  id: "deploy", code: "IV.13", title: "Deploying safely", level: "Basic",
  terms: ["Rolling deploy", "Blue green deployment", "Canary release", "Feature flags", "Rollback"],
  glossary: [["Blue green deployment", "Operations"], ["Canary release", "Operations"], ["Feature flags", "Operations"], ["Rolling deploy", "Operations"]],
  faq: ["Blue green or canary: which should you use?", "What are feature flags, and what do they cost?"],
  quiz: "Version 2 fails 10% of requests", tradeoff: "Blue green or canary",
  boards: {
    "dp-canary": ["10%", "100,000", "1,000", "100 hit the bug", "1.1%"],
    "dp-bluegreen": ["100,000", "10,000 hit the bug"],
  },
  sim: async (page, bad, where) => {
    const run = async (strat, bug, hit, stop) => {
      await seg(page, "dp-strat", strat); await seg(page, "dp-bug", bug);
      const got = `${await text(page, "dp-hit")} | ${await text(page, "dp-stop")}`;
      const want = `${hit} | ${stop}`;
      if (stop ? got !== want : !got.startsWith(hit + " |")) bad(`${strat}, ${bug}: "${got}", expected "${stop ? want : hit}"`);
    };
    await run("Canary", "10%", "100", "Rolled back after the 1% stage");
    await run("Blue green", "10%", "10,000", "Rolled back after switching all traffic");
    await run("Canary", "2%", "20", null);
    await run("Feature flag", "10%", "100", null);
    await expectContains(page, where, "dp-undo", "flag off");
    await run("Canary", "0%", "0", "Rolled out to 100%");
    await seg(page, "dp-bug", "10%");
  },
});

/* IV.14 Identity and secrets: who may do what, and one sign in for two apps */
SECTIONS.push({
  id: "access", code: "IV.14", title: "Identity and secrets", level: "Intermediate",
  terms: ["Role based access control (RBAC)", "Least privilege", "Single sign on (SSO)", "Identity provider", "Secrets management"],
  glossary: [["Role based access control (RBAC)", "Security"], ["Single sign on (SSO)", "Security"], ["Secrets management", "Security"],
    ["Authentication", "Security"], ["Authorization", "Security"], ["JWT", "Security"], ["OAuth 2.0", "Security"]],
  faq: ["How does single sign on work?", "Where should secrets such as API keys live?"],
  quiz: "An editor tries to delete a document", tradeoff: "Secrets in environment variables or a secrets manager",
  boards: {
    "access-rbac": ["Omar", "viewer", "Sara", "editor", "Lin", "admin", "manage users", "denied"],
    "access-sso": ["wiki", "identity provider", "password", "second factor", "signed token", "ticket tracker", "no password"],
  },
  sim: async (page, bad, where) => {
    const check = async (user, action, want) => {
      await pick(page, "ac-user", user); await pick(page, "ac-action", action);
      const got = await text(page, "ac-result");
      if (got !== want) bad(`${user} + ${action}: "${got}", expected "${want}"`);
    };
    await check("omar", "edit", "Denied");
    await check("sara", "delete", "Denied");
    await check("lin", "delete", "Allowed");
    await click(page, "ac-promote");
    await check("omar", "edit", "Allowed");
    await click(page, "ac-promote");
    await check("omar", "edit", "Denied");
    await expectText(page, where, "ac-sso-step", "Step 1 of 6");
    for (let i = 0; i < 5; i++) await click(page, "ac-sso-next");
    await expectText(page, where, "ac-sso-step", "Step 6 of 6");
    await expectContains(page, where, "ac-sso-cap", "no password");
  },
});

/* IV.15 Probabilistic data structures: a 32 bit Bloom filter and a 64 register HyperLogLog */
SECTIONS.push({
  id: "sketches", code: "IV.15", title: "Probabilistic data structures", level: "Advanced",
  terms: ["Probabilistic data structure", "Bloom filter", "False positive", "HyperLogLog"],
  glossary: [["Bloom filter", "Data"], ["HyperLogLog", "Data"]],
  faq: ["What is a Bloom filter, and where is it used?", "How can you count unique visitors without storing every ID?"],
  quiz: "A Bloom filter says a URL is in the set", tradeoff: "Exact count or sketch",
  boards: {
    "bloomadd": ["32 bits", "apple", "0, 6 and 17", "pear", "12, 3 and 25", "cherry", "plum", "bit 8", "0.5%"],
    "bloomsize": ["10%", "4.8", "1%", "9.6", "0.1%", "14.4", "100 GB", "1.2 GB"],
    "sketches-hll": ["64 registers", "1,000", "780", "2,000", "1,699"],
  },
  sim: async (page, bad, where) => {
    const add = async (w) => { await type(page, "pd-word", w); await click(page, "pd-add"); };
    const check = async (w, want) => { await type(page, "pd-word", w); await click(page, "pd-check"); const got = await text(page, "pd-result"); if (got !== want) bad(`checking "${w}" says "${got}", expected "${want}"`); };
    await click(page, "pd-reset");
    await add("apple"); await add("pear");
    await expectText(page, where, "pd-n", "2");
    const on = await page.locator("#pd-bits .on").count();
    if (on !== 6) bad(`${on} bits are set after apple and pear, expected 6`);
    await expectText(page, where, "pd-fp", "0.5%");
    await check("apple", "Maybe in the set");
    await check("plum", "Definitely not in the set");
    await check("cherry", "Maybe in the set");
    await add("   ");
    await expectText(page, where, "pd-n", "2");
    const num = async (id) => Number((await text(page, id)).replace(/,/g, ""));
    await click(page, "pd-hll-reset");
    await click(page, "pd-hll-new");
    await expectText(page, where, "pd-true", "1,000");
    const e1 = await num("pd-est");
    if (!(Math.abs(e1 - 1000) <= 300)) bad(`estimate ${e1} after 1,000 visitors is more than 30% off`);
    await click(page, "pd-hll-again");
    await expectText(page, where, "pd-true", "1,000");
    if ((await num("pd-est")) !== e1) bad(`adding the same 1,000 again changed the estimate from ${e1}`);
    await click(page, "pd-hll-new");
    await expectText(page, where, "pd-true", "2,000");
    const e2 = await num("pd-est");
    if (!(Math.abs(e2 - 2000) <= 600)) bad(`estimate ${e2} after 2,000 visitors is more than 30% off`);
    /* on a phone the 32 bits must stay big enough to read and tap */
    await page.setViewportSize({ width: 390, height: 844 });
    const cell = await page.locator("#pd-bits .pd-bit").first().boundingBox();
    if (!cell || cell.width < 24) bad(`at 390 px a Bloom filter bit is ${cell ? Math.round(cell.width) : 0} px wide, expected at least 24`);
    await page.setViewportSize({ width: 1280, height: 900 });
  },
});

/* IV.16 Database performance: one slow query, three index choices, and N+1 */
SECTIONS.push({
  id: "dbperf", code: "IV.16", title: "Database performance", level: "Intermediate",
  terms: ["Query plan", "Query optimization", "N+1 queries", "Connection pooling", "Cache warming"],
  glossary: [["Query optimization", "Data"], ["Connection pooling", "Data"], ["Cache warming", "Data"], ["N+1 queries", "Data"], ["Index", "Data"]],
  faq: ["How do you find out why a query is slow?", "What is the N+1 query problem?"],
  quiz: "A query filters orders on customer_id and created_at", tradeoff: "Add an index or not",
  boards: {
    "db-index": ["1,000,000", "400 ms", "100 orders", "2 ms", "0.3 ms"],
    "db-n1": ["51 queries", "51 ms", "1 query", "1 ms"],
  },
  sim: async (page, bad) => {
    for (const [choice, plan, rows, time] of [
      ["No index", "Seq scan", "1,000,000", "about 400 ms"],
      ["(customer_id)", "Index scan, then filter", "100", "about 2 ms"],
      ["(customer_id, created_at)", "Index range scan", "10", "about 0.3 ms"],
    ]) {
      await seg(page, "db-index", choice);
      const got = [await text(page, "db-plan"), await text(page, "db-rows"), await text(page, "db-time")].join(" | ");
      const want = [plan, rows, time].join(" | ");
      if (got !== want) bad(`${choice}: "${got}", expected "${want}"`);
    }
    await tick(page, "db-n1", true);
    if ((await text(page, "db-queries")) !== "51 queries") bad(`N+1 on shows "${await text(page, "db-queries")}"`);
    await tick(page, "db-n1", false);
    if ((await text(page, "db-queries")) !== "1 query") bad(`N+1 off shows "${await text(page, "db-queries")}"`);
    await seg(page, "db-index", "No index");
  },
});

/* ---------- run ---------- */
const server = await startStaticServer();
const browser = await chromium.launch(browserOptions());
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

  /* hand drawn boards: the page loads their styles; whiteboard.css brings the Kalam handwriting font from assets/fonts */
  const SRC = fs.readFileSync(path.join(ROOT, PAGE), "utf8");
  if (SECTIONS.some((s) => s.boards)) {
    if (!/<link rel="stylesheet" href="\.\.\/assets\/whiteboard\.css">/.test(SRC)) fail(PAGE, "has boards but does not link ../assets/whiteboard.css");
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

    if (s.boards) {
      const open = SRC.indexOf(`<section class="sheet" id="${s.id}">`);
      const html = open < 0 ? "" : SRC.slice(open, SRC.indexOf("</section>", open));
      for (const [name, says] of Object.entries(s.boards)) {
        const m = html.match(new RegExp(`<!-- wb:${name} -->(<svg class="wb-draw"[\\s\\S]*?</svg>)<!-- /wb:${name} -->`));
        if (!m) { fail(where, `board "${name}" is not drawn between <!-- wb:${name} --> and <!-- /wb:${name} -->`); continue; }
        const label = (m[1].match(/aria-label="([^"]*)"/) || [])[1] || "";
        for (const part of says) if (!label.includes(part)) fail(where, `board "${name}" does not say "${part}" (its picture should carry the section's own numbers)`);
        if ((m[1].match(/<(path|text|circle) /g) || []).length < 10) fail(where, `board "${name}" has almost nothing drawn on it`);
      }
      const wb = await page.evaluate((id) => {
        const sec = document.querySelector(`section.sheet#${id}`);
        const block = sec.querySelector(".wb-sec");
        if (!block) return null;
        return {
          heading: ((block.querySelector(":scope > h3") || {}).textContent || "").trim(),
          boards: [...block.querySelectorAll("article.wb")].map((a) => ({
            title: ((a.querySelector("h4") || {}).textContent || "").trim(),
            steps: a.querySelectorAll(".wb-steps li").length,
            catch: ((a.querySelector(".wb-catch") || {}).textContent || "").trim(),
            labelled: !!a.getAttribute("aria-labelledby") && !!document.getElementById(a.getAttribute("aria-labelledby")),
          })),
        };
      }, s.id);
      if (!wb) fail(where, "has boards but no .wb-sec block");
      else {
        if (wb.heading !== "Whiteboard") fail(where, `the boards are headed "${wb.heading}", expected "Whiteboard"`);
        if (wb.boards.length !== Object.keys(s.boards).length) fail(where, `${wb.boards.length} boards on the page, expected ${Object.keys(s.boards).length}`);
        wb.boards.forEach((b, i) => {
          if (!b.title) fail(where, `board ${i + 1} has no <h4> title`);
          if (!b.labelled) fail(where, `board ${i + 1} is not labelled by its title`);
          if (b.steps < 2) fail(where, `board ${i + 1} has ${b.steps} handwritten step(s), expected at least 2`);
          if (!b.catch) fail(where, `board ${i + 1} has no catch`);
        });
      }
    }

    if (s.sim) {
      try { await s.sim(page, (m) => fail(where, m), where); }
      catch (e) { fail(where, `simulator check stopped: ${e.message.split("\n")[0]}`); }
    }
  }

  /* every term on the list finds its entry in the Core definitions search */
  let found = 0;
  for (const [term, title] of TERMS) {
    await page.fill("#gl-q", termQuery(term));
    const titles = await page.evaluate(() => [...document.querySelectorAll("#gl-list .g-item")].filter((it) => !it.hidden && it.offsetParent !== null).map((it) => it.querySelector("dt").firstChild.textContent));
    if (titles.includes(title)) found++;
    else fail("Core definitions", `searching "${termQuery(term)}" (for ${term}) does not show "${title}"`);
  }
  await page.fill("#gl-q", "");
  r.note(`Core definitions: ${found} of ${TERMS.length} listed terms found.`);
  const partIv = await page.evaluate(() => ((document.querySelector("#part-3 p") || {}).textContent || "").trim());
  if (!partIv.startsWith("The components and patterns")) fail(PAGE, `the Part IV intro still reads "${partIv.slice(0, 60)}"`);

  for (const e of new Set(errors)) fail(PAGE, e);
  r.note(`Checked ${SECTIONS.length} new section(s) on the Casebook.`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
r.finish();
