# License notice — ARIA role taxonomy slice

The `roles.json` in this directory carries ARIA role metadata (abstract flag and
superclass chain per role) taken from the W3C WAI-ARIA 1.2 specification's role
definitions:

- Source of the role data: <https://www.w3.org/TR/wai-aria-1.2/#role_definitions>

The data model and the extraction pipeline correspond to the `aria-query` package
by A11yance, which the pack follows for role metadata shape and provenance
tracking:

- Upstream: <https://github.com/A11yance/aria-query>
- Pinned commit: `c151dafa6ab17143479e5aeaa0826a3d657cc5be`
- Upstream licence: Apache License 2.0 — <https://www.apache.org/licenses/LICENSE-2.0>

## Apache License 2.0, summary of terms that apply to this asset

Copyright for the upstream package is held by its authors. This asset is
redistributed under Apache-2.0; the full licence text is available at the URL
above and in the upstream repository's `LICENSE` file. Under Apache-2.0 you may
use, reproduce and redistribute this file, including in commercial work, subject
to its conditions (retain notices, state changes, do not use marks to imply
endorsement).

The pack records this notice so the repository never claims to be MIT-only
(SPEC §7, "Ship": asset.json + notice + hash + lock entry). Changes made during
extraction: role set reduced to the ten concrete widget roles the a11y checks
reason about; description prose dropped; structure wrapped in a provenance
object.
