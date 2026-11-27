// Printed workbook (Amazon KDP paperback): Rounding Numbers, grades 3–4.
// Practice pages come from the site's rounding generator (src/engine/generators.js, graded
// mode) at fixed seeds, so the book is the same every time it is built. Two page types are
// the book's own: "Check the rounding" (find and fix wrong answers) and "Which numbers round
// to it?" (the smallest and largest whole number that round to a given number).
// buildBook() returns the page plan; scripts/book.js draws it; tests/book.test.js checks
// every answer and the page count.
import { makeRng } from '../engine/rng.js';
import { GENERATORS } from '../engine/generators.js';

// share: the part of the page's problems a part gets; the last part takes the rest.
// grade: 4 marks a 4th grade stretch inside a 3rd grade unit.
export const BOOK = {
  file: 'rounding-numbers-workbook-grades-3-4',
  title: 'Rounding Numbers Workbook',
  sub: 'Grades 3–4 · Round to the Nearest 10, 100, 1,000 and Beyond · With Answer Key',
  seed: 730000,
  perPage: 20,
  keysPerPage: 14,
  pages: 100,
  units: [
    {
      name: 'Rounding to the nearest ten',
      place: 10,
      std: '3.NBT.A.1',
      levels: [
        { name: '2-digit numbers', sheets: 3, parts: [{ range: [11, 99] }] },
        { name: '3-digit numbers', sheets: 3, parts: [{ range: [101, 999] }] },
        { name: 'Focus: numbers ending in 5', sheets: 3, parts: [{ range: [11, 999], kind: 'half', share: 0.5 }, { range: [11, 999] }] },
        { name: 'Focus: rounding up past a 9', sheets: 3, parts: [{ range: [100, 999], kind: 'carry', share: 0.5 }, { range: [101, 999] }] },
        { name: '4-digit numbers', grade: 4, sheets: 4, parts: [{ range: [1000, 9999], kind: 'carry', share: 0.25 }, { range: [1001, 9999] }] },
      ],
      check: true,
    },
    {
      name: 'Rounding to the nearest hundred',
      place: 100,
      std: '3.NBT.A.1',
      levels: [
        { name: '3-digit numbers', sheets: 3, parts: [{ range: [101, 999] }] },
        { name: 'Focus: numbers ending in 50', sheets: 3, parts: [{ range: [101, 999], kind: 'half', share: 0.4 }, { range: [101, 999] }] },
        { name: 'Focus: rounding up past a 9', sheets: 3, parts: [{ range: [900, 999], kind: 'carry', share: 0.5 }, { range: [101, 999] }] },
        { name: '4-digit numbers', grade: 4, sheets: 4, parts: [{ range: [1000, 9999], kind: 'carry', share: 0.25 }, { range: [1001, 9999] }] },
        { name: '5-digit numbers', grade: 4, sheets: 4, parts: [{ range: [10000, 99999], kind: 'carry', share: 0.25 }, { range: [10001, 99999] }] },
      ],
      check: true,
    },
    {
      name: 'Rounding to the nearest thousand',
      place: 1000,
      std: '4.NBT.A.3',
      levels: [
        { name: '4-digit numbers', sheets: 3, parts: [{ range: [1001, 9999] }] },
        { name: 'Focus: numbers ending in 500', sheets: 3, parts: [{ range: [1001, 9999], kind: 'half', share: 0.4 }, { range: [1001, 9999] }] },
        { name: 'Focus: rounding up past a 9', sheets: 3, parts: [{ range: [9000, 9999], kind: 'carry', share: 0.5 }, { range: [1001, 9999] }] },
        { name: '5-digit numbers', sheets: 4, parts: [{ range: [10000, 99999], kind: 'carry', share: 0.25 }, { range: [10001, 99999] }] },
        { name: '6-digit numbers', sheets: 4, parts: [{ range: [100000, 999999], kind: 'carry', share: 0.25 }, { range: [100001, 999999] }] },
      ],
      check: true,
    },
    {
      name: 'Rounding to any place',
      std: '4.NBT.A.3',
      levels: [
        { name: 'Nearest ten thousand', sheets: 4, parts: [{ range: [10001, 999999], places: [10000], label: true }] },
        { name: 'Nearest hundred thousand', sheets: 5, parts: [{ range: [100001, 999999], places: [100000], label: true }] },
        { name: 'Mixed: ten, hundred, thousand', sheets: 4, parts: [{ range: [1001, 99999], places: [10, 100, 1000] }] },
        { name: 'Mixed: every place', sheets: 5, parts: [{ range: [10001, 999999], places: [10, 100, 1000, 10000, 100000] }] },
      ],
      range: true,
    },
  ],
  reviewSheets: 2, // at the end of each unit
  finalSheets: 4,
};

