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

  // Every page is in the sitemap except the ones kept out of search (noindex).
  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const noindex = files.filter((f) => readFileSync(f, 'utf8').includes('<meta name="robots" content="noindex, follow">'));
  assert.equal((sitemap.match(/<loc>/g) || []).length, files.length - noindex.length, 'sitemap lists every indexable page');
  for (const f of noindex) assert.ok(!sitemap.includes(`${f.slice(DIST.length).replace(/\\/g, '/').replace(/index\.html$/, '')}</loc>`), `${f} is noindex but in the sitemap`);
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
  // 10 until 2026-12-16, when half hour, quarter hour and three UK clock pages were folded
  // into menu settings of the hour and 5-minute pages.
  assert.equal(clocks.length, 5);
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
      // A day whose page was folded links to the page and setting that now make its sheet.
      for (const d of packDays(pack, g, WORKSHEETS)) assert.ok(main.includes(`href="${d.href}"`), `${d.ws.slug} linked as ${d.href}`);
    }
  }
});

test('only worksheet pages and the four kept guides carry the maker; other hubs and guides show a card with no problems', async () => {
  const { QUICK, MAKER_KEPT } = await import('../src/site/pages.js');
  const withMaker = [];
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    if (html.includes('id="maker"')) withMaker.push(file.slice(DIST.length).replace(/\\/g, '/').replace(/index\.html$/, ''));
  }
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const sheets = new Set(WORKSHEETS.map((w) => `/${w.slug}/`));
  assert.deepEqual(withMaker.filter((p) => !sheets.has(p)).sort(), [...MAKER_KEPT].sort());
  for (const path of Object.keys(QUICK)) {
    if (MAKER_KEPT.has(path)) continue;
    const html = readFileSync(join(DIST, path, 'index.html'), 'utf8');
    const card = html.match(/<section class="quick quick-card"[\s\S]*?<\/section>/)?.[0];
    assert.ok(card, `${path}: no worksheet card`);
    assert.ok(!/class="sheet|class="prob|Answer key/.test(card), `${path}: card repeats the worksheet`);
    assert.match(card, /<img src="\/thumbs\/[^"]+\.jpg" width="300" height="\d+"/, `${path}: card picture`);
    assert.ok(!html.includes('/assets/js/app.js'), `${path}: still loads the maker script`);
  }
});

// Statutory requirements as worded on gov.uk (checked 2026-12-02), so a quote cannot drift from the source.
const QUOTES = [
  'count to and across 100, forwards and backwards, beginning with 0 or 1, or from any given number',
  'represent and use number bonds and related subtraction facts within 20',
  'tell the time to the hour and half past the hour and draw the hands on a clock face to show these times',
  'recall and use addition and subtraction facts to 20 fluently, and derive and use related facts up to 100',
  'recall and use multiplication and division facts for the 2, 5 and 10 multiplication tables, including recognising odd and even numbers',
  'tell and write the time to five minutes, including quarter past/to the hour and draw the hands on a clock face to show these times',
  'add and subtract numbers with up to 3 digits, using formal written methods of columnar addition and subtraction',
  'recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables',
  'estimate and read time with increasing accuracy to the nearest minute',
  'add and subtract numbers with up to 4 digits using the formal written methods of columnar addition and subtraction where appropriate',
  'recall multiplication and division facts for multiplication tables up to 12 × 12',
  'multiply two-digit and three-digit numbers by a one-digit number using formal written layout',
  'multiply numbers up to 4 digits by a one- or two-digit number using a formal written method, including long multiplication for two-digit numbers',
  'divide numbers up to 4 digits by a one-digit number using the formal written method of short division and interpret remainders appropriately for the context',
  'multiply multi-digit numbers up to 4 digits by a two-digit whole number using the formal written method of long multiplication',
  'divide numbers up to 4 digits by a two-digit whole number using the formal written method of long division, and interpret remainders as whole number remainders, fractions, or by rounding, as appropriate for the context',
];

test('year pages quote the National Curriculum with its source and link the sheets that practise it', async () => {
  const { YEARS } = await import('../src/content/years.js');
  for (const y of YEARS) {
    const html = readFileSync(join(DIST, y.slug, 'index.html'), 'utf8');
    assert.ok(y.curriculum.length >= 2, y.slug);
    for (const [, text, slugs] of y.curriculum) {
      assert.ok(QUOTES.includes(text), `${y.slug}: quote not in the checked list: ${text}`);
      const item = html.split('<li>').find((li) => li.includes(`<q>${text}`));
      assert.ok(item, `${y.slug}: ${text}`);
      for (const s of slugs) assert.ok(item.split('</li>')[0].includes(`href="/${s}/"`), `${y.slug}: ${s} not linked under its requirement`);
    }
    assert.match(html, /national-curriculum-in-england-mathematics-programmes-of-study[^>]*>Mathematics programmes of study/);
    assert.match(html, /Open Government Licence v3\.0/);
  }
});
test('folded pages: no built page links to a folded page; folded pages are not built or in the sitemap', async () => {
  const { FOLDED } = await import('../src/content/worksheets.js');
  const folded = FOLDED.map((w) => `/${w.slug}/`);
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    for (const p of folded) assert.ok(!html.includes(`href="${p}`), `${file} links ${p}`);
  }
  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  for (const w of FOLDED) {
    assert.ok(!existsSync(join(DIST, w.slug, 'index.html')), `${w.slug} still built`);
    assert.ok(!sitemap.includes(`/${w.slug}/<`), `${w.slug} in sitemap`);
  }
});

test('folded pages: off-season holiday sheets are noindex and out of the sitemap; the others stay', async () => {
  const { WORKSHEETS } = await import('../src/content/worksheets.js');
  const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const off = WORKSHEETS.filter((w) => w.noindex);
  assert.deepEqual(off.map((w) => w.slug).sort(), WORKSHEETS.filter((w) => w.cat === 'thanksgiving-math-worksheets').map((w) => w.slug).sort());
  for (const w of WORKSHEETS) {
    const html = readFileSync(join(DIST, w.slug, 'index.html'), 'utf8');
    assert.equal(html.includes('<meta name="robots" content="noindex, follow">'), !!w.noindex, w.slug);
    assert.equal(sitemap.includes(`/${w.slug}/<`), !w.noindex, w.slug);
  }
  assert.ok(sitemap.includes('/thanksgiving-math-worksheets/<'), 'the holiday hub stays');
});
