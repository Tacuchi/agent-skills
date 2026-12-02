# releasing-android-apps changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten in 564 characters: it keeps the words a person types (Google Play, Play Console, AAB, closed testing, production access, store listing, data safety) and drops the full list of declarations and the pointer to another skill, which stays in the body. A changed description is a major version.
- Added Google Play's 16 KB memory page-size check for native `.so` libraries (blocking updates starting February 1, 2027) and expanded `targetSdk` guidance to cover both new apps and updates across form factors.
- Added pre-flight checks for Play Billing Library v8+ (PBL 7 deadline passed August 31 / November 1, 2026), Google Play's Account deletion requirements (in-app path plus web URL), and EEA/UK Trader status deadlines (February 1, 2027) and marketplace display changes (March 1, 2027).
- Corrected store graphic requirements in `references/store-material.md` against Play Console Help (32-bit PNG with alpha for the 512x512 icon, 24-bit no-alpha for feature graphic and screenshots, max 2.3x aspect ratio for phone screenshots, and 4+ 1080px+ 9:16/16:9 screenshots for recommendations).
- Narrowed `scripts/check-listing.py` default forbidden patterns so ordinary "download" copy passes while media-ripping phrasing is still caught.
- Hardened `scripts/emulator-ui.sh` to surface real `android layout` errors instead of crashing with a Python JSON traceback, validated `tap` index arguments, documented the `android` CLI prerequisite, moved the Media3 Android 16 media-card note out of `SKILL.md`, made non-interactive shell phrasing host-neutral, and added optional pointers to automated Play Policy and R8 analysis tools.

## [1.0.0] — 2026-11-20

- First standalone version covering the end-to-end path from an Android repository to Google Play closed testing and production access: account verification, external upload signing, R8 release validation with a throwaway key, privacy policy hosting, store listing material, Play Console declarations, internal and closed testing, and emulator plus real-device checks.
- Includes `references/signing-and-build.md`, `references/store-material.md`, `references/play-console.md`, and `references/device-testing.md`.
- Includes `scripts/check-listing.py` for store listing length limits and forbidden terms, and `scripts/emulator-ui.sh` for emulator UI inspection, tapping, and screenshots.
