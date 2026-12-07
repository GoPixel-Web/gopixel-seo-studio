# Contributing to GoPixel SEO Studio

Thanks for helping improve GoPixel SEO Studio. This is a volunteer-maintained project, so careful testing and honest bug reports are as valuable as code.

By contributing, you agree that your contribution is licensed under **GPL-2.0-or-later**, the same license as the project.

## Before you start

- For a bug, open an issue with reproduction steps and the environment details requested in the issue template.
- For a large feature or a breaking change, open an issue first so the approach can be discussed.
- Do not report security vulnerabilities in a public issue. Follow [SECURITY.md](SECURITY.md).

## Development setup

Requirements:

- Node.js 20+ or Bun 1.2+
- PHP 7.4+ for linting generated plugin files
- A disposable WordPress 6.0+ install for integration testing

```bash
git clone https://github.com/GoPixel-Web/gopixel-seo-studio.git
cd gopixel-seo-studio
bun install
cp .env.example .env
bun run dev
```

The Studio app runs at <http://localhost:3000>. The Gemini key is optional; without it, AI-assisted features are disabled and the rest of the app still works.

Useful commands:

```bash
bun run lint     # tsc --noEmit
bun run build    # Vite build + bundled server
bun run start    # serve the built app
```

## The one rule that matters most

**Generated PHP lives only in the template strings under `src/utils/wpPlugin/*.ts`.**

Do not unzip `gopixel-seo-studio.zip`, edit the PHP, and re-zip it. The next Studio build overwrites those edits. Change the TypeScript template, rebuild the package, and test the generated output.

Because the PHP is embedded in TypeScript template literals:

- Escape literal backticks as `` \` ``.
- Escape `${` when it must appear literally in generated output.
- Keep PHP compatible with **PHP 7.4** — no PHP 8-only syntax, nullsafe operator, named arguments or `match`.
- Keep WordPress APIs compatible with **WordPress 6.0**.
- Escape output (`esc_html`, `esc_attr`, `esc_url`, `esc_js`) and sanitize input.
- Verify nonces and capabilities on every admin action.
- Never interpolate unsanitized request data into SQL. Use `$wpdb->prepare()`.

## Versioning

Every plugin ZIP build must carry a new patch version. Never ship two different builds with the same version: WordPress will not offer an update, and two packages become indistinguishable.

Update **all five files / six locations** in one pass:

| File | What to change |
| --- | --- |
| `src/utils/wpPlugin/mainPlugin.ts` | `* Version:` header and `GOPIXEL_SEO_VERSION` |
| `src/utils/wpPlugin/readmeText.ts` | `Stable tag:` and a new changelog section |
| `src/utils/wordpressPluginFiles.ts` | `v...` in the main plugin description |
| `src/components/WordPressPluginDownloadModal.tsx` | Two version labels |
| `src/components/WordPressRankMathSettings.tsx` | `WordPress Plugin v...` label |

Then confirm the old version is gone:

```bash
grep -rn '4.0.8' src/ --include='*.ts' --include='*.tsx'
```

The only acceptable matches are historical changelog entries for that version. Update [`CHANGELOG.md`](CHANGELOG.md) and the generated plugin readme at the same time.

## Testing a plugin change

There is no automated PHP test suite yet. Manual verification is required and should be described in the pull request.

1. Run `bun run lint` and `bun run build`.
2. Generate a fresh ZIP from the Studio's **Download Plugin (.zip)** button.
3. Unzip it into a disposable WordPress install with `WP_DEBUG` and `WP_DEBUG_LOG` enabled.
4. Activate the plugin and check `wp-content/debug.log` for notices, warnings and deprecations.
5. Run `php -l` on every generated PHP file. The package should be clean.
6. Exercise the changed module in wp-admin and on the front end.
7. Disable the module and confirm its admin pages, hooks and frontend output disappear.
8. Test with a non-administrator role to confirm capability checks.
9. Re-save **Settings → Permalinks** and verify any routes the module registers.
10. For migration changes, import from a disposable copy of Rank Math, Yoast or AIOSEO data and inspect the imported values.

Do not test unreleased code on a production site. Do not include a real API key, customer content or personal data in a fixture, screenshot or log.

## Pull requests

Keep a pull request focused. A useful PR includes:

- The problem and the user-visible effect.
- The approach and any trade-offs.
- The exact verification performed, including WordPress/PHP versions.
- Screenshots only when the change is visual, with private data removed.
- Documentation and changelog updates when behavior changes.
- Confirmation that the change is GPL-compatible.

Avoid drive-by refactors, dependency upgrades and formatting churn in a bug-fix PR. If a change affects the documented limitations or a feature, update the README as part of the same PR.

## Commit messages

Write a short imperative subject that explains why the change was made, for example:

```text
Fix sitemap routes returning a redirect before 200
```

Add a body when the reason is not obvious. Group related changes; do not mix a release bump with an unrelated feature.

## Code style

- TypeScript and React follow the existing formatting in `src/`.
- Keep components and helpers close to where they are used.
- Prefer the existing UI patterns and CSS classes over a new design system.
- Do not add a dependency for something the platform or an existing package already does.
- Keep generated PHP readable: it is code people will inspect inside the ZIP.

## Questions

Open a discussion or an issue at <https://github.com/GoPixel-Web/gopixel-seo-studio/issues>. For product or company questions, see <https://gopixel.in>.
