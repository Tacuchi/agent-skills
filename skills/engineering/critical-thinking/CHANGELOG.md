# critical-thinking changelog

## [2.0.0] — 2026-12-02

- The `description` drops the pointer to a "minimal solutions" rule that the `coding-standards` skill does not have, adds the trigger "before stating that something exists, does not exist or is unsupported", and names the new check. The text a host matches to activate it changes, so this is a major version.
- New check "Refute a change": attack what a change promises with concrete inputs, trace its consumers, and run the failing input before reporting. It moved here from the `reviewing-code` skill.
- The output section ends with a worked pre-mortem example.

## [1.1.0] — 2026-11-14

- Falsification checks existence claims at the source: a tool error is not evidence of absence, and an old blocker is measured again before it is believed.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention critical-thinking and generalized: only the mention of the prose skill changed to its new name and became optional.
