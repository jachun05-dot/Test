// Every engine module the maker loads is preloaded, so a new module is not forgotten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = join(ROOT, 'dist/addition/2-digit-with-regrouping/index.html');

test('worksheet pages preload every engine module', { skip: !existsSync(page) && 'run npm run build first' }, () => {
  const html = readFileSync(page, 'utf8');
  const v = html.match(/app\.js\?v=([0-9a-f]+)/)[1];
  for (const f of readdirSync(join(ROOT, 'src/engine'))) {
    assert.ok(html.includes(`<link rel="modulepreload" href="/assets/js/engine/${f}?v=${v}">`), `${f} not preloaded`);
  }
});

// A browser must never mix a cached old engine module with new ones: every import in the
// served app.js and engine files carries the same version as the page's preload links.
test('engine imports carry the page version', { skip: !existsSync(page) && 'run npm run build first' }, () => {
  const v = readFileSync(page, 'utf8').match(/app\.js\?v=([0-9a-f]+)/)[1];
  const files = [join(ROOT, 'dist/assets/js/app.js'), ...readdirSync(join(ROOT, 'dist/assets/js/engine')).map((f) => join(ROOT, 'dist/assets/js/engine', f))];
  let n = 0;
  for (const file of files) {
    for (const m of readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)) {
      assert.ok(m[1].endsWith(`.js?v=${v}`), `${file}: ${m[1]}`);
      n++;
    }
  }
  assert.ok(n >= 10, 'imports found');
});
