// Builds a printable PDF bundle for selling as a teaching resource (e.g. on TPT):
// cover, contents, terms of use, worksheets, then all answer keys; plus a 3-page preview.
//   npm run build && CHROME_PATH=... node scripts/tpt-bundle.js <out dir>
// Pictures are the holiday icons drawn in src/engine/themes.js (our own artwork);
// fonts are SIL Open Font License (see src/static/fonts/LICENSE.txt).
import { createServer } from 'node:http';
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.config.js';
import { WORKSHEETS } from '../src/content/worksheets.js';
import { worksheetConfig, levelText } from '../src/site/pages.js';
import { makeWorksheet } from '../src/engine/index.js';
import { THEMES, svgIcon } from '../src/engine/themes.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = process.argv[2] || join(ROOT, 'bundle-out');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const BUNDLE = {
  file: 'christmas-math-worksheets-grades-1-4',
  title: 'Christmas Math Worksheets',
  sub: 'Grades 1–4 · 40 worksheets with answer keys',
  theme: 'christmas',
  perType: 8,
  sections: [
    { slug: 'christmas-math-worksheets/addition', name: 'Addition within 20', sheet: 'Christmas Addition' },
    { slug: 'christmas-math-worksheets/subtraction', name: 'Subtraction within 20', sheet: 'Christmas Subtraction' },
    { slug: 'christmas-math-worksheets/2-digit-addition-and-subtraction', name: '2-digit addition and subtraction', sheet: 'Christmas 2-Digit Practice' },
    { slug: 'christmas-math-worksheets/multiplication', name: 'Multiplication facts to 10 × 10', sheet: 'Christmas Multiplication' },
    { slug: 'christmas-math-worksheets/division', name: 'Division facts to 100 ÷ 10', sheet: 'Christmas Division' },
  ],
};

function sheetsFor(sec, si) {
  const ws = WORKSHEETS.find((w) => w.slug === sec.slug);
  if (!ws) throw new Error(`No worksheet ${sec.slug}`);
  const cfg = { ...worksheetConfig(ws, site), site: 'Endless Math Sheets' };
  const fronts = [];
  const keys = [];
  for (let i = 0; i < BUNDLE.perType; i++) {
    const seed = 900001 + si * 1000 + i * 37;
    const { html } = makeWorksheet(cfg, { seed, count: ws.count, format: ws.format, params: {}, title: `${sec.sheet} ${i + 1}` });
    const cut = html.indexOf('<section class="sheet is-key">');
    fronts.push(html.slice(0, cut));
    keys.push(html.slice(cut));
  }
  return { ws, fronts, keys };
}

function documentHtml({ preview = false } = {}) {
  const theme = THEMES[BUNDLE.theme];
  const art = theme.strip.map((b) => svgIcon(b)).join('');
  const built = BUNDLE.sections.map((s, i) => ({ ...s, ...sheetsFor(s, i) }));
  // page numbers: cover 1, contents 2, terms 3, then worksheets, then keys
  let page = 4;
  const rows = built.map((s) => {
    const r = { name: s.name, level: levelText(s.ws), from: page, to: page + s.fronts.length - 1 };
    page += s.fronts.length;
    return r;
  });
  const keyFrom = page;
  const total = page + built.reduce((n, s) => n + s.keys.length, 0) - 1;
  const cover = `<section class="pg cover th-christmas"><div class="cv-art">${art}</div>
<p class="cv-kick">Printable math practice</p><h1>${esc(BUNDLE.title)}</h1><p class="cv-sub">${esc(BUNDLE.sub)}</p>
<ul class="cv-list">${built.map((s) => `<li><b>${s.fronts.length}</b> ${esc(s.name)} <span>${esc(levelText(s.ws))}</span></li>`).join('')}</ul>
<p class="cv-foot">Answer key for every page · US Letter · ${total} pages</p><p class="cv-brand">Endless Math Sheets</p></section>`;
  const toc = `<section class="pg toc"><h2>Contents</h2><table>${rows.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.level)}</td><td>pages ${r.from}–${r.to}</td></tr>`).join('')}
<tr><td>Answer keys</td><td></td><td>pages ${keyFrom}–${total}</td></tr></table>
<h3>How to use this pack</h3><ul><li>Each worksheet has a title, a name and date line and a score box. Children color the pictures at the bottom when they finish.</li><li>The answer keys follow in the same order. Each key has the same sheet number in its title.</li><li>Every problem was generated from a fixed rule and every answer was calculated, then checked by automated tests.</li></ul></section>`;
  const terms = `<section class="pg toc"><h2>Terms of use</h2>
