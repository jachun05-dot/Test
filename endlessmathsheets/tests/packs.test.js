import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKS, packDays } from '../src/content/packs.js';
import { WORKSHEETS } from '../src/content/worksheets.js';
import { GENERATORS } from '../src/engine/generators.js';
import { makeRng } from '../src/engine/rng.js';
import { daySheet, documentHtml, handoutHtml, packHash, fileHash, siteCss } from '../scripts/packs.js';
import { checkProblem } from './check.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILT = JSON.parse(readFileSync(join(ROOT, 'src/content/packs-built.json'), 'utf8'));
const CSS = siteCss();
// The PDF on disk is the one made from the current HTML and stylesheet.
function assertFresh(file, html) {
  assert.ok(BUILT[file], `no record for ${file}: run node scripts/packs.js`);
  assert.equal(BUILT[file].input, packHash(html, CSS), `${file}: pack or stylesheet changed, run node scripts/packs.js again`);
  assert.equal(BUILT[file].pdf, fileHash(readFileSync(join(ROOT, 'src/static/packs', `${file}.pdf`))), `${file}.pdf is not the file the script made`);
}

test('every pack problem has a correct answer, and each day is one page plus one key', () => {
  for (const pack of PACKS) {
    for (const g of pack.grades) {
      const days = packDays(pack, g, WORKSHEETS);
      assert.equal(days.length, 10, `grade ${g.grade}`);
      assert.equal(new Set(days.map((d) => d.ws.slug)).size, days.length, `grade ${g.grade}: a skill repeats`);
      // review days first, then this grade's skills
      const firstNew = days.findIndex((d) => !d.review);
      assert.ok(firstNew > 0 && days.slice(firstNew).every((d) => !d.review), `grade ${g.grade}: review days must come first`);
      for (const d of days) {
        // the very problems printed in the PDF
        const { front, key, problems, pages } = daySheet(d);
        assert.equal(problems.length, d.count);
        problems.forEach(checkProblem);
        assert.equal(pages, 1, `grade ${g.grade} day ${d.day}: more than one page`);
        // and the same ones a fresh generator run gives, so the seed really fixes the pack
        assert.deepEqual(GENERATORS[d.ws.gen].generate(makeRng(d.seed), { ...d.ws.params }, d.count), problems);
        assert.equal((front.match(/<section class="sheet[" ]/g) || []).length, 1, `grade ${g.grade} day ${d.day}: front spills onto a second page`);
        assert.equal((key.match(/<section class="sheet is-key">/g) || []).length, 1, `grade ${g.grade} day ${d.day}: key spills onto a second page`);
        assert.ok(front.includes(`Day ${d.day}: ${d.name}`));
      }
    }
  }
});

test('the PDFs on disk were made from the current packs', () => {
  for (const pack of PACKS) {
    for (const g of pack.grades) {
      const file = pack.file(g.grade);
      for (const ext of ['pdf', 'jpg']) assert.ok(existsSync(join(ROOT, 'src/static/packs', `${file}.${ext}`)), `${file}.${ext} missing`);
      assertFresh(file, documentHtml(pack, g));
      const pdf = readFileSync(join(ROOT, 'src/static/packs', `${file}.pdf`), 'latin1');
      assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 2 + g.days.length * 2, `${file}: page count`);
    }
  }
});

test('handouts say only what their guides say, on one page each', async () => {
  const { HANDOUTS, lineParts } = await import('../src/content/handouts.js');
  const { GUIDES } = await import('../src/content/guides.js');
  const { f, mx } = await import('../src/site/work.js');
  // Text only: tags become spaces, so markup such as the no-wrap spans does not count.
  const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,;:])/g, '$1').trim().toLowerCase();
  for (const h of HANDOUTS) {
    const text = h.guides.map((slug) => {
      const g = GUIDES.find((x) => x.slug === slug);
      assert.ok(g, `${h.file}: no guide ${slug}`);
      return plain(g.body({ h2: (t) => `<h2>${t}</h2>`, f, mx, a: (s, t) => t }));
    }).join(' ');
    for (const s of h.sections) for (const line of s.lines.flatMap(lineParts)) assert.ok(text.includes(plain(line)), `${h.file}: not in the guide: ${plain(line)}`);
    assertFresh(h.file, handoutHtml(h));
    const pdf = readFileSync(join(ROOT, 'src/static/packs', `${h.file}.pdf`), 'latin1');
    assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 1, `${h.file}: one page`);
  }
});