const PLACE_WORD = { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' };
export const placeWord = (p) => PLACE_WORD[p];
export const roundTo = (n, place) => Math.floor((n + place / 2) / place) * place;

function shuffle(rng, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The problems of one sheet: each part gets its share of the problems (the last part takes
// the rest), with no problem twice on a page, then the page is shuffled.
function sheetProblems(parts, unitPlace, seed, count) {
  const out = [];
  let left = count;
  const seen = new Set();
  parts.forEach((part, i) => {
    const n = i === parts.length - 1 ? left : Math.min(left, Math.round(count * (part.share ?? 1 / parts.length)));
    left -= n;
    const got = GENERATORS.round.generate(makeRng(seed * 7 + i + 1), { place: unitPlace, ...part }, n + 12)
      .filter((q) => !seen.has(q.key) && seen.add(q.key)).slice(0, n);
    if (got.length < n) throw new Error(`sheet ${seed}: only ${got.length} of ${n} different problems`);
    out.push(...got);
  });
  return shuffle(makeRng(seed), out);
}

// "Check the rounding": half the answers are right; the wrong ones are the usual slips
// (rounded the wrong way, or rounded to the wrong place).
function checkProblems(unit, seed, count = 16) {
  const rng = makeRng(seed);
  // only the unit's own grade levels, so 3rd grade units have no 4th grade stretch numbers here
  const lvs = unit.levels.filter((lv) => !lv.grade).slice(0, 4);
  const qs = sheetProblems(lvs.map((lv) => ({ ...lv.parts[0], share: 1 / lvs.length })), unit.place, seed + 1, count);
  return shuffle(rng, qs.map((q, i) => {
    const right = i % 2 === 0;
    let shown = q.ans;
    if (!right) {
      const down = Math.floor(q.n / q.place) * q.place;
      const other = q.ans === down ? down + q.place : down; // the other neighbour
      const wrongPlace = q.place >= 100 ? roundTo(q.n, q.place / 10) : roundTo(q.n, q.place * 10);
      shown = rng.next() < 0.7 || wrongPlace === q.ans ? other : wrongPlace;
    }
    return { n: q.n, place: q.place, shown, ans: q.ans, ok: shown === q.ans, key: q.key };
  }));
}

// "Which numbers round to it?": a rounded number and its place; the answer is the smallest
// and largest whole numbers that round to it.
function rangeProblems(seed, count = 12) {
  const rng = makeRng(seed);
  const out = [];
  const seen = new Set();
  const places = [10, 10, 100, 100, 1000, 1000];
  while (out.length < count) {
    const place = places[out.length % places.length];
    const target = rng.int(2, place === 10 ? 98 : place === 100 ? 98 : 95) * place;
    if (seen.has(`${target}@${place}`)) continue;
    seen.add(`${target}@${place}`);
    out.push({ target, place, lo: target - place / 2, hi: target + place / 2 - 1, key: `${target}@${place}` });
  }
  return out;
}

// Pages, in order. kinds: title, copyright, howto, progress, intro, practice, check, range,
// review, final, certificate, keys, notes.
export function buildBook(book = BOOK) {
  const pages = [{ kind: 'title' }, { kind: 'copyright' }, { kind: 'howto' }, { kind: 'progress' }];
  const sheets = [];
  let s = 0;
  const add = (page) => {
    s += 1;
    pages.push(page);
    sheets.push(page);
    return page;
  };
  const addSheet = (sheet) => add({ ...sheet, problems: sheetProblems(sheet.parts, sheet.place, book.seed + s * 101 + 101, book.perPage) });
  book.units.forEach((u, ui) => {
    pages.push({ kind: 'intro', unit: ui });
    u.levels.forEach((lv, li) => {
      for (let k = 0; k < lv.sheets; k++) addSheet({ kind: 'practice', unit: ui, level: li, n: k + 1, of: lv.sheets, place: u.place, parts: lv.parts, grade: lv.grade });
    });
    if (u.check) add({ kind: 'check', unit: ui, place: u.place, items: checkProblems(u, book.seed + 50000 + ui * 977) });
    if (u.range) add({ kind: 'range', unit: ui, items: rangeProblems(book.seed + 60000 + ui * 977) });
    // review: a little of every level in the unit
    // review: the unit's own grade levels only (stretch levels are reviewed in units 3–4 and the final review)
    const own = u.levels.filter((lv) => !lv.grade);
    const mix = own.map((lv) => ({ ...lv.parts[lv.parts.length - 1], share: 1 / own.length }));
    for (let k = 0; k < book.reviewSheets; k++) addSheet({ kind: 'review', unit: ui, n: k + 1, of: book.reviewSheets, place: u.place, parts: mix });
  });
  // final review: two problems from each of these skills, every place labelled
  const L = (u, l) => ({ ...book.units[u].levels[l].parts[book.units[u].levels[l].parts.length - 1], places: book.units[u].levels[l].parts[0].places || [book.units[u].place], label: true });
  const C = (u, l) => ({ ...book.units[u].levels[l].parts[0], places: [book.units[u].place], label: true });
  const pick = [L(0, 1), C(0, 3), L(1, 0), C(1, 2), L(1, 3), L(2, 0), C(2, 2), L(2, 3), L(3, 0), L(3, 1)];
  for (let k = 0; k < book.finalSheets; k++) addSheet({ kind: 'final', n: k + 1, of: book.finalSheets, parts: pick.map((p) => ({ ...p, share: 1 / pick.length })) });
  pages.push({ kind: 'certificate' });
  for (let i = 0; i < sheets.length; i += book.keysPerPage) pages.push({ kind: 'keys', sheets: sheets.slice(i, i + book.keysPerPage) });
  while (pages.length < book.pages) pages.push({ kind: 'notes' });
  pages.forEach((p, i) => { p.no = i + 1; });
  return { pages, sheets };
}
