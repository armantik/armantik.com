# armantik.com

Personal site of Arman Ajabkhani. Plain HTML, CSS and a little JavaScript. No build step, no framework: GitHub Pages serves the files exactly as they are.

## What's where

```
armantik.com/
├── index.html                 home page: hero, the three Lab tracks, about, experience, now, toolbox, writing, contact
├── content.js                 THE file you edit to add things (articles, talks, lab guides, links, switches)
├── lab/
│   ├── index.html             the Learning Lab (system design, algorithms, Java), built from content.js
│   ├── *.html                 one file per guide; each one works on its own
│   ├── system-design-casebook.html   the System Design Casebook: the hub for its case studies
│   ├── system-design/
│   │   ├── <name>/index.html  one page per case study (url-shortener, news-feed, chat-system, notifications, autocomplete, web-crawler, nearby-places, ticket-booking, ride-sharing, video-streaming, file-sync, collaborative-editor, key-value-store, payment-system)
│   │   ├── casebook.css       the casebook's styles, shared by the hub and the case study pages
│   │   └── casebook.js        the casebook's simulators, videos and progress ticks, shared the same way
│   └── data/                  question bank for the Senior Java Backend Guide
├── writing/
│   ├── index.html             all articles, posts and talks, built from content.js
│   └── _template.html         copy this to write an article on your own site
├── videos/index.html          the whiteboard videos, built from content.js (switch: show.videos)
├── help/
│   ├── index.html             How I help: the five ways, as tiles (switch: show.help)
│   └── */index.html           one short page each: interview prep, mentoring, technical hiring, workshops, AI-assisted development
├── mentoring/index.html       old address, forwards to help/
├── card/index.html            landing page for the NFC tag and the QR code on the business card (noindex; open armantik.com/card/)
├── brand/index.html           colors, type and the mark (not in the menu; open armantik.com/brand/)
├── privacy/index.html         what the site and your email do with visitors' data (linked from the footer)
├── assets/
│   ├── style.css              shared look; change a color once and every page follows
│   ├── site.js                builds the lists from content.js (no need to edit)
│   ├── theme.js               the light and dark switch (no need to edit)
│   ├── analytics.js           the Cloudflare Web Analytics visit counter; paste your token at the top to switch it on (see Visit counter)
│   ├── help-foot.css          the "How can I help?" band with your contact ways, at the bottom of the Lab, Writing and Lab guides
│   ├── character/             Arman drawn in ink with a yellow cap, one WebP per pose (see The drawn character below)
│   ├── icons/                 hand-drawn icons as separate SVG files (for print, slides and posts)
│   ├── fonts/                 the fonts, served from this site instead of Google (see Fonts and the security tag below)
│   ├── og-image.png           the 1200x630 image shown when a page is shared on LinkedIn, Slack and the like
│   ├── logo.svg, logo-dark.svg  the Arman✓ logo with fixed colors, for slides and print
│   └── favicon.svg            the A✓ mark, the browser tab icon
├── 404.html                   shown for missing pages
├── sitemap.xml                the pages search engines should list (see Search engines below)
├── robots.txt                 points search engines to the sitemap
├── favicon.ico                the mark for old browsers and search results
├── apple-touch-icon.png       the mark on the iPhone home screen
├── tools/
│   ├── prerender.js           writes the lists from content.js into the HTML (see "After you edit content.js")
│   ├── icons.js, icons.json   the hand-drawn icons
│   ├── whiteboards.js         redraws the whiteboards on the Lab guides; one file per page in tools/whiteboards/
│   └── logo.py                draws the logo and the mark (see Logo and mark below)
├── CNAME                      tells GitHub Pages to serve this repo at armantik.com
├── .nojekyll                  tells GitHub Pages to serve files as they are (keep it)
├── tools/ci/                  the checks that run on every pull request (see Checks below); words.txt is the spelling check's word list, humanize-allow.txt the humanize check's exceptions
└── .github/workflows/         site-checks.yml runs those checks on GitHub
```

## Add things

### An article or post that lives elsewhere (Medium, LinkedIn)

Open `content.js`, find `writing: [`, and add a block:

```js
{
  title: "Benchmarking MCP servers in four languages",
  date: "2026-02-15",
  href: "https://medium.com/@you/your-article",
  source: "Medium",
  summary: "What I measured, and why Java and Go came out on top."
},
```

Save, run `node tools/prerender.js`, commit, push. It appears on the home page (the five newest) and on `/writing/`, sorted newest first. The date only sets the order; it isn't shown.

### An article on your own site

