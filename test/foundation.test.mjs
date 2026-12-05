import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { validateManifest } from '@soundbase/plugin-contract';

test('the SDK validates the PROMAX ATLAS manifest for network devices', async () => {
  const manifest = JSON.parse(await readFile(new URL('../soundbase-plugin.json', import.meta.url), 'utf8'));
  const { ok, errors } = validateManifest(manifest);

  assert.ok(ok, JSON.stringify(errors));
  assert.equal(manifest.name, 'PROMAX ATLAS');
  assert.equal(manifest.products[0].deviceTypeId, 'plugin:atlas-plugin/atlas-ng');
  assert.equal(manifest.products[0].model.displayName, 'PROMAX ATLAS');
  assert.ok(manifest.deviceConfigFields.some(({ id, required }) => id === 'host' && required));
  const { light, dark } = manifest.products[0].manufacturer.logo;
  assert.notEqual(light, dark);
  for (const logo of [light, dark]) {
    const svg = await readFile(new URL(`../${logo}`, import.meta.url), 'utf8');
    assert.match(svg, /^<svg\b/);
  }
});

