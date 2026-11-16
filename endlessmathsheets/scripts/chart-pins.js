// Renders "reference chart" Pinterest pins (1000x1500 JPG): useful on their own,
// so people save them, and each links to the matching worksheet page.
//   npm run build && node scripts/chart-pins.js
// Images go to src/static/pins/ (deployed at /pins/...).
import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'src/static/pins');

const NAVY = '#16203a';
const fr = (n, d, cls = '') => `<span class="fr ${cls}"><span>${n}</span><span>${d}</span></span>`;

// ---------- chart bodies ----------

function timesTable() {
  let rows = '<tr><th class="x">×</th>' + Array.from({ length: 12 }, (_, i) => `<th>${i + 1}</th>`).join('') + '</tr>';
  for (let r = 1; r <= 12; r++) {
    rows += `<tr><th>${r}</th>`;
    for (let c = 1; c <= 12; c++) rows += `<td class="${r === c ? 'sq' : (r + c) % 2 ? 'alt' : ''}">${r * c}</td>`;
    rows += '</tr>';
  }
  return {
    css: `table{border-collapse:collapse;width:900px;margin:0 auto;table-layout:fixed;font:600 31px/1 var(--sheet)}
      td,th{height:68px;text-align:center;border:2px solid #fff}
      th{background:#2f5fd0;color:#fff;font:800 34px/1 var(--display)} th.x{background:${NAVY}}
      td{background:#eef3fc;color:${NAVY}} td.alt{background:#fff} td.sq{background:#f6b81a;color:#241b00;font-weight:600}
      .note{text-align:center;font:700 30px/1.3 var(--body);color:#55607a;margin-top:26px} .note b{background:#f6b81a;color:#241b00;padding:2px 12px;border-radius:8px}`,
    html: `<table>${rows}</table><p class="note"><b>Yellow</b> = square numbers (1×1, 2×2 … 12×12)</p>`,
  };
}

function fractionWall() {
  const dens = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  const colors = ['#16203a', '#2f5fd0', '#1d8a5a', '#e0746b', '#7a4fd6', '#d98a0b', '#127c8c', '#c2417a', '#4c6a1c'];
  const rows = dens.map((d, i) => {
    const cells = Array.from({ length: d }, () => `<div class="c" style="background:${colors[i]}">${d === 1 ? '<b>1 whole</b>' : fr(1, d)}</div>`).join('');
    return `<div class="row">${cells}</div>`;
  }).join('');
  return {
    css: `.wall{width:900px;margin:0 auto;display:grid;gap:8px}
      .row{display:flex;gap:4px;height:92px}
      .c{flex:1;border-radius:8px;color:#fff;display:grid;place-items:center;font:600 30px/1 var(--sheet)}
      .c b{font:800 40px/1 var(--display)}
      .fr{display:inline-flex;flex-direction:column;align-items:center;line-height:1}
      .fr span:first-child{border-bottom:3px solid currentColor;padding:0 4px 3px} .fr span:last-child{padding-top:3px}
      .row:nth-child(9) .c{font-size:24px}
      .facts{display:flex;justify-content:center;gap:22px;margin-top:30px;font:600 38px/1 var(--sheet);color:${NAVY}}
      .facts div{background:#fff7dc;border:3px solid #f6b81a;border-radius:14px;padding:14px 20px;display:flex;align-items:center;gap:12px}
      .facts .fr span:first-child{border-bottom-width:2px}`,
    html: `<div class="wall">${rows}</div>
      <div class="facts"><div>${fr(1, 2)} = ${fr(2, 4)} = ${fr(3, 6)}</div><div>${fr(1, 3)} = ${fr(2, 6)} = ${fr(4, 12)}</div></div>`,
  };
}

