// Pinterest pins (1000x1500 JPG) of worksheets with a background border.
//   npm run build && node scripts/bg-pins.js
import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.config.js';
import { WORKSHEETS } from '../src/content/worksheets.js';
import { worksheetConfig, levelText } from '../src/site/pages.js';
import { makeWorksheet } from '../src/engine/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'src/static/pins');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const BG_PINS = [
  { slug: 'christmas-math-worksheets/multiplication', bg: 'christmas-coloring', file: 'bg-christmas-multiplication-coloring.jpg', color: '#b4232c', title: 'Christmas Multiplication Worksheets', sub: 'Solve the facts, then color the border', sticker: 'Color<br>the<br>border!' },
  { slug: 'addition/2-digit-with-regrouping', bg: 'christmas-watercolor', file: 'bg-christmas-addition-regrouping.jpg', color: '#1d6b4a', title: 'Christmas Addition With Regrouping', sub: 'Festive 2-digit addition sheets, ready to print', sticker: 'Answer<br>key<br>included' },
  { slug: 'telling-time/5-minutes', bg: 'christmas-lights', file: 'bg-christmas-telling-time.jpg', color: '#6a2fd0', title: 'Christmas Telling Time Worksheets', sub: 'Read the clock to 5 minutes', sticker: 'Answer<br>key<br>included' },
  { slug: 'christmas-math-worksheets/addition', bg: 'christmas-coloring', file: 'bg-christmas-addition-coloring.jpg', color: '#1f4fbf', title: 'Christmas Addition Coloring Worksheets', sub: 'Sums within 20, with a border to color', sticker: 'Color<br>the<br>border!' },
  { slug: 'multiplication/facts-0-12', bg: 'winter-coloring', file: 'bg-winter-multiplication-coloring.jpg', color: '#2b5ea7', title: 'Winter Multiplication Coloring Worksheets', sub: 'Times tables 0–12 with a snowman border to color', sticker: 'Color<br>the<br>border!' },
  { slug: 'subtraction/2-digit-with-regrouping', bg: 'winter-watercolor', file: 'bg-winter-subtraction.jpg', color: '#5b63b7', title: 'Winter Subtraction With Regrouping', sub: 'Snowflake 2-digit subtraction sheets for January', sticker: 'Answer<br>key<br>included' },
  { slug: 'addition/within-20', bg: 'valentine-coloring', file: 'bg-valentine-addition-coloring.jpg', color: '#c2417a', title: "Valentine's Day Addition Coloring Worksheets", sub: 'Facts within 20 with a heart border to color', sticker: 'Color<br>the<br>border!' },
  { slug: 'division/facts', bg: 'valentine-hearts', file: 'bg-valentine-division.jpg', color: '#b4232c', title: "Valentine's Day Division Worksheets", sub: 'Division facts with a heart garland', sticker: 'Answer<br>key<br>included' },
  { slug: 'addition/100-facts-timed-test', bg: '100th-day-coloring', file: 'bg-100th-day-addition.jpg', color: '#d98a0b', title: '100th Day of School: 100 Addition Facts', sub: '100 problems for the 100th day, with a border to color', sticker: 'Color<br>the<br>border!' },
  { slug: 'multiplication/100-facts-timed-test', bg: '100th-day-balloons', file: 'bg-100th-day-multiplication.jpg', color: '#127c8c', title: '100th Day of School: 100 Multiplication Facts', sub: 'A 100-problem timed test with balloons and bunting', sticker: 'Answer<br>key<br>included' },
];

