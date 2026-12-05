#!/usr/bin/env node
// Checks a Desktop ZIP against the SoundBase Lab's release rules, then boots
// the extracted plugin and waits for the handshake, the way the installer does.
//
//   node scripts/check-release-zip.mjs release/atlas-plugin-0.1.7.zip [expected-version]

import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ASSET_MAX_BYTES = 250 * 1024 * 1024;
const BOOT_TIMEOUT_MS = 20_000;
const HANDSHAKE = 'SB_PLUGIN_READY ';

const [zipPath, expectedVersion] = process.argv.slice(2);
if (!zipPath) {
  console.error('usage: check-release-zip.mjs <zip> [expected-version]');
  process.exit(2);
}
const fail = (message) => {
  console.error(`check-release-zip: ${message}`);
  process.exit(1);
};
const capture = (cmd, args) => {
  const result = spawnSync(cmd, args, { encoding: 'utf8' });
  if (result.status !== 0) fail(`${cmd} ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
};

const bytes = statSync(zipPath).size;
if (bytes > ASSET_MAX_BYTES) fail(`the ZIP is ${bytes} bytes; the Lab caps a release asset at 250 MB`);

const entries = capture('unzip', ['-Z1', zipPath]).split('\n').filter(Boolean);
const roots = new Set(entries.map((entry) => entry.split('/')[0]));
if (roots.size !== 1) fail(`the ZIP must have one top-level folder, found: ${[...roots].join(', ')}`);
const [root] = roots;
const stray = entries.find((entry) => entry.includes('..'));
if (stray) fail(`unexpected ZIP entry: ${stray}`);
for (const file of ['soundbase-plugin.json', 'LICENSE', 'main.js', 'package.json']) {
  if (!entries.includes(`${root}/${file}`)) fail(`the ZIP has no ${file} at its root`);
}
if (!entries.some((entry) => entry.startsWith(`${root}/node_modules/@soundbase/plugin-shell/`))) {
  fail('the ZIP does not include its runtime dependencies');
}

const manifest = JSON.parse(capture('unzip', ['-p', zipPath, `${root}/soundbase-plugin.json`]));
if (!manifest.license) fail('the manifest declares no license');
if (!manifest.platforms?.length) fail('the manifest declares no platforms');
if (expectedVersion && manifest.version !== expectedVersion) {
  fail(`the manifest version is ${manifest.version}, but the tag is v${expectedVersion}`);
}

const extracted = mkdtempSync(join(tmpdir(), 'atlas-release-'));
try {
  capture('unzip', ['-q', zipPath, '-d', extracted]);
  const child = spawn(process.execPath, ['main.js'], {
    cwd: join(extracted, root),
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const booted = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), BOOT_TIMEOUT_MS);
    let buffered = '';
    child.stdout.on('data', (chunk) => {
      buffered += chunk;
      if (buffered.split('\n').some((line) => line.startsWith(HANDSHAKE))) {
        clearTimeout(timer);
        resolve(true);
      }
    });
    child.on('exit', () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
  child.kill();
  if (!booted) fail(`the extracted plugin printed no ${HANDSHAKE.trim()} line within ${BOOT_TIMEOUT_MS / 1000}s`);
} finally {
  rmSync(extracted, { recursive: true, force: true });
}

console.log(
  `${zipPath}: ${manifest.id} ${manifest.version}, ${entries.length} entries, ` +
    `${(bytes / 1024 / 1024).toFixed(1)} MB, boots and handshakes`,
);
