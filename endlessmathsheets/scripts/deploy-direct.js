// Deploys straight to Cloudflare when the Git-connected build cannot run.
//   npm run build && node scripts/deploy-direct.js [--full | --overlay] [wrangler flags...]
// Needs CLOUDFLARE_API_TOKEN (a placeholder works where a proxy adds the real
// token) and CLOUDFLARE_ACCOUNT_ID.
//
// Two ways to deploy, picked automatically:
// - full (no HTTPS proxy, e.g. a PC): a plain `wrangler deploy`, which uploads
//   every changed static file. src/generated-overlay.js stays empty.
// - overlay (behind an HTTPS proxy that blocks the asset upload, as in the cloud
//   sessions): files that changed since the live version ship inside the Worker
//   (src/generated-overlay.js), and the static-asset set is re-sent as it is
//   live, so no asset upload is needed. Pin images are left out of the overlay.
// --full or --overlay forces one way; any other flags go to wrangler.
import { execFileSync, execSync } from 'node:child_process';
import { readFile, writeFile, readdir, rm, cp } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const LIVE = join(ROOT, 'dist-live');
const OVERLAY = join(ROOT, 'src/generated-overlay.js');
const ORIGIN = 'https://endlessmathsheets.com';
// Pin images are for Pinterest uploads and are hosted elsewhere too: leave them out.
const SKIP = /^\/pins\//;
const TYPES = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const TEXT = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg']);

const argv = process.argv.slice(2);
const wranglerArgs = argv.filter((a) => a !== '--full' && a !== '--overlay');
const proxied = Boolean(process.env.HTTPS_PROXY || process.env.https_proxy);
const mode = argv.includes('--full') ? 'full' : argv.includes('--overlay') ? 'overlay' : proxied ? 'overlay' : 'full';

async function walk(dir, base = '') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = `${base}/${e.name}`;
    if (e.isDirectory()) out.push(...(await walk(join(dir, e.name), rel)));
    else out.push(rel);
  }
  return out;
}

const urlPath = (file) => (file.endsWith('/index.html') ? file.slice(0, -'index.html'.length) : file);

function fetchLive(path) {
  // curl honours the HTTPS proxy settings; status on the last line.
  const out = execFileSync('curl', ['-s', '-w', '\n%{http_code}', `${ORIGIN}${path}`], { maxBuffer: 64 << 20 });
  const cut = out.lastIndexOf(10);
  return { status: Number(out.subarray(cut + 1).toString()), body: out.subarray(0, cut) };
}

function wrangler(args) {
  // On Windows npx is a .cmd script, which Node only starts through a shell.
  // Pinned: the deploy runs with the token, so use a known version (bump deliberately).
  const all = ['--yes', 'wrangler@4.165.0', 'deploy', ...args];
  if (process.platform === 'win32') {
    // cmd.exe cannot quote these safely; deploy flags and paths never need them.
    const bad = all.find((a) => /["%^&|<>]/.test(a));
    if (bad) throw new Error(`argument not allowed on Windows: ${bad}`);
    execSync(`npx ${all.map((a) => `"${a}"`).join(' ')}`, { stdio: 'inherit', cwd: ROOT });
  }
  else execFileSync('npx', all, { stdio: 'inherit', cwd: ROOT });
}

async function full() {
  // The Worker must not carry files from an earlier overlay deploy.
  const overlay = await readFile(OVERLAY, 'utf8');
  const code = overlay.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('').trim();
  if (code !== 'export default {};') throw new Error('src/generated-overlay.js is not empty; restore it before a full deploy');
  console.log('mode: full (static assets uploaded by wrangler)');
  wrangler(wranglerArgs);
}

async function overlayDeploy() {
  const files = await walk(DIST);
  await rm(LIVE, { recursive: true, force: true });
  await cp(DIST, LIVE, { recursive: true });
  const overlay = {};
  let changed = 0;
  for (const file of files) {
    const local = await readFile(join(DIST, file));
    const live = fetchLive(urlPath(file));
    if (live.status === 200 && live.body.equals(local)) continue;
    changed++;
    // Keep the live copy (or nothing) in the asset set...
    if (live.status === 200) await writeFile(join(LIVE, file), live.body);
    else await rm(join(LIVE, file));
    // ...and serve the new file from the Worker.
    if (SKIP.test(file)) continue;
    const ext = extname(file);
    const entry = TEXT.has(ext) ? { type: `${TYPES[ext]}; charset=utf-8`, text: local.toString('utf8') } : { type: TYPES[ext] || 'application/octet-stream', b64: local.toString('base64') };
    overlay[urlPath(file)] = entry;
    if (file !== urlPath(file)) overlay[file] = entry;
  }
  console.log(`mode: overlay; ${files.length} files, ${changed} changed, ${Object.keys(overlay).length} overlay paths`);
  const original = await readFile(OVERLAY, 'utf8');
  await writeFile(OVERLAY, `// Generated by scripts/deploy-direct.js for one deploy.\nexport default ${JSON.stringify(overlay)};\n`);
  try {
    wrangler(['--assets', LIVE, ...wranglerArgs]);
  } finally {
    await writeFile(OVERLAY, original);
    await rm(LIVE, { recursive: true, force: true });
  }
}

// After a real deploy, tell IndexNow search engines which pages changed today.
// A failure here is reported but does not fail the deploy.
async function pingIndexNow() {
  if (wranglerArgs.includes('--dry-run')) return;
  try {
    const { changedUrls, submit } = await import('./indexnow.js');
    console.log('indexnow', JSON.stringify(await submit(await changedUrls())));
  } catch (e) {
    console.warn(`indexnow skipped: ${e.message}`);
  }
}

(mode === 'full' ? full() : overlayDeploy())
  .then(pingIndexNow)
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