1. Copy `writing/_template.html` to `writing/2026-11-short-title.html`.
2. Replace every `[LIKE THIS]` placeholder. The template shows each building block: heading, paragraph, list, code, quote, table, image, note.
3. Images go in `assets/` and are referenced as `../assets/name.png`.
4. Add a block to `writing: [` in `content.js` with `href: "writing/2026-11-short-title.html"` and `source: "armantik.com"`.
5. Run `node tools/prerender.js`, then commit and push.

Tip: inside `<pre><code>`, write `&lt;` instead of `<` and `&gt;` instead of `>`, so Java generics like `List<String>` show correctly.

### Services

The "How I can help" cards come from `services: [` in `content.js`. Each card has a title, one sentence and up to four points. The card titles are also listed in the Contact section, under the consulting line. `show.services: false` hides the section, that list and the consulting line together.

### Your email address and phone number

Neither is written anywhere as text, so spam bots and crawlers can't collect them. Both are stored as scrambled bytes (reversed, then XOR'ed with a key in `assets/site.js`) and put together in the browser only when a person is there:

- **Email** (`links.emailBytes` in `content.js`): pages show the address as an image, `assets/email.svg`, drawn from the letter shapes so there is no text to scrape. Email me and Copy email decode the address only when they are used. If the address changes, redraw the image too (ask Claude, or render the new address in JetBrains Mono Medium and convert the text to outlines).
- **Phone** (`C` in the script at the bottom of `card/index.html`, the only page that has it): the Call or text button says "Show number". The first tap shows the number, the second one calls. Save contact builds its contact file when it is tapped.

To change either one, open the browser console on any page of the site, run this with the new value, and paste the result into `emailBytes` or `C`:

```js
AA.scramble = function (s) { var K = [133, 28, 142, 76, 200]; return JSON.stringify(s.split("").map(function (c, i) { return c.charCodeAt(0) ^ K[i % K.length]; }).reverse()); };
AA.scramble("+46700000000")
```

Write the phone number with country code and no spaces. Set `emailBytes` or `C` to `[]` to hide that one.

### The How I help pages

Each page in `help/` has the same four parts: a one line summary, a "How I can help" paragraph with a short list, "The plan" (a numbered step diagram) and "Interested?" with the contact buttons. To change a step in the plan, edit its `<li>` inside `<ol class="plan">`: `s` is the step name, `d` what happens, `w` how long or when. Three to five steps fit best. `show.help: false` in `content.js` hides the links to these pages in the menus, on the home page and on the card.

### The Ask me form

The **Ask me** buttons open a Google Form, **Ask Arman**, in your Google Drive. Answers land in the sheet **Ask Arman (Responses)**, and Google emails you for each new one. The form asks for a name, an email, the topic, a few lines, a timeline, the preferred language (English or Persian), a LinkedIn or CV link, and consent to keep the details only for replying.

- **Where the buttons are:** under "Interested?" on each How I help page, under "Not sure which one?" on the How I help hub, in Let's talk on the home page (plus its "Something else? Ask me" link), as "ask me" in the contact row of the footer band, and in the keep in touch row on the card.
- **The address** is `links.ask` in `content.js`. Set it to `""` to hide every Ask me button.
- **A button can open the form with its topic already ticked:** `data-ask-topic="Interview prep"` on the link, written exactly as the option in the form. That needs `links.askTopicField`, the id of the topic question, which **Get pre-filled link** in the form shows (`entry.` followed by digits). `assets/site.js` and `tools/prerender.js` both build these links, so the HTML matches.
- **To change the questions**, edit the form in Google Forms. The site needs no change unless you rename a topic; then change `data-ask-topic` on that help page too.
- The line beside the help page buttons promises a reply within two working days. Change it in the six `ask-note` lines if that changes.

### The How can I help footer

At the bottom of the Lab, the Writing pages, the article template and every Lab guide sits a "How can I help?" band. On the left: "Hard to understand?" and "Interview soon?", each with a tick. On the right: "Write to me" with the same contact ways as Let's talk on the home page (your email as an image, ask me, copy email, email me, LinkedIn, Medium, YouTube), then Interview prep (with a tick) and All the ways I help. Its styles are in `assets/help-foot.css`, which carries its own light and dark colors so the same band fits the site pages and the Lab guides.

- **Where it sits:** on site pages just above `<footer class="site-foot">`; on Lab guides after the guide. Lab guides and case studies have no site footer, so a one line copyright note follows the band there: `<p class="aa-copy">` (styles in the same file; copy it from any guide). The Lab guides now load `content.js` and `assets/site.js` at the bottom, so Email me and Copy email work there too, and the two help links follow `show.help` everywhere.
- **The System Design Casebook pages** add `aa-pad` to the class, like their bar on top.
- **To change the words**, edit them in every page that has `id="help-foot"` (search for it). To add the band to a new page, link `assets/help-foot.css`, copy the `<aside class="aa-helpfoot">` block from a page of the same kind, and make sure the page loads `content.js` and `assets/site.js`.
- The home page, the How I help pages and the card leave it out on purpose: each already ends with a way to reach you.

