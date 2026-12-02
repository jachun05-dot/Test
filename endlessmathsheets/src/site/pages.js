// HTML templates for every page type. Pure functions: data in, HTML string out.
import { esc, toLine } from '../engine/render.js';
import { makeWorksheet, formatsFor } from '../engine/index.js';
import { hashString, seedToCode, makeRng } from '../engine/rng.js';
import { GENERATORS } from '../engine/generators.js';
import { CONTROLS, FORMAT_LABELS } from '../content/worksheets.js';
import { HANDOUTS } from '../content/handouts.js';
import { PACKS } from '../content/packs.js';
import { GRADE_MORE, YEAR_MORE } from '../content/levels.js';
import { workedExample } from './explain.js';
import { addWork, subWork, mulWork, divWork, decWork, busWork, f, mx, clockFig } from './work.js';

const FONTS =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Lexend:wght@400;500;600&display=swap';

const gradeLabel = (g) => (g === 'K' ? 'K' : String(g));
export function gradeText(grades) {
  if (!grades.length) return '';
  const first = gradeLabel(grades[0]);
  const last = gradeLabel(grades[grades.length - 1]);
  if (grades.length === 1) return grades[0] === 'K' ? 'Kindergarten' : `Grade ${first}`;
  return `Grades ${first}–${last}`;
}

// UK pages use National Curriculum years instead of US grades.
function yearText(years) {
  if (years.length === 1) return `Year ${years[0]}`;
  return `Years ${years[0]}–${years[years.length - 1]}`;
}
// "X Worksheets (100 Problems)" + "Grade 3" -> "X Worksheets (100 Problems, Grade 3, Free Printable)"
const titleWith = (title, extra) => (title.endsWith(')') ? `${title.slice(0, -1)}, ${extra})` : `${title} (${extra})`);

export const levelText = (ws) => (ws.years ? yearText(ws.years) : gradeText(ws.grades));

// ---------- links ----------

// In preview builds every link is relative and points at index.html files,
// so the site works from any folder. In production, links are root-relative.
export function linker(currentPath, preview) {
  const depth = currentPath.split('/').filter(Boolean).length;
  return (target) => {
    if (!preview) return target;
    const [path, hash = ''] = target.split('#');
    const up = '../'.repeat(depth);
    let rel = up + path.replace(/^\//, '');
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    return rel + (hash ? `#${hash}` : '');
  };
}

// ---------- shared chrome ----------

const LOGO = `<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="4" width="25" height="31" rx="3" class="lm-back"/><rect x="5" y="8" width="25" height="31" rx="3" class="lm-front"/><path d="M10 17h15M10 23h15M10 29h9" class="lm-rule"/><path d="M8.5 8v31" class="lm-margin"/></svg>`;

function header(ctx) {
  const L = ctx.link;
  const nav = [
    ['/addition/', 'Addition'],
    ['/subtraction/', 'Subtraction'],
    ['/multiplication/', 'Multiplication'],
    ['/division/', 'Division'],
    ['/fractions/', 'Fractions'],
    ['/guides/', 'Guides'],
    ['/#topics', 'All topics'],
  ];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap head-in">
<a class="brand" href="${L('/')}">${LOGO}<span>Endless Math Sheets</span></a>
<nav class="nav" aria-label="Topics"><ul>${nav.map(([h, t]) => `<li><a href="${L(h)}"${ctx.section && h === `/${ctx.section}/` ? ' aria-current="true"' : ''}>${t}</a></li>`).join('')}</ul></nav>
</div></header>`;
}

function footer(ctx) {
  const L = ctx.link;
  const cats = ctx.categories.map((c) => `<li><a href="${L(`/${c.slug}/`)}">${esc(c.name)}</a></li>`).join('');
  const grades = ctx.grades.map((g) => `<li><a href="${L(`/${g.slug}/`)}">${esc(g.name)}</a></li>`).join('');
  return `<footer class="site-footer"><div class="wrap foot-in">
<div class="foot-brand"><a class="brand" href="${L('/')}">${LOGO}<span>Endless Math Sheets</span></a>
<p>Free printable math worksheets with answer keys. A new set of problems every time you click.</p></div>
<nav aria-label="Topics"><h2>Topics</h2><ul>${cats}</ul></nav>
<nav aria-label="Grades"><h2>Grades</h2><ul>${grades}</ul></nav>
<nav aria-label="Site"><h2>Site</h2><ul><li><a href="${L('/guides/')}">Teaching guides</a></li><li><a href="${L('/about/')}">About</a></li><li><a href="${L('/contact/')}">Contact</a></li><li><a href="${L('/privacy/')}">Privacy</a></li><li><a href="${L('/terms/')}">Terms</a></li></ul></nav>
</div><div class="wrap foot-legal"><p>&copy; ${ctx.year} Endless Math Sheets. Free for home and classroom use. Common Core State Standards codes are shown for reference only.</p></div></footer>`;
}

function crumbs(ctx, items) {
  const L = ctx.link;
  const parts = items.map(([href, name], i) =>
    i === items.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${L(href)}">${esc(name)}</a></li>`,
  );
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${parts.join('')}</ol></nav>`;
}

function breadcrumbLd(ctx, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([href, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ctx.site.url + href })),
  };
}

function adSlot(ctx, name) {
  const a = ctx.site.adsense;
  if (!a.client || !a.slots[name]) return '';
  return `<div class="ad ad-${name}" aria-label="Advertisement"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(a.client)}" data-ad-slot="${esc(a.slots[name])}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}

// Production self-hosts the fonts (see fonts.css). The preview build uses Google Fonts,
// the only font host the preview sandbox allows.
function fontLinks(ctx) {
  if (ctx.preview) {
    return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">`;
  }
  return ctx.preloadFonts.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join('\n');
}

