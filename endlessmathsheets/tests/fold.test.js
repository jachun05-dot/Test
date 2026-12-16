// Folded worksheet pages (2026-12-16): the Worker sends their URLs
// to the page and setting that make the same sheet, and that setting really does.
// The checks on the built site are in build.test.js (it builds dist first).
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORKSHEETS, FOLDED, CONTROLS, foldTarget } from '../src/content/worksheets.js';
import { worksheetConfig } from '../src/site/pages.js';
import { makeWorksheet } from '../src/engine/index.js';
import site from '../site.config.js';
import worker from '../src/worker.js';
import REDIRECTS from '../src/generated-redirects.js';

// What a visitor's browser does with the target URL: the query picks the count and menus.
function stateFrom(to, query) {
  const q = new URLSearchParams(query);
  const params = {};
  for (const id of to.controls) {
    const c = CONTROLS[id];
    if (q.has(c.id)) params[c.id] = c.options.find(([v]) => String(v) === q.get(c.id))[0];
  }
  return { count: q.has('n') ? Number(q.get('n')) : to.count, params };
}

// Pages whose folded sheet is close to, not the same as, the target's setting. Each is
// written up in docs/consolidation-draft.md.
const CLOSE_ONLY = {
  'addition/100-facts-timed-test': 'facts 0-10 became single-digit facts 0-9',
  'subtraction/100-facts-timed-test': 'answers up to 10 became the within-20 sheet',
  'division/divide-multi-digit-by-1-digit': 'mixed 2- to 4-digit dividends became 4-digit',
};

test('the redirect table is exactly the folded pages', () => {
  assert.equal(FOLDED.length, 17);
  assert.deepEqual(REDIRECTS, Object.fromEntries(FOLDED.map((w) => [`/${w.slug}/`, foldTarget(w)])));
  for (const w of FOLDED) assert.ok(WORKSHEETS.some((x) => x.slug === w.foldedInto), `${w.slug} -> ${w.foldedInto}`);
});

test('the target setting makes the same sheet as the folded page', () => {
  let same = 0;
  for (const w of FOLDED) {
    if (CLOSE_ONLY[w.slug]) continue;
    const to = WORKSHEETS.find((x) => x.slug === w.foldedInto);
    const st = stateFrom(to, w.foldQuery);
    assert.equal(st.count, w.count, `${w.slug}: count`);
    for (let seed = 1; seed <= 300; seed += 7) {
      const old = makeWorksheet(worksheetConfig(w, site), { seed, count: w.count, format: w.format, params: {} });
      const now = makeWorksheet(worksheetConfig(to, site), { seed, count: st.count, format: w.format, params: st.params });
      assert.deepEqual(now.problems, old.problems, `${w.slug} seed ${seed}`);
      // Same layout: the same number of sheet pages.
      const pages = (h) => (h.match(/<section class="sheet[" ]/g) || []).length;
      assert.equal(pages(now.html), pages(old.html), `${w.slug} seed ${seed}: pages`);
    }
    same++;
  }
  assert.equal(same, FOLDED.length - Object.keys(CLOSE_ONLY).length);
});

test('the Worker sends a folded URL to its target with 301, keeping the visitor\'s query', async () => {
  const env = { ASSETS: { fetch: async () => new Response('file', { headers: { 'content-type': 'text/html' } }) } };
  const get = (path, method = 'GET') => worker.fetch(new Request(`https://endlessmathsheets.com${path}`, { method }), env);
  for (const path of ['/telling-time/half-hour/', '/telling-time/half-hour', '/telling-time/half-hour/index.html']) {
    const res = await get(path);
    assert.equal(res.status, 301, path);
    assert.equal(res.headers.get('location'), '/telling-time/hour/?step=30', path);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  }
  // An old shared link keeps its sheet code; the visitor's own count wins over the default.
  let res = await get('/multiplication/100-facts-timed-test/?s=ABC123&n=50');
  assert.equal(res.headers.get('location'), '/multiplication/facts-0-10/?n=50&s=ABC123');
  // A repeated key keeps its first value, as the page reads it.
  res = await get('/addition/5-digit/?n=10&n=25');
  assert.equal(res.headers.get('location'), '/addition/4-digit/?digits=5&n=10');
  res = await get('/fractions/mixed-numbers-to-improper-fractions-grade-5/?s=XYZ');
  assert.equal(res.headers.get('location'), '/fractions/mixed-numbers-to-improper-fractions/?s=XYZ');
  assert.equal((await get('/addition/5-digit/', 'HEAD')).status, 301);
  // Pages that stay are not touched, nor are look-alike paths.
  assert.equal((await get('/telling-time/hour/')).status, 200);
  assert.equal((await get('/telling-time/half-hour-extra/')).status, 200);
  assert.equal((await get('/constructor/')).status, 200);
});
