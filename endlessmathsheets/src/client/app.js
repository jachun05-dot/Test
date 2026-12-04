// Worksheet maker in the browser. The page ships with a pre-rendered sheet;
// this script regenerates it when the visitor changes an option.
import { makeWorksheet } from './engine/index.js';
import { randomSeed, seedToCode, codeToSeed } from './engine/rng.js';
import { PAPERS } from './engine/render.js';
import { BACKGROUNDS } from './engine/backgrounds.js';

const $ = (sel, root = document) => root.querySelector(sel);
const FORMAT_CODES = { vertical: 'v', horizontal: 'h', longdiv: 'l', clock: 'c' };
const FORMAT_FROM_CODE = Object.fromEntries(Object.entries(FORMAT_CODES).map(([k, v]) => [v, k]));

// The page ships the Background menu with "None" only, so the same 16 border names are not
// part of every page's text. The choices are added here, grouped by season as before.
function fillBackgrounds(form) {
  const sel = form && form.elements.bg;
  if (!sel || sel.options.length > 1) return;
  const uk = sel.dataset.uk === '1';
  for (const season of [...new Set(Object.values(BACKGROUNDS).map((b) => b.season))]) {
    const group = document.createElement('optgroup');
    group.label = season;
    for (const [id, b] of Object.entries(BACKGROUNDS)) {
      if (b.season !== season) continue;
      group.append(new Option(uk ? b.label.replace(/\bcolor\b/g, 'colour') : b.label, id));
    }
    sel.append(group);
  }
}

// "Two versions" is added here, not in the page HTML, so the page text stays the same.
// It goes after "Name and date line", with a note shown when the versions must share problems.
function addVersionsBox(form) {
  if (!form || form.elements.versions) return null;
  const checks = form.querySelector('.field.checks');
  if (!checks) return null;
  const label = document.createElement('label');
  label.className = 'check';
  label.innerHTML = '<input type="checkbox" name="versions" id="o-versions"><span>Two versions (A and B) with different problems</span>';
  checks.append(label);
  const note = document.createElement('p');
  note.className = 'ver-note';
  note.hidden = true;
  checks.append(note);
  return note;
}

function readJson(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  try {
    return JSON.parse(el.textContent);
  } catch {
    return null;
  }
}

function setPageSize(paper) {
  const style = document.getElementById('page-size');
  if (style) style.textContent = `@page{size:${(PAPERS[paper] || PAPERS.letter).css};margin:0.5in}`;
}

// Printing. The dialog opens after the click has painted, so the button
// responds at once. Desktop Chromium browsers print a copy of the sheets from a
// hidden frame: the page itself never switches to its print layout, which the
// browser would otherwise record as a large layout shift. Phones and other
// browsers print the page itself with the print CSS.
function printSheets(sheets) {
  const viaFrame = Boolean(navigator.userAgentData && !navigator.userAgentData.mobile);
  const go = () => {
    if (!viaFrame) {
      window.print();
      return;
    }
    for (const old of document.querySelectorAll('iframe.print-frame')) old.remove();
    const frame = document.createElement('iframe');
    frame.className = 'print-frame';
    frame.title = 'Print';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:900px;height:700px;border:0;';
    document.body.appendChild(frame);
    const head = [...document.querySelectorAll('link[rel="stylesheet"], style#page-size')].map((n) => n.outerHTML).join('');
    const doc = frame.contentDocument;
    doc.open();
    doc.write(
      `<!doctype html><html lang="${document.documentElement.lang}"><head><meta charset="utf-8"><base href="${location.href}">${head}</head>` +
        `<body class="print-body"><div class="sheets" data-paper="${sheets.dataset.paper}" data-view="sheet" data-print-key="${sheets.dataset.printKey}">${sheets.innerHTML}</div></body></html>`,
    );
    doc.close();
    const win = frame.contentWindow;
    const loaded = new Promise((resolve) => {
      const check = () => (doc.readyState === 'complete' ? resolve() : setTimeout(check, 30));
      check();
    });
    loaded
      .then(() => (doc.fonts ? doc.fonts.ready : null))
      // border pictures in the frame must be decoded, or they can print blank
      .then(() => Promise.all([...doc.images].map((i) => (i.decode ? i.decode().catch(() => {}) : null))))
      .then(() => {
        win.addEventListener('afterprint', () => setTimeout(() => frame.remove(), 0), { once: true });
        win.focus();
        win.print();
      })
      .catch(() => window.print());
  };
  // A border prints from its full-size picture: wait for it (at most 10 s).
  const ready = Promise.race([bordersReady, new Promise((r) => setTimeout(r, 10000))]);
  requestAnimationFrame(() => setTimeout(() => ready.then(go, go), 0));
}