<p>Thank you for your purchase. This pack is licensed for use by one teacher, tutor or family.</p>
<ul><li>You may print and copy the pages for your own students or children, and use them in your own classroom, small groups or at home.</li>
<li>You may not share the file, post it online, sell it, or upload it to shared drives or websites that others can access. Additional teachers need their own license.</li>
<li>All worksheets, pictures and layouts © ${new Date().getFullYear()} Endless Math Sheets.</li></ul>
<p>Fonts: Atkinson Hyperlegible, Bricolage Grotesque and Lexend, used under the SIL Open Font License 1.1.</p></section>`;
  let body;
  if (preview) {
    // cover plus one worksheet and one answer key, marked PREVIEW
    body = cover + built[3].fronts[0] + built[3].keys[0];
  } else {
    body = cover + toc + terms + built.map((s) => s.fronts.join('')).join('') + built.map((s) => s.keys.join('')).join('');
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>
@page { size: letter; margin: 0.5in; }
html, body { margin: 0; background: #fff; }
.sheets { display: block; }
.sheets .sheet, .pg { break-after: page; width: 100%; box-shadow: none; border-radius: 0; }
.pg { aspect-ratio: 7.5 / 9.95; box-sizing: border-box; font-family: var(--font-body); color: #16203a; position: relative; overflow: hidden; }
.cover { border: 3px solid #15803d; border-radius: 18px; padding: 48px 44px; display: flex; flex-direction: column; text-align: center; }
.cv-art { display: flex; justify-content: center; gap: 22px; color: #15803d; --icon-fill: #fff; }
.cv-art .ti { width: 74px; height: 74px; }
.cv-kick { margin: 34px 0 0; font: 800 20px/1 var(--font-display); letter-spacing: .12em; text-transform: uppercase; color: #b4232c; }
.cover h1 { font: 800 64px/1.02 var(--font-display); margin: 14px 0 0; letter-spacing: -.02em; }
.cv-sub { font: 700 24px/1.3 var(--font-body); margin: 16px 0 0; color: #55607a; }
.cv-list { list-style: none; padding: 0; margin: 40px auto 0; text-align: left; width: 82%; display: grid; gap: 12px; font-size: 21px; }
.cv-list li { display: flex; gap: 14px; align-items: baseline; border-bottom: 2px dotted #d6deea; padding-bottom: 10px; }
.cv-list b { font: 800 26px/1 var(--font-display); color: #15803d; min-width: 34px; }
.cv-list span { margin-left: auto; color: #55607a; font-size: 17px; }
.cv-foot { margin-top: auto; font-weight: 700; font-size: 18px; }
.cv-brand { margin: 8px 0 0; font: 800 22px/1 var(--font-display); color: #1f4fbf; }
.toc { padding: 40px 44px; font-size: 17px; line-height: 1.5; }
.toc h2 { font: 800 38px/1.1 var(--font-display); margin: 0 0 22px; }
.toc h3 { font: 800 24px/1.2 var(--font-display); margin: 34px 0 10px; }
.toc table { width: 100%; border-collapse: collapse; }
.toc td { padding: 10px 6px; border-bottom: 1px solid #d6deea; }
.toc td:last-child { text-align: right; white-space: nowrap; }
.toc li + li { margin-top: 8px; }
${preview ? '.sheets > *::after { content: "PREVIEW"; position: absolute; inset: 0; display: grid; place-items: center; font: 800 120px/1 var(--font-display); color: rgb(180 35 44 / .16); transform: rotate(-28deg); pointer-events: none; } .sheets > * { position: relative; }' : ''}
</style></head><body><div class="sheets" data-paper="letter" data-view="sheet" data-print-key="1">${body}</div></body></html>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const pages = new Map([['/_bundle', documentHtml()], ['/_preview', documentHtml({ preview: true })]]);
  const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (pages.has(path)) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(pages.get(path)); }
    try { const f = join(DIST, path); await stat(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const chromium = pw.chromium || pw.default.chromium;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage();
  for (const [path, name] of [['/_bundle', `${BUNDLE.file}.pdf`], ['/_preview', `${BUNDLE.file}-preview.pdf`]]) {
    await page.goto(`http://localhost:${server.address().port}${path}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: join(OUT, name), preferCSSPageSize: true, printBackground: true });
  }
  // cover image for the listing (and preview thumbnails)
  await page.setViewportSize({ width: 850, height: 1100 });
  await page.goto(`http://localhost:${server.address().port}/_bundle`, { waitUntil: 'networkidle' });
  await page.locator('.cover').screenshot({ path: join(OUT, `${BUNDLE.file}-cover.png`) });
  await browser.close();
  server.close();
  await writeFile(join(OUT, 'README.txt'), `${BUNDLE.title} (${BUNDLE.sub})\nBuilt ${new Date().toISOString().slice(0, 10)} by scripts/tpt-bundle.js\n`);
  console.log('done', OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
