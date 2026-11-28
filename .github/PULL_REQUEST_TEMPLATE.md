## What changed

<!-- One or two sentences. Explain the user-visible reason, not a file list. -->

## Why

<!-- Link the issue or describe the problem this solves. -->

Fixes #

## How to test

<!-- Exact steps a reviewer can follow on a disposable WordPress install or in the Studio app. -->

1.
2.
3.

## Verification

<!-- Report what you actually ran. Do not check boxes you did not verify. -->

- [ ] `bun run lint`
- [ ] `bun run build`
- [ ] Generated a fresh plugin ZIP from the Studio
- [ ] `php -l` clean on generated PHP files
- [ ] Activated and exercised the changed module on WordPress 6.x
- [ ] Confirmed disabled modules add no menus or frontend output
- [ ] Tested a non-administrator role for capability checks
- [ ] Re-saved permalinks and checked affected routes

## Release notes

- [ ] Plugin version bumped in all five files (if this changes the ZIP)
- [ ] `CHANGELOG.md` and the generated plugin readme updated
- [ ] README or beta limitations updated for changed behavior
- [ ] No `.env`, API keys, customer data or personal information included

## Scope

- [ ] The change is focused and does not include unrelated refactors or dependency churn
- [ ] Generated PHP was edited in `src/utils/wpPlugin/*.ts`, not in the packaged ZIP
- [ ] The contribution is compatible with GPL-2.0-or-later
