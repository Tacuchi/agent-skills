# technical-writing changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten in 402 characters: it no longer claims decision records, and it states that interface copy and the shape of a commit are out of scope. The pointers to other skills stay in the body. A changed description is a major version.
- Decision records follow the repository's own format; the `project-docs` skill, when available, owns the format for architecture documentation. Without one, a short record with `Decision` and `Why` remains. The `ADR-NNN` / `DEC-NNN` numbering is gone: it contradicted the numbered decision files of `project-docs`.
- The audience lexicon applies to readers outside engineering, and its example is shorter than the sentence it replaces: it was longer and broke the rules of this skill.
- New rule 7: active voice, present tense, "you" in instructions.
- The "what + why on one line" rule names its exception: decision records keep two labeled lines.

## [1.1.0] — 2026-11-14

- New rule: after cutting, read the whole text again, not the diff; old changelog entries stay as written.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention writing and generalized: the Spanish-first house style was removed, and the word lists and examples were translated to English.
