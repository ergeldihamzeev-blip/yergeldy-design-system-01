# Third-party resources

Reviewed 2026-11-29. The owner states the design system was created from scratch. Imported-library identifiers in the file do not by themselves establish another UI kit's ownership. This package does not claim an independent legal audit of the owner's provenance.

- **Feather Icons**, copyright Cole Bemis, MIT. Exact source-library network shapes and overridden check/square/circle geometry are exported from the provided .fig. License: licenses/Feather.txt. Upstream: https://github.com/feathericons/feather/blob/main/LICENSE
- **Phosphor Icons**, copyright Phosphor Icons, MIT. Source-library shapes and overridden rating star are exported from the provided .fig. License: licenses/Phosphor.txt. Upstream: https://github.com/phosphor-icons/core/blob/main/LICENSE
- **Inter Variable**, copyright The Inter Project Authors, SIL Open Font License 1.1. Unmodified official WOFF2 is bundled in src/fonts/. License: licenses/Inter.txt. Upstream: https://github.com/rsms/inter

The original source icon names establish the attributed families. Upstream release identity for every Figma icon is not recorded in the export. Preserve notices when distributing artwork. The owner's code/design is not automatically covered by those MIT licenses.

No third-party runtime JavaScript is required. Development dependencies and transitive license identifiers are recorded in package-lock.json. Binary decoding is performed locally; original exports and parser output with private edit history are not included.
