# releasing-android-apps 2.0.0

Version 2.0.0 rewrites the `description` in fewer words, so hosts match it differently: that is why it is a major version. It also adds Google Play's 16 KB memory page-size verification for native `.so` code, expands target API guidance across new apps, updates, and form factors, and adds pre-flight checks for Play Billing Library v8+, Account deletion (in-app path plus web URL), and the 2027 EEA/UK Trader status deadlines and display changes. It also corrects store graphic alpha-channel and 2.3x aspect-ratio rules in `references/store-material.md`, narrows `scripts/check-listing.py` defaults so legitimate "download" copy is not blocked, hardens `scripts/emulator-ui.sh` error handling and argument validation, moves the Media3 Android 16 media-card note to `references/device-testing.md`, and makes shell wording host-neutral.

Includes four reference guides (`references/signing-and-build.md`, `references/store-material.md`, `references/play-console.md`, `references/device-testing.md`) and two helper scripts (`scripts/check-listing.py` and `scripts/emulator-ui.sh`). It needs no other skill; any skill it mentions is optional.

Acquire the whole `releasing-android-apps` directory (including `references/` and `scripts/`) from `Tacuchi/agent-skills` once the ref `skill/releasing-android-apps/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
