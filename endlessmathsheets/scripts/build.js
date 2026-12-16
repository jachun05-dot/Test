// Builds the static site into dist/ (or dist-preview/ with --preview).
import { mkdir, rm, writeFile, readFile, copyFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.config.js';
import { CATEGORIES, CATEGORY_BY_SLUG } from '../src/content/categories.js';
import { WORKSHEETS, FOLDED, foldTarget, CONTROLS } from '../src/content/worksheets.js';
import { GRADES } from '../src/content/grades.js';
import { YEARS } from '../src/content/years.js';
import { staticPages } from '../src/content/static.js';
import { linker, worksheetPage, categoryPage, gradePage, yearPage, homePage, textPage, notFoundPage, guidePage, guidesHubPage, packPage } from '../src/site/pages.js';
import { PACKS, packDays } from '../src/content/packs.js';
import { GUIDES } from '../src/content/guides.js';
import { siteHeaders, securityTxt } from './security/site.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const preview = process.argv.includes('--preview');
const OUT = join(ROOT, preview ? 'dist-preview' : 'dist');

async function write(rel, content) {
  const file = join(OUT, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dst);
    else await copyFile(src, dst);
  }
}

function checkContent() {
  const slugs = new Set();
  for (const w of WORKSHEETS) {
    if (slugs.has(w.slug)) throw new Error(`Duplicate slug ${w.slug}`);
    slugs.add(w.slug);
    if (!CATEGORY_BY_SLUG[w.cat]) throw new Error(`${w.slug}: unknown category ${w.cat}`);
    if (!CATEGORY_BY_SLUG[w.cat].groups.includes(w.group)) throw new Error(`${w.slug}: unknown group ${w.group}`);
    if (!w.counts.includes(w.count)) throw new Error(`${w.slug}: default count not in counts`);
    if (w.alt && !slugs.has(w.alt) && !WORKSHEETS.some((x) => x.slug === w.alt)) throw new Error(`${w.slug}: alt ${w.alt} not found`);
  }
  for (const g of GUIDES) {
    for (const s of g.worksheets) if (!slugs.has(s)) throw new Error(`guide ${g.slug}: unknown worksheet ${s}`);
    for (const c of g.cats) if (!CATEGORY_BY_SLUG[c]) throw new Error(`guide ${g.slug}: unknown category ${c}`);
  }
  // A folded page must lead to a built page, with a query that page's menus accept.
  for (const w of FOLDED) {
    const to = WORKSHEETS.find((x) => x.slug === w.foldedInto);
    if (!to) throw new Error(`${w.slug}: folded into unknown page ${w.foldedInto}`);
    for (const [k, v] of new URLSearchParams(w.foldQuery)) {
      const ok = k === 'n' ? to.counts.includes(Number(v)) : to.controls.some((id) => CONTROLS[id].id === k && CONTROLS[id].options.some(([o]) => String(o) === v));
      if (!ok) throw new Error(`${w.slug}: ${w.foldedInto} has no setting ${k}=${v}`);
    }
  }
}

// Folded page URLs and where the Worker sends them (301). The Worker also matches
// /x and /x/index.html to /x/.
function redirects() {
  return Object.fromEntries(FOLDED.map((w) => [`/${w.slug}/`, foldTarget(w)]));
}

