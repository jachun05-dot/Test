import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOK, buildBook, placeWord } from '../src/content/book-rounding.js';
import { TRY, EXAMPLES, workedExample, coverSize, interiorHtml } from '../scripts/book.js';
import { checkProblem } from './check.js';

// Rounding checked without the book's own formula: the answer is a multiple of the place,
// no more than half a place away, and exactly halfway always goes up.
function assertRounded(n, place, ans, where) {
  assert.equal(ans % place, 0, `${where}: ${ans} is not a multiple of ${place}`);
  const d = Math.abs(n - ans);
  assert.ok(d <= place / 2, `${where}: ${n} -> ${ans} is more than half a ${place} away`);
  if (d === place / 2) assert.ok(ans > n, `${where}: halfway ${n} must round up`);
}

const { pages, sheets } = buildBook();

test('the book is 100 pages, an even count, in the planned order', () => {
  assert.equal(pages.length, BOOK.pages);
  assert.equal(pages.length % 2, 0);
  assert.deepEqual(pages.slice(0, 4).map((p) => p.kind), ['title', 'copyright', 'howto', 'progress']);
  assert.equal(pages.filter((p) => p.kind === 'intro').length, BOOK.units.length);
  const keys = pages.filter((p) => p.kind === 'keys');
  assert.deepEqual(keys.flatMap((k) => k.sheets.map((s) => s.no)), sheets.map((s) => s.no), 'answer key covers every sheet, in order');
  assert.ok(Math.max(...keys.map((k) => k.no)) < pages.length, 'keys sit before the last page');
  assert.ok(sheets.length >= 70, `${sheets.length} practice pages`);
});

test('every problem in the book has the right answer', () => {
  for (const s of sheets.filter((x) => x.problems)) {
    assert.equal(s.problems.length, BOOK.perPage, `page ${s.no}`);
    assert.equal(new Set(s.problems.map((q) => q.key)).size, s.problems.length, `page ${s.no}: repeated problem`);
    for (const q of s.problems) {
      assertRounded(q.n, q.place, q.ans, `page ${s.no}`);
      checkProblem(q); // the site's own answer check, which also reads the place label
      const label = q.parts.find((t) => t.t === 'x');
      if (label) assert.equal(label.v, `(nearest ${placeWord(q.place)})`);
      else assert.equal(q.place, BOOK.units[s.unit]?.place, `page ${s.no}: unlabelled problem must use the unit's place`);
    }
  }
});

test('each level practices what its name says', () => {
  for (const s of sheets.filter((x) => x.kind === 'practice')) {
    const lv = BOOK.units[s.unit].levels[s.level];
    const qs = s.problems;
    const half = qs.filter((q) => q.n % q.place === q.place / 2).length;
    const carry = qs.filter((q) => Math.floor(q.n / q.place) % 10 === 9 && q.ans > q.n).length;
    const want = (kind) => Math.round(qs.length * (lv.parts.find((p) => p.kind === kind)?.share ?? 0));
    assert.ok(half >= want('half'), `page ${s.no}: only ${half} halfway problems`);
    assert.ok(carry >= want('carry'), `page ${s.no}: only ${carry} carry problems`);
    const [lo, hi] = [Math.min(...lv.parts.map((p) => p.range[0])), Math.max(...lv.parts.map((p) => p.range[1]))];
    for (const q of qs) assert.ok(q.n >= lo && q.n <= hi, `page ${s.no}: ${q.n} outside ${lo}-${hi}`);
  }
  // the digit levels really use numbers with that many digits
  for (const s of sheets.filter((x) => x.kind === 'practice')) {
    const m = BOOK.units[s.unit].levels[s.level].name.match(/^(\d)-digit numbers$/);
    if (m) assert.ok(s.problems.filter((q) => String(q.n).length === Number(m[1])).length >= 15, `page ${s.no}`);
  }
});

test('worked examples and warm-ups on the unit pages are right', () => {
  for (const u of TRY) for (const [n, p] of u) assertRounded(n, p, Math.floor((n + p / 2) / p) * p, `try ${n}`);
  for (const [n, p] of EXAMPLES.flatMap((e) => e.ex)) {
    const w = workedExample(n, p);
    assertRounded(n, p, w.ans, `example ${n}`);
    assert.match(w.html, new RegExp(`nearest ${placeWord(p)}`));
  }
  const html = interiorHtml();
  assert.equal((html.match(/<section class="pg /g) || []).length, BOOK.pages);
  assert.doesNotMatch(html, /\b(best|#1|number one|guaranteed)\b/i, 'no puffery in the book');
});

test('cover size follows KDP: trim plus bleed, spine from the page count', () => {
  const c = coverSize(100);
  assert.equal(Math.round(c.spine * 10000), 2252);
  assert.equal(Math.round(c.width * 10000), Math.round((0.125 + 8.5 + 0.2252 + 8.5 + 0.125) * 10000));
  assert.equal(c.height, 11.25);
});

test('check and range pages: answers right, half the checks wrong, all five places in the final review', () => {
  for (const s of sheets.filter((x) => x.kind === 'check')) {
    assert.equal(s.items.length, 16);
    for (const c of s.items) {
      assertRounded(c.n, c.place, c.ans, `page ${s.no}`);
      assert.equal(c.ok, c.shown === c.ans);
      if (!c.ok) assert.ok(c.shown % 10 === 0 && c.shown !== c.ans, `page ${s.no}: wrong answer ${c.shown} must look like a rounding`);
    }
    assert.equal(s.items.filter((c) => !c.ok).length, 8, `page ${s.no}: half wrong`);
  }
  for (const s of sheets.filter((x) => x.kind === 'range')) {
    for (const r of s.items) {
      // every number from lo to hi rounds to the target, and the ones just outside do not
      for (const v of [r.lo, r.hi, Math.floor((r.lo + r.hi) / 2)]) assertRounded(v, r.place, r.target, `page ${s.no}`);
      assert.notEqual(Math.floor((r.lo - 1 + r.place / 2) / r.place) * r.place, r.target);
      assert.notEqual(Math.floor((r.hi + 1 + r.place / 2) / r.place) * r.place, r.target);
    }
  }
  const finals = sheets.filter((x) => x.kind === 'final').flatMap((x) => x.problems);
  for (const p of [10, 100, 1000, 10000, 100000]) assert.ok(finals.filter((q) => q.place === p).length >= 4, `final review has too few nearest-${p} problems`);
});

test('3rd grade units keep 4th grade numbers to the marked stretch pages', () => {
  for (const s of sheets.filter((x) => x.unit !== undefined && x.unit < 2 && !(x.kind === 'practice' && x.grade === 4))) {
    const nums = s.problems ? s.problems.map((q) => q.n) : s.items.map((c) => c.n ?? c.target);
    for (const n of nums) assert.ok(n < 1000, `page ${s.no} (${s.kind}) has ${n} outside the 3rd grade range`);
  }
  for (const [n] of EXAMPLES[0].ex.concat(EXAMPLES[1].ex)) assert.ok(n < 1000, `unit 1-2 example ${n}`);
  for (const [n] of TRY[0].concat(TRY[1])) assert.ok(n < 1000, `unit 1-2 warm-up ${n}`);
});