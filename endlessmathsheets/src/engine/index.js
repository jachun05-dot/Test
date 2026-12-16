import { makeRng, seedToCode } from './rng.js';
import { GENERATORS } from './generators.js';
import { renderSheets } from './render.js';

export function formatsFor(cfg) {
  const gen = GENERATORS[cfg.gen];
  return cfg.formats || gen.formats;
}

export function instructionFor(cfg, params) {
  if (typeof cfg.instr === 'string') return cfg.instr;
  return cfg.instr.values[params[cfg.instr.by]] || cfg.instr.values.default;
}

// cfg: the page's worksheet definition. state: what the visitor picked.
// With state.versions === 2 the result is two versions (A and B) of the same rules;
// otherwise one sheet, exactly as before.
export function makeWorksheet(cfg, state) {
  if (state.versions === 2) return makeVersions(cfg, state);
  const params = { ...cfg.params, ...(state.params || {}) };
  const problems = GENERATORS[cfg.gen].generate(makeRng(state.seed), params, state.count);
  return { ...renderFor(cfg, state, problems), problems };
}

// Version B's seed comes from the sheet code, so one code rebuilds both versions.
// It never equals the code's own seed.
export function versionSeed(seed) {
  const s = (Math.imul((seed ^ 0x5bd1e995) >>> 0, 0x2c1b3c6d) >>> 0) % 2176782336;
  return s === seed ? (s + 1) % 2176782336 : s;
}

// What a problem is, for swapping it with another of the same kind
// (a mixed sheet keeps its share of each operation).
const kindKey = (p) => `${p.type}|${p.op || ''}|${p.mode || ''}|${p.rmode ? 'r' : ''}`;

// Problems for version B: the same rules as A, none of A's problems. A problem B
// shares with A is swapped for a new one of the same kind from further draws. When the
// rules allow fewer different problems than the two sheets need, the rest stay shared
// and `shared` counts them.
export function otherVersion(gen, params, count, seed, avoid) {
  const used = new Set(avoid);
  const first = gen.generate(makeRng(versionSeed(seed)), params, count);
  const out = first.map((p) => {
    if (used.has(p.key)) return null;
    used.add(p.key);
    return p;
  });
  let next = versionSeed(seed);
  for (let round = 0; round < 40 && out.includes(null); round++) {
    next = versionSeed(next);
    for (const p of gen.generate(makeRng(next), params, count)) {
      if (used.has(p.key)) continue;
      const i = out.findIndex((x, j) => x === null && kindKey(first[j]) === kindKey(p));
      if (i < 0) continue;
      out[i] = p;
      used.add(p.key);
    }
  }
  const problems = out.map((p, j) => p || first[j]);
  const inA = new Set(avoid);
  const shared = problems.filter((p) => inA.has(p.key)).length;
  return { problems, shared };
}

// Both versions in print order: A's pages, B's pages, then A's key and B's key, so the
// student copies come off the printer together and each key stays with its letter.
function makeVersions(cfg, state) {
  const params = { ...cfg.params, ...(state.params || {}) };
  const gen = GENERATORS[cfg.gen];
  const a = gen.generate(makeRng(state.seed), params, state.count);
  const { problems: b, shared } = otherVersion(gen, params, state.count, state.seed, a.map((p) => p.key));
  const ra = renderFor(cfg, state, a, 'A');
  const rb = renderFor(cfg, state, b, 'B');
  const html = ra.defs + ra.sheetsHtml + rb.sheetsHtml + ra.keysHtml + rb.keysHtml;
  return { html, plan: ra.plan, pages: ra.pages + rb.pages, problems: a, versions: [a, b], shared };
}

function renderFor(cfg, state, problems, version) {
  const params = { ...cfg.params, ...(state.params || {}) };
  const formats = formatsFor(cfg);
  const format = formats.includes(state.format) ? state.format : cfg.format || formats[0];
  // A page that also offers a 50- or 100-problem drill lays those counts out as a drill.
  const drill = cfg.drill && state.count >= cfg.drill.from && cfg.drill[format];
  const layout = drill || (cfg.layout && cfg.layout[format]) || {};
  return renderSheets(problems, {
    version,
    format,
    title: state.title || cfg.sheet,
    instructions: instructionFor(cfg, params),
    showName: state.name !== false,
    paper: state.paper || cfg.paper || 'letter',
    theme: cfg.theme,
    bg: state.bg,
    uk: cfg.locale === 'uk',
    code: seedToCode(state.seed),
    site: cfg.site,
    cols: layout.cols,
    rows: layout.rows,
  });
}
