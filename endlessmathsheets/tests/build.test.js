import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

test('site builds and every page is valid', () => {
  execFileSync('node', [join(ROOT, 'scripts/build.js')], { stdio: 'pipe' });
  const files = htmlFiles(DIST).filter((f) => !f.endsWith('404.html'));
  assert.ok(files.length >= 130, `only ${files.length} pages`);

  const titles = new Map();
  const broken = [];
  for (const file of files) {
    const html = readFileSync(file, 'utf8');
    const rel = file.slice(DIST.length);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, `${rel}: missing title`);
    assert.ok(!titles.has(title), `${rel}: duplicate title "${title}" (also ${titles.get(title)})`);
    titles.set(title, rel);
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
    assert.ok(desc.length >= 50 && desc.length <= 170, `${rel}: description length ${desc.length}`);
    assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+\/"/, `${rel}: canonical`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${rel}: exactly one h1`);
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
      const target = join(DIST, href, href.endsWith('/') ? 'index.html' : '');
      if (!existsSync(target)) broken.push(`${rel} -> ${href}`);
    }
    for (const [, src] of html.matchAll(/src="(\/[^"?]*)/g)) {
      if (!existsSync(join(DIST, src))) broken.push(`${rel} -> ${src}`);
    }
  }
  assert.deepEqual(broken, [], 'broken internal links');

  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, files.length, 'sitemap lists every page');
  assert.match(readFileSync(join(DIST, 'robots.txt'), 'utf8'), /Sitemap: https:\/\//);
});

test('times-table glance never calls a fact known from its own table', () => {
  for (let n = 2; n <= 12; n++) {
    const file = join(DIST, 'multiplication', `${n}-times-table`, 'index.html');
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    if (!html.includes('tt-glance')) continue;
    assert.ok(!html.includes(`<span>same as ${n} × ${n}</span>`), `${n}s: ${n} × ${n} marked known`);
    const known = (html.match(/<li class="known">/g) || []).length;
    const left = Number((html.match(/That leaves (\d+) new facts/) || [])[1]);
    assert.equal(known + left, 12, `${n}s: known + new must be 12`);
  }
});
test('draft worksheets stay off the live build', () => {
  assert.ok(!existsSync(join(DIST, 'algebra')), 'algebra/ built without EMS_DRAFTS');
  assert.ok(!existsSync(join(DIST, 'counting')), 'counting/ built without EMS_DRAFTS');
  assert.ok(!readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes('/algebra/'));
});
test('division hub cards carry standards and a line from the sheet settings; border names stay out of the HTML', async () => {
  const { CATEGORIES } = await import('../src/content/categories.js');
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const cat = CATEGORIES.find((c) => c.slug === 'division');
  const html = readFileSync(join(DIST, 'division', 'index.html'), 'utf8');
  const sheets = WORKSHEETS.filter((w) => w.cat === 'division' && !w.draft);
  const notes = [...html.matchAll(/<span class="card-note">([^<]*)<\/span>/g)].map((m) => m[1]);
  assert.equal(notes.length, sheets.length);
  assert.equal(new Set(notes).size, notes.length, 'every card line differs');
  for (const w of sheets) assert.ok(html.includes(w.std.join(', ')), `${w.slug} standards shown`);
  assert.match(cat.cardNote(sheets.find((w) => w.slug === 'division/dividing-by-7')), /^7, 14 … 84 ÷ 7/);
  for (const file of htmlFiles(DIST)) assert.doesNotMatch(readFileSync(file, 'utf8'), /<optgroup/, `${file} ships border names`);
  assert.doesNotMatch(readFileSync(join(DIST, 'subtraction', 'index.html'), 'utf8'), /card-note/, 'hubs without a cardNote unchanged');
});

test('addition and fractions hub card lines are distinct and match what the generators make', async () => {
  const { CATEGORIES } = await import('../src/content/categories.js');
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const { GENERATORS } = await import('../src/engine/generators.js');
  const { makeRng } = await import('../src/engine/rng.js');
  for (const slug of ['addition', 'fractions']) {
    const cat = CATEGORIES.find((c) => c.slug === slug);
    const sheets = WORKSHEETS.filter((w) => w.cat === slug && !w.draft);
    const notes = sheets.map((w) => cat.cardNote(w));
    assert.ok(notes.every(Boolean), `${slug}: every card has a line`);
    assert.equal(new Set(notes).size, notes.length, `${slug}: every card line differs`);
    const html = readFileSync(join(DIST, slug, 'index.html'), 'utf8');
    assert.equal((html.match(/class="card-note"/g) || []).length, sheets.length);
  }
  const val = (x) => Number(x && x.t === 'b' ? x.a[0].v : x && x.t ? x.v : x);
  const fr = (parts) => parts.filter((t) => t.t === 'f').map((f) => ({ n: val(f.n), d: val(f.d), w: f.w ? Number(f.w) : 0 }));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const probs = (s) => { const w = WORKSHEETS.find((x) => x.slug === `fractions/${s}`); return GENERATORS[w.gen].generate(makeRng(7), w.params, 400); };
  for (const p of probs('mixed-numbers-to-improper-fractions-grade-4')) { const [q] = fr(p.parts); assert.ok(q.d >= 2 && q.d <= 6 && q.w >= 1 && q.w <= 5); }
  for (const p of probs('mixed-numbers-to-improper-fractions-grade-5')) { const [q] = fr(p.parts); assert.ok(q.d >= 2 && q.d <= 12 && q.w >= 1 && q.w <= 9); }
  for (const p of probs('adding-unlike-denominators')) { const [a, b] = fr(p.parts); assert.ok(a.d !== b.d && (a.d * b.d) / gcd(a.d, b.d) <= 60); }
  for (const s of ['adding-like-denominators', 'subtracting-like-denominators', 'adding-mixed-numbers']) for (const p of probs(s)) { const [a, b] = fr(p.parts); assert.ok(a.d === b.d && a.d >= 2 && a.d <= 12, s); }
  for (const p of probs('adding-mixed-numbers')) { const [a, b] = fr(p.parts); assert.ok(a.w >= 1 && a.w <= 9 && b.w >= 1 && b.w <= 9); }
  for (const p of probs('equivalent-fractions')) { const [a] = fr(p.parts); assert.ok(a.d >= 2 && a.d <= 12); }
  assert.ok(probs('comparing-fractions').some((p) => p.parts.some((t) => t.t === 'b' && t.a[0].v === '=')), 'some equal pairs');
  for (const p of probs('multiplying-fractions-by-whole-numbers')) { const w = Number(p.parts.find((t) => t.t === 'n').v); assert.ok(w >= 2 && w <= 12); }
});