function pinHtml(pin) {
  const ws = WORKSHEETS.find((w) => w.slug === pin.slug);
  if (!ws) throw new Error(`No worksheet ${pin.slug}`);
  const cfg = worksheetConfig(ws, site);
  const { html } = makeWorksheet(cfg, { seed: 515151, count: ws.count, format: ws.format, params: {}, bg: pin.bg });
  const cut = html.indexOf('<section class="sheet is-key">');
  const front = html.slice(0, html.indexOf('</section>') + 10);
  const key = html.slice(cut, html.indexOf('</section>', cut) + 10);
  const len = pin.title.length;
  const size = len <= 26 ? 92 : len <= 34 ? 82 : 74;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>
@font-face{font-family:'Bricolage Grotesque';font-weight:800;font-display:block;src:url(/fonts/bricolage-grotesque-40c2cb.woff2) format('woff2')}
html,body{margin:0;width:1000px;height:1500px;overflow:hidden;background:#fff}
.pin{position:relative;width:1000px;height:1500px;overflow:hidden;background:linear-gradient(90deg,transparent 62px,#e0746b 62px 65px,transparent 65px),repeating-linear-gradient(180deg,transparent 0 47px,#cbdaf0 47px 49px),#fff}
.top{position:absolute;inset:0 0 auto 0;height:500px;background:${pin.color};color:#fff;padding:40px 70px 56px 100px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.label{display:inline-block;background:#f6b81a;color:#241b00;font:800 30px/1 var(--font-display);letter-spacing:.07em;text-transform:uppercase;padding:13px 18px 12px;border-radius:10px}
.title{font:800 ${size}px/1.02 var(--font-display);letter-spacing:-.02em;margin:28px 0 0;text-wrap:balance;max-width:830px}
.sub{font:700 36px/1.25 var(--font-body);margin-top:22px;max-width:640px;opacity:.95}
.s{position:absolute;width:720px}
.s .sheet{box-shadow:0 18px 50px rgb(22 32 58/.28);border-radius:4px}
.s-key{left:245px;top:585px;transform:rotate(4deg)}
.s-front{left:90px;top:560px;transform:rotate(-2.5deg)}
.sticker{position:absolute;right:46px;top:420px;width:210px;height:210px;border-radius:50%;background:#f6b81a;color:#241b00;display:grid;place-items:center;text-align:center;font:800 31px/1.05 var(--font-display);transform:rotate(11deg);box-shadow:0 10px 30px rgb(0 0 0/.25);z-index:3}
.foot{position:absolute;left:0;right:0;bottom:0;height:124px;background:#16203a;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 56px 0 100px;z-index:4;font:700 36px var(--font-body)}
.foot .b{display:flex;align-items:center;gap:16px}.foot svg{width:52px;height:52px}
.foot .g{background:#fff;color:#16203a;border-radius:999px;padding:8px 22px;font-size:30px}
</style></head><body><div class="pin">
<div class="s s-key sheets" data-paper="letter" data-view="key">${key}</div>
<div class="s s-front sheets" data-paper="letter" data-view="sheet">${front}</div>
<div class="top"><span class="label">Free printable</span><h1 class="title">${esc(pin.title)}</h1><p class="sub">${esc(pin.sub)}</p></div>
<div class="sticker">${pin.sticker}</div>
<div class="foot"><span class="b"><svg viewBox="0 0 40 40"><rect x="9" y="3" width="26" height="32" rx="4" fill="#f6b81a"/><rect x="4" y="7" width="26" height="31" rx="4" fill="#fff"/><path d="M10 17h14M10 23h14M10 29h8" stroke="#1f4fbf" stroke-width="2.5" stroke-linecap="round"/><path d="M8 8v29" stroke="#e0746b" stroke-width="1.6"/></svg>${site.domain}</span><span class="g">${esc(levelText(ws))}</span></div>
</div></body></html>`;
}

async function main() {
  const pages = new Map(BG_PINS.map((p, i) => [`/_bgpin/${i}`, pinHtml(p)]));
  const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (pages.has(path)) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(pages.get(path)); }
    try { const f = join(DIST, path); await stat(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const chromium = pw.chromium || pw.default.chromium;
  // CHROME_PATH: use an installed Chrome instead of Playwright's own browser.
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  await mkdir(OUT, { recursive: true });
  for (let i = 0; i < BG_PINS.length; i++) {
    await page.goto(`http://localhost:${server.address().port}/_bgpin/${i}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(OUT, BG_PINS[i].file), type: 'jpeg', quality: 88 });
  }
  await browser.close();
  server.close();
  console.log('done');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
