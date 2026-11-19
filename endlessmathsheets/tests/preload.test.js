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
  for (const f of readdirSync(join(ROOT, 'src/engine'))) {
    assert.ok(html.includes(`<link rel="modulepreload" href="/assets/js/engine/${f}">`), `${f} not preloaded`);
  }
});
