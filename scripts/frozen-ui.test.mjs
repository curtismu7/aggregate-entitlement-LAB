import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// The conversion source is immutable. Package pins, not a moving shared main, are
// the checksum oracle; TopMenu #913 is carried in its pin, not patched in this lab.
test('CI compares the shared stylesheet to the frozen snapshot, not a moving branch', () => {
  const ci = read('.github/workflows/ci.yml');
  assert.match(ci, /da1b968c1eb3b4824cc2a685fb261a6a5669a052\/shared\/standalone-ui\.css/);
  assert.doesNotMatch(ci, /STANDALONE_UI_CANONICAL_URL=.*\/main\//);
  assert.doesNotMatch(ci, /AI-DEMO-Standalone\/(865|868|874|887|888|893|902|918)\b/);
});

test('vendored pins carry the frozen package hashes and #913 TopMenu exception', () => {
  const top = read('web/src/top-menu/top-menu.sha256');
  assert.match(top, /^f06137b92845741333e8777ef3087db3134e51855cacbfa77adfb701c682be65  TopMenu\.jsx$/m);
  const runs = read('web/src/run-observability/run-observability.sha256');
  assert.match(runs, /^fef47ebc0119cddddfbfaae91c3d321bfb5156a8278e7db9c78e9cc35bd84921  web\/src\/run-observability\/run-observability\.css$/m);
  const floating = read('web/src/floating-dialog/floating-dialog.sha256');
  const gateway = read('web/src/gateway-trace/gateway-trace.sha256');
  assert.match(floating, /FloatingDialog\.jsx/);
  assert.match(gateway, /gateway-trace\.css/);
  assert.match(gateway, /62c497b4b00cf5fd44687429bc266049d2cee96eba90384583a1d15304d68f9a  \.\.\/\.\.\/\.\.\/server\/src\/gatewayTrace\.js/);
});

// Every checksum file must describe the bytes in this lab, not just a copied
// upstream pin. These formats and relative paths are package-authored.
test('every carried package checksum verifies against its actual lab file', () => {
  const groups = [
    ['web/src/top-menu/top-menu.sha256', 'web/src/top-menu'],
    ['web/src/mode-modal/mode-modal.sha256', 'web/src/mode-modal'],
    ['web/src/floating-dialog/floating-dialog.sha256', 'web/src/floating-dialog'],
    ['web/src/gateway-trace/gateway-trace.sha256', 'web/src/gateway-trace'],
    ['web/src/components/JsonPane.sha256', 'web/src/components'],
    ['web/src/components/JsonPane.css.sha256', 'web/src/components'],
    ['web/src/components/VerifyMark.sha256', 'web/src/components'],
    ['web/src/components/VerifyMark.css.sha256', 'web/src/components'],
    ['web/src/run-observability/run-observability.sha256', '.'],
  ];
  let count = 0;
  for (const [pin, base] of groups) {
    for (const line of read(pin).split('\n')) {
      const match = /^([0-9a-f]{64})  (.+)$/.exec(line);
      if (!match) continue;
      const sourceEntry = match[2].startsWith('shared/');
      const file = sourceEntry
        ? path.resolve(root, base, match[2].split('/').at(-1))
        : path.resolve(root, base, match[2]);
      assert.equal(
        crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
        match[1],
        `${path.relative(root, pin)}: ${match[2]}`,
      );
      count += 1;
    }
  }
  assert.equal(count, 22);
  assert.equal(
    crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'web/src/standalone-ui.css'))).digest('hex'),
    read('scripts/standalone-ui.sha256').trim(),
  );
  assert.equal(read('web/src/run-observability/run-observability.css').split('\n')[85], '.ro-chain-missing { color: var(--muted); font-style: italic; }');
});
