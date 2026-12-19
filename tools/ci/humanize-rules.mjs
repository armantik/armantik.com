/* The rules behind check-humanize.mjs, kept free of file access so humanize-rules.test.mjs can test them.
   1. British spelling: the site is written in American English, and cleverhumanizer.ai writes British
      (serialised, synchronise, whilst). Any British form fails, even one the spelling check's dictionary lets by.
   2. AI patterns: the obvious tells from the humanizer skill's catalog (Wikipedia's "Signs of AI writing"):
      staged contrasts, one-line closers, run-ups, chatbot leftovers, the overused AI words and phrases.
   3. Code in quotes: the humanizer turns <code>home</code> into ‘home’. An identifier belongs in <code>.
   4. Before and after (humanize pull requests): every number, name, code identifier and link in the old text
      is still there, no paragraph was dropped, and headings, code blocks, tables, the title and the
      description did not change. A paragraph whose negations changed is a warning to read it again. */
import { load } from "cheerio";

const snippetAt = (t, i, len = 0) => t.slice(Math.max(0, i - 30), i + len + 30).replace(/\s+/g, " ").trim();

/* ---------- 1. British spelling ---------- */

/* whole words, lowercase, with their American form */
export const BRITISH_WORDS = {
  whilst: "while", amongst: "among", learnt: "learned", spelt: "spelled", dreamt: "dreamed",
  programme: "program", programmes: "programs", catalogue: "catalog", catalogues: "catalogs", analogue: "analog",
  judgement: "judgment", judgements: "judgments", acknowledgement: "acknowledgment", acknowledgements: "acknowledgments",
  ageing: "aging", cheque: "check", cheques: "checks", tyre: "tire", tyres: "tires", kerb: "curb", aluminium: "aluminum",
  storey: "story", storeys: "stories", plough: "plow", draught: "draft", mould: "mold", smoulder: "smolder",
  manoeuvre: "maneuver", manoeuvres: "maneuvers", paediatric: "pediatric", anaesthetic: "anesthetic", foetus: "fetus",
  encyclopaedia: "encyclopedia", practise: "practice", practised: "practiced", practises: "practices", practising: "practicing",
  enquiry: "inquiry", enquiries: "inquiries", enquire: "inquire", artefact: "artifact", artefacts: "artifacts",
  sceptic: "skeptic", sceptical: "skeptical", scepticism: "skepticism", maths: "math", orientated: "oriented",
  focussed: "focused", focussing: "focusing", licence: "license", licences: "licenses", defence: "defense",
  defences: "defenses", offence: "offense", offences: "offenses", pretence: "pretense",
  travelled: "traveled", travelling: "traveling", traveller: "traveler", travellers: "travelers",
  cancelled: "canceled", cancelling: "canceling", labelled: "labeled", labelling: "labeling",
  modelled: "modeled", modelling: "modeling", signalled: "signaled", signalling: "signaling",
  levelled: "leveled", levelling: "leveling", fuelled: "fueled", fuelling: "fueling", channelled: "channeled",
  totalled: "totaled", totalling: "totaling", counsellor: "counselor", counsellors: "counselors", counselling: "counseling",
  jewellery: "jewelry", enrolment: "enrollment", fulfilment: "fulfillment", instalment: "installment",
  skilful: "skillful", wilful: "willful", fulfil: "fulfill", fulfils: "fulfills", enrol: "enroll", enrols: "enrolls",
  instil: "instill", instils: "instills", distil: "distill", distils: "distills", grey: "gray", greyed: "grayed", speciality: "specialty",
  aeroplane: "airplane", centre: "center", centres: "centers", centred: "centered", centring: "centering",
  theatre: "theater", metre: "meter", metres: "meters", kilometre: "kilometer", kilometres: "kilometers",
  centimetre: "centimeter", millimetre: "millimeter", litre: "liter", litres: "liters", fibre: "fiber", fibres: "fibers",
  calibre: "caliber", sombre: "somber", spectre: "specter", lustre: "luster", meagre: "meager",
};
/* -our words: colour, behaviour, favourite, honourable ... (the u goes) */
const OUR = /\b[a-z]*(?:colo|favo|behavio|hono|labo|neighbo|flavo|humo|rumo|harbo|endeavo|savo|armo|vapo|odo|rigo|vigo|parlo|splendo|tumo|clamo|savio|demeano|cando|valo|ardo|fervo)ur[a-z]*\b/gi;
/* -ise and -yse words: organise, serialisation, analysed (is → iz, ys → yz). The words below are American too. */
const ISE = /\b([a-z]{3,})(is|ys)(e|es|ed|ing|ation|ations|er|ers|able)\b/gi;
const ISE_AMERICAN = new Set(("advise advertise apprise chastise circumcise comprise compromise demise despise devise disguise enterprise " +
  "excise exercise exorcise expertise franchise improvise incise merchandise premise promise revise supervise surmise surprise " +
  "televise otherwise likewise clockwise praise cruise bruise concise imprecise precise paradise treatise anise valise reprise " +
  "tortoise turquoise porpoise appraise chemise cerise mortise elise louise denise eloise arise sunrise moonrise uprise highrise " +
  "excise incise circumcise exorcise").split(" "));
