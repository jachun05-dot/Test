// Builds the printed workbook in src/content/book-rounding.js for Amazon KDP:
//   book-out/<file>-interior.pdf   8.5 x 11 in, black and white, page numbers, no bleed
//   book-out/<file>-cover-a.pdf/.png, -cover-b.pdf/.png   full wrap (back, spine, front)
//   npm run build && node scripts/book.js [out dir]
// Needs Playwright (PLAYWRIGHT_MODULE, or CHROME_PATH / installed Chrome) like scripts/packs.js.
import { createServer } from 'node:http';
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOOK, buildBook, placeWord, roundTo } from '../src/content/book-rounding.js';
export { roundTo };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (n) => n.toLocaleString('en-US');
export const SPINE_PER_PAGE = 0.002252; // inches, black ink on white paper (KDP)

// ---------- interior ----------

const place = (unit) => BOOK.units[unit].place;
const unitTitle = (u) => `Unit ${u + 1}: ${BOOK.units[u].name}`;

// A number line from a to b with ticks every step, the number n marked and an arrow to ans.
function numberLine(a, b, step, n, ans) {
  const W = 560;
  const x = (v) => 20 + ((v - a) / (b - a)) * (W - 40);
  const ticks = [];
  for (let v = a; v <= b; v += step) ticks.push(`<line x1="${x(v)}" y1="40" x2="${x(v)}" y2="${v === a || v === b ? 54 : 48}" /><text x="${x(v)}" y="72">${v === a || v === b || v === (a + b) / 2 ? fmt(v) : ''}</text>`);
  return `<svg class="nl" viewBox="0 0 ${W} 80" role="img" aria-label="Number line from ${fmt(a)} to ${fmt(b)} with ${fmt(n)} marked; it is closer to ${fmt(ans)}">
<line x1="20" y1="44" x2="${W - 20}" y2="44" />${ticks.join('')}
<circle cx="${x(n)}" cy="44" r="6" /><text class="nl-n" x="${x(n)}" y="14">${fmt(n)}</text>
<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="ah" /></marker></defs>
<path class="nl-arrow" d="M ${x(n) + (ans > n ? 8 : -8)} 36 Q ${(x(n) + x(ans)) / 2} 18 ${x(ans) + (ans > n ? -3 : 3)} 36" marker-end="url(#ah)" /></svg>`;
}