async function main() {
  checkContent();
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const fontsCss = await readFile(join(ROOT, 'src/site/fonts.css'), 'utf8');
  const css = (preview ? '' : fontsCss) + (await readFile(join(ROOT, 'src/site/site.css'), 'utf8'));
  // Preload the faces every page uses first: body text, headings and worksheet digits,
  // so text does not reflow (and push the page around) when a font arrives late.
  const preloadFonts = [...new Set([...fontsCss.matchAll(/url\((\/fonts\/(?:atkinson-hyperlegible-386222|bricolage-grotesque-[a-f0-9]+|lexend-[a-f0-9]+)\.woff2)\)/g)].map((m) => m[1]))];
  const app = await readFile(join(ROOT, 'src/client/app.js'), 'utf8');
  const engineDir = join(ROOT, 'src/engine');
  const engine = [];
  for (const f of (await readdir(engineDir)).sort()) engine.push([f, await readFile(join(engineDir, f), 'utf8')]);
  // One version for the stylesheet, app.js and the engine modules, so a change to any of
  // them gives every page new URLs and no browser keeps an old module next to a new one.
  const hash = createHash('sha1').update(css).update(app);
  for (const [, text] of engine) hash.update(text);
  const version = hash.digest('hex').slice(0, 8);
  // Relative module imports ('./x.js', './engine/x.js') carry the version too; the
  // modulepreload links in pages.js use the same URLs.
  const versioned = (text) => text.replace(/(from\s+'\.\/[\w/-]+\.js)'/g, `$1?v=${version}'`);

  await write('assets/site.css', css);
  for (const [f, text] of engine) await write(`assets/js/engine/${f}`, versioned(text));
  await write('assets/js/app.js', versioned(app));
  await copyDir(join(ROOT, 'src/static'), OUT);
  if (preview) await rm(join(OUT, 'fonts'), { recursive: true, force: true });

  const today = new Date().toISOString().slice(0, 10);
  // The privacy policy and terms show this date. Change it only when their text changes.
  const updated = '2026-11-09';
  const year = new Date().getFullYear();
  // hreflang: each UK page and its US twin point at each other.
  const alternates = {};
  for (const w of WORKSHEETS) {
    if (!w.alt) continue;
    const us = `/${w.alt}/`;
    const uk = `/${w.slug}/`;
    const set = [['en-us', us], ['en-gb', uk], ['en-au', uk], ['x-default', us]];
    alternates[w.slug] = set;
    alternates[w.alt] = set;
  }
  const base = { alternates, years: YEARS, site, categories: CATEGORIES, catBySlug: CATEGORY_BY_SLUG, worksheets: WORKSHEETS, guides: GUIDES, grades: GRADES, version, preview, year, preloadFonts: [...new Set(preloadFonts)] };
  const ctxFor = (path, section) => ({ ...base, link: linker(path, preview), section });
  const pages = [];
  const built = new Map(); // path -> html, so later steps need not read the files back
  const add = async (path, html) => {
    pages.push(path);
    built.set(path, html);
    await write(path === '/' ? 'index.html' : `${path.slice(1)}index.html`, html);
  };

  await add('/', homePage(ctxFor('/')));
  for (const cat of CATEGORIES) await add(`/${cat.slug}/`, categoryPage(ctxFor(`/${cat.slug}/`, cat.slug), cat));
  for (const g of GRADES) await add(`/${g.slug}/`, gradePage(ctxFor(`/${g.slug}/`), g));
  for (const y of YEARS) await add(`/${y.slug}/`, yearPage(ctxFor(`/${y.slug}/`), y));
  for (const ws of WORKSHEETS) await add(`/${ws.slug}/`, worksheetPage(ctxFor(`/${ws.slug}/`, ws.cat), ws));
  await add('/guides/', guidesHubPage(ctxFor('/guides/', 'guides')));
  for (const g of GUIDES) await add(`/guides/${g.slug}/`, guidePage(ctxFor(`/guides/${g.slug}/`, 'guides'), g));
  for (const p of PACKS) await add(`/${p.slug}/`, packPage(ctxFor(`/${p.slug}/`), p, packDays));
  for (const sp of staticPages(site, WORKSHEETS.length, updated, GUIDES.length)) await add(sp.path, textPage(ctxFor(sp.path), sp));
  const notFound = notFoundPage(ctxFor('/'));
  await write('404.html', notFound);

  // Security headers for the Worker (src/worker.js), from the inline scripts the pages really contain.
  if (!preview) {
    // The 404 page is served too, so its inline scripts must be allowed as well.
    const headers = siteHeaders([...built.values(), notFound]);
    await writeFile(
      join(ROOT, 'src/generated-headers.js'),
      `// Generated by scripts/build.js from the built pages. Do not edit by hand.\nexport default ${JSON.stringify(headers, null, 2)};\n`,
    );
    await write('.well-known/security.txt', securityTxt(site));
    await writeFile(
      join(ROOT, 'src/generated-redirects.js'),
      `// Generated by scripts/build.js from FOLDED in src/content/worksheets.js. Do not edit by hand.\nexport default ${JSON.stringify(redirects(), null, 2)};\n`,
    );
  }

  if (!preview) {
    // lastmod moves only when a page's content changes. lastmod.json (committed) keeps a
    // hash of what readers get (see contentHash), so script, style or <head> changes
    // alone do not count as new content.
    const manifestFile = join(ROOT, 'lastmod.json');
    let manifest = {};
    try {
      manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
    } catch {
      /* first build */
    }
    const next = {};
    for (const p of pages) {
      const h = contentHash(built.get(p));
      next[p] = manifest[p] && manifest[p].h === h ? manifest[p] : { h, d: today };
    }
    await writeFile(manifestFile, `${JSON.stringify(next, null, 0).replace(/\},"/g, '},\n"')}\n`);
    // Pages marked noindex stay online but are not offered to search engines.
    const noindex = new Set(WORKSHEETS.filter((w) => w.noindex).map((w) => `/${w.slug}/`));
    const urls = pages
      .filter((p) => !noindex.has(p))
      .map((p) => `<url><loc>${site.url}${p}</loc><lastmod>${next[p].d}</lastmod></url>`)
      .join('\n');
    await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
    // IndexNow key file at the root (protocol option 1).
    if (site.indexNowKey) await write(`${site.indexNowKey}.txt`, site.indexNowKey);
    if (site.adsense.client) {
      const pub = site.adsense.client.replace(/^ca-/, '');
      await write('ads.txt', `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
    }
  }
  console.log(`Built ${pages.length} pages into ${OUT.replace(ROOT + '/', '')}/`);
}

// The part of a page that is its content: title, description and <main>, with the
// CSS/JS version query removed. Exported for the one-off reseed of lastmod.json.
export function contentHash(html) {
  const title = (html.match(/<title>[\s\S]*?<\/title>/) || [''])[0];
  const desc = (html.match(/<meta name="description"[^>]*>/) || [''])[0];
  // The options form (menus such as Background) is not content: leave it out.
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0].replace(/<form id="opts"[\s\S]*?<\/form>/g, '');
  // A robots meta (noindex) counts too, so search engines hear when a page leaves search.
  // Pages without one hash exactly as before.
  const robots = (html.match(/<meta name="robots"[^>]*>/) || [''])[0];
  return createHash('sha256').update(`${title}\n${desc}\n${main}${robots ? `\n${robots}` : ''}`.replace(/\?v=[0-9a-f]+/g, '')).digest('hex').slice(0, 16);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => {
  console.error(e);
  process.exit(1);
});
