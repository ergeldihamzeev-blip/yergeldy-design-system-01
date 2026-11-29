# Verification — 2026-11-29

- 18 automated tests cover source recipe IDs, invalid variants, controls, labels, plain-text safety, form values, radio exclusivity, rating, 232 local icon assets, multi-select, icon buttons and expandable menus.
- TypeScript declarations compile; JavaScript syntax checks pass.
- Chromium integration checks exercise combobox keyboard selection, rating arrow keys, switch toggling, submission and nested navigation.
- Example layouts at 1280px and 375px have no horizontal overflow or JavaScript errors.
- axe-core audit of the example reports zero violations (including color contrast). This is not a universal accessibility certification of every possible consumer screen.
- Runtime dependency audit reports zero vulnerabilities; runtime has no external JS dependencies.
- Source PDFs and browser renders were inspected. Exhaustive per-state pixel equality is not established; see COVERAGE.md for specific differences.
- No original .fig/PDF was modified. No GitHub/npm publication was performed.

Reproduce with npm ci, npm run check and npm run test:browser. The latter writes screenshots and accessibility-audit.json into docs/.