// Worked examples on each unit's first page: [number, place]; answers worked out here.
export const EXAMPLES = [
  { line: [430, 440, 1, 437], ex: [[437, 10], [432, 10], [435, 10], [296, 10]] },
  { line: [600, 700, 10, 648], ex: [[648, 100], [650, 100], [781, 100], [962, 100]] },
  { line: [46000, 47000, 100, 46512], ex: [[46512, 1000], [46499, 1000], [8500, 1000], [69730, 1000]] },
  { line: [380000, 390000, 1000, 384920], ex: [[384920, 10000], [384920, 100000], [384920, 1000], [995400, 10000]] },
];
const DIGIT_NAME = { 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands' };
const RIGHT_NAME = { 10: 'ones', 100: 'tens', 1000: 'hundreds', 10000: 'thousands', 100000: 'ten thousands' };

// One worked example, with the rounding digit and the digit to its right picked out.
export function workedExample(n, p) {
  const s = String(n);
  const i = s.length - String(p).length; // index of the rounding digit
  const right = Number(s[i + 1]);
  const ans = roundTo(n, p);
  const mark = (str) => {
    const g = fmt(n); // put the marks on the grouped number
    let di = -1;
    return g.split('').map((ch) => {
      if (ch === ',') return ch;
      di += 1;
      return di === i ? `<b class="rd">${ch}</b>` : di === i + 1 ? `<u class="nx">${ch}</u>` : ch;
    }).join('');
  };
  const why = right >= 5 ? `${right} is 5 or more, so round up` : `${right} is less than 5, so keep the ${DIGIT_NAME[p]} digit`;
  return { html: `<li><span class="wx-n">${mark()}</span> to the nearest ${placeWord(p)}: ${why} → <b>${fmt(ans)}</b></li>`, n, p, ans };
}

function introPage(u) {
  const unit = BOOK.units[u];
  const e = EXAMPLES[u];
  const [a, b, step, n] = e.line;
  const lineAns = roundTo(n, (b - a));
  const steps = u < 3
    ? `<ol class="steps"><li>Find the <b>${DIGIT_NAME[unit.place]}</b> digit. That is the digit you round.</li>
<li>Look at the digit just to its right (the <b>${RIGHT_NAME[unit.place]}</b> digit).</li>
<li>If that digit is <b>5 or more</b>, add 1 to the ${DIGIT_NAME[unit.place]} digit. If it is <b>4 or less</b>, leave the ${DIGIT_NAME[unit.place]} digit as it is.</li>
<li>Change every digit to the right of it to <b>0</b>.</li></ol>`
    : `<p>Larger numbers round the same way. Each problem in this unit says which place to round to. The steps are the same for every place:</p>
<ol class="steps"><li>Find the digit in the place you are rounding to.</li><li>Look at the digit just to its right.</li>
<li><b>5 or more</b>: add 1 to the rounding digit. <b>4 or less</b>: leave it.</li><li>Change every digit to the right to <b>0</b>.</li></ol>
<table class="pv"><tr><th>hundred thousands</th><th>ten thousands</th><th>thousands</th><th>hundreds</th><th>tens</th><th>ones</th></tr><tr><td>3</td><td>8</td><td>4</td><td>9</td><td>2</td><td>0</td></tr></table>`;
  const ex = e.ex.map(([x, p]) => workedExample(x, p).html).join('');
  const carry = u < 3
    ? `<p class="note"><b>Rounding up past a 9.</b> When the digit you round up is a 9, it becomes 10: write 0 and add 1 to the digit on its left, just like carrying in addition. ${fmt(e.ex[3][0])} → ${fmt(roundTo(e.ex[3][0], e.ex[3][1]))}. If that digit is a 9 too, carry again, and if there is no digit on the left, write a new 1 in front: ${fmt(CARRY2[u])} → ${fmt(roundTo(CARRY2[u], unit.place))}.</p>`
    : ''; // unit 4's last worked example (995,400) already shows rounding up past a 9
  return `<h1 class="u-h">${esc(unitTitle(u))}</h1><p class="u-std">Standard ${esc(unit.std)}</p>
<h2>Where is ${fmt(n)}?</h2><p>${fmt(n)} is between ${fmt(a)} and ${fmt(b)}. It is closer to <b>${fmt(lineAns)}</b>, so ${fmt(n)} rounded to the nearest ${placeWord(b - a)} is ${fmt(lineAns)}.</p>
${numberLine(a, b, step, n, lineAns)}
<h2>The steps</h2>${steps}
<h2>Worked examples</h2><p class="key-hint">The digit you round is in <b>bold</b>; the digit that decides is <u>underlined</u>.</p><ul class="wx">${ex}</ul>
${carry}<p class="note"><b>Exactly halfway?</b> ${HALF[u]} In this book, halfway numbers always round up.</p>
<div class="try${u === 3 ? ' wide' : ''}"><h2>Try it</h2><ol>${TRY[u].map(([x, p]) => `<li>${fmt(x)}${u === 3 ? ` <small>(nearest ${placeWord(p)})</small>` : ''} → <span class="q-a"></span></li>`).join('')}</ol>
<p class="try-ans">Answers: ${TRY[u].map(([x, p], i) => `${i + 1}. ${fmt(roundTo(x, p))}`).join(' · ')}</p></div>`;
}

// Rounding up past two 9s, one per unit, and what halfway means for each unit's place.
const CARRY2 = [996, 972, 9700];
const HALF = [
  'To the nearest ten, a number is halfway when it ends in 5, like 435.',
  'To the nearest hundred, a number is halfway when it ends in 50, like 650.',
  'To the nearest thousand, a number is halfway when it ends in 500, like 8,500.',
  'Halfway is 5 for tens, 50 for hundreds, 500 for thousands, 5,000 for ten thousands, 50,000 for hundred thousands.',
];

// Four warm-up problems on each unit's first page, answered at the foot of the box.
export const TRY = [
  [[64, 10], [325, 10], [781, 10], [498, 10]],
  [[349, 100], [750, 100], [961, 100], [806, 100]],
  [[4499, 1000], [7500, 1000], [39612, 1000], [60381, 1000]],
  [[52718, 10000], [649300, 100000], [96500, 1000], [305948, 10]],
];

function sheetTitle(p) {
  if (p.kind === 'practice') return BOOK.units[p.unit].levels[p.level].name;
  if (p.kind === 'review') return `Unit ${p.unit + 1} review`;
  if (p.kind === 'check') return 'Check the rounding';
  if (p.kind === 'range') return 'Which numbers round to it?';
  return 'Final review';
}
function sheetInstr(p) {
  const labelled = p.problems.some((q) => q.parts.some((t) => t.t === 'x'));
  return labelled ? 'Round each number to the place shown.' : `Round each number to the nearest ${placeWord(p.place)}.`;
}
function problemHtml(q, i) {
  const label = q.parts.find((t) => t.t === 'x');
  return `<li><span class="q-i">${i + 1}.</span><span class="q-nl"><span class="q-n">${fmt(q.n)}</span>${label ? `<span class="q-l">${esc(label.v.replace(/[()]/g, ''))}</span>` : ''}</span><span class="q-a"></span></li>`;
}
function sheetPage(p) {
  const head = p.kind === 'final' ? 'Final review' : unitTitle(p.unit);
  const step = p.kind === 'practice' ? `<span class="sh-step">${p.grade === 4 ? '<b class="g4">4th grade stretch</b> · ' : ''}Page ${p.n} of ${p.of}</span>` : p.kind === 'review' || p.kind === 'final' ? `<span class="sh-step">Mixed practice · ${p.n} of ${p.of}</span>` : '';
  return `<p class="run">${esc(head)}</p><div class="sh-top"><h2 class="sh-h">${esc(sheetTitle(p))}</h2>${step}</div>
<div class="sh-meta"><span>${esc(sheetInstr(p))}</span><span class="score">Score ______ / ${p.problems.length}</span></div>
<ol class="probs${p.problems.some((q) => q.parts.some((t) => t.t === 'x')) ? ' labelled' : ''}">${p.problems.map(problemHtml).join('')}</ol>`;
}

// "Check the rounding": each line shows a rounding; the child marks it right or wrong and fixes it.
function checkPage(p) {
  return `<p class="run">${esc(unitTitle(p.unit))}</p><div class="sh-top"><h2 class="sh-h">Check the rounding</h2><span class="sh-step">Find the mistakes</span></div>
<div class="sh-meta"><span>Each number was rounded to the nearest ${placeWord(p.place)}. Circle ✓ if it is right or ✗ if it is wrong. Then write the right answer on the line.</span></div>
<ol class="chk">${p.items.map((c, i) => `<li><span class="q-i">${i + 1}.</span><span class="c-q">${fmt(c.n)} → ${fmt(c.shown)}</span><span class="c-mark">✓&nbsp;&nbsp;✗</span><span class="q-a"></span></li>`).join('')}</ol>
<p class="note">The wrong answers on this page come from two slips: rounding the wrong way, and rounding to the wrong place.</p>`;
}

// "Which numbers round to it?": the smallest and largest whole numbers that round to a number.
function rangePage(p) {
  return `<p class="run">${esc(unitTitle(p.unit))}</p><div class="sh-top"><h2 class="sh-h">Which numbers round to it?</h2><span class="sh-step">Work backwards</span></div>
<div class="sh-meta"><span>Write the smallest and the largest whole number that rounds to the number shown.</span></div>
<p class="ex-box">Example: to the nearest ten, the numbers that round to 450 go from <b>445</b> to <b>454</b>. 444 rounds to 440 and 455 rounds to 460.</p>
<ol class="rng">${p.items.map((r, i) => `<li><span class="q-i">${i + 1}.</span><span class="r-q"><b>${fmt(r.target)}</b> (nearest ${placeWord(r.place)})</span><span class="r-a">smallest <span class="q-a"></span> largest <span class="q-a"></span></span></li>`).join('')}</ol>`;
}

// The answers a key block lists for one page.
function keyAnswers(s) {
  if (s.kind === 'check') return s.items.map((c) => (c.ok ? '✓' : `✗ ${fmt(c.ans)}`));
  if (s.kind === 'range') return s.items.map((r) => `${fmt(r.lo)}–${fmt(r.hi)}`);
  return s.problems.map((q) => fmt(q.ans));
}

function keyPage(p) {
  return `<p class="run">Answer key</p><div class="keys">${p.sheets.map((s) => `<section class="kb${s.kind === 'range' ? ' rk' : ''}"><h3>Page ${s.no} · ${esc(sheetTitle(s))}</h3><ol>${keyAnswers(s).map((a) => `<li><span>${a}</span></li>`).join('')}</ol></section>`).join('')}</div>`;
}

function progressPage(pages) {
  const sheets = pages.filter((p) => ['practice', 'check', 'range', 'review', 'final'].includes(p.kind));
  const groups = [];
  for (const s of sheets) {
    const name = s.kind === 'final' ? 'Final review' : s.kind === 'review' ? `Unit ${s.unit + 1} review` : s.kind === 'check' || s.kind === 'range' ? `${s.unit + 1}. ${sheetTitle(s)}` : `${s.unit + 1}. ${BOOK.units[s.unit].levels[s.level].name}${s.grade === 4 ? ' (4th grade stretch)' : ''}`;
    const last = groups[groups.length - 1];
    if (last && last.name === name) last.pages.push(s.no);
    else groups.push({ name, unit: s.unit, kind: s.kind, pages: [s.no] });
  }
  const rows = groups.map((g) => `<tr><td>${esc(g.name)}</td><td class="pp">${g.pages.map((n) => `<span class="box">${n}</span>`).join('')}</td></tr>`).join('');
  return `<h1 class="u-h">My progress</h1><p>Color in a page number when you finish that page. Write your score on the page itself.</p><table class="prog">${rows}</table>`;
}

function frontPage(kind, pages) {
  const keyFrom = pages.find((p) => p.kind === 'keys').no;
  if (kind === 'title') return `<div class="tp"><h1>${esc(BOOK.title)}</h1><p class="tp-sub">${esc(BOOK.sub)}</p><p class="tp-name">This book belongs to<br><span>________________________________</span></p><p class="tp-pub">Endless Math Sheets</p></div>`;
  if (kind === 'copyright') return `<div class="cp"><p><b>${esc(BOOK.title)}</b><br>${esc(BOOK.sub)}</p>
<p>© ${new Date().getFullYear()} Endless Math Sheets. All rights reserved.</p>
<p>You may photocopy pages from this book for use with your own children or students in one classroom. Please do not copy the book for sale or share it as a file.</p>
<p>The practice problems in this book are made by the same program that makes the free rounding worksheets at endlessmathsheets.com. The book puts them in a set order, from easier to harder, with explanation pages, review pages and a full answer key. Every answer in the key was calculated by that program and checked by automated tests.</p>
<p>Independently published</p></div>`;
  if (kind === 'howto') return `<h1 class="u-h">How to use this book</h1>
<p>This workbook practices one skill, rounding whole numbers, in small steps. It follows the order of the Common Core standards: rounding to the nearest ten and hundred (3rd grade, standard 3.NBT.A.1), then to the nearest thousand and to any place (4th grade, standard 4.NBT.A.3).</p>
<ul class="howto"><li><b>Four units.</b> Each unit starts with a page that explains the steps, with a number line and worked examples. Read it together before the first practice page.</li>
<li><b>Easier to harder.</b> Inside each unit, the pages start with smaller numbers, then give extra practice with numbers exactly halfway and with rounding up past a 9, then move to bigger numbers. Pages marked <b>4th grade stretch</b> go beyond the 3rd grade standard; skip them if your child is in 3rd grade.</li>
<li><b>Check the rounding</b> pages ask your child to find and fix wrong answers. <b>Which numbers round to it?</b> works backwards from a rounded number.</li>
<li><b>Review pages</b> at the end of each unit mix all of its steps. The final review mixes every unit.</li>
<li><b>One page a day</b> is plenty. Each regular practice page has 20 problems and a place for the score.</li>
<li><b>Answer key</b> on pages ${keyFrom}–${pages.length - 1}. Each answer block names the page it belongs to.</li>
<li><b>My progress</b> on page 4: color in each page number when it is done.</li></ul>
<p class="note">If a page goes badly, look back at the unit's first page and try the worked examples again before moving on.</p>`;
  if (kind === 'certificate') return `<div class="cert"><p class="cert-k">Certificate of completion</p><p class="cert-line">________________________________</p><p>has finished the</p><p class="cert-t">${esc(BOOK.title)}</p><p>Date ________________</p></div>`;
  return `<h2 class="notes-h">Notes and scratch work</h2>`;
}

export function interiorHtml() {
  const { pages } = buildBook();
  const body = pages.map((p) => {
    let inner;
    if (p.kind === 'intro') inner = introPage(p.unit);
    else if (['practice', 'review', 'final'].includes(p.kind)) inner = sheetPage(p);
    else if (p.kind === 'check') inner = checkPage(p);
    else if (p.kind === 'range') inner = rangePage(p);
    else if (p.kind === 'keys') inner = keyPage(p);
    else if (p.kind === 'progress') inner = progressPage(pages);
    else inner = frontPage(p.kind, pages);
    const num = p.kind === 'title' || p.kind === 'notes' ? '' : `<p class="pno">${p.no}</p>`;
    return `<section class="pg k-${p.kind}">${inner}${num}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(BOOK.title)}</title><link rel="stylesheet" href="/assets/site.css"><style>
@page { size: 8.5in 11in; margin: 0; }
html, body { margin: 0; background: #fff; color: #000; }
.pg { width: 8.5in; height: 11in; box-sizing: border-box; padding: 0.6in 0.65in 0.7in; position: relative; overflow: hidden; break-after: page; font-family: var(--font-body); font-size: 12.5pt; line-height: 1.45; }
.pg h1, .pg h2, .pg h3 { font-family: var(--font-display); color: #000; letter-spacing: 0; }
.pno { position: absolute; bottom: 0.38in; left: 0; right: 0; margin: 0; text-align: center; font-size: 11pt; }
.run { margin: 0 0 6px; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .08em; color: #444; border-bottom: 1px solid #999; padding-bottom: 4px; }
.sh-top { display: flex; justify-content: space-between; align-items: baseline; margin-top: 10px; }
.sh-h { font-size: 22pt; margin: 0; }
.sh-step { font-size: 10.5pt; color: #333; }
.sh-meta { display: flex; justify-content: space-between; margin: 6px 0 14px; font-size: 12pt; }
.probs { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 0.5in; font-family: var(--font-sheet); font-size: 17pt; }
.probs li { display: flex; align-items: baseline; gap: 10px; height: 0.79in; break-inside: avoid; }
.q-i { font-size: 10pt; color: #444; width: 22px; text-align: right; }
.q-n { min-width: 1.15in; text-align: right; font-variant-numeric: tabular-nums; }
.q-l { font-family: var(--font-body); font-size: 9.5pt; color: #222; border: 1px solid #555; border-radius: 4px; padding: 0 4px; white-space: nowrap; }
.q-a { flex: 1; border-bottom: 1.5px solid #000; min-width: 0.9in; height: 1em; }
.q-nl { display: flex; flex-direction: column; align-items: flex-end; min-width: 1.15in; }
.probs.labelled { font-size: 16pt; }
.probs.labelled li { align-items: center; }
.probs.labelled .q-l { margin-top: 2px; }
.probs.labelled .q-n { min-width: 1.05in; }
.u-h { font-size: 24pt; margin: 0 0 4px; }
.u-std { margin: 0 0 10px; color: #333; font-size: 10.5pt; }
.k-intro { font-size: 11.5pt; }
.k-intro h2 { font-size: 14.5pt; margin: 10px 0 3px; }
.k-intro p { margin: 4px 0; }
.nl { width: 88%; height: auto; margin: 2px 6% 2px 4%; overflow: visible; }
.nl line, .nl path { stroke: #000; stroke-width: 2; fill: none; }
.nl circle, .nl .ah { fill: #000; stroke: none; }
.nl text { font: 12px var(--font-body); text-anchor: middle; }
.nl .nl-n { font-weight: 700; font-size: 14px; }
.steps { margin: 4px 0; padding-left: 1.3em; }
.steps li { margin: 1px 0; }
.wx { list-style: none; padding: 0; margin: 4px 0; }
.wx li { margin: 3px 0; }
.wx-n { font-family: var(--font-sheet); font-size: 15pt; margin-right: 6px; }
.rd { font-weight: 800; font-size: 1.15em; }
.nx { text-decoration-thickness: 2px; text-underline-offset: 3px; }
.key-hint { font-size: 10.5pt; color: #333; }
.note { border-left: 3px solid #000; padding: 2px 0 2px 10px; margin: 10px 0 !important; font-size: 11.5pt; }
.pv { border-collapse: collapse; margin: 6px 0; font-size: 10pt; }
.pv th, .pv td { border: 1px solid #000; padding: 3px 6px; text-align: center; }
.pv td { font-family: var(--font-sheet); font-size: 15pt; }
.keys { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; column-gap: 0.35in; row-gap: 8px; height: 9.15in; font-size: 9.5pt; }
.keys .kb { margin: 0; }
.kb { break-inside: avoid; margin: 0 0 6px; border: 1px solid #888; border-radius: 6px; padding: 4px 8px; }
.kb h3 { font-size: 10pt; margin: 0 0 3px; }
.kb li span { white-space: nowrap; }
.kb.rk ol { columns: 2; }
.g4 { border: 1px solid #000; border-radius: 4px; padding: 0 5px; font-size: 9.5pt; }
.chk, .rng { list-style: none; padding: 0; margin: 0; }
.chk { columns: 2; column-gap: 0.45in; }
.chk li { display: flex; align-items: baseline; gap: 10px; height: 0.95in; break-inside: avoid; }
.c-q { font-family: var(--font-sheet); font-size: 17pt; white-space: nowrap; }
.c-mark { font-size: 14pt; white-space: nowrap; }
.chk .q-a { min-width: 0.7in; }
.ex-box { border: 1.5px dashed #000; border-radius: 8px; padding: 6px 12px; margin: 0 0 12px; font-size: 11.5pt; }
.rng li { display: flex; align-items: baseline; gap: 12px; height: 0.57in; }
.r-q { font-family: var(--font-sheet); font-size: 15pt; min-width: 3in; }
.r-a { display: flex; gap: 8px; align-items: baseline; flex: 1; font-size: 11pt; }
.r-a .q-a { min-width: 1in; }
.kb ol { font-size: 8.3pt; padding-left: 1.9em; column-gap: 4px; }
.try { border: 1.5px solid #000; border-radius: 8px; padding: 8px 14px; margin-top: 14px; }
.try h2 { margin: 0 0 6px !important; }
.try ol { columns: 2; margin: 0; padding-left: 1.4em; font-family: var(--font-sheet); font-size: 15pt; }
.try li { margin: 6px 0; }
.try .q-a { display: inline-block; width: 1.3in; height: 1em; vertical-align: baseline; }
.try.wide ol { columns: 2; font-size: 12pt; }
.try.wide li { margin: 3px 0; }
.try.wide .q-a { width: 0.9in; }
.try-ans { font-size: 9.5pt; margin: 8px 0 0 !important; color: #333; }
.kb ol { margin: 0; padding-left: 2.2em; columns: 4; column-gap: 6px; font-family: var(--font-sheet); line-height: 1.3; }
.prog { width: 100%; border-collapse: collapse; font-size: 10pt; margin-top: 10px; }
.prog td { border-bottom: 1px solid #999; padding: 3px 4px; vertical-align: middle; }
.prog .pp { text-align: right; }
.box { display: inline-block; min-width: 22px; padding: 1px 2px; margin: 1px; border: 1px solid #000; text-align: center; font-size: 9pt; }
.tp { height: 100%; display: flex; flex-direction: column; justify-content: center; text-align: center; }
.tp h1 { font-size: 40pt; line-height: 1.05; margin: 0; }
.tp-sub { font-size: 15pt; margin: 18px 0 0; }
.tp-name { margin-top: 1.6in; font-size: 14pt; }
.tp-name span { display: inline-block; margin-top: 18px; }
.tp-pub { margin-top: auto; font-family: var(--font-display); font-size: 14pt; }
.cp { height: 100%; display: flex; flex-direction: column; justify-content: flex-end; font-size: 10.5pt; padding-bottom: 0.4in; }
.cp p { margin: 0 0 10px; }
.howto li { margin: 6px 0; }
.cert { height: 85%; border: 4px double #000; display: flex; flex-direction: column; justify-content: center; text-align: center; padding: 0.5in; font-size: 15pt; }
.cert-k { font-family: var(--font-display); font-size: 30pt; margin: 0 0 0.5in; }
.cert-line { font-size: 18pt; }
.cert-t { font-family: var(--font-display); font-size: 20pt; }
.notes-h { font-size: 16pt; }
</style></head><body>${body}</body></html>`;
}

// ---------- cover ----------

export function coverSize(pageCount) {
  const spine = pageCount * SPINE_PER_PAGE;
  return { spine, width: 0.125 + 8.5 + spine + 8.5 + 0.125, height: 11.25 };
}

export function coverHtml(variant, pageCount) {
  const { spine, width, height } = coverSize(pageCount);
  const nSheets = buildBook().sheets.length;
  const back = `<div class="back"><p class="b-lead">Practice rounding one step at a time.</p>
<p>This workbook covers rounding whole numbers to the nearest ten, hundred and thousand, and then to any place up to the hundred thousands. It is written for grades 3 and 4 (standards 3.NBT.A.1 and 4.NBT.A.3).</p>
<ul><li>4 units, each opening with a page of steps, a number line and worked examples</li><li>${nSheets} practice pages, from smaller numbers to larger ones</li><li>Extra practice with numbers exactly halfway and with rounding up past a 9</li><li>Pages to find and fix rounding mistakes, and to work backwards from a rounded number</li><li>Review pages for every unit, a final mixed review, a progress chart and a full answer key</li></ul>
<p class="b-small">The practice problems are made by the same program as the free worksheets on the Endless Math Sheets website. This book puts them in a planned order with explanations, reviews and an answer key.</p>
<p class="b-pub">Endless Math Sheets</p><div class="bc-zone" aria-hidden="true"></div></div>`; // KDP prints the barcode in .bc-zone
  const frontA = `<div class="front fa"><p class="f-grade">Grades 3–4</p><h1>Rounding<br>Numbers</h1><p class="f-sub">Workbook</p>
<div class="f-ex"><span>437 → 440</span><span>2,650 → 2,700</span><span>46,512 → 47,000</span></div>
<p class="f-list">Nearest 10 · 100 · 1,000 · and beyond<br>${nSheets} practice pages · answer key included</p><p class="f-pub">Endless Math Sheets</p></div>`;
  const frontB = `<div class="front fb"><div class="fb-band"><p class="f-grade">Grades 3–4 · Math practice</p><h1>Rounding Numbers Workbook</h1></div>
<div class="fb-line"><span>430</span><span class="dot">437</span><span>440</span></div>
<p class="f-list">Round to the nearest 10, 100, 1,000 and beyond<br>Step-by-step explanations · ${nSheets} practice pages · answer key</p><p class="f-pub">Endless Math Sheets</p></div>`;
  // No spine text: at 100 pages the spine is 0.225 in, which leaves almost no safe room for type.
  const spineText = '<div class="spine"></div>';
  const theme = variant === 'a'
    ? { bg: '#14532d', ink: '#ffffff', accent: '#facc15', backBg: '#f6f3e8', backInk: '#14301f' }
    : { bg: '#f5f1e6', ink: '#1b2a4a', accent: '#c2410c', backBg: '#1b2a4a', backInk: '#ffffff' };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>
@page { size: ${(width * 72).toFixed(3)}pt ${(height * 72).toFixed(3)}pt; margin: 0; }
html, body { margin: 0; }
.cov { width: ${width}in; height: ${height}in; display: grid; grid-template-columns: ${0.125 + 8.5}in ${spine}in ${8.5 + 0.125}in; font-family: var(--font-body); }
.back { background: ${theme.backBg}; color: ${theme.backInk}; padding: 0.95in 0.9in 0.9in 1.05in; position: relative; font-size: 13pt; line-height: 1.5; }
.back ul { padding-left: 1.1em; } .back li { margin: 4px 0; }
.b-lead { font-family: var(--font-display); font-size: 22pt; line-height: 1.2; margin: 0 0 14px; }
.b-small { font-size: 10.5pt; opacity: .9; margin-top: 18px; max-width: 5in; }
.bc-zone { position: absolute; right: 0.25in; bottom: 0.375in; width: 2in; height: 1.2in; } /* 0.25 in from the trim (bottom has 0.125 in bleed) */
.b-pub { position: absolute; left: 1.05in; bottom: 0.9in; margin: 0; font-family: var(--font-display); font-size: 14pt; }
.spine { background: ${theme.bg}; color: ${theme.ink}; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.spine span { writing-mode: vertical-rl; font: 700 7pt/1 var(--font-display); white-space: nowrap; }
.front { background: ${theme.bg}; color: ${theme.ink}; padding: 0.9in 1in 0.9in 0.85in; position: relative; display: flex; flex-direction: column; }
.front h1 { font-family: var(--font-display); margin: 0; letter-spacing: -.01em; }
.f-grade { margin: 0 0 16px; font: 800 18pt/1 var(--font-display); color: ${theme.accent}; letter-spacing: .06em; text-transform: uppercase; }
.fa h1 { font-size: 78pt; line-height: .98; }
.f-sub { font: 700 30pt/1 var(--font-display); margin: 10px 0 0; }
.f-ex { margin-top: 1.15in; display: grid; gap: 22px; font-family: var(--font-sheet); font-size: 40pt; }
.f-ex span { border-left: 6px solid ${theme.accent}; padding-left: 16px; }
.f-list { margin-top: auto; font-size: 15pt; line-height: 1.5; }
.f-pub { margin: 18px 0 0; font: 800 16pt/1 var(--font-display); }
.fb-band { border-bottom: 5px solid ${theme.accent}; padding-bottom: 0.4in; }
.fb h1 { font-size: 60pt; line-height: 1.02; }
.fb-line { margin-top: 1in; display: flex; justify-content: space-between; align-items: center; border-top: 4px solid ${theme.ink}; padding-top: 14px; font-family: var(--font-sheet); font-size: 28pt; }
.fb-line .dot { color: ${theme.accent}; font-weight: 800; font-size: 36pt; }
</style></head><body><div class="cov">${back}${spineText}${variant === 'a' ? frontA : frontB}</div></body></html>`;
}

async function main() {
  const OUT = process.argv[2] || join(ROOT, 'book-out');
  await mkdir(OUT, { recursive: true });
  const { pages } = buildBook();
  const docs = new Map([['/_interior', interiorHtml()], ['/_cover-a', coverHtml('a', pages.length)], ['/_cover-b', coverHtml('b', pages.length)]]);
  const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (docs.has(path)) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(docs.get(path)); }
    try { const f = join(DIST, path); await stat(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const mod = process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright';
  const pw = await import(mod);
  const chromium = pw.chromium || pw.default.chromium;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  const port = server.address().port;
  // interior: nothing may spill out of its page
  await page.goto(`http://localhost:${port}/_interior`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  const spill = await page.evaluate(() => [...document.querySelectorAll('.pg')].map((e, i) => (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 ? i + 1 : 0)).filter(Boolean));
  if (spill.length) throw new Error(`interior pages overflow: ${spill.join(', ')}`);
  // answer-key numbers must stay inside their column (each answer is a span in its li)
  const tight = await page.evaluate(() => [...document.querySelectorAll('.kb li span')].filter((s) => {
    const li = s.closest('li');
    const ol = li.closest('ol');
    const cols = getComputedStyle(ol).columnCount | 0 || 1;
    const colW = (ol.getBoundingClientRect().width - parseFloat(getComputedStyle(ol).paddingLeft)) / cols;
    return s.getBoundingClientRect().right - li.getBoundingClientRect().left > colW - 2;
  }).length);
  if (tight) throw new Error(`answer key: ${tight} answers run into the next column`);
  await page.emulateMedia({ media: null });
  await page.pdf({ path: join(OUT, `${BOOK.file}-interior.pdf`), preferCSSPageSize: true, printBackground: true });
  for (const v of ['a', 'b']) {
    const { width, height } = coverSize(pages.length);
    const cp = await browser.newPage({ viewport: { width: Math.round(width * 96), height: Math.round(height * 96) } });
    await cp.goto(`http://localhost:${port}/_cover-${v}`, { waitUntil: 'networkidle' });
    await cp.evaluate(() => document.fonts.ready);
    // nothing may print where KDP puts the barcode
    const hit = await cp.evaluate(() => { const z = document.querySelector('.bc-zone').getBoundingClientRect(); return [...document.querySelectorAll('.back *')].filter((e) => e.className !== 'bc-zone' && !e.children.length).filter((e) => { const r = e.getBoundingClientRect(); return r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom; }).length; });
    if (hit) throw new Error(`cover ${v}: ${hit} elements in the barcode area`);
    await cp.pdf({ path: join(OUT, `${BOOK.file}-cover-${v}.pdf`), preferCSSPageSize: true, printBackground: true });
    await cp.screenshot({ path: join(OUT, `${BOOK.file}-cover-${v}.png`) });
    await cp.close();
  }
  await browser.close();
  server.close();
  await writeFile(join(OUT, 'README.txt'), `${BOOK.title}: interior ${pages.length} pages; cover ${coverSize(pages.length).width.toFixed(4)} x 11.25 in (spine ${coverSize(pages.length).spine.toFixed(4)} in).\n`);
  console.log('made', OUT, pages.length, 'pages');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
