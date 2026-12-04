// "Two versions (A and B)" in the maker: same rules, no shared problems, each with its key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorksheet, versionSeed } from '../src/engine/index.js';
import { WORKSHEETS } from '../src/content/worksheets.js';
import { worksheetConfig } from '../src/site/pages.js';
import site from '../site.config.js';
import { checkProblem } from './check.js';

const CFGS = WORKSHEETS.map((ws) => ({ ws, cfg: worksheetConfig(ws, site) }));
const stateFor = (ws, cfg, extra = {}) => ({ seed: cfg.seed, count: ws.count, format: ws.format, params: {}, paper: ws.paper || 'letter', ...extra });
const sections = (html) => html.match(/<section class="sheet[^"]*">[\s\S]*?<\/section>/g) || [];

test('one version is unchanged: no version letter or label', () => {
  for (const { ws, cfg } of CFGS) {
    const one = makeWorksheet(cfg, stateFor(ws, cfg));
    assert.ok(!one.html.includes('class="sh-ver"') && !one.html.includes('Version '), ws.slug);
    assert.equal(one.shared, undefined, ws.slug);
  }
});

test('version B seed is stable, in range and never the sheet code itself', () => {
  for (const s of [0, 1, 42, 123456, 2176782335]) {
    const v = versionSeed(s);
    assert.equal(v, versionSeed(s));
    assert.notEqual(v, s);
    assert.ok(Number.isInteger(v) && v >= 0 && v < 2176782336);
  }
});

test('every worksheet: A is the usual sheet, B follows the same rules without A\'s problems', () => {
  const withShared = [];
  for (const { ws, cfg } of CFGS) {
    const st = stateFor(ws, cfg);
    const one = makeWorksheet(cfg, st);
    const two = makeWorksheet(cfg, { ...st, versions: 2 });
    const [a, b] = two.versions;
    assert.deepEqual(a.map((p) => p.key), one.problems.map((p) => p.key), `${ws.slug}: A changed`);
    assert.equal(b.length, ws.count, ws.slug);
    b.forEach(checkProblem);
    const inA = new Set(a.map((p) => p.key));
    const both = b.filter((p) => inA.has(p.key)).length;
    assert.equal(both, two.shared, `${ws.slug}: shared count`);
    // Same mix of problem kinds as A (a mixed sheet keeps its share of each operation)
    const kinds = (list) => list.map((p) => `${p.type}|${p.op || ''}`).sort().join(',');
    assert.equal(kinds(b), kinds(a), `${ws.slug}: kinds`);
    if (two.shared) withShared.push(ws.slug);
    // Rebuilt the same from the same code
    assert.equal(makeWorksheet(cfg, { ...st, versions: 2 }).html, two.html, ws.slug);
  }
  // Only sheets whose rules allow fewer different problems than two sheets need may share:
  // one times or division table, facts within 5, 100-fact tests, o'clock times, bonds, exponents.
  const SMALL = /within-5$|100-facts-timed-test$|-times-table$|dividing-by-\d+$|telling-time\/hour$|exponents$|number-bonds-to-10{1,2}$/;
  for (const slug of withShared) assert.match(slug, SMALL, `${slug} shares problems`);
});

test('large rule sets never share problems', () => {
  const slugs = ['addition/2-digit-with-regrouping', 'subtraction/3-digit-with-regrouping', 'multiplication/2-digit-by-2-digit'];
  for (const slug of slugs) {
    const hit = CFGS.find((c) => c.ws.slug === slug);
    if (!hit) continue;
    for (const seed of [1, 2, 3, 99, 4242]) {
      const two = makeWorksheet(hit.cfg, stateFor(hit.ws, hit.cfg, { seed, versions: 2 }));
      assert.equal(two.shared, 0, `${slug} seed ${seed}`);
    }
  }
});

test('print order is A, B, key A, key B, and every page carries its letter', () => {
  for (const { ws, cfg } of CFGS) {
    const two = makeWorksheet(cfg, stateFor(ws, cfg, { versions: 2 }));
    const secs = sections(two.html);
    const n = two.pages / 2;
    assert.equal(secs.length, two.pages * 2, ws.slug);
    const expect = [
      ...Array(n).fill(['A', false]),
      ...Array(n).fill(['B', false]),
      ...Array(n).fill(['A', true]),
      ...Array(n).fill(['B', true]),
    ];
    secs.forEach((s, i) => {
      const [v, key] = expect[i];
      assert.equal(s.startsWith('<section class="sheet is-key">'), key, `${ws.slug} page ${i}`);
      assert.ok(s.includes(`<span class="sh-ver">${v}</span>`), `${ws.slug} page ${i} letter`);
      assert.ok(s.includes(`&middot; Version ${v}`), `${ws.slug} page ${i} footer`);
    });
    // The shared clock face is defined once
    assert.ok((two.html.match(/id="ck-face"/g) || []).length <= 1, ws.slug);
  }
});
