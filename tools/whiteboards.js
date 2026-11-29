// Redraws the hand-drawn whiteboards on the Lab guides. Each page has a file in tools/whiteboards/
// that exports { page, boards }: page is the HTML file, boards maps a name to a function that returns
// the SVG. The SVG goes between <!-- wb:NAME --> and <!-- /wb:NAME --> in the page.
// The drawing pieces are in tools/whiteboards/kit.js, sketches of the basic data structures in
// tools/whiteboards/ds.js; the board styles in assets/whiteboard.css.
// Run: npm install roughjs, then node tools/whiteboards.js (every page) or node tools/whiteboards.js two-sum (one page)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'whiteboards');
const only = process.argv.slice(2);

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'kit.js').sort();
let pages = 0, drawn = 0;
for (const file of files) {
  const name = file.replace(/\.js$/, '');
  if (only.length && !only.includes(name)) continue;
  const { page, boards } = require(path.join(DIR, file));
  if (!page) continue; // a helper module, such as ds.js, not a page
  const at = path.join(ROOT, page);
  let html = fs.readFileSync(at, 'utf8');
  for (const [id, draw] of Object.entries(boards)) {
    const re = new RegExp(`(<!-- wb:${id} -->)[\\s\\S]*?(<!-- /wb:${id} -->)`);
    if (!re.test(html)) throw new Error(`${page}: the markers <!-- wb:${id} --> and <!-- /wb:${id} --> are missing`);
    html = html.replace(re, (_, a, z) => `${a}${draw()}${z}`);
    drawn++;
  }
  fs.writeFileSync(at, html);
  pages++;
}
if (only.length && !pages) throw new Error(`no boards file for ${only.join(', ')} in tools/whiteboards/`);
console.log(`drew ${drawn} boards on ${pages} page${pages === 1 ? '' : 's'}`);