// A page border first shows its small copy (quick on a slow phone connection), then
// the full picture replaces it once downloaded and decoded.
let bordersReady = Promise.resolve();
function upgradeBorders(root) {
  const imgs = [...root.querySelectorAll('img.sh-bg[data-full]')];
  bordersReady = Promise.all(
    imgs.map(
      (img) =>
        new Promise((done) => {
          // Start the full download only after the small copy is in, so the two
          // do not share a slow connection.
          const start = () => {
            const full = new Image();
            full.onload = () => {
              if (!img.isConnected) return done();
              img.src = full.src;
              img.removeAttribute('data-full');
              (img.decode ? img.decode() : Promise.resolve()).then(done, done);
            };
            full.onerror = () => done();
            full.src = img.dataset.full;
          };
          if (img.complete) start();
          else {
            img.addEventListener('load', start, { once: true });
            img.addEventListener('error', start, { once: true });
          }
        }),
    ),
  );
}

function initMaker(root, cfg) {
  const sheets = $('#sheets', root);
  const form = $('#opts', root);
  fillBackgrounds(form);
  const verNote = addVersionsBox(form);
  const codeEl = $('#sheet-code', root);
  const status = $('#status', root);

  const state = {
    seed: cfg.seed,
    count: cfg.count,
    format: cfg.format,
    title: '',
    key: true,
    name: true,
    paper: cfg.paper || 'letter',
    bg: '',
    versions: 1,
    params: {},
  };

  // Restore from the URL (?s=CODE&n=20&f=v ...)
  const q = new URLSearchParams(location.search);
  const hadQuery = [...q.keys()].length > 0;
  if (q.has('s')) {
    const s = codeToSeed(q.get('s'));
    if (s !== null) state.seed = s;
  }
  if (q.has('n') && cfg.counts.includes(Number(q.get('n')))) state.count = Number(q.get('n'));
  if (q.has('f') && Object.hasOwn(FORMAT_FROM_CODE, q.get('f'))) state.format = FORMAT_FROM_CODE[q.get('f')];
  if (q.has('t')) state.title = q.get('t').slice(0, 60);
  if (q.get('k') === '0') state.key = false;
  if (q.get('nm') === '0') state.name = false;
  if (q.get('p') === 'a4' || q.get('p') === 'letter') state.paper = q.get('p');
  // Own keys only: ?bg=constructor must not match an inherited property.
  if (Object.hasOwn(BACKGROUNDS, q.get('bg') || '')) state.bg = q.get('bg');
  if (q.get('v') === '2' && verNote) state.versions = 2;
  for (const c of cfg.controls) {
    if (!q.has(c.id)) continue;
    const allowed = c.options.map(([v]) => String(v));
    if (c.type === 'chips') {
      const vals = q.get(c.id).split(',').filter((v) => allowed.includes(v)).map(Number);
      if (vals.length) state.params[c.id] = vals;
    } else if (allowed.includes(q.get(c.id))) {
      const opt = c.options.find(([v]) => String(v) === q.get(c.id))[0];
      state.params[c.id] = opt;
    }
  }

  function syncForm() {
    form.elements.count.value = String(state.count);
    if (form.elements.format) {
      for (const r of form.querySelectorAll('input[name="format"]')) r.checked = r.value === state.format;
    }
    form.elements.title.value = state.title || cfg.sheet;
    form.elements.key.checked = state.key;
    form.elements.name.checked = state.name;
    form.elements.paper.value = state.paper;
    if (form.elements.bg) form.elements.bg.value = state.bg;
    if (form.elements.versions) form.elements.versions.checked = state.versions === 2;
    for (const c of cfg.controls) {
      const v = state.params[c.id] ?? cfg.params[c.id];
      if (c.type === 'chips') {
        const set = new Set((v || []).map(String));
        for (const box of form.querySelectorAll(`input[name="${c.id}"]`)) box.checked = set.has(box.value);
      } else if (form.elements[c.id]) form.elements[c.id].value = String(v);
    }
  }

  function readForm(changed) {
    state.count = Number(form.elements.count.value);
    const fmt = form.querySelector('input[name="format"]:checked');
    if (fmt) state.format = fmt.value;
    const t = form.elements.title.value.trim();
    state.title = t && t !== cfg.sheet ? t : '';
    state.key = form.elements.key.checked;
    state.name = form.elements.name.checked;
    state.paper = form.elements.paper.value;
    state.bg = form.elements.bg && Object.hasOwn(BACKGROUNDS, form.elements.bg.value) ? form.elements.bg.value : '';
    state.versions = form.elements.versions && form.elements.versions.checked ? 2 : 1;
    for (const c of cfg.controls) {
      if (c.type === 'chips') {
        const boxes = [...form.querySelectorAll(`input[name="${c.id}"]`)];
        let vals = boxes.filter((b) => b.checked).map((b) => Number(b.value));
        if (!vals.length && changed && changed.name === c.id) {
          changed.checked = true; // keep at least one
          vals = [Number(changed.value)];
        }
        state.params[c.id] = vals;
      } else {
        const raw = form.elements[c.id].value;
        state.params[c.id] = c.options.find(([v]) => String(v) === raw)[0];
      }
    }
  }

  function writeUrl() {
    const p = new URLSearchParams();
    p.set('s', seedToCode(state.seed));
    if (state.count !== cfg.count) p.set('n', String(state.count));
    if (state.format !== cfg.format) p.set('f', FORMAT_CODES[state.format]);
    if (state.title) p.set('t', state.title);
    if (!state.key) p.set('k', '0');
    if (!state.name) p.set('nm', '0');
    if (state.paper !== (cfg.paper || 'letter')) p.set('p', state.paper);
    if (state.bg) p.set('bg', state.bg);
    if (state.versions === 2) p.set('v', '2');
    for (const c of cfg.controls) {
      const v = state.params[c.id];
      if (v === undefined) continue;
      const def = cfg.params[c.id];
      const same = Array.isArray(v) ? JSON.stringify(v) === JSON.stringify(def) : v === def;
      if (!same) p.set(c.id, Array.isArray(v) ? v.join(',') : String(v));
    }
    try {
      history.replaceState(null, '', `${location.pathname}?${p.toString()}`);
    } catch {
      /* some embedded viewers block history changes */
    }
  }

  function render() {
    const { html, shared } = makeWorksheet(cfg, state);
    sheets.innerHTML = html;
    if (verNote) {
      verNote.hidden = !shared;
      verNote.textContent = shared
        ? `These settings allow only a few different problems, so ${shared} of the ${state.count} problems on version B also appear on version A.`
        : '';
    }
    upgradeBorders(sheets);
    sheets.dataset.paper = state.paper;
    sheets.dataset.printKey = state.key ? '1' : '0';
    codeEl.textContent = seedToCode(state.seed);
    setPageSize(state.paper);
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    readForm(e.target);
    render();
    writeUrl();
  });
  let typing;
  form.elements.title.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      readForm();
      render();
      writeUrl();
    }, 250);
  });

  $('#btn-new', root).addEventListener('click', () => {
    state.seed = randomSeed();
    render();
    writeUrl();
  });
  const printBtn = $('#btn-print', root);
  if (printBtn) printBtn.addEventListener('click', () => printSheets(sheets));

  for (const b of root.querySelectorAll('.seg [data-view]')) {
    b.addEventListener('click', () => {
      sheets.dataset.view = b.dataset.view;
      for (const o of root.querySelectorAll('.seg [data-view]')) o.setAttribute('aria-pressed', String(o === b));
    });
  }

  $('#btn-link', root).addEventListener('click', async () => {
    writeUrl();
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Link copied';
    } catch {
      status.textContent = location.href;
    }
    setTimeout(() => {
      status.textContent = '';
    }, 4000);
  });

  syncForm();
  if (hadQuery) render();

  // On a hub or guide, CSS shows phones only the top of the sheet (no layout shift);
  // this button opens the rest. Printing always prints the whole sheet.
  const more = $('.peek-btn', root);
  if (more) {
    more.addEventListener('click', () => {
      $('.stage', root).classList.add('is-open');
      more.remove();
    });
  }
}

function initDemo(box, cfg) {
  const sheets = $('#demo-sheets', box);
  $('#demo-new', box).addEventListener('click', () => {
    const { html } = makeWorksheet(cfg, { seed: randomSeed(), count: 20, format: 'vertical', params: {} });
    sheets.innerHTML = html.slice(0, html.indexOf('<section class="sheet is-key">'));
  });
}

const maker = document.getElementById('maker');
const cfg = readJson('ws-config');
if (maker && cfg) initMaker(maker, cfg);

const demo = document.querySelector('[data-demo]');
const demoCfg = readJson('demo-config');
if (demo && demoCfg) initDemo(demo, demoCfg);