function placeValue() {
  const cols = [
    ['Thousands', '3', '3,000', '#2f5fd0'],
    ['Hundreds', '5', '500', '#2f5fd0'],
    ['Tens', '8', '80', '#2f5fd0'],
    ['Ones', '2', '2', '#2f5fd0'],
    ['.', '.', '', ''],
    ['Tenths', '4', '0.4', '#1d8a5a'],
    ['Hundredths', '6', '0.06', '#1d8a5a'],
    ['Thousandths', '9', '0.009', '#1d8a5a'],
  ];
  const head = cols.map(([h, , , c]) => (h === '.' ? '<th class="pt"></th>' : `<th style="background:${c}"><span>${h}</span></th>`)).join('');
  const digits = cols.map(([h, d]) => `<td class="${h === '.' ? 'pt dot' : 'dg'}">${d}</td>`).join('');
  const vals = cols.map(([h, , v]) => `<td class="${h === '.' ? 'pt' : 'v'}">${v}</td>`).join('');
  return {
    css: `table{border-collapse:separate;border-spacing:6px;width:920px;margin:0 auto;table-layout:fixed}
      th{height:236px;border-radius:12px;color:#fff;vertical-align:middle}
      th span{display:inline-block;transform:rotate(-90deg);font:800 29px/1 var(--display);white-space:nowrap}
      th.pt,td.pt{width:34px;background:none}
      td{text-align:center;border-radius:12px}
      td.dg{height:120px;background:#eef3fc;font:600 76px/1 var(--sheet);color:${NAVY}}
      td.dot{font:800 90px/1 var(--display);color:#e0746b}
      td.v{height:80px;background:#fff7dc;font:600 30px/1 var(--sheet);color:${NAVY}}
      .lab{display:flex;justify-content:space-between;width:920px;margin:6px auto 0;font:700 28px/1 var(--body);color:#55607a;padding:0 8px}
      .box{width:900px;margin:34px auto 0;background:#fff;border:3px solid #d6deea;border-radius:16px;padding:26px 30px;font:400 32px/1.45 var(--body);color:${NAVY}}
      .box p{margin:0 0 12px} .box p:last-child{margin:0} .box b{font-weight:700} .mono{font:600 33px/1.4 var(--sheet)}`,
    html: `<table><tr>${head}</tr><tr>${digits}</tr><tr>${vals}</tr></table>
      <div class="lab"><span>Whole numbers</span><span>Decimals</span></div>
      <div class="box"><p><b>Expanded form</b></p><p class="mono">3,582.469 = 3,000 + 500 + 80 + 2 + 0.4 + 0.06 + 0.009</p>
      <p><b>In words:</b> three thousand five hundred eighty-two and four hundred sixty-nine thousandths</p>
      <p>Each place is worth <b>10 times</b> the place to its right.</p></div>`,
  };
}