### Hand-drawn icons

Every page uses the same marker style icons, drawn with rough.js: one per section in the left rail, a large one above the title of each inner page, and smaller ones on the Lab cards, the How I help tiles and rows, and the buttons. They are inline SVG, so their lines take the text color (dark on light, light on dark) and the scribble fill is petrol (styles: `.ico`, `.sec-ico`, `.page-ico` in `assets/style.css`). The Lab track icons on the home page and the Lab page come from `<template id="ico-...">` blocks near the bottom of those pages. All icons are shown on `/brand/`.

To use an icon somewhere new, copy its SVG from `tools/icons.json` and wrap it, for example `<span class="sec-ico" aria-hidden="true">...</span>` before a `/path` label. Copies with fixed colors for print and slides are in `assets/icons/`. To redraw or add one: `npm install roughjs`, edit the shapes in `tools/icons.js`, and run `node tools/icons.js assets/style.css`.

### The drawn character

The same drawing of Arman that is in the videos and thumbnails: black ink, and only the cap in yellow (RGB 255 205 28), the one exception to "no second bright color" on `/brand/`. He is on three pages: waving in the home page hero and standing with his arms crossed in its About section, explaining at the top of Videos, and scratching his head on the 404 page. To add him to another page header, put `has-me` next to `hero` or `page-head` and add `<img class="me" ...>` as the last thing inside it, with its `width`, `height` and an `alt` that says what he does (styles: `.has-me` in `assets/style.css`). In a section, put `has-me` next to `sec` and the image after `.sec-body`, with `loading="lazy"`: he is smaller there and stands on the rule of the next section. He stands to the right of the text, so he must look left: mirror a pose that looks right. The files are 960 px wide (775 for the arms crossed one) with a white fill inside the outline, because plain ink lines disappear on the dark theme. Do not redraw or restyle the face, and use him once per page (the home page is the exception: the hero and About). In `lab/system-design-game.html` he is still one image, but it moves: he thinks beside the question (`thinking`), then reacts beside the answer (`thumbs-up`, `facepalm`, `shocked`), and looks unhappy at a D (`stressed`). Those five files are 480 px high.

### Whiteboard drawings

Some Lab guides have a whiteboard section: hand-drawn boards that explain how each approach works, the way you would sketch it in an interview. Each board is an `<article class="wb">` with a heading, what the approach remembers, a drawing, a few handwritten steps and "The catch". The boards are styled in `assets/whiteboard.css` (a white board in light mode, a dark glass board in dark mode), and their text uses the Kalam handwriting font. `assets/whiteboard.css` loads Kalam itself from `assets/fonts/`, so a page with boards only links that one file.

The drawings are inline SVG made with rough.js. `tools/whiteboards/kit.js` has the drawing pieces (arrows, boxes, array cells, tables, nodes and edges, grids, timelines, database cylinders, dots and crosses), and each page has its own file in `tools/whiteboards/` (for example `rate-limiter.js`) that says which page it draws on and what each board shows. The runner writes each drawing between `<!-- wb:NAME -->` and `<!-- /wb:NAME -->` in that page. To change or add a board: `npm install roughjs`, edit the page's file in `tools/whiteboards/`, and run `node tools/whiteboards.js` (every page) or `node tools/whiteboards.js rate-limiter` (one page). Everything else on a board is plain HTML in the page. Keep the numbers on a board the same as the page's own example, and check them against the page's code. On the System Design Casebook, a section's boards sit under its own "Whiteboard" heading, so each board title is an `<h4>`, and the boards file is named after the section (`casebook-faults.js` for IV.7). `tools/ci/check-casebook.mjs` lists the numbers each board must show, taken from that section's simulator.

To use the boards outside the site (a LinkedIn post, slides, a talk), save them as PNG files: `cd tools/ci && npm ci && npx playwright install chromium` once, then `npm run whiteboards`. It saves every board on the site, each with its page address in the corner, into `tools/ci/whiteboards-png/` (not committed). The PNGs are 1080 px wide, LinkedIn's width. `node export-whiteboards.mjs two-sum` saves only the pages whose path contains `two-sum`, `--theme dark` gives the dark board, and `--width`, `--scale` and `--out` change the size and the folder. Nothing runs it on pull requests.

### A video on the Videos page

