#!/usr/bin/env node
// Prints a version's changelog section as GitHub release notes.
//   node scripts/release-notes.mjs 0.1.8

import { readFileSync } from 'node:fs';

const version = process.argv[2];
if (!version) {
  console.error('usage: release-notes.mjs <version>');
  process.exit(2);
}
const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
const sections = changelog.split(/^## /m).slice(1);
const section = sections.find((text) => text.split('\n', 1)[0].trim() === version);
if (!section) {
  console.error(`CHANGELOG.md has no "## ${version}" section.`);
  process.exit(1);
}
const body = section.slice(section.indexOf('\n') + 1).trim();
const repository = 'https://github.com/dhaudio/atlas-ng-plugin';
console.log(`${body}

Install from the SoundBase Lab, or download \`atlas-plugin-${version}.zip\` below. See the [README](${repository}#readme) for setup.`);