function longDivision() {
  // 744 ÷ 6 = 124. Columns: divisor, then the three dividend digits.
  const R = [
    { c: ['', '1', '2', '4'], cls: 'q', note: '' },
    { c: ['6', '7', '4', '4'], cls: 'dv', note: '' },
    { c: ['', '6', '', ''], minus: 1, line: [1], note: '<b class="m">M</b> 6 × 1 = 6' },
    { c: ['', '1', '4', ''], down: 2, note: '<b class="s">S</b> 7 − 6 = 1, <b class="b">B</b> bring down 4' },
    { c: ['', '1', '2', ''], minus: 1, line: [1, 2], note: '<b class="m">M</b> 6 × 2 = 12' },
    { c: ['', '', '2', '4'], down: 3, note: '<b class="s">S</b> 14 − 12 = 2, <b class="b">B</b> bring down 4' },
    { c: ['', '', '2', '4'], minus: 2, line: [2, 3], note: '<b class="m">M</b> 6 × 4 = 24' },
    { c: ['', '', '', '0'], note: '<b class="s">S</b> 24 − 24 = 0, no remainder' },
  ];
  const grid = R.map((r, i) => r.c.map((d, j) => {
    const k = [];
    if (r.cls === 'q' && j) k.push('q');
    if (r.cls === 'dv' && j) k.push('tp');
    if (r.cls === 'dv' && j === 1) k.push('br');
    if (r.line && r.line.includes(j)) k.push('ul');
    if (r.down === j) k.push('dn');
    if (r.minus === j) k.push('mi');
    return `<div class="gd ${k.join(' ')}" style="grid-row:${i + 1};grid-column:${j + 1}">${d}</div>`;
  }).join('') + `<div class="nt" style="grid-row:${i + 1}">${r.note}</div>`).join('');
  return {
    css: `.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:900px;margin:0 auto}
      .st{border-radius:16px;color:#fff;padding:16px 10px;text-align:center}
      .st i{display:block;font:800 60px/1 var(--display);font-style:normal}
      .st span{display:block;font:700 27px/1.1 var(--body);margin-top:8px}
      .mn{text-align:center;font:700 29px/1.3 var(--body);color:#55607a;margin:16px 0 22px}
      .work{display:grid;grid-template-columns:70px 64px 64px 64px 1fr;grid-auto-rows:84px;width:900px;margin:0 auto;background:#fff;border:3px solid #d6deea;border-radius:18px;padding:18px 26px;box-sizing:border-box;align-items:center}
      .gd{font:600 56px/84px var(--sheet);text-align:center;color:${NAVY};position:relative;height:84px}
      .gd.q{color:#2f5fd0}
      .gd.tp{border-top:4px solid ${NAVY}}
      .gd.br{border-left:4px solid ${NAVY};border-top-left-radius:26px}
      .gd.ul{border-bottom:4px solid ${NAVY}}
      .gd.dn{color:#d98a0b}
      .gd.mi::before{content:'−';position:absolute;left:-30px;top:0}
      .nt{grid-column:5;font:400 29px/1.2 var(--body);color:${NAVY};padding-left:26px}
      .nt b{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;color:#fff;font:800 24px/1 var(--display);margin-right:4px;vertical-align:middle}
      .nt b.m{background:#1d8a5a}.nt b.s{background:#e0746b}.nt b.b{background:#d98a0b}
      .chk{text-align:center;font:700 32px/1.3 var(--body);color:${NAVY};margin-top:22px}
      .chk span{background:#fff7dc;border:3px solid #f6b81a;border-radius:12px;padding:8px 18px}`,
    html: `<div class="steps">
      <div class="st" style="background:#2f5fd0"><i>÷</i><span>1. Divide</span></div>
      <div class="st" style="background:#1d8a5a"><i>×</i><span>2. Multiply</span></div>
      <div class="st" style="background:#e0746b"><i>−</i><span>3. Subtract</span></div>
      <div class="st" style="background:#d98a0b"><i>↓</i><span>4. Bring down</span></div></div>
      <p class="mn">Remember: <b>D</b>ad, <b>M</b>om, <b>S</b>ister, <b>B</b>rother. Repeat until done.</p>
      <div class="work">${grid}</div>
      <p class="chk"><span>Check: 124 × 6 = 744 ✓</span></p>`,
  };
}