`videos/index.html` lists the whiteboard explainers from `videos: [` in `content.js`, newest first. To add one, copy a block and fill in the video id (`yt`, the part after `watch?v=`), the length as YouTube shows it, a one or two sentence summary, and `post`, the page on this site that goes with the video (with `postLabel` for the words on its link; "Read the post" if you leave it out). Save the thumbnail as a 1280 × 720 JPG in `assets/` and put its path in `thumb`, with an `alt` that says what the picture shows. Then run `node tools/prerender.js`. Each card uses the same player as the posts, so nothing loads from YouTube before a visitor presses play. While a video is private or unlisted on YouTube, keep `hidden: true` on its block (the HashMap video has it today). The channel link (`links.youtube`) also sets the YouTube buttons next to Medium and the Subscribe button on the page; leave it empty to hide them all. `show.videos` hides the page's list and the Videos link in the menus.

### A YouTube video on a page

A page shows the video as a picture kept on this site with a play button, and the player loads from `www.youtube-nocookie.com` only after the visitor presses play (`assets/yt.js`). It is used at the top of `lab/ai-engineering-patterns.html` and `writing/2026-12-java-concurrent-collections.html`; the System Design Casebook has the same player inside `casebook.js` (see IV.11 below). To add a video to another page: copy the guide's `<div class="yt">` block and the note under it, put the video id in `data-yt` and in the YouTube link, save the thumbnail as a 1280 × 720 JPG in `assets/`, copy the `.yt` styles from that page's `<style>`, add `<script src="../assets/yt.js" defer></script>` under the `analytics.js` line, and add `frame-src https://www.youtube-nocookie.com` to that page's security tag. `www.youtube-nocookie.com` is already in `OUTSIDE_SITES` in `tools/ci/check-privacy.mjs` and named on the privacy page.

### Logo and mark

The logo is **Arman✓**: read aloud it says armantik, Arman plus tik (the tick). It sits top left on every page and in the bar on top of every Lab guide. The mark, **A✓**, is the short form for small places: the browser tab (`assets/favicon.svg`, `favicon.ico`), the iPhone home screen (`apple-touch-icon.png`), the card page and the share image.

Both are drawn from JetBrains Mono Bold. The tick is drawn, not typed: its short arm runs parallel to the A's right leg, its long arm parallel to the left leg, in the font's stroke weight. Every copy in the pages is an inline `<svg data-logo="logo">` or `<svg data-logo="mark">`; the letters take the text color, and the tick takes `--logo-tick` (petrol on the site, set in `assets/style.css`). To change the drawing, edit `tools/logo.py` and run it as its first lines say. It rewrites the asset files and every inline copy. `assets/og-image.png` holds a copy of the mark too, so update it by hand.

### A talk

Add a block to `talks: [` in `content.js` (title, date, event, href, summary). Turn on `show.talks`, then run `node tools/prerender.js`.

### A new Lab guide

1. Put the HTML file in `lab/`, for example `lab/consistent-hashing.html`.
2. Add a block to `lab: [` in `content.js`. `group` is one of `system-design`, `algorithms`, `java`. The home page card for that track updates by itself.
   For an algorithm, add the problem links (only the statement; the solution stays your own):
   ```js
   problems: [
     { site: "LeetCode", label: "70. Climbing Stairs", href: "https://leetcode.com/problems/climbing-stairs/" },
     { site: "NeetCode", href: "https://neetcode.io/problems/climbing-stairs" }
   ]
   ```
3. Optional: copy three things from the top of any existing guide so the new one matches: the `<script src="../assets/theme.js">` line, the `<style>` block that starts with `/* armantik.com bar`, and the `<nav class="aa-labbar">` line (plus the `<p class="aa-prob">` line for an algorithm). For the "How can I help?" band at the end, also copy the `assets/help-foot.css` link and the `<aside class="aa-helpfoot">` block, and add the `content.js` and `assets/site.js` lines before `</body>` (see "The How can I help footer"). System design guides should not link to other sites.
4. For an algorithm, start the page with the problem, step by step. Add `<link rel="stylesheet" href="../assets/problem.css">` under the `theme.js` line, then copy the `<section class="pb" id="problem">` block and the `<h2 class="pb-solve-h" id="solve">` line that follows it from any algorithm guide (for example `lab/two-sum.html`), right after the guide's `</header>`. Fill in the six steps in your own words, with your own example: what you get, what you return, the rules, try it by hand, edge cases to check, and the question behind the solutions. The section takes its colors from the guide, in light and dark. Small drawings are available: `pb-cells` for an array or a grid (classes `on`, `hl`, `w`), `pb-line` for ranges on a number line, `pb-table` for a short table of calls.

### The System Design Casebook and its case study pages

