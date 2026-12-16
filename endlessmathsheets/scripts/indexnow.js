// Tells IndexNow search engines (Bing and others share submissions) which pages changed.
//   node scripts/indexnow.js            pages changed since they were last sent (after a deploy)
//   node scripts/indexnow.js --all      every page in lastmod.json (one-off)
//   node scripts/indexnow.js --dry-run  print what would be sent
// Protocol: https://www.indexnow.org/documentation — the key file /<key>.txt must
// already be live, so run this after the deploy that published it.
// indexnow-sent.json (committed) remembers the content hash last sent for each page,
// so deploying several times a day does not resend unchanged pages.
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../site.config.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SENT = join(ROOT, 'indexnow-sent.json');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX = 10000; // URLs per request, per the protocol

const readJson = async (f, fallback) => {
  try {
    return JSON.parse(await readFile(f, 'utf8'));
  } catch {
    return fallback;
  }
};

// Pages whose current content hash has not been sent yet, and pages sent before that are
// no longer built (folded into another page, now a redirect), sent once as 'gone'.
export async function changedUrls({ all = false } = {}) {
  const manifest = await readJson(join(ROOT, 'lastmod.json'), {});
  const sent = all ? {} : await readJson(SENT, {});
  const changed = Object.entries(manifest)
    .filter(([p, v]) => sent[p] !== v.h)
    .map(([p, v]) => ({ path: p, hash: v.h, url: site.url + p }));
  const gone = Object.keys(sent)
    .filter((p) => !manifest[p] && sent[p] !== 'gone')
    .map((p) => ({ path: p, hash: 'gone', url: site.url + p }));
  return [...changed, ...gone];
}

export async function submit(pages, { dryRun = false } = {}) {
  if (!site.indexNowKey) return { skipped: 'no indexNowKey in site.config.js' };
  if (!pages.length) return { sent: 0 };
  const batch = pages.slice(0, MAX);
  const body = {
    host: new URL(site.url).host,
    key: site.indexNowKey,
    keyLocation: `${site.url}/${site.indexNowKey}.txt`,
    urlList: batch.map((p) => p.url),
  };
  if (dryRun) return { dryRun: true, sent: batch.length, left: pages.length - batch.length, sample: body.urlList.slice(0, 5) };
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  // 200 = accepted, 202 = accepted while the key is being checked.
  const ok = res.status === 200 || res.status === 202;
  if (ok) {
    const sent = await readJson(SENT, {});
    for (const p of batch) sent[p.path] = p.hash;
    await writeFile(SENT, `${JSON.stringify(sent, null, 0).replace(/,"/g, ',\n"')}\n`);
  }
  return { sent: batch.length, left: pages.length - batch.length, status: res.status, ok, detail: ok ? '' : (await res.text()).slice(0, 300) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const pages = await changedUrls({ all: args.includes('--all') });
  const r = await submit(pages, { dryRun: args.includes('--dry-run') });
  console.log('indexnow', JSON.stringify(r));
  if (r.ok === false) process.exitCode = 1;
}
