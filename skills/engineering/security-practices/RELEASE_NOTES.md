# security-practices 2.0.0

Finds and flags secrets and personal data in code, git history, logs and config, and reviews a repository before it is made public. It also flags permissive CORS with credentials, unparametrized SQL and unvalidated external input. Other skills are optional.

Version 2.0.0 changes the description, which is a breaking change for routing. Non-production credentials now count as secrets: a committed UAT credential is a finding, not an allowed value. The public-repository review runs a maintained secret scanner first when one is installed and covers pull requests, release assets and the wiki. The bundled Python 3 scanner adds GitLab, npm and Stripe tokens and skips placeholder values. New log rules keep authentication bodies and HTTP client wiretaps out of logs.

Acquire the whole `security-practices` directory once the ref `skill/security-practices/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