`lab/system-design-casebook.html` is the hub: foundations, method, scaling, building blocks, review, and a link to every case study. Five case studies have a page of their own in `lab/system-design/<name>/index.html` (URL shortener, news feed, chat system, ride sharing, file sync); the other nine still sit in the hub. Each page has the question as its title, a short answer at the top (requirements, the key numbers, the design in three sentences), the case study with its video and simulators, links to the building blocks it uses, the next case study, and a line pointing to interview prep.

- The hub and the pages share `lab/system-design/casebook.css` and `casebook.js`. Each part of the script runs only when its topic is on the page (the `NEED` list at the top of the script), so one file serves every page.
- Old links such as `system-design-casebook.html#c-url` forward to the new page (the small script in the hub's `<head>`). Add a case study there when you move one out.
- "Mark done" ticks are kept per topic in the browser and shared by the hub and the pages: links in the contents carry `data-sheet="c-url"` so a tick shows wherever that case study is listed.
- IV.11 Microservice plumbing embeds one YouTube video (`<div class="yt" data-yt="VIDEO_ID">`). The page shows a picture kept on this site (`lab/system-design/microservices-mistakes.jpg`) with a play button, and the player loads from `www.youtube-nocookie.com` only after a click. That host is allowed in the hub's security tag (`frame-src`), in `OUTSIDE_SITES` in `tools/ci/check-privacy.mjs`, and named on the privacy page. To embed another video on a page, copy the block, and add the `frame-src` part to that page's security tag.
- To move another case study out, copy one of the five pages, move the section's content into it (don't leave a copy in the hub), put a short link block in its place in the hub, point its links in the hub's contents and use case map at the new page, add it to the forwarding script, the case study list in each page's side rail, and `sitemap.xml`.

## Hide and show