/* endings that are American in every common word; not -rise or -cise, which also cover summarise and criticise */
const ISE_AMERICAN_ENDINGS = ["wise", "prise", "vise", "guise"];
const ISE_NOT_BRITISH = new Set(["analyses", "crises", "irises"]); /* plural nouns, right in American English */

export function britishSpellings(text) {
  const t = String(text || "");
  const hits = [];
  const add = (m, american) => hits.push({ word: m[0], american, snippet: snippetAt(t, m.index, m[0].length) });
  for (const m of t.matchAll(/\b[A-Za-z]+\b/g)) {
    const lower = m[0].toLowerCase();
    if (Object.hasOwn(BRITISH_WORDS, lower)) add(m, keepCase(m[0], BRITISH_WORDS[lower]));
  }
  for (const m of t.matchAll(OUR)) add(m, m[0].replace(/our/i, (x) => x[0] + x[2]));
  for (const m of t.matchAll(ISE)) {
    const lower = m[0].toLowerCase();
    if (ISE_NOT_BRITISH.has(lower)) continue;
    const base = (m[1] + m[2]).toLowerCase() + "e";
    if (ISE_AMERICAN.has(base) || ISE_AMERICAN_ENDINGS.some((e) => base.endsWith(e))) continue;
    add(m, m[1] + m[2][0] + (m[2][1] === "S" ? "Z" : "z") + m[3]);
  }
  /* "per cent" is two words */
  for (const m of t.matchAll(/\bper cent\b/gi)) add(m, "percent");
  return dedupe(hits, (h) => h.word.toLowerCase() + "@" + h.snippet);
}
/* the text with every British spelling replaced by the American one */
export const american = (text) => britishSpellings(text).reduce((t, h) => t.split(h.word).join(h.american), String(text || ""));
const keepCase = (orig, repl) => (orig[0] === orig[0].toUpperCase() ? repl[0].toUpperCase() + repl.slice(1) : repl);

/* ---------- 2. AI patterns ---------- */

/* id, pattern, what it is. Sentence starts are written (?:^|[.!?]\s+) so the pattern is case sensitive there.
   Every pattern is an error: these are the tells a careful writer almost never uses by accident.
   A real exception (a page that discusses the phrase, a quote) goes in humanize-allow.txt with a reason. */
