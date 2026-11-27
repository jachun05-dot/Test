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
  assert.doesNotMatch(readFileSync(join(DIST, 'addition', 'index.html'), 'utf8'), /card-note/, 'other hubs unchanged');
});

test('clock pages carry their own mistakes and warm-up; minute-hand positions follow the step', async () => {
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const clocks = WORKSHEETS.filter((w) => w.gen === 'clock' && !w.draft);
  assert.equal(clocks.length, 10);
  const lines = new Set();
  for (const w of clocks) {
    assert.equal(w.mistakes.length, 3, w.slug);
    for (const m of [...w.mistakes, w.warmup]) { assert.ok(!lines.has(m), `repeated: ${m}`); lines.add(m); }
    const html = readFileSync(join(DIST, w.slug, 'index.html'), 'utf8');
    assert.match(html, /Mistakes to watch for/);
    const pos = (html.match(/<h2>Where the minute hand points<\/h2>[\s\S]*?<\/ul>/) || [''])[0];
    const want = w.params.mode === 'read' && [30, 15, 5].includes(w.params.step) ? 60 / w.params.step : 0;
    assert.equal((pos.match(/<li>/g) || []).length, want, w.slug);
  }
  const uk = readFileSync(join(DIST, 'maths', 'telling-the-time-5-minutes', 'index.html'), 'utf8');
  assert.match(uk, /9 → 45 min<\/b><span>quarter to/);
  assert.match(uk, /7 → 35 min<\/b><span>25 to/);
});

test('operator line on the three trial hubs only; About makes no claims it cannot show', () => {
  for (const h of ['division', 'addition', 'fractions']) assert.match(readFileSync(join(DIST, h, 'index.html'), 'utf8'), /class="byline"/);
  assert.doesNotMatch(readFileSync(join(DIST, 'subtraction', 'index.html'), 'utf8'), /class="byline"/);
  const about = readFileSync(join(DIST, 'about', 'index.html'), 'utf8');
  assert.doesNotMatch(about, /again and again|\bteam\b/i);
  assert.doesNotMatch(readFileSync(join(DIST, 'contact', 'index.html'), 'utf8'), /\bteam\b/i);
});

test('step links only add links to the crawled-not-indexed sheets; cards unchanged', async () => {
  const { STEP_TARGETS } = await import('../src/site/pages.js');
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const live = WORKSHEETS.filter((w) => !w.draft);
  const got = new Map();
  for (const w of live) {
    const html = readFileSync(join(DIST, w.slug, 'index.html'), 'utf8');
    const rel = (html.match(/<section class="related"[\s\S]*?<\/section>/) || [''])[0];
    const sib = live.filter((x) => x.cat === w.cat).length;
    assert.equal((rel.match(/<li>/g) || []).length, Math.min(8, sib - 1), `${w.slug} card count`);
    const steps = (rel.match(/<p class="steps">[\s\S]*?<\/p>/) || [''])[0];
    for (const [, href] of steps.matchAll(/href="\/([^"]+)\/"/g)) {
      assert.ok(STEP_TARGETS.has(href), `${w.slug} links ${href}`);
      assert.equal((rel.match(new RegExp(`href="/${href}/"`, 'g')) || []).length, 1, `${w.slug}: ${href} also a card`);
      got.set(href, (got.get(href) || 0) + 1);
    }
  }
  assert.ok(got.size >= 10, `only ${got.size} targets got step links`);
});

test('meta descriptions fit in 160 characters and never stop mid-word', async () => {
  const { fitDescription } = await import('../src/site/pages.js');
  assert.equal(fitDescription('Short.'), 'Short.');
  const long = `${'Word '.repeat(20)}ends here. Then a decimal like 34.7 and more words ${'x '.repeat(40)}`;
  assert.ok(!fitDescription(long).endsWith('34.'), 'a decimal point is not a sentence end');
  const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  for (const file of htmlFiles(DIST)) {
    const d = decode((readFileSync(file, 'utf8').match(/name="description" content="([^"]*)"/) || [, ''])[1]);
    if (!d) continue;
    assert.ok(d.length <= 160, `${file}: ${d.length} chars`);
    assert.match(d, /[.!?…)]$/, `${file} stops mid-word: ${d.slice(-30)}`);
  }
  const guide = readFileSync(join(DIST, 'guides', 'multiplying-and-dividing-fractions', 'index.html'), 'utf8');
  const brief = guide.indexOf('class="in-brief"');
  assert.ok(brief > guide.indexOf('class="prose guide-text"') && brief < guide.indexOf('A fraction times a whole number</h2>'), 'rules summary opens the guide text');
});
test('pack page offers every PDF with no sign-up, and links each day to its worksheet', async () => {
  const { PACKS, packDays } = await import('../src/content/packs.js');
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  for (const pack of PACKS) {
    const html = readFileSync(join(DIST, pack.slug, 'index.html'), 'utf8');
    const main = html.match(/<main[\s\S]*<\/main>/)[0];
    assert.doesNotMatch(main, /<form|type="email"|newsletter|subscribe/i, 'no sign-up on the pack page');
    for (const from of pack.linkFrom) {
      const src = readFileSync(join(DIST, from, 'index.html'), 'utf8');
      assert.ok(src.includes(`href="/${pack.slug}/"`), `${from} links the pack`);
    }
    for (const g of pack.grades) {
      assert.match(main, new RegExp(`href="/packs/${pack.file(g.grade)}\\.pdf" download`));
      for (const d of packDays(pack, g, WORKSHEETS)) assert.ok(main.includes(`href="/${d.ws.slug}/"`), `${d.ws.slug} linked`);
    }
  }
});