const jsonScript = (id, data) =>
  `<script type="application/json" id="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// Full page. In preview mode the home page drops its document wrapper, because
// the artifact host adds its own.
// errorPage: the 404 page, which gets no canonical URL, is kept out of search,
// and shows no ads (AdSense does not allow ads on error pages).
export function page(ctx, { title, description, path, main, jsonld = [], scripts = '', bare = false, bodyClass = '', lang = 'en', paper = 'letter', alternates = null, errorPage = false, ogType = 'website' }) {
  const L = ctx.link;
  const canonical = ctx.site.url + path;
  const ads = ctx.site.adsense.client && !errorPage
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ctx.site.adsense.client)}" crossorigin="anonymous"></script>`
    : '';
  const head = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${errorPage ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
${alternates ? alternates.map(([hl, href]) => `<link rel="alternate" hreflang="${hl}" href="${ctx.site.url}${href}">`).join('\n') : ''}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Endless Math Sheets">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ctx.site.url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f4fbf">
<link rel="icon" href="${L('/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${L('/apple-touch-icon.png')}">
${fontLinks(ctx)}
<link rel="stylesheet" href="${L('/assets/site.css')}?v=${ctx.version}">
<style id="page-size">@page{size:${paper === 'a4' ? 'A4' : 'letter'};margin:0.5in}</style>
${jsonld.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('\n')}
${ads}`;
  const body = `${header(ctx)}
${main}
${footer(ctx)}
${scripts}`;
  if (bare) return `${head}\n<meta name="claude:viewport-fit-sides" content="cover">\n<div class="${bodyClass || 'page'}">\n${body}\n</div>\n`;
  return `<!doctype html>
<html lang="${lang}">
<head>
${head}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
</body>
</html>
`;
}

// ---------- worksheet helpers ----------

export function defaultSeed(ws) {
  return hashString(ws.slug) % 2176782336;
}

export function worksheetConfig(ws, site) {
  return {
    slug: ws.slug,
    gen: ws.gen,
    params: ws.params,
    format: ws.format,
    formats: ws.formats,
    layout: ws.layout,
    count: ws.count,
    counts: ws.counts,
    sheet: ws.sheet,
    instr: ws.instr,
    site: site.domain,
    controls: ws.controls.map((id) => CONTROLS[id]),
    seed: defaultSeed(ws),
    paper: ws.paper || 'letter',
    theme: ws.theme,
    locale: ws.locale,
  };
}

// The same card appears on many pages; work its example out once per worksheet.
const exampleCache = new Map();
function exampleText(ws) {
  if (!exampleCache.has(ws.slug)) exampleCache.set(ws.slug, exampleTextUncached(ws));
  return exampleCache.get(ws.slug);
}

function exampleTextUncached(ws) {
  const p = GENERATORS[ws.gen].generate(makeRng(defaultSeed(ws) + 7), ws.params, 1)[0];
  if (!p) return '';
  if (p.type === 'clock') return `${p.h}:${String(p.m).padStart(2, '0')}`;
  const parts = toLine(p);
  // A blank before "=" is a missing-number problem: show the whole sentence with "?".
  const eqAt = parts.findIndex((t) => t.v === '=');
  const missing = parts.some((t, i) => t.t === 'b' && i < eqAt);
  const out = [];
  for (const t of parts) {
    if (t.t === 'g') break; // a fact family shows just its three numbers
    if (t.t === 'k') { out[out.length - 1] += ','; continue; }
    if (t.t === 'v') { out.push(`${t.c || ''}${t.v}`); continue; }
    if (t.t === 'b' && (t.s === 'circle' || missing)) out.push('?');
    else if (t.t === 'b') break;
    else if (!missing && (t.v === '=' || t.v === '\u2192')) break;
    else if (t.t === 'f') {
      const part = (x) => (typeof x === 'object' ? '?' : x);
      out.push(`${t.w ? `${t.w} ` : ''}${part(t.n)}/${part(t.d)}`);
    } else if (t.t === 'p') out.push(`${t.b}^${t.e}`);
    else if (t.t === 's') out[out.length - 1] += `^${t.v}`;
    else if (t.t !== 'x') out.push(t.v);
  }
  if (out.length && out[out.length - 1].endsWith(',')) out.push('…'); // a counting row stops at its first blank
  return out.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/(\d) \(/g, '$1(').replace(/\^(\d)/g, (m, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
}

// `note` (a hub's cardNote) adds the sheet's standards and one line on what sets it apart.
function card(ctx, ws, { showCat = false, note = null } = {}) {
  const L = ctx.link;
  const cat = ctx.catBySlug[ws.cat];
  const line = note && note(ws);
  return `<li><a class="card" href="${L(`/${ws.slug}/`)}">
<span class="card-title">${esc(showCat ? ws.title.replace(/ Worksheets.*$/, '') : ws.card)}</span>
<span class="card-ex" aria-hidden="true">${esc(exampleText(ws))}</span>${line ? `\n<span class="card-note">${esc(line)}</span>` : ''}
<span class="card-meta">${esc(levelText(ws))}${showCat ? ` · ${esc(cat.name)}` : ''}${note && ws.std && ws.std.length ? ` · ${esc(ws.std.join(', '))}` : ''}</span>
</a></li>`;
}

// "4th, 5th and 6th grade" — the way people type grades into search.
function gradeWords(grades) {
  const ord = (g) => (g === 'K' ? 'kindergarten' : `${g}${g === 1 ? 'st' : g === 2 ? 'nd' : g === 3 ? 'rd' : 'th'}`);
  const words = grades.map(ord);
  const list = words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0];
  return grades.length === 1 && grades[0] === 'K' ? list : `${list} grade`;
}

function yearWords(years) {
  if (years.length === 1) return `Year ${years[0]}`;
  return `Years ${years.slice(0, -1).join(', ')} and ${years[years.length - 1]}`;
}

function metaDescription(ws) {
  const who = ws.years ? yearWords(ws.years) : gradeWords(ws.grades);
  // Titles that already name the grade ("… for Grade 4") don't repeat it.
  const named = /\b(grade|year) \d/i.test(ws.title);
  const base = named ? `Free printable ${ws.title.toLowerCase()}, with answer keys. ${ws.onSheet}` : `Free printable ${ws.title.toLowerCase()} for ${who}, with answer keys. ${ws.onSheet}`;
  return fitDescription(base, 160, `Free ${ws.title.toLowerCase()} with answer keys. ${ws.onSheet}`);
}

// Shorter hub opening for descriptions: "15 free printable fraction worksheet makers…".
// Skipped for names that do not read well in lower case ("Maths Worksheets (UK & Australia)").
function hubCompact(cat, n) {
  const noun = cat.title.replace(/ Worksheets$/, '');
  if (/[()&]/.test(noun)) return '';
  const words = noun.split(' ').map((w) => (/^(Christmas|Thanksgiving|Halloween|Easter)$/.test(w) ? w : w.toLowerCase()));
  return `${n} free printable ${words.join(' ')} worksheet makers with answer keys. ${cat.lede}`;
}

// Meta descriptions end on a whole sentence that fits in 160 characters. Only if even the
// first sentence is too long does it end at a word, with an ellipsis.
// A shorter opening (`compact`) is used instead when it leaves room for more of the content.
export function fitDescription(text, max = 160, compact) {
  if (text.length <= max) return text;
  // A sentence ends at . ! or ? (and any closing quote) followed by a space, so 34.7 and
  // e.g. are not ends.
  const ends = (t) => [...t.matchAll(/(?<!\b(?:e\.g|i\.e|etc|vs))[.!?]["”')]?(?=\s)/g)].map((m) => m.index + m[0].length);
  const sentence = (t) => {
    if (t.length <= max) return t;
    const e = ends(t).filter((i) => i <= max);
    return e.length ? t.slice(0, e[e.length - 1]) : '';
  };
  // Word ending: drop trailing words that leave the phrase hanging ("with and…", "10 ×…").
  const word = (t) => {
    let cut = t.slice(0, max - 1);
    cut = cut.lastIndexOf(' ') > 0 ? cut.slice(0, cut.lastIndexOf(' ')) : cut;
    const hang = /[\s,;:]+(?:and|or|with|without|of|to|the|a|an|for|in|from|by|[×÷+−=-]|\S+-)$/i;
    while (hang.test(cut)) cut = cut.replace(hang, '');
    return `${cut.replace(/[\s,;:]+$/, '')}…`;
  };
  // Judge each candidate by how much comes after its first sentence (the generic opening).
  const opening = (t) => (ends(t)[0] || 0);
  const kept = (t, r) => r.length - Math.min(opening(t), r.length);
  const cands = [text, compact].filter(Boolean).map((t) => ({ t, r: sentence(t) }));
  const best = cands.sort((x, y) => kept(y.t, y.r) - kept(x.t, x.r) || y.r.length - x.r.length)[0];
  // Ending on a sentence is better, unless that throws away the detail after the opening.
  if (best.r.length >= 110 && kept(best.t, best.r) > 0) return best.r;
  return word(compact || text);
}

function controlField(spec, value) {
  const name = spec.id;
  if (spec.type === 'chips') {
    const chosen = new Set((value || []).map(String));
    return `<fieldset class="field"><legend>${esc(spec.label)}</legend><div class="chips">${spec.options
      .map(([v, label]) => `<label class="chip"><input type="checkbox" name="${name}" value="${v}"${chosen.has(String(v)) ? ' checked' : ''}><span>${esc(label)}</span></label>`)
      .join('')}</div></fieldset>`;
  }
  return `<div class="field"><label for="o-${name}">${esc(spec.label)}</label><select id="o-${name}" name="${name}">${spec.options
    .map(([v, label]) => `<option value="${v}"${String(v) === String(value) ? ' selected' : ''}>${esc(label)}</option>`)
    .join('')}</select></div>`;
}

function optionsForm(ws, cfg, preview) {
  const formats = formatsFor(cfg);
  const fields = [];
  fields.push(`<div class="field"><label for="o-title">Title on the sheet</label><input id="o-title" name="title" type="text" maxlength="60" value="${esc(ws.sheet)}"></div>`);
  fields.push(`<div class="field"><label for="o-count">Problems</label><select id="o-count" name="count">${ws.counts
    .map((n) => `<option value="${n}"${n === ws.count ? ' selected' : ''}>${n}</option>`)
    .join('')}</select></div>`);
  if (formats.length > 1) {
    fields.push(`<fieldset class="field"><legend>Layout</legend><div class="seg-radio">${formats
      .map((f) => `<label><input type="radio" name="format" value="${f}"${f === ws.format ? ' checked' : ''}><span>${FORMAT_LABELS[f]}</span></label>`)
      .join('')}</div></fieldset>`);
  }
  for (const id of ws.controls) fields.push(controlField(CONTROLS[id], ws.params[CONTROLS[id].id]));
  fields.push(`<div class="field"><label for="o-paper">Paper</label><select id="o-paper" name="paper"><option value="letter"${ws.paper === 'a4' ? '' : ' selected'}>US Letter</option><option value="a4"${ws.paper === 'a4' ? ' selected' : ''}>A4</option></select></div>`);
  // Only "None" is in the HTML; app.js adds the borders (grouped by season) when the maker starts.
  fields.push(`<div class="field"><label for="o-bg">Background</label><select id="o-bg" name="bg"${ws.locale === 'uk' ? ' data-uk="1"' : ''}><option value="" selected>None (saves ink)</option></select></div>`);
  fields.push(`<div class="field checks"><label class="check"><input type="checkbox" name="key" id="o-key" checked><span>Print the answer key</span></label><label class="check"><input type="checkbox" name="name" id="o-name" checked><span>Name and date line</span></label></div>`);
  fields.push(`<div class="field code"><span>Sheet code <b id="sheet-code">${seedToCode(cfg.seed)}</b></span><button type="button" class="link-btn" id="btn-link">Copy link to this sheet</button><span class="status" id="status" role="status" aria-live="polite"></span></div>`);
  return `<form id="opts" class="opts-form" autocomplete="off">${fields.join('')}</form>`;
}

// The engine modules app.js imports, fetched at once instead of one import level at a time.
const ENGINE_MODULES = ['index', 'rng', 'generators', 'render', 'numbers', 'tokens', 'themes', 'backgrounds'];
const modulePreloads = (ctx) => ENGINE_MODULES.map((m) => `<link rel="modulepreload" href="${ctx.link(`/assets/js/engine/${m}.js`)}">`).join('') + '\n';

// The worksheet maker: buttons, options and the live sheet. One per page.
// `seedFor` lets a hub or guide show a different starting sheet from the worksheet page.
function makerSection(ctx, ws, seedFor = '') {
  const L = ctx.link;
  const cfg = worksheetConfig(ws, ctx.site);
  if (seedFor) cfg.seed = hashString(`${ws.slug}@${seedFor}`) % 2147483647;
  const paper = ws.paper || 'letter';
  const { html } = makeWorksheet(cfg, { seed: cfg.seed, count: ws.count, format: ws.format, params: {}, paper });
  const printBtn = ctx.preview
    ? '<span class="preview-note">Printing works on the live site</span>'
    : '<button type="button" class="btn btn-primary" id="btn-print"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>Print</button>';
  const section = `<section class="gen" id="maker" aria-label="Worksheet maker">
<div class="gen-bar">
<button type="button" class="btn" id="btn-new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>New worksheet</button>
${printBtn}
<div class="seg" role="group" aria-label="Show on screen"><button type="button" data-view="sheet" aria-pressed="true">Worksheet</button><button type="button" data-view="key" aria-pressed="false">Answer key</button></div>
</div>
<div class="gen-body">
<details class="opts" open><summary>Customize</summary>${optionsForm(ws, cfg, ctx.preview)}</details>
<script>if(matchMedia('(max-width: 899px)').matches)document.currentScript.previousElementSibling.open=false</script>
<div class="stage"><div class="sheets" id="sheets" data-view="sheet" data-paper="${paper}" data-print-key="1">${html}</div></div>
${seedFor ? '<button type="button" class="btn peek-btn">Show the whole sheet</button>\n' : ''}</div>
</section>`;
  const scripts = `${jsonScript('ws-config', cfg)}\n${modulePreloads(ctx)}<script type="module" src="${L('/assets/js/app.js')}?v=${ctx.version}"></script>`;
  return { section, scripts, cfg, paper };
}

// A maker placed on a hub or guide, with links to the other worksheets on the topic.
function quickMaker(ctx, ws, { heading, note, others = [], pagePath }) {
  const m = makerSection(ctx, ws, pagePath);
  const html = `<section class="quick" aria-labelledby="quick-h">
<div class="quick-head"><h2 id="quick-h">${esc(heading)}</h2><p>${note} <a href="${ctx.link(`/${ws.slug}/`)}">${esc(ws.title)}</a></p></div>
${m.section}
${quickChips(ctx, ws, others)}
</section>`;
  return { html, scripts: m.scripts, paper: m.paper, maker: true };
}

// Links to the other worksheets on the topic, under a maker or a worksheet card.
function quickChips(ctx, ws, others) {
  let chips = others.filter((w) => w && w !== ws);
  // Across several topics (a grade page), take one sheet per topic and name the topic.
  const mixed = new Set(chips.map((w) => w.cat)).size > 1;
  if (mixed) chips = ctx.categories.map((c) => chips.find((w) => w.cat === c.slug)).filter(Boolean);
  chips = chips.slice(0, 8);
  const label = (w) => (mixed ? `${ctx.catBySlug[w.cat].name}: ${w.card}` : w.card);
  return chips.length ? `<nav class="quick-more" aria-label="Other worksheet makers"><span>Make a different sheet:</span><ul>${chips.map((w) => `<li><a href="${ctx.link(`/${w.slug}/`)}">${esc(label(w))}</a></li>`).join('')}</ul></nav>` : '';
}

// Picture of a sample page made by scripts/thumbs.js (src/static/thumbs/), so a card can show
// the sheet without repeating its problems as text.
export const thumbFile = (ws) => `${ws.slug.replace(/\//g, '-')}.jpg`;
export const THUMB = { width: 300, letter: 398, a4: 439 }; // the .sheet aspect ratios in site.css

// A card that sends readers to the worksheet page: picture, one line and a link, no problems.
// Hubs and guides used to carry the whole maker, which repeated the worksheet page.
function quickCard(ctx, ws, { heading, note, others = [] }) {
  const href = ctx.link(`/${ws.slug}/`);
  const h = THUMB[ws.paper === 'a4' ? 'a4' : 'letter'];
  const html = `<section class="quick quick-card" aria-labelledby="quick-h">
<div class="qc"><a class="qc-pic" href="${href}" tabindex="-1" aria-hidden="true"><img src="${ctx.link(`/thumbs/${thumbFile(ws)}`)}" width="${THUMB.width}" height="${h}" alt="" loading="lazy" decoding="async"></a>
<div class="qc-text"><h2 id="quick-h">${esc(heading)}</h2><p>${note}</p><p><a class="btn btn-primary" href="${href}">${esc(ws.title)}</a></p></div></div>
${quickChips(ctx, ws, others)}
</section>`;
  return { html, scripts: '', paper: null, maker: false };
}

// Which hubs and guides carry a maker, which worksheet it starts on, and one line
// (written per page, trusted HTML) on what the sheet practises and who it suits.
export const QUICK = {
  // topic hubs
  '/addition/': { ws: 'addition/2-digit-with-regrouping', heading: 'Print a 2-digit addition sheet', note: 'Twenty-five stacked sums that each need at least one regroup, the step most 2nd graders practise all spring.' },
  '/subtraction/': { ws: 'subtraction/3-digit-with-regrouping', heading: 'Print a 3-digit subtraction sheet', note: 'Borrowing once or twice per problem, for late 2nd grade and 3rd grade.' },
  '/division/': { ws: 'division/long-division-3-digit-by-1-digit', heading: 'Print a long division sheet', note: 'Three-digit numbers divided by one digit, all dividing evenly so students can check by multiplying. A 4th grade staple.' },
  '/fractions/': { ws: 'fractions/equivalent-fractions', heading: 'Print an equivalent fractions sheet', note: 'Find the missing numerator or denominator, the idea every later fraction skill depends on (grades 3 and 4).' },
  '/decimals/': { ws: 'decimals/adding-and-subtracting-decimals', heading: 'Print a decimals sheet', note: 'Addition and subtraction mixed on one page, with tenths and hundredths of different lengths so the decimal points must be lined up.' },
  '/integers/': { ws: 'integers/adding-integers', heading: 'Print an integers sheet', note: 'Adding positive and negative numbers from −20 to 20, the first integer skill in 7th grade.' },
  '/rounding/': { ws: 'rounding/nearest-100', heading: 'Print a rounding sheet', note: 'Three- and four-digit numbers to round to the nearest hundred, none of them already a multiple of 100.' },
  '/telling-time/': { ws: 'telling-time/5-minutes', heading: 'Print a clock sheet', note: 'Twelve analog clocks to read to the nearest five minutes. Switch the task to drawing the hands, or to hours, half hours or single minutes.' },
  '/comparing-numbers/': { ws: 'comparing-numbers/3-digit', heading: 'Print a comparing numbers sheet', note: 'Write &lt;, &gt; or = between three-digit numbers, many of them close together, for 2nd grade place value.' },
  '/mixed-operations/': { ws: 'mixed-operations/all-four-operations', heading: 'Print a mixed review sheet', note: 'All four operations on one page, so students have to read each sign. Good for a 3rd or 4th grade warm-up.' },
  '/maths/': { ws: 'maths/column-addition-3-digit', heading: 'Print a column addition sheet (A4)', note: 'Year 3 column addition with exchanging, in UK wording on A4 paper.' },
  '/christmas-math-worksheets/': { ws: 'christmas-math-worksheets/multiplication', heading: 'Print a Christmas multiplication sheet', note: 'Pick the times tables, and add a border to color from the Background menu.' },
  '/thanksgiving-math-worksheets/': { ws: 'thanksgiving-math-worksheets/addition', heading: 'Print a Thanksgiving addition sheet', note: 'Sums within 20 with turkey and pumpkin pictures to color, for 1st and 2nd grade.' },
  // grade hubs
  '/kindergarten-math-worksheets/': { ws: 'addition/within-5', heading: 'Print a kindergarten addition sheet', note: 'Sums within 5, the first addition kindergarteners meet.' },
  '/1st-grade-math-worksheets/': { ws: 'addition/within-20', heading: 'Print a 1st grade addition sheet', note: 'Facts within 20, the fluency goal for the end of 1st grade.' },
  '/4th-grade-math-worksheets/': { ws: 'multiplication/2-digit-by-2-digit', heading: 'Print a 4th grade multiplication sheet', note: 'Two-digit by two-digit products with room for partial products under each problem.' },
  '/5th-grade-math-worksheets/': { ws: 'fractions/adding-unlike-denominators', heading: 'Print a 5th grade fractions sheet', note: 'Adding fractions with unlike denominators, the main new fraction skill of 5th grade.' },
  '/6th-grade-math-worksheets/': { ws: 'order-of-operations/with-exponents', heading: 'Print a 6th grade order of operations sheet', note: 'Expressions with squares, cubes, parentheses and all four operations. Every answer is a whole number.' },
  '/7th-grade-math-worksheets/': { ws: 'integers/subtracting-integers', heading: 'Print a 7th grade integers sheet', note: 'Subtracting negative numbers, where most sign mistakes happen.' },
  // guides
  '/guides/addition-facts-strategies/': { ws: 'addition/within-10', heading: 'Practice the facts from this guide', note: 'Sums within 10: try counting on and doubles on these before moving to make-ten facts.' },
  '/guides/subtraction-facts-strategies/': { ws: 'subtraction/within-20', heading: 'Practice thinking addition', note: 'Subtraction within 20, where counting back gets slow and thinking addition pays off.' },
  '/guides/addition-with-regrouping/': { ws: 'addition/2-digit-with-regrouping', heading: 'Practice regrouping', note: 'Every sum needs at least one regroup, like 47 + 38 in the guide.' },
  '/guides/subtraction-with-regrouping/': { ws: 'subtraction/2-digit-with-regrouping', heading: 'Practice borrowing', note: 'Every problem trades a ten for ten ones, like 62 − 27 in the guide.' },
  '/guides/place-value-and-comparing-numbers/': { ws: 'comparing-numbers/3-digit', heading: 'Practice comparing by place value', note: 'Compare hundreds first, then tens, then ones, exactly as the guide sets out.' },
  '/guides/multi-digit-multiplication/': { ws: 'multiplication/2-digit-by-1-digit', heading: 'Practice the standard algorithm', note: 'Start with two-digit by one-digit before moving to two-digit by two-digit.' },
  '/guides/long-division-steps/': { ws: 'division/long-division-3-digit-by-1-digit', heading: 'Practice the four steps', note: 'Three-digit by one-digit problems with no remainder, so every answer can be checked by multiplying.' },
  '/guides/division-facts/': { ws: 'division/facts', heading: 'Practice division facts', note: 'Pick the divisors your class knows the matching times tables for.' },
  '/guides/equivalent-fractions/': { ws: 'fractions/equivalent-fractions', heading: 'Practice finding equivalent fractions', note: 'Find the missing number by multiplying or dividing top and bottom by the same amount.' },
  '/guides/mixed-numbers-and-improper-fractions/': { ws: 'fractions/mixed-numbers-to-improper-fractions', heading: 'Practice converting mixed numbers', note: 'Multiply, add, keep the denominator. Pick grade 4, 5 or 6 for smaller or larger numbers.' },
  '/guides/multiplying-and-dividing-fractions/': { ws: 'fractions/multiplying-fractions', heading: 'Practice multiplying fractions', note: 'Two proper fractions with denominators from 2 to 12.' },
  '/guides/decimals/': { ws: 'decimals/adding-and-subtracting-decimals', heading: 'Practice lining up decimal points', note: 'Mixed lengths such as 34.7 + 8.25, so the zero-filling step from the guide is needed.' },
  '/guides/rounding/': { ws: 'rounding/mixed-places', heading: 'Practice rounding to different places', note: 'Four- and five-digit numbers to round to the nearest ten, hundred or thousand, so students find the deciding digit each time.' },
  '/guides/telling-time/': { ws: 'telling-time/5-minutes', heading: 'Practice reading clocks', note: 'Read the time to five minutes, watching where the hour hand sits just before the hour.' },
  '/guides/exponents/': { ws: 'order-of-operations/exponents', heading: 'Practice evaluating powers', note: 'Bases from 2 to 12 with exponents up to 6, plus powers of 10.' },
  '/guides/math-practice-at-home/': { ws: 'multiplication/facts-0-10', heading: 'Print a short practice sheet', note: 'A few minutes of times tables 0 to 10. Choose fewer problems for a quick daily routine.' },
  // guides Bing shows most (Bing Webmaster page report, 2026-11-19)
  '/guides/bus-stop-method/': { ws: 'maths/short-division', heading: 'Practise the bus stop method (A4)', note: 'Four-digit numbers divided by 2 to 9 in the bus stop layout, some with a remainder.' },
  '/guides/integers/': { ws: 'integers/adding-integers', heading: 'Practice adding integers', note: 'Numbers from −20 to 20 with at least one negative in every problem; switch to subtracting, multiplying or dividing from the links below.' },
  '/guides/number-bonds/': { ws: 'maths/number-bonds-to-10', heading: 'Practise number bonds to 10 (A4)', note: 'Every bond to 10 in four forms, such as 4 + __ = 10 and 10 − 4 = __, for Year 1.' },
  '/guides/order-of-operations/': { ws: 'order-of-operations/basic', heading: 'Practice the order of operations', note: 'Expressions with two or three operations, some with parentheses. Every answer is a whole number.' },
  '/guides/column-addition-and-subtraction/': { ws: 'maths/column-subtraction-3-digit', heading: 'Practise column subtraction (A4)', note: 'Three-digit column subtraction with exchanging, in UK wording.' },
};

// Pages that keep the full maker. On 2026-12-02 Google had left out 36 of the 40 hubs and guides
// with a maker ("crawled, not indexed") but only 1 of the 13 without. These four guides were
// indexed with the maker and get Bing traffic, so they keep it. All others show a card instead.
export const MAKER_KEPT = new Set(['/guides/bus-stop-method/', '/guides/integers/', '/guides/number-bonds/', '/guides/order-of-operations/']);

// Reference charts drawn by scripts/chart-pins.js, shown at the top of the matching guide.
const GUIDE_CHARTS = {
  'long-division-steps': { src: '/pins/chart-long-division-steps.jpg', alt: 'Long division steps chart: divide, multiply, subtract, bring down, with 744 divided by 6 worked out', caption: 'A one-page reminder of the four steps, with 744 ÷ 6 worked out. Print it for a math notebook or the classroom wall.' },
  'equivalent-fractions': { src: '/pins/chart-fraction-wall.jpg', alt: 'Fraction wall from one whole down to twelfths, showing 1/2 = 2/4 = 3/6 and 1/3 = 2/6 = 4/12', caption: 'A fraction wall from one whole to twelfths. Lay a ruler across it to find fractions of equal length.' },
  decimals: { src: '/pins/chart-decimal-place-value.jpg', alt: 'Decimal place value chart from thousands to thousandths for 3,582.469, with expanded form', caption: 'Each place from thousands to thousandths, using 3,582.469, with its expanded form.' },
  'telling-time': { src: '/pins/chart-telling-time.jpg', alt: 'Teaching clock with the minutes marked around the edge and o’clock, quarter past, half past and quarter to', caption: 'The minutes for each number on the clock, and the four quarter-hour times.' },
  'mixed-numbers-and-improper-fractions': { src: '/pins/chart-mixed-numbers-improper-fractions.jpg', alt: 'Chart converting 2 3/4 to 11/4 and 17/5 to 3 2/5 in three steps each', caption: 'Both conversions in three steps, with 2¾ = 11/4 and 17/5 = 3⅖.' },
};

function quickFor(ctx, path, others) {
  const q = QUICK[path];
  if (!q) return null;
  const ws = ctx.worksheets.find((w) => w.slug === q.ws);
  if (!ws) throw new Error(`QUICK: no worksheet ${q.ws} for ${path}`);
  if (!MAKER_KEPT.has(path)) return quickCard(ctx, ws, { heading: q.heading, note: q.note, others });
  return quickMaker(ctx, ws, { heading: q.heading, note: q.note, others, pagePath: path });
}

function guideChart(ctx, g) {
  const c = GUIDE_CHARTS[g.slug];
  if (!c) return '';
  // A small WebP copy (src/static/charts/, 840 px) on the page; the link opens the full-size chart.
  const small = c.src.replace('/pins/', '/charts/').replace(/\.jpg$/, '.webp');
  return `<figure class="guide-chart"><a href="${ctx.link(c.src)}"><img src="${ctx.link(small)}" alt="${esc(c.alt)}" width="840" height="1260" loading="lazy" decoding="async"></a><figcaption>${esc(c.caption)}</figcaption></figure>`;
}

// Dividing-by pages with extra notes: the 12 facts beside the times-table fact each
// one turns around, common mistakes and a warm-up.
function divisorExtras(ws) {
  const n = ws.divisor;
  const facts = Array.from({ length: 12 }, (_, i) => {
    const k = i + 1;
    return `<li><b>${n * k} ÷ ${n} = ${k}</b><span>${n} × ${k} = ${n * k}</span></li>`;
  }).join('');
  return `<h2>Dividing by ${n} at a glance</h2>
<p>Each fact on the sheet is a ${n} times table fact turned around, so students who know the ${n}s already know every answer. These are the 12 facts on the sheet, from ${n} ÷ ${n} to ${12 * n} ÷ ${n}.</p>
<ul class="tt-glance">${facts}</ul>
<h2>Mistakes to watch for</h2>
<ul>${ws.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Two-minute warm-up</h2>
<p>${esc(ws.warmup)}</p>`;
}

// Times-table pages with extra notes: the 12 facts (marking the ones already known
// from the 1s, 2s, 5s and 10s, or from a smaller table), common mistakes and a warm-up.
// Clock pages: where the minute hand points at each step the sheet uses (30, 15 or 5
// minutes, reading pages only), worked out from the step, then common mistakes and a warm-up.
function clockExtras(ws) {
  const uk = ws.locale === 'uk';
  const step = ws.params.step;
  const name = (m) => {
    if (m === 0) return "o'clock";
    if (m === 15) return 'quarter past';
    if (m === 30) return 'half past';
    if (m === 45) return 'quarter to';
    return uk ? (m < 30 ? `${m} past` : `${60 - m} to`) : '';
  };
  let glance = '';
  if (ws.params.mode === 'read' && [30, 15, 5].includes(step)) {
    const items = [];
    for (let m = 0; m < 60; m += step) {
      const said = name(m);
      items.push(`<li><b>${m === 0 ? 12 : m / 5} → ${String(m).padStart(2, '0')} min</b>${said ? `<span>${said}</span>` : ''}</li>`);
    }
    glance = `<h2>Where the minute hand points</h2>
<p>${uk ? 'Each number on the clock face is 5 minutes.' : 'Each number on the clock is 5 minutes.'} These are the ${60 / step} positions used on this sheet, from the 12 round to the ${(60 - step) / 5 || 12}.</p>
<ul class="tt-glance">${items.join('')}</ul>\n`;
  }
  return `${glance}<h2>Mistakes to watch for</h2>
<ul>${ws.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Two-minute warm-up</h2>
<p>${esc(ws.warmup)}</p>`;
}

function tableExtras(ws) {
  if (ws.gen === 'clock' && ws.mistakes) return clockExtras(ws);
  if (ws.divisor) return divisorExtras(ws);
  if (!ws.table) return '';
  const n = ws.table;
  // Usual teaching order: 1s, 2s, 5s, 10s first, then 3s and 4s, then 6s to 9s.
  // A fact is already known from another table the class has met (never from this one).
  const from = [1, 10, ...(n > 2 ? [2] : []), ...(n > 2 && n !== 5 ? [5] : [])];
  const isKnown = (k) => k !== n && (from.includes(k) || (n > 2 && k < n));
  const facts = Array.from({ length: 12 }, (_, i) => {
    const k = i + 1;
    const known = isKnown(k) ? `same as ${k} × ${n}` : '';
    return `<li${known ? ' class="known"' : ''}><b>${n} × ${k} = ${n * k}</b>${known ? `<span>${known}</span>` : ''}</li>`;
  }).join('');
  const newFacts = Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => !isKnown(k)).length;
  const names = from.sort((a, b) => a - b).map((b) => `${b}s`);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  return `<h2>The ${n} times table at a glance</h2>
<p>Facts in grey are ones students already know from the ${list}${n > 2 ? ', or from a smaller table (turned around)' : ''}. That leaves ${newFacts} new facts to learn in the ${n}s.</p>
<ul class="tt-glance">${facts}</ul>
<h2>Mistakes to watch for</h2>
<ul>${ws.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
<h2>Two-minute warm-up</h2>
<p>${esc(ws.warmup)}</p>`;
}

// Sheets Google crawled but has not indexed (Search Console, 11/27). Sheets up to three
// steps before or after one of these in the category's teaching order get a text link to it,
// unless their cards already show it. Links are only added; no card changes.
export const STEP_TARGETS = new Set([
  'multiplication/3-digit-by-3-digit', 'decimals/decimal-place-value', 'fractions/adding-unlike-denominators',
  'division/long-division-4-digit-by-1-digit', 'subtraction/3-digit-with-regrouping', 'decimals/adding-and-subtracting-decimals',
  'division/long-division-3-digit-by-1-digit', 'multiplication/100-facts-timed-test', 'fractions/comparing-fractions',
  'multiplication/2-digit-by-1-digit', 'rounding/nearest-10', 'telling-time/quarter-hour', 'division/dividing-by-3',
]);

// Small categories already link every sibling, so these targets get a link from the sheet
// one step earlier in another category instead (the skill the target builds on).
const STEP_CROSS = {
  'multiplication/3-times-table': ['division/dividing-by-3'],
  'comparing-numbers/large-numbers': ['decimals/decimal-place-value'],
  'comparing-numbers/3-digit': ['rounding/nearest-10'],
};

function stepLinks(ctx, ws, siblings, idx, shown) {
  const before = [], after = [];
  siblings.forEach((t, j) => {
    if (!STEP_TARGETS.has(t.slug) || t === ws || shown.includes(t) || Math.abs(j - idx) > 3) return;
    (j > idx ? after : before).push(t);
  });
  for (const slug of STEP_CROSS[ws.slug] || []) {
    const t = ctx.worksheets.find((w) => w.slug === slug);
    if (!t) throw new Error(`STEP_CROSS: no worksheet ${slug}`);
    if (t !== ws && !shown.includes(t) && !after.includes(t) && !before.includes(t)) after.push(t);
  }
  const a = (t) => `<a href="${ctx.link(`/${t.slug}/`)}">${esc(t.card)}</a>`;
  const parts = [];
  if (before.length) parts.push(`Step before: ${before.map(a).join(', ')}`);
  if (after.length) parts.push(`Next step: ${after.map(a).join(', ')}`);
  return parts.length ? `<p class="steps">${parts.join(' · ')}</p>` : '';
}

export function worksheetPage(ctx, ws) {
  const L = ctx.link;
  const cat = ctx.catBySlug[ws.cat];
  const path = `/${ws.slug}/`;
  const { section: makerHtml, scripts, cfg, paper } = makerSection(ctx, ws);
  const uk = ws.locale === 'uk';
  const catLower = cat.lower || cat.name.toLowerCase();
  const chips = uk
    ? [levelText(ws), 'National Curriculum (England)', 'A4', 'Answer key included']
    : [levelText(ws), `Common Core ${ws.std.join(', ')}`, 'Answer key included'];
  const standardLine = uk
    ? `<p class="std">National Curriculum: ${esc(ws.nc)}</p>`
    : `<p class="std">Common Core alignment: <b>${esc(ws.std.join(', '))}</b> (${esc(levelText(ws))}).</p>`;
  const crumbItems = [['/', 'Home'], [`/${cat.slug}/`, cat.name], [path, ws.card]];
  const related = ctx.worksheets.filter((w) => w.cat === ws.cat && w.slug !== ws.slug);
  const idx = ctx.worksheets.filter((w) => w.cat === ws.cat).indexOf(ws);
  const siblings = ctx.worksheets.filter((w) => w.cat === ws.cat);
  const near = [siblings[idx - 1], siblings[idx + 1]].filter(Boolean);
  const relatedList = [...near, ...related.filter((w) => !near.includes(w))].slice(0, 8);
  const steps = stepLinks(ctx, ws, siblings, idx, relatedList);
  const main = `<main id="main" class="wrap ws-page">
${crumbs(ctx, crumbItems)}
<header class="ws-head">
<h1>${esc(ws.title)}</h1>
<p class="lede">${esc(ws.intro)}</p>
<ul class="chips-static">${chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
</header>
${adSlot(ctx, 'top')}
${makerHtml}
<div class="ws-below">
<article class="prose">
<h2>What's on this worksheet</h2>
<p>${esc(ws.onSheet)}</p>
${guideLink(ctx, guideFor(ctx, ws))}
${workedExample(ws, GENERATORS[cfg.gen].generate(makeRng(cfg.seed), { ...cfg.params }, ws.count))}
<h2>Teaching tips</h2>
<ul>${ws.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${tableExtras(ws)}
${ws.byGrade ? `<h2>Which grade is this for?</h2>${ws.byGrade.map(([g, t]) => `<p><b>${esc(g)}.</b> ${esc(t)}</p>`).join('')}` : ''}
${standardLine}
</article>
${adSlot(ctx, 'bottom')}
<section class="related" aria-labelledby="rel-h"><h2 id="rel-h">More ${esc(catLower)} worksheets</h2><ul class="cards">${relatedList.map((w) => card(ctx, w)).join('')}</ul>
${steps}<p class="more"><a href="${L(`/${cat.slug}/`)}">All ${esc(catLower)} worksheets</a></p></section>
</div>
</main>`;
  const jsonld = [
    breadcrumbLd(ctx, crumbItems),
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: ws.title,
      description: ws.intro,
      url: ctx.site.url + path,
      learningResourceType: 'Worksheet',
      isAccessibleForFree: true,
      educationalLevel: levelText(ws),
      inLanguage: uk ? 'en-GB' : 'en',
      ...(ws.std.length
        ? {
            educationalAlignment: ws.std.map((s) => ({
              '@type': 'AlignmentObject',
              alignmentType: 'teaches',
              educationalFramework: 'Common Core State Standards',
              targetName: s,
            })),
          }
        : {}),
    },
  ];
  return page(ctx, {
    title: titleWith(ws.title, /\b(grade|year) \d/i.test(ws.title) ? 'Free Printable' : `${levelText(ws)}, Free Printable`),
    description: metaDescription(ws),
    path,
    main,
    jsonld,
    scripts,
    bodyClass: 'has-maker',
    lang: uk ? 'en-GB' : 'en',
    paper,
    alternates: ctx.alternates?.[ws.slug] || null,
  });
}

// ---------- hubs ----------

export function categoryPage(ctx, cat) {
  const path = `/${cat.slug}/`;
  const list = ctx.worksheets.filter((w) => w.cat === cat.slug);
  const crumbItems = [['/', 'Home'], [path, cat.name]];
  const groups = cat.groups
    .map((g) => {
      const items = list.filter((w) => w.group === g);
      if (!items.length) return '';
      const heading = cat.groups.length > 1 ? `<h2>${esc(g)}</h2>` : '';
      return `<section class="ws-group">${heading}<ul class="cards">${items.map((w) => card(ctx, w, { note: cat.cardNote })).join('')}</ul></section>`;
    })
    .join('');
  const quick = quickFor(ctx, path, list);
  const main = `<main id="main" class="wrap hub">
${crumbs(ctx, crumbItems)}
<header class="hub-head"><h1>${esc(cat.title)}</h1><p class="lede">${esc(cat.lede)}</p><p class="count">${list.length} worksheet makers · answer keys included · no sign-up</p>${cat.byline ? `<p class="byline">Made and checked by Endless Math Sheets, an independent publisher. Every answer key is calculated by the same code that makes the problems. <a href="${ctx.link('/about/')}">About us</a></p>` : ''}</header>
${quick ? quick.html : ''}
${groups}
${packPromo(ctx, path)}
${cat.slug === 'maths' ? yearStrip(ctx, 'Worksheets by year') : ''}
${adSlot(ctx, 'bottom')}
<div class="hub-guide">
<article class="prose"><h2>${esc(cat.guideTitle || `Teaching ${cat.lower || cat.name.toLowerCase()}, step by step`)}</h2>${cat.guide.map((p) => `<p>${esc(p)}</p>`).join('')}${ctx.guides
    .filter((g) => g.cats.includes(cat.slug))
    .map((g) => guideLink(ctx, g))
    .join('')}</article>
<section class="faq prose" aria-labelledby="faq-h"><h2 id="faq-h">Questions</h2>${cat.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
</div>
</main>`;
  const jsonld = [
    breadcrumbLd(ctx, crumbItems),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: cat.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  return page(ctx, {
    title: titleWith(cat.title, 'Free Printable'),
    description: fitDescription(`${cat.title.replace(' Worksheets', ' worksheets')}: ${list.length} free printable worksheet makers with answer keys. ${cat.lede}`, 160, hubCompact(cat, list.length)),
    path,
    main,
    jsonld,
    lang: cat.slug === 'maths' ? 'en-GB' : 'en',
    ...(quick?.maker ? { scripts: quick.scripts, bodyClass: 'has-maker', paper: quick.paper } : {}),
  });
}

// "What children learn" write-up plus links to the matching guides.
function levelMore(ctx, more, uk) {
  if (!more) return '';
  const guides = more.guides.map((sl) => ctx.guides.find((g) => g.slug === sl)).filter(Boolean);
  return `<div class="hub-guide"><article class="prose">${more.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</article>${
    guides.length
      ? `<aside class="prose"><h2>Teaching guides</h2><p>Step-by-step explanations of the methods ${uk ? 'pupils' : 'students'} learn this year:</p><ul>${guides.map((g) => `<li><a href="${ctx.link(`/guides/${g.slug}/`)}">${esc(g.title)}</a></li>`).join('')}</ul></aside>`
      : ''
  }</div>`;
}

function yearStrip(ctx, heading, skip) {
  const items = ctx.years
    .filter((y) => y.key !== skip)
    .map((y) => `<li><a href="${ctx.link(`/${y.slug}/`)}">${esc(y.name)}</a></li>`)
    .join('');
  return `<nav class="grade-strip" aria-label="${esc(heading)}"><h2>${esc(heading)}</h2><ul>${items}</ul></nav>`;
}

// Statutory requirements for the year, quoted from the National Curriculum, with the sheets that practise each.
export const CURRICULUM_SOURCE = 'https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study';
function yearCurriculum(ctx, year) {
  if (!year.curriculum?.length) return '';
  const items = year.curriculum.map(([area, text, slugs, cut, label = 'Practise it']) => {
    const ws = slugs.map((s) => ctx.worksheets.find((w) => w.slug === s) || (() => { throw new Error(`${year.slug}: no worksheet ${s}`); })());
    const links = ws.length ? `<br><span class="nc-ws">${esc(label)}: ${ws.map((w) => `<a href="${ctx.link(`/${w.slug}/`)}">${esc(w.title)}</a>`).join('; ')}</span>` : '';
    return `<li><b>${esc(area)}:</b> <q>${esc(text)}${cut ? ' …' : ''}</q>${links}</li>`;
  }).join('');
  return `<section class="prose nc" aria-labelledby="nc-h"><h2 id="nc-h">What the National Curriculum says for ${esc(year.name)}</h2>
<p>Some of the statutory requirements for ${esc(year.name)} maths, word for word, and the worksheets on this site that practise them.</p>
<ul>${items}</ul>
<p class="nc-src">Source: <a href="${CURRICULUM_SOURCE}" rel="noopener">Mathematics programmes of study: key stages 1 and 2</a>, Department for Education, 2013. Contains public sector information licensed under the Open Government Licence v3.0.</p></section>`;
}

export function yearPage(ctx, year) {
  const path = `/${year.slug}/`;
  const list = ctx.worksheets.filter((w) => w.years && w.years.includes(year.key));
  const crumbItems = [['/', 'Home'], ['/maths/', 'UK Maths'], [path, year.name]];
  const byGroup = ctx.catBySlug.maths.groups
    .map((g) => {
      const items = list.filter((w) => w.group === g);
      if (!items.length) return '';
      return `<section class="ws-group"><h2>${esc(g)}</h2><ul class="cards">${items.map((w) => card(ctx, w)).join('')}</ul></section>`;
    })
    .join('');
  const main = `<main id="main" class="wrap hub">
${crumbs(ctx, crumbItems)}
<header class="hub-head"><h1>${esc(year.title)}</h1><p class="lede">${esc(year.intro)}</p><p class="count">${list.length} A4 worksheet makers for ${esc(year.name)} · answer keys included</p></header>
${byGroup}
${yearCurriculum(ctx, year)}
${adSlot(ctx, 'bottom')}
${levelMore(ctx, YEAR_MORE[year.key], true)}
${yearStrip(ctx, 'Other years', year.key)}
</main>`;
  return page(ctx, {
    title: `${year.title} (UK, Free Printable)`,
    description: `Free printable ${year.name} maths worksheets on A4 paper with answer keys, following the National Curriculum for England. A new set of questions every click.`,
    path,
    main,
    jsonld: [breadcrumbLd(ctx, crumbItems)],
    lang: 'en-GB',
    paper: 'a4',
  });
}

export function gradePage(ctx, grade) {
  const path = `/${grade.slug}/`;
  const list = ctx.worksheets.filter((w) => w.grades.includes(grade.key));
  const crumbItems = [['/', 'Home'], [path, grade.title.replace(' Worksheets', '')]];
  const byCat = ctx.categories
    .map((c) => {
      const items = list.filter((w) => w.cat === c.slug);
      if (!items.length) return '';
      return `<section class="ws-group"><h2>${esc(c.name)}</h2><ul class="cards">${items.map((w) => card(ctx, w)).join('')}</ul></section>`;
    })
    .join('');
  const others = ctx.grades
    .filter((g) => g.key !== grade.key)
    .map((g) => `<li><a href="${ctx.link(`/${g.slug}/`)}">${esc(g.name)}</a></li>`)
    .join('');
  const quick = quickFor(ctx, path, list);
  const main = `<main id="main" class="wrap hub">
${crumbs(ctx, crumbItems)}
<header class="hub-head"><h1>${esc(grade.title)}</h1><p class="lede">${esc(grade.intro)}</p><p class="count">${list.length} worksheet makers for ${esc(grade.name.toLowerCase())}</p></header>
${quick ? quick.html : ''}
${byCat}
${adSlot(ctx, 'bottom')}
${levelMore(ctx, GRADE_MORE[grade.key], false)}
<nav class="grade-strip" aria-label="Other grades"><h2>Other grades</h2><ul>${others}</ul></nav>
</main>`;
  return page(ctx, {
    title: `${grade.title} (Free, Printable)`,
    description: `Free printable ${grade.name.toLowerCase()} math worksheets with answer keys: ${list.length} worksheet makers that create a new set of problems every time.`,
    path,
    main,
    jsonld: [breadcrumbLd(ctx, crumbItems)],
    ...(quick?.maker ? { scripts: quick.scripts, bodyClass: 'has-maker', paper: quick.paper } : {}),
  });
}

// ---------- home ----------

export function homePage(ctx) {
  const L = ctx.link;
  const demoWs = ctx.worksheets.find((w) => w.slug === 'addition/2-digit-with-regrouping');
  const demoCfg = { ...worksheetConfig(demoWs, ctx.site) };
  const demo = makeWorksheet(demoCfg, { seed: demoCfg.seed, count: 20, format: 'vertical', params: {} });
  const firstSheet = demo.html.slice(0, demo.html.indexOf('<section class="sheet is-key">'));
  const topicTiles = ctx.categories
    .map((c) => {
      const list = ctx.worksheets.filter((w) => w.cat === c.slug);
      const ex = exampleText(list.find((w) => w.slug === c.tile) || list[0]);
      return `<li><a class="tile" href="${L(`/${c.slug}/`)}"><span class="tile-name">${esc(c.name)}</span><span class="tile-ex" aria-hidden="true">${esc(ex)}</span><span class="tile-count">${list.length} worksheets</span></a></li>`;
    })
    .join('');
  const gradeLinks = ctx.grades
    .map((g) => `<li><a class="grade-btn" href="${L(`/${g.slug}/`)}"><span class="g-num">${esc(g.short)}</span><span>${esc(g.name)}</span></a></li>`)
    .join('');
  const popularSlugs = [
    'multiplication/facts-0-12',
    'addition/2-digit-with-regrouping',
    'subtraction/3-digit-with-regrouping',
    'division/long-division-3-digit-by-1-digit',
    'multiplication/7-times-table',
    'fractions/adding-unlike-denominators',
    'telling-time/5-minutes',
    'multiplication/100-facts-timed-test',
  ];
  const popular = popularSlugs.map((s) => ctx.worksheets.find((w) => w.slug === s)).filter(Boolean);
  const main = `<main id="main">
<section class="hero"><div class="wrap hero-in">
<div class="hero-copy">
<p class="eyebrow">Kindergarten to 7th grade · answer keys included</p>
<h1>Free printable math worksheets, <mark>new every time</mark> you click.</h1>
<p class="lede">${ctx.worksheets.length} worksheet makers from kindergarten to 7th grade. Pick a skill, choose how many problems, and print it with an answer key. No sign-up, no limits.</p>
<div class="hero-cta"><a class="btn btn-primary" href="#topics">Browse topics</a><a class="btn" href="${L('/multiplication/facts-0-10/')}">Multiplication facts</a></div>
</div>
<div class="hero-demo" data-demo>
<div class="demo-bar"><span class="demo-label">Live example: 2-digit addition</span><button type="button" class="btn btn-small" id="demo-new">New problems</button></div>
<div class="sheets demo-sheets" id="demo-sheets" data-view="sheet" data-paper="letter">${firstSheet}</div>
${jsonScript('demo-config', demoCfg)}
</div>
</div></section>
<section class="wrap home-sec" id="topics" aria-labelledby="topics-h"><h2 id="topics-h">Topics</h2><ul class="tiles">${topicTiles}</ul></section>
${packPromo(ctx, '/', true)}
<section class="wrap home-sec" aria-labelledby="grades-h"><h2 id="grades-h">Worksheets by grade</h2><ul class="grade-row">${gradeLinks}</ul></section>
<section class="wrap home-sec features" aria-labelledby="why-h"><h2 id="why-h">Made for printing</h2>
<ul class="feature-list">
<li><h3>Never the same sheet twice</h3><p>Every click makes a new set of problems that follows the skill exactly, such as two-digit addition where every problem needs regrouping.</p></li>
<li><h3>Answer key on its own page</h3><p>The key prints after the worksheet, so you can hand out the problems and keep the answers.</p></li>
<li><h3>Letter or A4, any number of problems</h3><p>Choose the paper size and the number of problems. Spacing and font size adjust so every page stays easy to read.</p></li>
<li><h3>Reprint any sheet</h3><p>Each sheet has a short code. Save the link and print the same problems again for a retake or another class.</p></li>
</ul></section>
<section class="wrap home-sec" aria-labelledby="how-h"><h2 id="how-h">How to use Endless Math Sheets</h2>
<div class="hub-guide home-how"><article class="prose">
<p>Pick a topic or a grade, then choose the exact skill you want to practice: two-digit subtraction where every problem needs regrouping, the 7 times table, adding fractions with unlike denominators, or telling time to five minutes. Each worksheet page has settings for the number of problems, the layout and the paper size, and a <b>New worksheet</b> button that makes a fresh set of problems every time.</p>
<p>Press <b>Print</b> and the worksheet prints on one page with its answer key on the next, so you can hand out the problems and keep the answers. Every sheet has a short code in the corner; copy the link and you can print exactly the same problems again later for a retake.</p>
<p>Each worksheet page also explains what the sheet covers, gives teaching tips and works through an example step by step. For a fuller explanation of a method, our teaching guides cover everything from making ten to long division.</p>
</article>
<aside class="prose"><h3>For teachers</h3><p>Give every student a different version of the same skill, print answer keys for quick marking, and use timed tests to track fact fluency week by week.</p><h3>For parents</h3><p>Find your child's grade, choose a short sheet at the right level, and mark it together with the answer key. Our guide to <a href="${L('/guides/math-practice-at-home/')}">practicing math at home</a> has a simple 15-minute routine.</p><h3>For UK and Australian schools</h3><p>A4 <a href="${L('/maths/')}">maths worksheets</a> use the words your pupils know: column addition, exchanging and the bus stop method.</p></aside>
</div></section>
<section class="wrap home-sec" aria-labelledby="guides-h"><h2 id="guides-h">Teaching guides</h2><p class="sec-lede">Step-by-step explanations of the methods on the worksheets, with worked examples and the mistakes to watch for.</p><ul class="guide-list">${ctx.guides
    .filter((g) => !g.uk)
    .slice(0, 6)
    .map((g) => guideCard(ctx, g))
    .join('')}</ul><p class="more"><a href="${L('/guides/')}">All teaching guides</a></p></section>
<section class="wrap home-sec" aria-labelledby="pop-h"><h2 id="pop-h">Popular worksheets</h2><ul class="cards">${popular.map((w) => card(ctx, w, { showCat: true })).join('')}</ul></section>
</main>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Endless Math Sheets', url: `${ctx.site.url}/` },
  ];
  const scripts = `${modulePreloads(ctx)}<script type="module" src="${L('/assets/js/app.js')}?v=${ctx.version}"></script>`;
  return page(ctx, {
    title: 'Endless Math Sheets: Free Printable Math Worksheets With Answer Keys',
    description: `Free printable math worksheets for kindergarten to 7th grade. ${ctx.worksheets.length} worksheet makers create a new sheet every click, each with an answer key.`,
    path: '/',
    main,
    jsonld,
    scripts,
    bare: ctx.preview,
  });
}

// ---------- simple pages ----------

export function textPage(ctx, { path, title, heading, description, body }) {
  const linked = body.replace(/href="(\/[^"]*)"/g, (m, href) => `href="${ctx.link(href)}"`);
  const main = `<main id="main" class="wrap text-page"><article class="prose"><h1>${esc(heading)}</h1>${linked}</article></main>`;
  return page(ctx, { title, description, path, main });
}

export function notFoundPage(ctx) {
  const L = ctx.link;
  const main = `<main id="main" class="wrap text-page"><article class="prose"><h1>That page isn't here</h1><p>The link may be old or mistyped. Try one of these instead:</p><ul>${ctx.categories
    .map((c) => `<li><a href="${L(`/${c.slug}/`)}">${esc(c.title)}</a></li>`)
    .join('')}</ul></article></main>`;
  return page(ctx, { title: 'Page not found | Endless Math Sheets', description: 'This page could not be found.', path: '/', main, errorPage: true });
}

// ---------- teaching guides ----------

const slugify = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// Worksheets whose best guide is not the first one that lists them (or the topic's
// first guide). null means no guide fits, so the page shows no guide link.
const GUIDE_FOR = {
  'addition/2-digit-plus-1-digit': 'addition-with-regrouping',
  'addition/5-digit': 'addition-with-regrouping',
  'multiplication/4-digit-by-1-digit': 'multi-digit-multiplication',
  'division/divide-multi-digit-by-1-digit': 'long-division-steps',
  'fractions/mixed-numbers-to-improper-fractions-grade-4': 'mixed-numbers-and-improper-fractions',
  'fractions/mixed-numbers-to-improper-fractions-grade-5': 'mixed-numbers-and-improper-fractions',
  'mixed-operations/addition-and-subtraction-within-10': 'addition-facts-strategies',
  'mixed-operations/addition-and-subtraction-within-20': 'subtraction-facts-strategies',
  'mixed-operations/2-digit-addition-and-subtraction': 'subtraction-with-regrouping',
  'mixed-operations/multiplication-and-division-facts': 'division-facts',
  'mixed-operations/all-four-operations': 'math-fact-fluency',
  'thanksgiving-math-worksheets/addition': 'addition-facts-strategies',
  'thanksgiving-math-worksheets/subtraction': 'subtraction-facts-strategies',
  'thanksgiving-math-worksheets/2-digit-addition-and-subtraction': 'addition-with-regrouping',
  'thanksgiving-math-worksheets/multiplication': 'multiplication-facts-strategies',
  'thanksgiving-math-worksheets/division': 'division-facts',
  'christmas-math-worksheets/addition': 'addition-facts-strategies',
  'christmas-math-worksheets/subtraction': 'subtraction-facts-strategies',
  'christmas-math-worksheets/2-digit-addition-and-subtraction': 'addition-with-regrouping',
  'christmas-math-worksheets/multiplication': 'multiplication-facts-strategies',
  'christmas-math-worksheets/division': 'division-facts',
  'maths/column-addition-2-digit': 'column-addition-and-subtraction',
  'maths/times-tables': 'multiplication-facts-strategies',
  'maths/short-multiplication': null,
  'maths/long-multiplication': null,
  'maths/telling-the-time-oclock-and-half-past': 'telling-time',
  'maths/telling-the-time-quarter-past-and-quarter-to': 'telling-time',
  'maths/telling-the-time-5-minutes': 'telling-time',
  'maths/telling-the-time-to-the-minute': 'telling-time',
};

function guideFor(ctx, ws) {
  if (ws.slug in GUIDE_FOR) {
    const slug = GUIDE_FOR[ws.slug];
    const g = slug && ctx.guides.find((x) => x.slug === slug);
    if (slug && !g) throw new Error(`GUIDE_FOR: no guide ${slug} for ${ws.slug}`);
    return g;
  }
  return ctx.guides.find((g) => g.worksheets.includes(ws.slug)) || ctx.guides.find((g) => g.cats.includes(ws.cat));
}

function guideLink(ctx, g) {
  if (!g) return '';
  return `<p class="guide-link"><span>Step-by-step guide</span><a href="${ctx.link(`/guides/${g.slug}/`)}">${esc(g.title)}</a></p>`;
}

function guideCard(ctx, g) {
  return `<li><a class="guide-card" href="${ctx.link(`/guides/${g.slug}/`)}"><span class="gc-level">${esc(g.level)}</span><span class="gc-title">${esc(g.title)}</span><span class="gc-sum">${esc(g.summary)}</span></a></li>`;
}

// Helpers the guide bodies use. Links go through the linker so preview builds work.
function guideHelpers(ctx) {
  return {
    add: addWork,
    sub: subWork,
    mul: mulWork,
    div: (n, d, o) => divWork(n, d, o).html,
    divSteps: divWork,
    dec: decWork,
    bus: busWork,
    f,
    mx,
    clocks: clockFig,
    h2: (t) => `<h2 id="${slugify(t)}">${esc(t)}</h2>`,
    a: (slug, text) => `<a href="${ctx.link(`/${slug}/`)}">${text}</a>`,
    note: (html) => `<aside class="callout">${html}</aside>`,
  };
}

export function guideBody(ctx, g) {
  return g.body(guideHelpers(ctx));
}

export function guidePage(ctx, g) {
  const path = `/guides/${g.slug}/`;
  const body = guideBody(ctx, g);
  const words = body
    .replace(/<figure[\s\S]*?<\/figure>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter((x) => /[a-z]/i.test(x)).length;
  const minutes = Math.max(3, Math.round(words / 200));
  const toc = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map((m) => `<li><a href="#${m[1]}">${m[2]}</a></li>`).join('');
  const practice = g.worksheets.map((sl) => ctx.worksheets.find((w) => w.slug === sl)).filter(Boolean);
  // Only guides on the same topic (or practising the same sheets), not a fixed set of six.
  const topicOf = (x) => new Set([...x.cats, ...x.worksheets.map((s) => s.split('/')[0])]);
  const mine = topicOf(g);
  const others = ctx.guides
    .filter((x) => x !== g && !!x.uk === !!g.uk)
    .map((x) => ({ x, n: [...topicOf(x)].filter((c) => mine.has(c)).length }))
    .filter((o) => o.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((o) => o.x);
  const crumbItems = [['/', 'Home'], ['/guides/', 'Guides'], [path, g.short]];
  const quick = quickFor(ctx, path, practice);
  const main = `<main id="main" class="wrap guide">
${crumbs(ctx, crumbItems)}
<header class="guide-head"><h1>${esc(g.title)}</h1><p class="lede">${esc(g.summary)}</p>
<p class="guide-meta">${esc(g.level)} · ${minutes} min read · Updated ${longDate(g.updated)}</p>${HANDOUTS.filter((h) => h.guides.includes(g.slug)).map((h) => `<p class="handout-link"><a href="${ctx.link(`/packs/${h.file}.pdf`)}" download>${esc(h.title)}: one-page summary to print (PDF)</a></p>`).join('')}</header>
${quick ? quick.html : ''}
<div class="guide-body">
<nav class="toc" aria-label="On this page"><h2>On this page</h2><ol>${toc}</ol></nav>
<article class="prose guide-text">${guideChart(ctx, g)}${body}</article>
</div>
${adSlot(ctx, 'bottom')}
<section class="related" aria-labelledby="prac-h"><h2 id="prac-h">${g.uk ? 'Practise' : 'Practice'} with these worksheets</h2><ul class="cards">${practice.map((w) => card(ctx, w)).join('')}</ul></section>
${others.length ? `<section class="related" aria-labelledby="more-g"><h2 id="more-g">Related guides</h2><ul class="guide-list">${others.map((x) => guideCard(ctx, x)).join('')}</ul></section>` : `<p class="more"><a href="${ctx.link('/guides/')}">All teaching guides</a></p>`}
</main>`;
  const jsonld = [
    breadcrumbLd(ctx, crumbItems),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.description,
      datePublished: g.published,
      dateModified: g.updated,
      inLanguage: g.uk ? 'en-GB' : 'en-US',
      author: { '@type': 'Organization', name: 'Endless Math Sheets', url: `${ctx.site.url}/about/` },
      publisher: { '@type': 'Organization', name: 'Endless Math Sheets', url: `${ctx.site.url}/` },
      mainEntityOfPage: ctx.site.url + path,
      image: `${ctx.site.url}/og.png`,
    },
  ];
  return page(ctx, {
    title: g.metaTitle || g.title,
    description: g.description,
    path,
    main,
    jsonld,
    lang: g.uk ? 'en-GB' : 'en',
    paper: quick?.maker ? quick.paper : g.uk ? 'a4' : 'letter',
    ogType: 'article', // guides are articles: enables Pinterest article rich Pins
    ...(quick?.maker ? { scripts: quick.scripts, bodyClass: 'has-maker' } : {}),
  });
}

export function guidesHubPage(ctx) {
  const path = '/guides/';
  const crumbItems = [['/', 'Home'], [path, 'Guides']];
  const us = ctx.guides.filter((g) => !g.uk);
  const uk = ctx.guides.filter((g) => g.uk);
  const main = `<main id="main" class="wrap hub">
${crumbs(ctx, crumbItems)}
<header class="hub-head"><h1>Math Teaching Guides</h1><p class="lede">Clear, step-by-step explanations of the methods on our worksheets. Each guide has worked examples, the mistakes students make most often, a suggested teaching order and links to matching practice sheets.</p><p class="count">${ctx.guides.length} guides · written for teachers, tutors and parents</p></header>
<section class="ws-group"><h2>Guides by topic</h2><ul class="guide-list">${us.map((g) => guideCard(ctx, g)).join('')}</ul></section>
${uk.length ? `<section class="ws-group"><h2>UK and Australia</h2><ul class="guide-list">${uk.map((g) => guideCard(ctx, g)).join('')}</ul></section>` : ''}
<div class="hub-guide"><article class="prose"><h2>How these guides are written</h2>
<p>Every guide explains one method the way it is usually taught in US classrooms (and, for the UK guides, in schools in England), from the first concrete idea to the written method. Worked examples are drawn by the same code that checks our worksheet answer keys, so every carried digit, regrouped number and long division step is correct.</p>
<p>Each guide ends with the worksheets that practice that skill, in the order we suggest using them. If you spot a mistake or want a guide on another topic, write to <a href="mailto:${esc(ctx.site.contactEmail)}">${esc(ctx.site.contactEmail)}</a>.</p></article></div>
</main>`;
  return page(ctx, {
    title: 'Math Teaching Guides: Step-by-Step Methods With Worked Examples',
    description: `${ctx.guides.length} free teaching guides for elementary math: regrouping, multiplication facts, long division, fractions, decimals, telling time and more, with worked examples.`,
    path,
    main,
    jsonld: [breadcrumbLd(ctx, crumbItems)],
  });
}

// ---------- free PDF packs ----------
// A short link to each pack that lists this page in linkFrom.
function packPromo(ctx, path, section = false) {
  const html = PACKS.filter((p) => (p.linkFrom || []).includes(path))
    .map((p) => `<p class="pack-promo"><a href="${ctx.link(`/${p.slug}/`)}">${esc(p.title)} Packets</a> ${esc(p.promo)}</p>`)
    .join('');
  return html && section ? `<section class="wrap home-sec">${html}</section>` : html;
}

const ordinal = (g) => (g === 1 ? '1st' : g === 2 ? '2nd' : g === 3 ? '3rd' : `${g}th`);

export function packPage(ctx, pack, packDays) {
  const L = ctx.link;
  const path = `/${pack.slug}/`;
  const crumbItems = [['/', 'Home'], [path, pack.title]];
  const grades = pack.grades.map((g) => ({ g, days: packDays(pack, g, ctx.worksheets) }));
  const pages = (days) => 2 + days.length * 2;
  const items = grades.map(({ g, days }) => {
    const file = pack.file(g.grade);
    const review = days.filter((d) => d.review).length;
    return `<li class="pack" id="grade-${g.grade}"><img src="${L(`/packs/${file}.jpg`)}" width="300" height="399" loading="lazy" alt="Cover of the ${esc(ordinal(g.grade))} grade pack, listing its ${days.length} days">
<div class="pack-body"><h2>${esc(ordinal(g.grade))} grade</h2><p class="pack-meta">${pages(days)} pages · PDF, US Letter · Days 1–${review} are review</p><p>${esc(g.note)}</p>
<p class="pack-get"><a class="btn btn-primary" href="${L(`/packs/${file}.pdf`)}" download>Download the ${esc(ordinal(g.grade))} grade PDF</a></p>
<h3 class="pack-days-h">The ${days.length} days</h3><ol class="pack-days">${days.map((d) => `<li><a href="${L(`/${d.ws.slug}/`)}">${esc(d.name)}</a></li>`).join('')}</ol></div></li>`;
  }).join('');
  const main = `<main id="main" class="wrap hub">
${crumbs(ctx, crumbItems)}
<header class="hub-head"><h1>${esc(pack.title)} Packets</h1><p class="lede">One worksheet a day for ${grades[0].days.length} days, for grades ${grades[0].g.grade} to ${grades[grades.length - 1].g.grade}. The first days review skills first taught in earlier grades; the rest practice skills from the child's own grade. Answer keys are at the back of each packet.</p>
<p class="count">Free PDF downloads · no sign-up or email needed</p>
<p class="pack-jump">Jump to: ${grades.map(({ g }) => `<a href="#grade-${g.grade}">${esc(ordinal(g.grade))} grade</a>`).join('')}</p></header>
<ul class="pack-list">${items}</ul>
<div class="hub-guide"><article class="prose"><h2>About these packets</h2>
<p>Each day is one of our worksheet makers at a fixed set of problems, so the packet stays the same every time you download it. The second page of each packet is for grown-ups: it lists every day's skill, the Common Core standard it practices, and where its answer key is.</p>
<p>If a day is too easy or too hard, open that skill from the list above. Its page makes new sheets with answer keys, with settings you can change.</p>
<p>Every problem comes from the same generators as the rest of the site, and every answer was checked by automated tests. You are welcome to print and copy the packets for your own students or children. Please share a link to this page rather than the files.</p></article></div>
</main>`;
  return page(ctx, {
    title: `${pack.title} Packets: Free Printable PDFs, Grades ${grades[0].g.grade}–${grades[grades.length - 1].g.grade}`,
    description: `Free printable winter break math packets for grades ${grades[0].g.grade}–${grades[grades.length - 1].g.grade}: one worksheet a day for ${grades[0].days.length} days, with answer keys. PDF download, no sign-up.`,
    path,
    main,
    jsonld: [breadcrumbLd(ctx, crumbItems)],
  });
}