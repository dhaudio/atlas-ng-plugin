# Changelog

## 0.1.9

- Show the whole band when it is wider than the ATLAS can sweep at once. An ATLAS NG cuts any span above 250 MHz to 250 MHz around the same center and still answers OK, so a 470–900 MHz band was drawn only from 560 to 810 MHz, in Fast and in High resolution. The plugin now learns that limit and reads wider bands in segments of at most that width, in both modes. Fast mode stays selected and the device status gives the segment count.
- README in Spanish, laid out like the other dhaudio plugins, with network setup for a direct cable and the errors seen in the field.
- Release workflow like the other dhaudio plugins: publish from a tag or from **Run workflow** with a version bump, with GitHub's generated notes. A `notes` run rewrites the notes of an existing Release.
- CI tests on Node 22 and 24. Add `npm run bump`, `CLAUDE.md`, and `.gitattributes`.

## 0.1.8

- Set the frequency band as center frequency and span (`SPAN_CFS`). An ATLAS NG acknowledged start/stop (`SPAN_SSF`) writes but kept its old span or moved the band elsewhere, so Live Scan failed with "The ATLAS did not confirm the frequency band change".
- When the ATLAS does not apply a band, the error now gives the requested and reported frequencies.
- Remove a test that only exercised its own simulator fixture.
- Attach the Desktop ZIP to releases created on GitHub.

## 0.1.7

- Publish from [dhaudio/atlas-ng-plugin](https://github.com/dhaudio/atlas-ng-plugin) for the SoundBase Lab, with PROMAX and dhaudio as maintainers.
- Add the PROMAX proprietary `LICENSE` and declare it in the manifest. The Desktop ZIP includes it.
- Add GitHub Actions to test every push and to publish a GitHub Release with the Desktop ZIP for each `v*` tag.

- Reuse a TCP connection during Live Scan and publish changed traces without a fixed polling delay in Fast mode.
- Offer the instrument's antenna and cable compensation profiles when available at 75 Ω.
- Add firmware 4.5.6 to the validated list and declare SoundBase Desktop targets, repository, and maintainer in the manifest.

- Expanded the README into a user guide for installation, Live Scan, troubleshooting, security, and support.
- Added a maintainer guide covering the project layout, tests, and packaging.
- Move the plugin's branding assets to `images/`.
- Organize the source into instrument communication and SoundBase integration.
- Remove the standalone `identify` and `trace` commands and their diagnostic-only code.

## 0.1.6

- Automatically reconnect after a short network interruption during Live Scan. Verify the instrument serial number and recover the sweep band before publishing a fresh trace.
- Show a reconnecting notice while the last trace is stale. Stop retrying when Live Scan stops or the retry window expires.

## 0.1.5

- Keep the SoundBase band selected in Fast mode and restore it after a sustained change on the instrument while Live Scan is running.
- Show the segment count, effective width, and estimated sweep time in High resolution mode.

## 0.1.4

- Build the Desktop ZIP from the runtime dependency graph in a temporary directory.
- Ship the runtime entry point, compiled modules, manifest, logos, and runtime dependencies. Keep diagnostics, tests, and simulator fixtures in the source checkout.

## 0.1.3

- Log a warning when an instrument reports firmware outside the validation list. The list starts with 4.5.4, and other reported versions can still connect.

## 0.1.2

- Use English for the interface, errors, command-line help, and documentation.
- Add light and dark PROMAX logos for SoundBase device cards.

## 0.1.1

- Rename the plugin to **PROMAX ATLAS**.
- Identify instruments by their ATLAS family, with a model-name fallback for firmware that omits the family field. Apply the identity check in discovery and manual setup.

## 0.1.0

- Add Live Scan for the PROMAX ATLAS NG over TCP, with manual setup and discovery from a configured address list.
- Add Fast and High resolution sweep modes, band readback, and manual attenuation controls.
- Add instrument identification and spectrum diagnostics, read-only RF profile lookup, and a local Desktop ZIP.
