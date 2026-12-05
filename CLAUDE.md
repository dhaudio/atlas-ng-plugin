# Working on this plugin with Claude

Context for Claude Code and any other coding agent working in this repository.

## This plugin: PROMAX ATLAS

A spectrum-analyzer plugin for the PROMAX ATLAS NG. The ATLAS has a remote
control interface (**IP CTRL**) that takes JSON commands over TCP, port 2222
by default: a JSON array followed by CRLF, answered with
`[{"result": 0, "param": {...}}]`. A non-zero `result` is a refusal.

- `src/atlas/protocol.ts` sends commands and maps socket errors to
  `AtlasConnectionError`. One command at a time per connection.
- `src/atlas/identify.ts` checks `EQUIPMENT` (PROMAX, ATLAS family) and reads
  the firmware from `RELEASE`.
- `src/atlas/spectrum.ts` selects Spectrum Analyzer mode and dBm, sets the
  band, and reads traces. **Set the band with `SPAN_CFS` (center and span),
  never `SPAN_SSF` (start and stop)**: an ATLAS NG answers `result: 0` to a
  `SPAN_SSF` write but keeps the old span or moves the band elsewhere. Read
  the band back with `SPECTRUM`, which reports both forms.
- `src/atlas/segmented.ts` plans High resolution sweeps (up to 8 segments).
- `src/soundbase/soundbase-adapter.ts` is the SoundBase adapter: discovery,
  controls, sweep sessions, reconnection (checks the serial number before
  writing to a device that came back).
- `main.js` wires the compiled adapter into `@soundbase/plugin-shell`.
- `test/fixtures/mock-atlas.mjs` is a TCP mock of the instrument, including
  the `SPAN_SSF` behaviour above. Keep it faithful to real replies: a test that
  passes against a mock that the real ATLAS does not match proves nothing.

## Verifying a change

```sh
npm test                 # protocol, identification, spectrum, segments
npm run smoke            # boots through the real shell against the mock ATLAS
npm run package:desktop  # builds release/atlas-plugin-<version>.zip
npm run check:release -- release/atlas-plugin-<version>.zip   # Lab rules + boot
```

If a change touches discovery, startup or the manifest, run the smoke check:
a plugin that never handshakes is invisible to SoundBase.

Against a real instrument, from a terminal:

```sh
printf '[{"get":{"EQUIPMENT":null}}]\r\n' | nc -w 3 <ip> 2222
printf '[{"get":{"SPECTRUM":null}}]\r\n' | nc -w 3 <ip> 2222
```

## Releases

`.github/workflows/release.yml` publishes from a `v*` tag, from **Run
workflow** with a `bump`, or attaches the ZIP to a Release made by hand. Notes
are GitHub's generated notes; titles are the tag. `npm run bump <x.y.z>` moves
the version in `soundbase-plugin.json`, `package.json` and `package-lock.json`
together. See [DEVELOPMENT.md](DEVELOPMENT.md).

## Invariants

- **Never read a device address from machine-local state.** It arrives in
  `device.config`.
- **Never write to an ATLAS whose serial number changed** after a reconnect.
- **Clamp, do not reject**, out-of-range settings, and echo what the
  instrument actually applied.
- **The code is PROMAX's** (see [LICENSE](LICENSE)). Keep changes reviewable
  and note in [CHANGELOG.md](CHANGELOG.md) what changed and why.
