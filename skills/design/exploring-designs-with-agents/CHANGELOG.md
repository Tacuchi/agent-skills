# exploring-designs-with-agents changelog

## [2.0.0] — 2026-12-02

- Narrowed `description` and scope to parallel logo, brand mark, and app icon explorations (removing the untooled app-screens stub and replacing the prior UI-specification cross-reference with a generic design-skill negative-scope clause). Changing `description` is a major version.
- Scoped inlined SVG IDs per rendered slot in `assets/comparator.html` (`scopeSvgIds`) so gradients, masks, and clip paths no longer collide across theme and size previews.
- Hid the optional `Themed icon (mono)` box when `<id>-mono.svg` is absent and made comparator theme accents configurable via optional `theme` fields in `rounds.json`.
- Clarified `contract.md` precedence over logo craft skills and distinguished Android adaptive `108x108` safe-zone geometry from web-only square marks.
- Added per-workspace comparator log/PID and stop command, a runnable headless Chrome screenshot command, and verified Inkscape text-to-path CLI flags alongside the `fontkit` fallback.

## [1.0.0] — 2026-11-20

- First standalone release: parallel visual design exploration workflow covering shared briefs, a `manifest.json` and CSS-variable SVG delivery contract, converging rounds, a local loopback HTML comparator with star selection, production-kit handoff to the winning agent, app screen comparisons with two design tools, and verified traps.
- Bundles `references/brief-template.md`, `references/delivery-contract.md`, `assets/comparator.html`, and `assets/rounds.example.json`.
