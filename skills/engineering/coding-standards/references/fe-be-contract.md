# FE-BE contract

Read when one change touches both a frontend client and a backend endpoint.

Verb/DTO contract, generic. The concrete envelope shapes are organization-specific: follow your organization's API envelope convention, if it has one.

- **R1 — Unified sparse DTO**: the same `<Feature>SaveRequest` DTO for create + edit, all fields nullable. `null` = "do not touch".
- **R2 — PATCH for edit**: partial `PATCH` in BE, `http.patch()` in FE. POST only for create. PUT only when a full replace is justified.
- **R3 — FE sends only changes**: the payload is the diff between the form value and the original entity.
- **R4 — No fallbacks that hide errors**: stated in `SKILL.md` (FE-BE integration), because it must hold even when this file is not read.
- **R5 — BE validation with groups**: distinguish create-only rules vs edit when sharing a DTO (e.g. `OnCreate` validation groups).