function clock() {
  const cx = 330, cy = 330, R = 300;
  let ticks = '', nums = '', mins = '';
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * Math.PI / 180, big = i % 5 === 0;
    const r1 = R - (big ? 34 : 18);
    ticks += `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + (R - 6) * Math.cos(a)}" y2="${cy + (R - 6) * Math.sin(a)}" stroke="${NAVY}" stroke-width="${big ? 6 : 2.5}"/>`;
  }
  for (let h = 1; h <= 12; h++) {
    const a = (h * 30 - 90) * Math.PI / 180;
    nums += `<text x="${cx + (R - 82) * Math.cos(a)}" y="${cy + (R - 82) * Math.sin(a)}">${h}</text>`;
    const m = (h * 5) % 60;
    mins += `<text x="${cx + (R + 56) * Math.cos(a)}" y="${cy + (R + 56) * Math.sin(a)}">:${String(m).padStart(2, '0')}</text>`;
  }
  const hand = (deg, len, w, col) => { const a = (deg - 90) * Math.PI / 180; return `<line x1="${cx}" y1="${cy}" x2="${cx + len * Math.cos(a)}" y2="${cy + len * Math.sin(a)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const q = (from, col) => { const a1 = (from - 90) * Math.PI / 180, a2 = (from + 90 - 90) * Math.PI / 180, r = R - 6; return `<path d="M${cx},${cy} L${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} A${r},${r} 0 0 1 ${cx + r * Math.cos(a2)},${cy + r * Math.sin(a2)} Z" fill="${col}"/>`; };
  const svg = `<svg viewBox="-80 -80 820 820" width="760" height="760">
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/>
    ${q(0, '#eef3fc')}${q(90, '#fff7dc')}${q(180, '#eaf6ef')}${q(270, '#fbecea')}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${NAVY}" stroke-width="10"/>
    ${ticks}
    <g font-family="Lexend" font-weight="600" font-size="60" fill="${NAVY}" text-anchor="middle" dominant-baseline="central">${nums}</g>
    <g font-family="Lexend" font-weight="600" font-size="36" fill="#2f5fd0" text-anchor="middle" dominant-baseline="central">${mins}</g>
    ${hand((10 + 10 / 60) * 30, 150, 18, NAVY)}${hand(60, 238, 10, '#2f5fd0')}
    <circle cx="${cx}" cy="${cy}" r="16" fill="#e0746b"/></svg>`;
  return {
    css: `.wrap{display:grid;justify-items:center}
      .key{display:flex;gap:26px;font:700 29px/1.2 var(--body);color:${NAVY};margin-top:-6px}
      .key span{display:flex;align-items:center;gap:10px} .key i{display:inline-block;height:12px;border-radius:6px}
      .qs{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:900px;margin-top:24px}
      .qs div{border-radius:14px;padding:14px 8px;text-align:center;font:700 26px/1.2 var(--body);color:${NAVY}}
      .qs b{display:block;font:600 40px/1.1 var(--sheet);margin-bottom:6px}`,
    html: `<div class="wrap">${svg}
      <div class="key"><span><i style="width:56px;background:${NAVY}"></i>short hand = hour</span><span><i style="width:90px;background:#2f5fd0"></i>long hand = minutes</span></div>
      <div class="qs"><div style="background:#eef3fc"><b>:00</b>o'clock</div><div style="background:#fff7dc"><b>:15</b>quarter past</div><div style="background:#eaf6ef"><b>:30</b>half past</div><div style="background:#fbecea"><b>:45</b>quarter to</div></div></div>`,
  };
}

