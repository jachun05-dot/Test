// Cloudflare Worker in front of the static files:
// 1. sends www.endlessmathsheets.com to the bare domain (301), so search
//    engines see one copy of every page;
// 2. adds the security headers built by scripts/build.js to every response;
// 3. accepts CSP violation reports at /csp-report and logs them;
// 4. serves files listed in generated-overlay.js (only set by scripts/deploy-direct.js).
import HEADERS from './generated-headers.js';
import OVERLAY from './generated-overlay.js';

const decoded = new Map();
function overlayResponse(entry) {
  let body = decoded.get(entry);
  if (!body) {
    body = entry.b64 ? Uint8Array.from(atob(entry.b64), (c) => c.charCodeAt(0)) : entry.text;
    decoded.set(entry, body);
  }
  return new Response(body, { headers: { 'content-type': entry.type, 'cache-control': 'public, max-age=0, must-revalidate' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.endlessmathsheets.com') {
      url.hostname = 'endlessmathsheets.com';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/csp-report') return cspReport(request);
    const entry = (request.method === 'GET' || request.method === 'HEAD') && OVERLAY[url.pathname];
    const upstream = entry ? overlayResponse(entry) : await env.ASSETS.fetch(request);
    // The assets layer sends /division and /division/index.html to /division/ with a
    // temporary 307. The move is permanent, so tell search engines that (301).
    const response = upstream.status === 307 && upstream.headers.get('location')
      ? new Response(null, { status: 301, headers: { location: upstream.headers.get('location') } })
      : new Response(upstream.body, upstream);
    for (const [name, value] of Object.entries(HEADERS)) response.headers.set(name, value);
    return response;
  },
};

async function cspReport(request) {
  if (request.method !== 'POST') return new Response('POST only', { status: 405, headers: { allow: 'POST' } });
  // Refuse big bodies before reading them, then cap what is read (bytes, not characters).
  const LIMIT = 32768;
  if (Number(request.headers.get('content-length') || 0) > LIMIT) return new Response('Too large', { status: 413 });
  const buf = await request.arrayBuffer();
  if (buf.byteLength > LIMIT) return new Response('Too large', { status: 413 });
  const body = new TextDecoder().decode(buf);
  // Reports come from anyone: log short strings only, and drop query strings from page URLs.
  const short = (v, n = 200) => String(v || '').slice(0, n);
  try {
    const data = JSON.parse(body);
    for (const item of (Array.isArray(data) ? data : [data]).slice(0, 20)) {
      const r = (item && (item['csp-report'] || item.body)) || {};
      const blocked = short(r['blocked-uri'] || r.blockedURL);
      if (/^(chrome|moz|safari|safari-web)-extension:/.test(blocked)) continue;
      const page = short(r['document-uri'] || r.documentURL).split('?')[0];
      console.log(JSON.stringify({ csp: short(r['effective-directive'] || r.effectiveDirective || r['violated-directive'], 60), blocked, page }));
    }
  } catch {
    // not JSON: ignore
  }
  return new Response(null, { status: 204 });
}
