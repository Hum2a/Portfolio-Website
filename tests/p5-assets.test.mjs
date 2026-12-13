import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { find } from '@hum2a/persona5-assets';
import { MAX_BYTES, SELECTION } from '../scripts/p5-selection.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('p5 selection is a small curated art set with valid manifest ids', () => {
  assert.ok(SELECTION.length >= 10 && SELECTION.length <= 20);
  const slots = new Set();
  for (const pick of SELECTION) {
    assert.ok(pick.slot, 'slot required');
    assert.ok(!slots.has(pick.slot), `duplicate slot ${pick.slot}`);
    slots.add(pick.slot);
    const entry = find(pick.assetId);
    assert.ok(entry, `missing manifest id ${pick.assetId}`);
    assert.equal(entry.type, 'art');
    assert.ok(entry.bytes <= MAX_BYTES, `${pick.slot} exceeds 25 MiB`);
    assert.ok(pick.maxEdge > 0);
  }
});

test('assets:p5 skips cleanly without P5_ASSETS_KEY and writes a null index', () => {
  const env = { ...process.env };
  delete env.P5_ASSETS_KEY;
  const result = spawnSync(process.execPath, ['scripts/p5-assets.mjs'], {
    cwd: root,
    env,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /P5_ASSETS_KEY not set/);
  const indexPath = join(root, 'src/easter/p5AssetIndex.generated.ts');
  assert.ok(existsSync(indexPath));
  const source = readFileSync(indexPath, 'utf8');
  assert.match(source, /P5_ART_AVAILABLE/);
  assert.match(source, /'ui\.ptLogo': null/);
  assert.doesNotMatch(source, /'\/p5\//);
});