function mixedNumbers() {
  const pie = (filled) => {
    const r = 44, c = 48;
    const parts = [0, 90, 180, 270].map((d, i) => {
      const a1 = (d - 90) * Math.PI / 180, a2 = (d - 0) * Math.PI / 180;
      return `<path d="M${c},${c} L${c + r * Math.cos(a1)},${c + r * Math.sin(a1)} A${r},${r} 0 0 1 ${c + r * Math.cos(a2)},${c + r * Math.sin(a2)} Z" fill="${i < filled ? '#7a4fd6' : '#fff'}" stroke="${NAVY}" stroke-width="3"/>`;
    }).join('');
    return `<svg viewBox="0 0 96 96" width="96" height="96">${parts}</svg>`;
  };
  const F = (n, d) => fr(n, d);
  return {
    css: `.card{width:900px;margin:0 auto 18px;background:#fff;border:3px solid #d6deea;border-radius:18px;padding:22px 30px;box-sizing:border-box}
      .card h2{margin:0 0 14px;font:800 38px/1.1 var(--display);color:${NAVY}}
      .eq{display:flex;align-items:center;justify-content:center;gap:22px;font:600 58px/1 var(--sheet);color:${NAVY}}
      .mx{display:inline-flex;align-items:center;gap:8px}
      .fr{display:inline-flex;flex-direction:column;align-items:center;line-height:1;font-size:.72em}
      .fr span:first-child{border-bottom:4px solid currentColor;padding:0 6px 5px} .fr span:last-child{padding-top:5px}
      .pies{display:flex;justify-content:center;gap:14px;margin:14px 0 4px}
      ol{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:10px}
      li{display:flex;align-items:center;gap:16px;font:400 31px/1.25 var(--body);color:${NAVY}}
      li i{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;font:800 28px/1 var(--display);font-style:normal}
      li .m{font:600 33px/1 var(--sheet);white-space:nowrap} li .fr{font-size:.85em} li .fr span:first-child{border-bottom-width:3px}`,
    html: `<div class="card"><h2>Mixed number → improper fraction</h2>
      <div class="eq"><span class="mx">2${F(3, 4)}</span><span>=</span><span>${F(11, 4)}</span></div>
      <div class="pies">${pie(4)}${pie(4)}${pie(3)}</div>
      <ol><li><i style="background:#2f5fd0">1</i>Multiply whole × denominator: <span class="m">2 × 4 = 8</span></li>
      <li><i style="background:#1d8a5a">2</i>Add the numerator: <span class="m">8 + 3 = 11</span></li>
      <li><i style="background:#d98a0b">3</i>Keep the denominator: <span class="m">${F(11, 4)}</span></li></ol></div>
      <div class="card"><h2>Improper fraction → mixed number</h2>
      <div class="eq"><span>${F(17, 5)}</span><span>=</span><span class="mx">3${F(2, 5)}</span></div>
      <ol><li><i style="background:#2f5fd0">1</i>Divide: <span class="m">17 ÷ 5 = 3 R 2</span></li>
      <li><i style="background:#1d8a5a">2</i>The quotient is the whole number: <span class="m">3</span></li>
      <li><i style="background:#d98a0b">3</i>Remainder over the denominator: <span class="m">${F(2, 5)}</span></li></ol></div>`,
  };
}

// ---------- pin frame ----------

export const CHART_PINS = [
  { file: 'chart-multiplication-chart-1-12.jpg', color: '#1f4fbf', title: 'Multiplication Chart 1–12', sub: 'Save it, print it, stick it on the fridge', grade: 'Grades 2–5', body: timesTable },
  { file: 'chart-fraction-wall.jpg', color: '#127c8c', title: 'Fraction Wall Chart', sub: 'See which fractions are equal at a glance', grade: 'Grades 3–5', body: fractionWall },
  { file: 'chart-decimal-place-value.jpg', color: '#1d6b4a', title: 'Decimal Place Value Chart', sub: 'Thousands to thousandths, with expanded form', grade: 'Grades 4–6', body: placeValue },
  { file: 'chart-long-division-steps.jpg', color: '#b4452f', title: 'Long Division Steps', sub: 'Divide, multiply, subtract, bring down', grade: 'Grades 4–5', body: longDivision },
  { file: 'chart-telling-time.jpg', color: '#6a2fd0', title: 'How to Tell Time', sub: 'Minutes around the clock, plus quarter past and quarter to', grade: 'Grades 1–3', body: clock },
  { file: 'chart-mixed-numbers-improper-fractions.jpg', color: '#5a2ca8', title: 'Mixed Numbers & Improper Fractions', sub: 'Convert both ways in 3 steps', grade: 'Grades 4–5', body: mixedNumbers },
];

function pinHtml(pin) {
  const { css, html } = pin.body();
  const len = pin.title.length;
  const size = len <= 18 ? 96 : len <= 26 ? 86 : len <= 34 ? 74 : 64;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'D';font-weight:800;font-display:block;src:url(/fonts/bricolage-grotesque-40c2cb.woff2) format('woff2')}
