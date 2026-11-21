import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeWorksheet } from '../src/engine/index.js';
import { sheetPads, smallBg } from '../src/engine/render.js';
import { BACKGROUNDS } from '../src/engine/backgrounds.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
import { WORKSHEETS } from '../src/content/worksheets.js';
import { worksheetConfig } from '../src/site/pages.js';
import site from '../site.config.js';

const cfg = worksheetConfig(WORKSHEETS.find((w) => w.slug === 'addition/2-digit-with-regrouping'), site);

test('every background has an image file and a sane empty middle', () => {
  for (const [id, b] of Object.entries(BACKGROUNDS)) {
    assert.ok(existsSync(join(ROOT, 'src/static', b.src)), `${id} image missing`);
    assert.ok(existsSync(join(ROOT, 'src/static', smallBg(b.src))), `${id} small copy missing (run python -I scripts/bg-small.py)`);
    for (const k of ['t', 'r', 'b', 'l']) assert.ok(b.inset[k] >= 0 && b.inset[k] < 0.3, `${id} inset ${k}`);
  }
});

test('a background goes on the worksheet pages only, and pushes the content inward', () => {
  const id = Object.keys(BACKGROUNDS)[0];
  const plain = makeWorksheet(cfg, { seed: 7, count: 20, format: 'vertical' });
  const framed = makeWorksheet(cfg, { seed: 7, count: 20, format: 'vertical', bg: id });
  assert.ok(!plain.html.includes('sh-bg'));
  const [front, key] = framed.html.split('<section class="sheet is-key">');
  assert.ok(front.includes(`src="${smallBg(BACKGROUNDS[id].src)}" data-full="${BACKGROUNDS[id].src}"`));
  assert.ok(!key.includes('sh-bg'));
  const pads = sheetPads({ bg: id });
  assert.ok(pads.l > 6 && pads.t > 5.5);
  assert.ok(framed.plan.fs <= plain.plan.fs);
});

test('an unknown background is ignored', () => {
  const a = makeWorksheet(cfg, { seed: 7, count: 20, format: 'vertical' });
  const b = makeWorksheet(cfg, { seed: 7, count: 20, format: 'vertical', bg: 'nope' });
  assert.equal(a.html, b.html);
  // inherited properties are not backgrounds either
  for (const bg of ['constructor', 'toString', '__proto__']) {
    assert.equal(makeWorksheet(cfg, { seed: 7, count: 20, format: 'vertical', bg }).html, a.html, bg);
  }
});