const S = "(?:^|[.!?:]\\s+)"; /* start of a sentence */
const AP = "['’]"; /* straight or curly apostrophe */
const rx = (src, flags = "i") => new RegExp(src, flags + "g");
export const AI_PATTERNS = [
  /* A1 staged contrast: not X but Y */
  ["not-just-but", rx(`(?:\\bnot|n${AP}t) (?:just|only|merely|simply)\\b[^.!?;]{1,80}?\\bbut\\b`), "staged contrast \"not just X but Y\" (humanizer §1): say the point directly"],
  ["its-not-its", rx(`\\b(?:it|this|that)(?:${AP}s| is| was) not\\b[^.!?]{1,60}?[,;:]\\s*(?:it|this|that)(?:${AP}s| is| was)\\b`), "staged contrast \"it's not X, it's Y\" (humanizer §1)"],
  ["isnt-its", rx(`\\b(?:it|this|that) (?:isn${AP}t|wasn${AP}t)\\b[^.!?]{1,60}?[,;:]\\s*(?:it|this|that)(?:${AP}s| is| was)\\b`), "staged contrast \"it isn't X, it's Y\" (humanizer §1)"],
  ["does-not-mean-it-means", rx(`\\b(?:does not|doesn${AP}t|did not|didn${AP}t) mean\\b[^.!?]{0,80}[.!?]\\s+(?:It|This|That) means\\b`), "staged contrast split over two sentences \"This does not mean X. It means Y.\" (humanizer §1)"],
  ["not-about-its-about", rx(`\\b(?:isn${AP}t|is not|wasn${AP}t|was not) (?:really |just |only )?about\\b[^.!?]{1,60}?[,;:.]\\s*(?:it${AP}s|it is|this is|that${AP}s)? ?about\\b`), "staged contrast \"isn't about X, it's about Y\" (humanizer §1)"],
  /* A2 one-line closers and fragments */
  ["let-that-sink-in", rx(`\\blet that sink in\\b`), "dramatic closer (humanizer §2)"],
  ["read-that-again", rx(`\\bread that again\\b`), "dramatic closer (humanizer §2)"],
  ["thats-the-real", rx(`\\bthat(?:${AP}s| is) the (?:real|whole|actual|true) (?:win|point|lesson|trick|secret|magic|story)\\b`), "one-line closer \"that's the real win\" (humanizer §2)"],
  ["distinction-matters", rx(`\\bthat (?:distinction|difference) (?:matters|is everything)\\b`), "one-line closer \"that distinction matters\" (humanizer §2)"],
  ["message-was-clear", rx(`\\bthe (?:message|lesson|takeaway) (?:was|is) (?:clear|simple)\\b`), "closer that names what the example showed (humanizer §2)"],
  ["make-no-mistake", rx(`\\bmake no mistake\\b`), "dramatic run-up (humanizer §2)"],
  ["no-no-no", rx(`${S}No [^.!?]{1,40}\\.\\s+No [^.!?]{1,40}\\.\\s+No\\b`, ""), "row of fragments \"No X. No Y. No Z.\" (humanizer §2)"],
  ["every-single-day", rx(`\\b[a-z]{2,}\\. [a-z]{2,}\\. [a-z]{2,}\\.(?=\\s|$)`, ""), "words split with periods for emphasis \"every. single. day.\" (humanizer §2)"],
  /* A3 sayings that sound deep */
  ["the-real-question", rx(`\\bthe real (?:question|issue|problem|story|answer) (?:is|here)\\b`), "saying that sounds deep \"the real question is\" (humanizer §3)"],
  ["at-its-core", rx(`\\bat (?:its|their|the|his|her|our) (?:core|heart)\\b`), "saying that sounds deep \"at its core\" (humanizer §3)"],
  ["heart-of-the-matter", rx(`\\bthe heart of the matter\\b`), "saying that sounds deep (humanizer §3)"],
  ["what-really-matters", rx(`\\bwhat (?:really|truly) matters\\b`), "saying that sounds deep \"what really matters\" (humanizer §3)"],
  ["the-deeper-issue", rx(`\\bthe deeper (?:issue|question|problem|truth)\\b`), "saying that sounds deep (humanizer §3)"],
  ["sentence-opener", rx(`${S}(?:Fundamentally|Ultimately|In reality|At the end of the day|In essence),`, ""), "opener that dresses a point as a hidden truth (humanizer §3)"],
  /* A4 staged run-up */
  ["dive-in", rx(`\\b(?:dive|dives|diving|delve|delves|delving|dig|digging) (?:deep |deeper |right )?(?:in|into)\\b`), "run-up \"let's dive in\" (humanizer §4): make the point instead"],
  ["lets-explore", rx(`\\blet${AP}s (?:explore|break (?:this|it|that) down|unpack|take a (?:closer|deeper) look|get started)\\b`), "run-up \"let's explore\" (humanizer §4)"],
  ["heres-the-thing", rx(`\\bhere${AP}s (?:what you need to know|the thing|the deal|the kicker)\\b`), "run-up \"here's the thing\" (humanizer §4)"],
  ["without-further-ado", rx(`\\bwithout further ado\\b`), "run-up (humanizer §4)"],
  ["the-thing-is", rx(`${S}The thing is,`, ""), "run-up \"The thing is,\" (humanizer §4)"],
  ["staged-candor", rx(`(?:${S}(?:Honestly|Frankly|Look)\\?)|\\b(?:real talk|let${AP}s be honest|let${AP}s face it|spoiler alert|buckle up)\\b`), "staged candor \"Honestly?\" or \"let's be honest\" (humanizer §4)"],
  ["quick-note", rx(`${S}(?:Quick note|Heads up|Pro tip|Fun fact)[:!,]`, ""), "run-up label \"Quick note:\" (humanizer §4)"],
  /* A5 arguing with no one */
  ["to-be-clear", rx(`${S}To be clear,`, ""), "arguing with no one \"To be clear,\" (humanizer §5)"],
  ["dont-get-me-wrong", rx(`\\bdon${AP}t get me wrong\\b`), "arguing with no one (humanizer §5)"],
  ["not-saying", rx(`\\b(?:I${AP}m not saying|this is not to say|that${AP}s not to say|this isn${AP}t to say)\\b`), "arguing with no one \"I'm not saying\" (humanizer §5)"],
  ["tempting-approach", rx(`\\b(?:a|one) tempting (?:approach|option|fix|idea|solution)\\b|\\bone might be tempted\\b`), "rejecting an option no one proposed (humanizer §5)"],
  /* B9 stacked qualifiers */
  ["stacked-qualifiers", rx(`\\b(?:could|may|might) (?:potentially|possibly|arguably)\\b`), "stacked qualifiers \"could potentially\" (humanizer §9)"],
  /* C12 overused AI words */
  ["delve", rx(`\\bdelv(?:e|es|ed|ing)\\b`), "AI word \"delve\" (humanizer §12)"],
  ["tapestry", rx(`\\btapestr(?:y|ies)\\b`), "AI word \"tapestry\" (humanizer §12)"],
  ["testament", rx(`\\btestament\\b`), "AI word \"testament\" (humanizer §12)"],
  ["intricate", rx(`\\bintrica(?:te|tely|cies|cy)\\b`), "AI word \"intricate\" (humanizer §12)"],
  ["meticulous", rx(`\\bmeticulous(?:ly)?\\b`), "AI word \"meticulous\" (humanizer §12)"],
  ["pivotal", rx(`\\bpivotal\\b`), "AI word \"pivotal\" (humanizer §12)"],
  ["interplay", rx(`\\binterplay\\b`), "AI word \"interplay\" (humanizer §12)"],
  ["garner", rx(`\\bgarner(?:s|ed|ing)?\\b`), "AI word \"garner\" (humanizer §12)"],
  ["bolster", rx(`\\bbolster(?:s|ed|ing)?\\b`), "AI word \"bolster\" (humanizer §12)"],
  ["underscore", rx(`\\bunderscor(?:e|es|ed|ing) (?:the (?:importance|need|value|point|fact|role|risk)|how|that|why|its|their)\\b`), "AI word \"underscore\" as a verb (humanizer §12)"],
  ["showcase", rx(`\\bshowcas(?:e|es|ed|ing)\\b`), "AI word \"showcase\" (humanizer §12)"],
  ["vibrant", rx(`\\bvibrant\\b`), "AI word \"vibrant\" (humanizer §12)"],
  ["enduring", rx(`\\benduring\\b`), "AI word \"enduring\" (humanizer §12)"],
  ["landscape", rx(`\\b(?:the|this|today${AP}s|current|evolving|ever-evolving|changing|competitive|tech|technology|AI|digital|software|job|hiring|modern|business|security|threat|regulatory) landscape\\b(?! (?:orientation|mode|view|layout))`), "AI word \"landscape\" as an abstract noun (humanizer §12)"],
  ["crucial", rx(`\\bcrucial(?:ly)?\\b`), "AI word \"crucial\" (humanizer §12): say what breaks without it"],
  ["robust", rx(`\\brobust(?:ly|ness)?\\b(?! (?:to|against)\\b)`), "AI word \"robust\" (humanizer §12): name the failure it survives"],
  ["key-adjective", rx(`(?<!\\b(?:primary|partition|sort|shard|cache|api|foreign|composite|unique|hash|routing|idempotency|map|secret|private|public|access|encryption|row|lookup|natural|surrogate|candidate|dedupe|ordering|message|record|search|index|same|hot|the hot|session|signing|license|object|redis|bucket|lock) )\\bkey (?:insight|insights|takeaway|takeaways|role|factor|factors|point|points|benefit|benefits|feature|features|consideration|considerations|aspect|aspects|component|components|difference|differences|player|players|lesson|lessons|idea|ideas|concept|concepts|challenge|challenges|driver|drivers|element|elements|thing|things|reason|reasons|question|questions|skill|skills|metric|metrics|decision|decisions|trade-?offs?)\\b`), "AI word \"key\" as an adjective (humanizer §12)"],
  ["valuable", rx(`\\bvaluable\\b`), "AI word \"valuable\" (humanizer §12)"],
  ["enhance", rx(`(?<!\\b(?:bytecode|CGLIB|privacy)[- ])\\benhanc(?:e|es|ed|ing|ement|ements)\\b(?! plugin)`), "AI word \"enhance\" (humanizer §12)"],
  ["highlight-verb", rx(`\\bhighlight(?:s|ed|ing)? (?:the (?:importance|need|value|role|power)|how|why|that)\\b`), "AI word \"highlight\" as a verb (humanizer §12)"],
  ["additionally", rx(`\\badditionally\\b`), "AI word \"additionally\" (humanizer §12)"],
  ["actually-opener", rx(`${S}Actually,`, ""), "AI opener \"Actually,\" (humanizer §12)"],
  ["quietly", rx(`\\bquietly\\b`), "AI word \"quietly\" (humanizer §12)"],
  ["align-with", rx(`\\balign(?:s|ed|ing)? (?:closely )?with (?:[\\w'’]+ ){0,2}(?:goals|values|vision|strategy|objectives|priorities|mission|expectations|best practices|standards)\\b`), "AI phrase \"align with\" (humanizer §12)"],
  ["deep-dive", rx(`\\bdeep[ -]dives?\\b`), "AI phrase \"deep dive\" (humanizer §12)"],
  ["seamless", rx(`\\bseamless(?:ly)?\\b`), "AI word \"seamless\""],
  ["leverage", rx(`\\bleverag(?:e|es|ed|ing)\\b`), "AI word \"leverage\": use \"use\""],
  ["unlock-power", rx(`\\b(?:unlock|unlocks|unlocking|harness|harnesses|harnessing) (?:the|your|its|their) (?:full )?(?:power|potential)\\b`), "AI phrase \"unlock the power\""],
  ["game-changer", rx(`\\bgame[ -]chang(?:er|ers|ing)\\b`), "AI word \"game changer\""],
  ["cutting-edge", rx(`(?<!cross-)\\bcutting[ -]edge\\b|\\bstate[ -]of[ -]the[ -]art\\b|\\bbest[ -]in[ -]class\\b|\\bworld[ -]class\\b`), "AI sales phrase \"cutting edge\" (humanizer §16)"],
  ["elevate", rx(`\\belevat(?:e|es|ed|ing) (?:your|the|their|our|its)\\b`), "AI word \"elevate\""],
  ["embark", rx(`\\bembark(?:s|ed|ing)?\\b`), "AI word \"embark\""],
  ["realm", rx(`\\brealms?\\b`), "AI word \"realm\""],
  ["plethora", rx(`\\b(?:plethora|myriad)\\b`), "AI word \"plethora\" or \"myriad\""],
  ["foster", rx(`\\bfoster(?:s|ed|ing)?\\b`), "AI word \"foster\""],
  ["holistic", rx(`\\bholistic(?:ally)?\\b`), "AI word \"holistic\""],
  ["synergy", rx(`\\bsynerg(?:y|ies|istic)\\b`), "AI word \"synergy\""],
  ["transformative", rx(`\\b(?:transformative|paradigm shift|revolutioni[sz](?:e|es|ed|ing)|supercharg(?:e|es|ed|ing))\\b`), "AI word \"transformative\" or \"revolutionize\""],
  ["empower", rx(`\\bempower(?:s|ed|ing|ment)?\\b`), "AI word \"empower\""],
  ["navigate-the", rx(`\\bnavigat(?:e|es|ed|ing) (?:the )?(?:complexit(?:y|ies)|intricacies|nuances|challenges|landscape|world of)\\b`), "AI phrase \"navigate the complexities\""],
  ["ever-evolving", rx(`\\bever[ -](?:evolving|changing|growing|expanding)\\b|\\b(?:today${AP}s|this) fast[ -]paced\\b`), "AI phrase \"ever-evolving\" or \"fast-paced\""],
  ["in-the-world-of", rx(`\\bin the (?:world|realm) of\\b`), "AI phrase \"in the world of\""],
  ["worth-noting", rx(`\\bit(?:${AP}s| is) (?:worth (?:noting|mentioning|pointing out)|important to (?:note|remember|understand|mention))\\b`), "AI phrase \"it's worth noting\""],
  ["in-conclusion", rx(`${S}(?:In conclusion|In summary|To sum up|To summarize|To summarise|All in all),`, ""), "AI wrap-up \"In conclusion,\""],
  ["transition-opener", rx(`${S}(?:Moreover|Furthermore|Notably|Importantly|Interestingly|Consequently|Thus|Hence),`, ""), "AI transition opener \"Moreover,\""],
  /* C13 inflated significance */
  ["plays-a-role", rx(`\\bplay(?:s|ed|ing)? (?:a |an )?(?:key|crucial|pivotal|vital|significant|central|critical|important|major|essential) role\\b`), "inflated significance \"plays a crucial role\" (humanizer §13)"],
  ["serves-as", rx(`\\b(?:serves|served|serving|stands|stood|standing) as (?:a|an|the)\\b`), "\"serves as a\" in place of \"is\" (humanizer §18)"],
  ["boasts", rx(`\\bboast(?:s|ed|ing)?\\b`), "\"boasts\" in place of \"has\" (humanizer §18)"],
  ["marks-a", rx(`\\bmark(?:s|ed|ing) (?:a|the) (?:pivotal|significant|major|turning|new era|key|crucial|milestone)\\b`), "inflated significance \"marking a pivotal\" (humanizer §13)"],
  ["sets-the-stage", rx(`\\bset(?:s|ting)? the stage\\b|\\bpav(?:e|es|ed|ing) the way\\b`), "inflated significance \"sets the stage\" (humanizer §13)"],
  ["lasting-legacy", rx(`\\b(?:lasting|enduring|indelible) (?:legacy|mark|impact|impression)\\b`), "inflated significance \"lasting legacy\" (humanizer §13)"],
  ["future-looks-bright", rx(`\\bthe future (?:looks|is) bright\\b|\\bexciting times\\b|\\ba step in the right direction\\b`), "send-off \"the future looks bright\" (humanizer §13)"],
  ["reflects-broader", rx(`\\breflect(?:s|ing)? (?:a |the )?broader\\b`), "inflated significance \"reflects a broader\" (humanizer §13)"],
  ["despite-challenges", rx(`\\bdespite (?:these|its|the|their) challenges\\b`), "stock \"despite these challenges\" (humanizer §13)"],
  /* C15 shallow -ing riders */
  ["ing-rider", rx(`,\\s(?:highlighting|underscoring|emphasizing|emphasising|showcasing|symbolizing|symbolising|reflecting|fostering|cultivating|encompassing|contributing to)\\b`), "-ing rider bolted onto a fact (humanizer §15)"],
  /* C16 sales language */
  ["sales-language", rx(`\\b(?:nestled|breathtaking|must-visit|stunning|renowned|groundbreaking|unparalleled|unrivaled|second to none|diverse array|in the heart of|exemplif(?:y|ies|ied)|profound(?:ly)?)\\b`), "sales language (humanizer §16)"],
  /* C17 borrowed authority */
  ["experts-say", rx(`\\b(?:experts|observers|critics|researchers|studies|industry reports) (?:say|agree|argue|believe|warn|suggest|show|have shown|note)\\b`), "unnamed authority \"experts say\" (humanizer §17): name the source or cut it"],
  /* E22 chatbot leftovers, E23 knowledge disclaimers */
  ["chatbot", rx(`\\b(?:I hope this helps|hope this helps|great question|you${AP}re absolutely right|as an AI\\b|as a language model|happy coding|feel free to reach out|I${AP}d be happy to help)\\b|${S}(?:Certainly|Of course|Absolutely)!`), "chatbot leftover (humanizer §22)"],
  ["knowledge-disclaimer", rx(`\\b(?:as of my (?:last|latest) (?:training|update|knowledge)|my knowledge cutoff|my training data|while specific details (?:are|remain) (?:limited|scarce)|based on (?:the )?available information|not (?:widely|extensively|publicly) (?:documented|available|disclosed)|it is believed that)\\b`), "knowledge disclaimer (humanizer §23)"],
].map(([id, re, why]) => ({ id, re, why }));