@font-face{font-family:'B';font-weight:400;font-display:block;src:url(/fonts/atkinson-hyperlegible-386222.woff2) format('woff2')}
@font-face{font-family:'B';font-weight:700;font-display:block;src:url(/fonts/atkinson-hyperlegible-a0b5f6.woff2) format('woff2')}
@font-face{font-family:'Lexend';font-weight:400 600;font-display:block;src:url(/fonts/lexend-2be22f.woff2) format('woff2')}
:root{--display:'D',system-ui,sans-serif;--body:'B',system-ui,sans-serif;--sheet:'Lexend',system-ui,sans-serif}
html,body{margin:0;width:1000px;height:1500px;overflow:hidden;background:#f6f8fc}
.pin{position:relative;width:1000px;height:1500px;overflow:hidden;background:#f6f8fc}
.top{background:${pin.color};color:#fff;padding:44px 60px 40px;box-sizing:border-box}
.label{display:inline-block;background:#f6b81a;color:#241b00;font:800 28px/1 var(--display);letter-spacing:.07em;text-transform:uppercase;padding:12px 16px 11px;border-radius:10px}
.title{font:800 ${size}px/1.02 var(--display);letter-spacing:-.02em;margin:22px 0 0;text-wrap:balance}
.sub{font:700 34px/1.25 var(--body);margin:16px 0 0;opacity:.95}
.body{position:absolute;left:0;right:0;top:var(--top,340px);bottom:120px;display:flex;flex-direction:column;justify-content:center}
.foot{position:absolute;left:0;right:0;bottom:0;height:120px;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 50px;font:700 34px var(--body)}
.foot .b{display:flex;align-items:center;gap:16px}
.foot svg{width:50px;height:50px}
.foot .g{background:#fff;color:${NAVY};border-radius:999px;padding:8px 22px;font-size:29px}
${css}
</style></head><body><div class="pin">
<div class="top"><span class="label">Free printable chart</span><h1 class="title">${pin.title}</h1><p class="sub">${pin.sub}</p></div>
<div class="body">${html}</div>
<div class="foot"><span class="b"><svg viewBox="0 0 40 40"><rect x="9" y="3" width="26" height="32" rx="4" fill="#f6b81a"/><rect x="4" y="7" width="26" height="31" rx="4" fill="#fff"/><path d="M10 17h14M10 23h14M10 29h8" stroke="#1f4fbf" stroke-width="2.5" stroke-linecap="round"/><path d="M8 8v29" stroke="#e0746b" stroke-width="1.6"/></svg>endlessmathsheets.com</span><span class="g">${pin.grade}</span></div>
</div><script>
const t=document.querySelector('.top');document.querySelector('.body').style.setProperty('--top',t.offsetHeight+'px');
</script></body></html>`;
}

async function main() {
  const pages = new Map(CHART_PINS.map((p, i) => [`/_chart/${i}`, pinHtml(p)]));
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (pages.has(path)) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(pages.get(path)); }
    try { const f = join(DIST, path); await stat(f); res.writeHead(200, { 'content-type': extname(f) === '.woff2' ? 'font/woff2' : 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'); const chromium = pw.chromium || pw.default.chromium;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  await mkdir(OUT, { recursive: true });
  const only = process.argv[2];
  for (let i = 0; i < CHART_PINS.length; i++) {
    if (only && !CHART_PINS[i].file.includes(only)) continue;
    await page.goto(`http://localhost:${server.address().port}/_chart/${i}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => { const b = document.querySelector('.body'); return b.scrollHeight - b.clientHeight; });
    if (over > 0) console.warn(`${CHART_PINS[i].file}: body overflows by ${over}px`);
    await page.screenshot({ path: join(OUT, CHART_PINS[i].file), type: 'jpeg', quality: 88 });
  }
  await browser.close();
  server.close();
  console.log('done');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