- **A whole section:** in `content.js`, set its switch under `show:` to `false` or `true`. Talks and the Persian name in the footer start switched off. (If you switch the Persian name on, add `<link rel="stylesheet" href="../assets/fonts/vazirmatn.css">` after the `site.css` font link in each page for the nicest Persian type, as `brand/index.html` does.)
- **One item:** add `hidden: true` to its block. Remove the line (or set `false`) to show it.
- **A link button:** leave its value empty in `links:` (for example `github: ""`) and the button disappears.
- After any of these, run `node tools/prerender.js` (see below).
- **Check hidden things before going public:** open `https://armantik.com/?preview`. Hidden sections and items appear with a yellow "hidden" tag. Visitors without `?preview` never see them. (It is a convenience, not a secret: anyone who knows the trick can use it, so don't put anything private in the repo.)

## After you edit content.js

Run this from the repo folder, then commit:

```bash
node tools/prerender.js
```

It writes the Lab page list, the Lab cards on the home page, the Writing lists and the guide count into the HTML files, takes `hidden: true` items out, and sets the `hidden` attribute on everything a `show:` switch turns off (and the `href` on every `links:` button). A list whose switch is off (Talks today) stays empty, in the HTML and in the browser, so a talk you add before announcing it is not in the page source; `?preview` still shows it. Search engines and AI crawlers that read a page without running JavaScript (ChatGPT, Claude and Perplexity among them) then see the same lists a visitor does. In the browser, `assets/site.js` still draws the lists from `content.js` with the same code, so if you forget to run it the site still looks right; only the plain HTML is out of date until you do. It needs Node and nothing else. `node tools/prerender.js --check` only reports which pages are out of date.

## Search engines

- **`sitemap.xml`** lists every page that should show up in search: home, How I help and its five pages, the Lab and each guide, each System Design case study page, Writing, Videos, Privacy. When you add a page (a Lab guide, a help page, an article on your own site), add a `<url>` line for it and set `<lastmod>` to the date you changed it.
- **`robots.txt`** points search engines to the sitemap and keeps them out of `tools/` and the article template.
- **Every indexable page** has a `<title>` and a description written for what people search for ("system design interview prep", "Two Sum LeetCode 1 in Java", "Claude Code setup"), and a `<link rel="canonical">` with its address on armantik.com. Copy both when you add a page.
- **Structured data** (the `<script type="application/ld+json">` block in the head) tells Google who you are and what each page is: a Person on the home page (no email or phone in it), a Service on each How I help page, a LearningResource on each Lab guide, and breadcrumbs. Check a page at [search.google.com/test/rich-results](https://search.google.com/test/rich-results).
- **Kept out of search** with `noindex`: the card, the brand page, the old mentoring address and the 404 page.

## Light and dark theme

Every page, including each Lab guide, opens in the dark theme. The **Light / Dark** button in the header switches it; the visitor's choice is remembered in that browser and carries across pages. To change the default, edit `DEFAULT` at the top of `assets/theme.js` (`'dark'`, `'light'` or `'system'`). Dark colors are defined next to the light ones at the top of `assets/style.css`.

## Preview on your computer

Double-click `index.html`; it opens in your browser and works without a server. Or, for exact GitHub Pages behavior:

```bash
cd armantik.com
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish on GitHub Pages with armantik.com

One time setup:

1. Create a public repository on GitHub, for example `armantik.com`, and push these files to the `main` branch.
   ```bash
   cd armantik.com
   git init && git add . && git commit -m "First version of armantik.com"
   git branch -M main
   git remote add origin git@github.com:YOUR-USERNAME/armantik.com.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
3. Still in Settings → Pages, **Custom domain**: `armantik.com`. Save. (The `CNAME` file already contains it.)
4. In Cloudflare DNS for armantik.com, add these records with the proxy **off** (grey cloud, "DNS only"):
   - `A` record, name `@`, values `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (four records)
   - `CNAME` record, name `www`, target `YOUR-USERNAME.github.io`
5. Wait for GitHub to show the certificate as ready (minutes to an hour), then tick **Enforce HTTPS**.
6. Optional, later: turn the Cloudflare proxy on (orange cloud) and set SSL/TLS mode to **Full (strict)**.

After that, every `git push` to `main` updates the live site in about a minute.

## Checks

Every pull request, every push to `main` or a version branch (`v6`, `v7`, ...), and a manual run from the **Actions** tab (**Site checks → Run workflow**) checks the whole site. The result shows on the pull request; click **Details** for the list of problems, each with the file it is in.

| Check | Fails when |
|---|---|
| Links, scripts, search tags, sitemap | a link or image points to a missing file; a script or JSON-LD block does not parse; an indexable page lacks a title, description, canonical link or structured data; `sitemap.xml` misses a page, lists a noindex page or a missing file |
| SEO and AI visibility | a title is over 65 characters or a description over 160; a page has no or more than one `<h1>`, no `lang`, `og:site_name`, `og:image` or `twitter:card`; a structured data node has no `@type`, or a breadcrumb or `url` points to a page that does not exist or the last breadcrumb is not the page itself; a `sitemap.xml` address has no valid `lastmod`, has one in the future, or is listed twice; `robots.txt` shuts a crawler out of the whole site; `llms.txt` is missing, lacks its heading or summary, or links to a page that does not exist or is not indexable; an indexable page has no link to it from any other page. Run it alone with `node check-seo.mjs` |
| Writing style | an em dash, en dash or spaced hyphen is used as punctuation in visible text, a title, a description or `content.js` (the house rule below). A lone dash for an empty value and a minus sign like `n - 1` are fine |
| Contact details | the email address or phone number appears as plain text anywhere, or the phone number's scrambled bytes or a `tel:` link appear outside the card page |
| Privacy and security | a page or stylesheet loads a font, script, stylesheet, image, video or frame from another site (Google Fonts included); a page has no security tag, has it after a script or stylesheet, or its tag lets in another site; a script saves something in the visitor's browser that the privacy page does not name, or sets a cookie; or, in a real browser, a page asks another site for anything or the security tag blocks something the page needs |
| Lists in the HTML | `content.js` changed but `node tools/prerender.js` was not run, so the Lab, Writing, Talks and Videos lists in the HTML files are out of date (once that script is on the branch) |
| Facts agree across pages | the home page, `/help/` and the card do not list the same help pages in the same order under the same names (the "Let's talk" ticks may use short names); a "five ways" or "All five" does not match the number of help pages; "All 14 guides" does not match `content.js`; a guide's "4 solutions" tag, its "Four ways to solve it" and its "All four compared" disagree; the problem links at the top of a guide differ from `content.js`; a "14 case studies" does not match the casebook; the years of experience or the job title differ between pages; the card mentions 0+X; a page's "Updated" date differs from its structured data, its `article:modified_time` or `sitemap.xml` |
| Java guide | an entry is missing a field, ids are not 1, 2, 3 ..., a topic is split, a Basic question comes after an Advanced one in its topic, `code` or **bold** markup is broken, or any count shown to people (page title, search tags, header, Lab card, links) differs from the data |
| Interview bank guard | a guide question repeats wording from the private interview bank (only runs when the `INTERVIEW_BANK` secret is set) |
| Spelling | a word in the text people read (pages, titles, descriptions, alt text, `content.js`, the Java guide's questions and answers; not code) is not in the American English, software or company dictionaries, or in `tools/ci/words.txt`; or a name with inner capitals like GitHub also appears as "Github" |
| Humanized text | a word in the text people read is British spelling (serialised, whilst, colour, cancelled, centre), or `words.txt` lets one through; an obvious AI writing pattern appears: a staged contrast like "not just X, but Y" or "it's not X, it's Y", a one-line closer, a run-up like "let's dive in", "Moreover," or "Furthermore," to open a sentence, words like delve, crucial, robust, pivotal, quietly, leverage, "plays a key role", "serves as a", a chatbot leftover, an emoji in a heading (the full list is `AI_PATTERNS` in `tools/ci/humanize-rules.mjs`); or a code identifier is written in quotes instead of `<code>`. On a pull request whose branch name contains `humaniz` (`humanize/...`, `copy/...-humanized`) it also compares every changed page with `main`: headings, tables, code blocks, the title and the description stay the same, no paragraph goes missing, and every number, name, code identifier and link is still there. A changed negation ("waits" became "cannot be added"), a much shorter paragraph or a number written another way ("three" became "3") is a warning to read the sentence again. Run it alone with `node check-humanize.mjs`, or `node check-humanize.mjs --base origin/main` to compare too |
| HTML validation | the markup is broken: unclosed or misnested elements, duplicate ids, invalid attributes, images without alt text. Accessibility details are listed as warnings |
| Browser smoke test | a page throws a JavaScript error, a local file fails to load, a page is wider than a 390px phone, a link points to a missing `#anchor`, the theme switch does nothing, or the Java guide does not render, filter and open all its questions |
| System Design Casebook | a building block section (IV.7 on) lacks its structure, rail link, term definitions, glossary entries or Review additions; a simulator shows the wrong result for fixed inputs; the hero's topic count differs from the rail; a count word that would drift is back; the casebook CSS uses a color outside the theme's variables; or a JavaScript error happens while it clicks through the simulators |
| Layout and contrast | in the light or the dark theme, at 390px, 768px or 1280px wide, with the real fonts: text overlaps other text or an icon, image or button; text is cut off by the box it sits in; text, an image or a control sticks out past the edge of the screen (code blocks and tables that scroll sideways are fine); text is fainter than WCAG AA allows against its background (4.5 to 1, or 3 to 1 for large text); or the page did not switch to the theme asked for |
| Outside links | a link to another site is gone (404 or 410), the site no longer exists, or it keeps answering with a server error. Runs as its own job, also every Monday morning. Sites that refuse automated visitors (LinkedIn) are listed as warnings to open by hand |

**When a check is wrong, not the site:**

- **A word is spelled right but the spelling check flags it** (a name, a tool): add it to `tools/ci/words.txt`, one per line. Not a British spelling: write the American one instead.
- **The humanize check flags wording that is right on purpose** (your own words, a name like "Deep dive", a quote): add a line to `tools/ci/humanize-allow.txt` with the file, the rule id shown in brackets at the end of the finding, and the reason after a `#`. The same works for a fact that was reworded rather than lost (`compare-numbers`). The check warns when a line there no longer matches anything.
- **Text is faded on purpose** (the step drawings in the Lab guides dim what is done): low contrast there is a warning, not a failure. The list is `FADED_ON_PURPOSE` at the top of `tools/ci/layout.mjs`. Today it holds the small grid coordinates and the done or past steps in Two Sum, Merge Intervals, Number of Islands and Word Search, and the stages a query never reaches in the casebook's IV.16 Database performance.
- **You decide to show 0+X on the card:** remove that line from `NOT_ON_CARD` at the top of `tools/ci/check-facts.mjs`.

**Screenshots:** every run saves a picture of every page in both themes at all three widths. Open the run in the **Actions** tab, scroll to **Artifacts** and download **screenshots** (kept for 14 days). It is the quickest way to look the whole site over after a change.

Run them on your computer before pushing:

```bash
cd tools/ci
npm ci
npx playwright install chromium   # once
npm run all                       # or one at a time: static, privacy, facts, guide, bank, spelling, humanize, html, smoke, casebook, layout, links
SCREENSHOTS=screenshots npm run layout   # also saves the pictures, in tools/ci/screenshots/
```

If `npx playwright install` is not possible on a computer, point the browser checks at a Chrome you already have: `CHROME_PATH=/path/to/chrome npm run layout`.

**Check a LinkedIn or X post** with the same rules before posting: save it as a text file and run `node check-humanize.mjs --text post.txt` in `tools/ci`. It also flags dashes. Add `--before draft.txt` to compare it with the draft you started from: every number, name, `code` in backticks and link must still be there.

**The interview bank guard** compares the guide with your private question bank without the bank ever being in this repository. Store the bank once as a repository secret: **Settings → Secrets and variables → Actions → New repository secret**, name `INTERVIEW_BANK`, value the gzip + base64 JSON described at the top of `tools/ci/check-bank.mjs`. Its findings name only the guide question number, never the bank's text. Pull requests from forks never receive secrets, so for them the guard is skipped.

To block merging when a check fails: **Settings → Rules → Rulesets → New branch ruleset**, target `main` and `v*`, turn on **Require status checks to pass**, and add **Check the site**. Leave **Outside links** out of the required checks: another site going down should not stop you from publishing.

## Edit with Claude Code

Open this folder in Claude Code and ask in plain words, for example:

- "Add my new Medium article to the site: <link>, published 2 Nov, one line summary: ..."
- "Turn this text into an article page on the site using writing/_template.html, and add it to content.js."
- "Add this HTML guide to the Lab under algorithms, with the armantik.com bar."
- "Switch on the writing section."

Claude Code can follow this README to do it.

## House rules for copy

- No dashes as punctuation. Use commas, colons, or "to" for ranges (2021 to 2023).
- No employer logos, and only public information about current and past employers.
- Describe yourself as an engineer who builds, writes and mentors.

## Colors

| Name   | Hex       | Use                                  |
|--------|-----------|--------------------------------------|
| Petrol | `#0F5C55` | accent, links, the tick, the mark, card stripe |
| Ink    | `#16211F` | main text                            |
| Paper  | `#FAFBF9` | background                           |
| Slate  | `#4A5855` | secondary text                       |
| Mist   | `#DCE3E0` | rules and borders                    |
| Wash   | `#E4EFEC` | tags, notes                          |
| Sea    | `#5BB8AA` | petrol on dark backgrounds           |
| Night  | `#0F1614` | dark mode background                 |

Fonts: Schibsted Grotesk (text, and headings at weight 600), JetBrains Mono (labels, dates, code), Vazirmatn (Persian). All free Google Fonts, but served from this site. Full details, with RGB and CMYK, at `/brand/`.

## Visit counter

- **Cloudflare Web Analytics** counts page views with no cookies and nothing saved in the browser. `assets/analytics.js` is loaded by every page and holds the site token in `TOKEN` at the top. The site is served by GitHub Pages and is not proxied by Cloudflare, so Cloudflare's automatic setup cannot add the counter and the manual script is used instead.
- **The token** comes from the Cloudflare dashboard: Observability, Web Analytics, `armantik.com`, the JS snippet (the value after `"token"`). It is not a secret: it ends up in the page source anyway. Reports are in the same place. The site must be set to "Enable with JS Snippet installation" there.
- **It stays quiet** on any address other than armantik.com, and when the browser sends Do Not Track or Global Privacy Control.
- **What it changes elsewhere:** the security tag on every page allows `static.cloudflareinsights.com` (scripts) and `cloudflareinsights.com` (the count), `OUTSIDE_SITES` in `tools/ci/check-privacy.mjs` lists both, and the privacy page names them. The check fails if the privacy page stops naming them. To remove the counter, delete `assets/analytics.js`, its `<script>` line on each page, the two hosts in the security tag, `OUTSIDE_SITES` and the privacy page text.

## Fonts and the security tag

- **Fonts live in `assets/fonts/`**, not on Google's servers, so a visitor's browser never sends their IP address to Google (a German court found that loading Google Fonts from Google breaks the GDPR). Each page links one CSS file: `site.css` for the main pages and the System Design Casebook, `lab.css` for the interactive Lab guides (the same Schibsted Grotesk, with JetBrains Mono in heavier weights), plus `vazirmatn.css` where Persian type is needed. The whiteboards' handwriting font, Kalam, comes with `assets/whiteboard.css`. The files come from [Fontsource](https://fontsource.org) under the SIL Open Font License; the licenses are in `assets/fonts/licenses/`.
- **Every page has a Content Security Policy** as the first tag after `<meta charset>`. It lets the browser load scripts, styles, images and fonts only from armantik.com, so a stray third party script, tracker or font link simply won't load. The exceptions are the visit counter's two Cloudflare hosts (see Visit counter) and the YouTube player on pages with a video (see A YouTube video on a page). When you add a page, copy that tag and the font link from a page of the same kind. If something you add later needs another site (an embedded video, say), add that site to the tag on that page.
- **Never link `fonts.googleapis.com` again.** The security tag blocks it anyway, and the page would quietly fall back to system fonts.
- **The Privacy and security check keeps all of this true** (`tools/ci/check-privacy.mjs`, see Checks). It also compares what the scripts save in the visitor's browser with the privacy page: when a guide starts remembering a setting, add its name to the list under "When you visit the site" in `privacy/index.html`. To let a page load from another site on purpose, add the site to `OUTSIDE_SITES` at the top of that file, to the security tag of the page, and to the privacy page.