/* emoji in a heading (humanizer §20) */
const EMOJI = /\p{Extended_Pictographic}/u;

/* Returns every AI pattern in a piece of text. kind "heading" also checks for emoji. */
export function aiPatterns(text, kind = "prose") {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  const hits = [];
  for (const p of AI_PATTERNS) {
    p.re.lastIndex = 0;
    for (const m of t.matchAll(p.re)) {
      const word = m[0].replace(/^[.!?:]\s+/, "");
      hits.push({ id: p.id, word, why: p.why, snippet: snippetAt(t, m.index, m[0].length) });
    }
  }
  if (kind === "heading" && EMOJI.test(t)) hits.push({ id: "emoji-heading", word: t.match(EMOJI)[0], why: "emoji in a heading (humanizer §20)", snippet: t.slice(0, 70) });
  return hits;
}

/* ---------- 3. code identifiers in quotes ---------- */

const QUOTED = /(?:^|[\s(\[])[‘'"“]([A-Za-z_$][\w$]*(?:\.[\w$]+)*(?:\(\))?)[’'"”](?=$|[\s.,;:!?)\]])/g;
/* An identifier written in quotes in prose: a word with () or a dot or an underscore, a camelCase word, or a word
   that the same page shows as <code>. */
export function quotedCode(text, codeOnPage = new Set()) {
  const t = String(text || "");
  const hits = [];
  for (const m of t.matchAll(QUOTED)) {
    const w = m[1];
    const looksLikeCode = /\(\)$|[._$]/.test(w) || /^[a-z]{2,}[A-Z][a-z]/.test(w) || /^[A-Z][a-z]+[A-Z][a-z]/.test(w) || codeOnPage.has(w) || codeOnPage.has(w + "()");
    if (looksLikeCode) hits.push({ word: w, snippet: snippetAt(t, m.index, m[0].length) });
  }
  return hits;
}

/* ---------- reading a page ---------- */

const REMOVE = "script, style, svg, template, noscript, textarea, [translate='no'], [hidden]";
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const TABLE = new Set(["td", "th", "caption"]);
const BLOCKS = new Set([...HEADINGS, ...TABLE, "p", "li", "dt", "dd", "figcaption", "blockquote", "summary", "pre", "label", "button", "legend",
  "div", "section", "article", "header", "footer", "main", "nav", "aside", "body", "figure", "details", "form", "table", "ul", "ol", "dl", "tr"]);
const INLINE_CODE = new Set(["code", "kbd", "samp", "var"]);

/* The text of a page as a list of units in page order: { kind: heading | prose | table | pre, tag, text, code[], links[] }.
   Inline code becomes "CODE" in the text (so a pattern never matches inside code) and is listed in code[]. */
export function pageUnits(html) {
  const $ = load(html);
  const units = [];
  const meta = { title: $("title").first().text().replace(/\s+/g, " ").trim(), description: ($('meta[name="description"]').attr("content") || "").replace(/\s+/g, " ").trim() };
  const alt = [];
  $("img[alt], [aria-label]").each((_, el) => { const v = $(el).attr("alt") || $(el).attr("aria-label"); if (v && v.trim()) alt.push(v.trim()); });
  $(REMOVE).remove();
  const byEl = new Map();
  const unitFor = (el) => {
    if (!byEl.has(el)) {
      const tag = el.name || "body";
      const kind = HEADINGS.has(tag) ? "heading" : TABLE.has(tag) ? "table" : tag === "pre" ? "pre" : "prose";
      const u = { kind, tag, text: "", code: [], links: [] };
      byEl.set(el, u);
      units.push(u);
    }
    return byEl.get(el);
  };
  (function walk(node, block) {
    for (const c of node.children || []) {
      if (c.type === "text") { if (c.data.trim() || block) unitFor(block).text += c.data; continue; }
      if (c.type !== "tag") continue;
      if (c.name === "br") { unitFor(block).text += " "; continue; }
      if (block && block.name === "pre") { walk(c, block); continue; }
      if (INLINE_CODE.has(c.name)) {
        const u = unitFor(block);
        const code = $(c).text().replace(/\s+/g, " ").trim();
        if (code) { u.code.push(code); u.text += " CODE "; }
        continue;
      }
      if (c.name === "time") { unitFor(block).text += " DATE "; continue; } /* the "Updated" date changes on purpose */
      if (c.name === "a" && $(c).attr("href")) unitFor(block).links.push($(c).attr("href"));
      walk(c, BLOCKS.has(c.name) ? c : block);
    }
  })($("body")[0] || $.root()[0], $("body")[0] || null);
  const out = units.map((u) => ({ ...u, text: u.kind === "pre" ? u.text : u.text.replace(/\s+/g, " ").replace(/\s+([.,;:!?)])/g, "$1").trim() }))
    .filter((u) => u.text || u.code.length);
  const code = new Set(out.flatMap((u) => u.code));
  return { units: out, meta, alt, code };
}

/* ---------- 4. before and after ---------- */

/* number words and their value; "one", "once", "first" and "second" are left out because they are just as often not
   numbers ("no one", "at once", "first, ..."), and "twice" may honestly become "double" */
const NUMBER_VALUES = { zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, million: 1000000, billion: 1000000000,
  third: "3rd", fourth: "4th", fifth: "5th", sixth: "6th", seventh: "7th", eighth: "8th", ninth: "9th", tenth: "10th" };
const NUM = new RegExp(`\\b(?:\\d[\\d,.]*\\d|\\d)(?:%|x|ms|ns|s|k|K|M|B|KB|MB|GB|TB)?(?![\\w])|\\b\\d+(?:st|nd|rd|th)\\b|\\b(?:${Object.keys(NUMBER_VALUES).join("|")})\\b`, "gi");
/* the value of a number as written: "three" and "3" are both "3", "1,000" and "thousand" are both "1000" */
export const numberValue = (w) => { const l = w.toLowerCase(); return Object.hasOwn(NUMBER_VALUES, l) ? String(NUMBER_VALUES[l]) : l.replace(/,(?=\d{3}\b)/g, ""); };
const NEGATION = /\b(?:not|no|never|none|nothing|nobody|neither|nor|cannot|without)\b|n[’']t\b/gi;
const count = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());

export const numbersIn = (t) => [...String(t).matchAll(NUM)].map((m) => m[0].toLowerCase());
export const negationsIn = (t) => (String(t).match(NEGATION) || []).length;

/* Names: a word with a capital inside (HashMap, LeetCode, GitHub), or a capitalized word that is not the
   first word of a sentence (Java, Kafka, Arman). */
export function namesIn(t) {
  const s = String(t);
  const out = [];
  for (const m of s.matchAll(/\b[A-Za-z][A-Za-z0-9]*\b/g)) {
    const w = m[0];
    if (w === "CODE" || w === "DATE" || w === "I") continue;
    const inner = /[A-Z]/.test(w.slice(1)) && /[a-z]/.test(w);
    const capital = /^[A-Z]/.test(w);
    if (!inner && !capital) continue;
    const before = s.slice(0, m.index).replace(/[\s"“‘'(\[]+$/, "");
    const sentenceStart = !before || /[.!?:;]$/.test(before);
    if (inner || (capital && !sentenceStart)) out.push(w);
  }
  return out;
}

/* Compares the old and new version of a page or post. Returns { errors: [], warnings: [] }, each finding { id, message }; the id lets
   humanize-allow.txt waive a finding for one file (for example a fact that was reworded, not lost). */
export function compareUnits(before, after) {
  const errors = [], warnings = [];
  const err = (id, message) => errors.push({ id, message }), warn = (id, message) => warnings.push({ id, message });
  const pick = (units, kind) => units.filter((u) => u.kind === kind);
  /* headings, tables and code blocks stay exactly as they were */
  for (const kind of ["heading", "table", "pre"]) {
    /* a British spelling put right is not a change */
    const a = pick(before.units, kind).map((u) => american(u.text)), b = pick(after.units, kind).map((u) => american(u.text));
    const name = { heading: "heading", table: "table cell", pre: "code block" }[kind];
    const bCount = count(b);
    for (const x of a) { if (bCount.get(x)) bCount.set(x, bCount.get(x) - 1); else err(`compare-${kind}`, `a ${name} changed or is gone: "${x.slice(0, 80)}" (keep ${name}s as they are)`); }
  }
  if (before.meta && after.meta) {
    if (before.meta.title !== after.meta.title) err("compare-title", `the page title changed: "${before.meta.title}" became "${after.meta.title}"`);
    if (before.meta.description !== after.meta.description) err("compare-description", "the meta description changed (keep it as it is)");
  }
  /* paragraphs */
  const pa = pick(before.units, "prose"), pb = pick(after.units, "prose");
  if (pb.length < pa.length) err("compare-paragraphs", `${pa.length - pb.length} paragraph(s) fewer than before (${pa.length} before, ${pb.length} after): check that the standfirst or a paragraph was not dropped or merged`);
  const all = (units, f) => units.flatMap(f);
  const missing = (id, what, a, b, hint) => {
    const bc = count(b);
    const gone = [], fewer = [];
    for (const [x, n] of count(a)) { const m = bc.get(x) || 0; if (!m) gone.push(x); else if (m < n) fewer.push(`${x} (${n} before, ${m} after)`); }
    if (gone.length) err(id, `${what} gone: ${gone.map((x) => `"${x}"`).join(", ")}${hint ? ` (${hint})` : ""}`);
    if (fewer.length) warn(id, `${what} used fewer times: ${fewer.join(", ")}`);
  };
  const prose = (units) => units.filter((u) => u.kind === "prose");
  /* numbers by value; a number that is still there but written another way ("three" became "3") is a warning */
  const nb = all(prose(before.units), (u) => numbersIn(u.text)), na = all(prose(after.units), (u) => numbersIn(u.text));
  missing("compare-numbers", "numbers", nb.map(numberValue), na.map(numberValue));
  const naRaw = new Set(na), naVal = new Set(na.map(numberValue));
  const rewritten = [...new Set(nb.filter((x) => !naRaw.has(x) && naVal.has(numberValue(x))))];
  if (rewritten.length) warn("compare-numbers", `numbers written another way: ${rewritten.map((x) => `"${x}"`).join(", ")} (now ${rewritten.map((x) => `"${na.find((y) => numberValue(y) === numberValue(x))}"`).join(", ")}); keep the old form`);
  /* names; a plural ("CDN" became "CDNs") still counts */
  const singular = (w) => w.replace(/(?<=[A-Za-z]{2})(?:['’]s|s)$/, "");
  const namesB = all(prose(before.units), (u) => namesIn(u.text)), namesA = all(prose(after.units), (u) => namesIn(u.text));
  const afterNames = new Set([...namesA, ...namesA.map(singular)]);
  const goneNames = [...new Set(namesB.filter((x) => !afterNames.has(x) && !afterNames.has(singular(x))))];
  if (goneNames.length) err("compare-names", `names gone: ${goneNames.map((x) => `"${x}"`).join(", ")}`);
  missing("compare-code", "code", all(before.units, (u) => u.code), all(after.units, (u) => u.code), "keep identifiers in <code>");
  missing("compare-links", "links", all(before.units, (u) => u.links), all(after.units, (u) => u.links));
  /* paragraph by paragraph, when the count matches */
  if (pa.length === pb.length) {
    pa.forEach((u, i) => {
      const v = pb[i];
      const na = negationsIn(u.text), nb = negationsIn(v.text);
      if (na !== nb) warn("compare-negation", `paragraph ${i + 1}: ${na} negation(s) before, ${nb} after, read it again for a changed meaning: "${v.text.slice(0, 90)}…"`);
      const wa = u.text.split(/\s+/).length, wb = v.text.split(/\s+/).length;
      if (wa >= 12 && wb < wa * 0.6) warn("compare-shorter", `paragraph ${i + 1} is much shorter (${wa} words before, ${wb} after), check that no claim was dropped: "${v.text.slice(0, 90)}…"`);
    });
  }
  return { errors, warnings };
}

/* A plain text post (LinkedIn, X) as units: paragraphs split on blank lines. `code` in backticks counts as code. */
export function textUnits(text) {
  const units = String(text || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => {
    const code = [...p.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    const links = [...p.matchAll(/https?:\/\/\S+[^\s.,;:!?)]/g)].map((m) => m[0]);
    return { kind: "prose", tag: "p", text: p.replace(/`[^`]+`/g, " CODE ").replace(/\s+/g, " ").trim(), code, links };
  });
  return { units, meta: null, alt: [], code: new Set(units.flatMap((u) => u.code)) };
}

function dedupe(arr, key) { const seen = new Set(); return arr.filter((x) => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); }
