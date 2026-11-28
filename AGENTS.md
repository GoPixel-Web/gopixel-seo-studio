# Project instructions

## Plugin version: bump on every build

Every build of the WordPress plugin ZIP must carry a new version number — never ship two
different builds with the same version (WordPress will not offer an update, and two
`gopixel-seo-studio.zip` files become indistinguishable).

Bump the patch number (e.g. `4.0.1` -> `4.0.2`) in all of these places, in one pass:

| File | What |
| --- | --- |
| `src/utils/wpPlugin/mainPlugin.ts` | `* Version:` header line and `define('GOPIXEL_SEO_VERSION', '...')` |
| `src/utils/wpPlugin/readmeText.ts` | `Stable tag:` line, plus a new `= x.y.z =` changelog section above the previous one |
| `src/utils/wordpressPluginFiles.ts` | `v...` in the main plugin file's description |
| `src/components/WordPressPluginDownloadModal.tsx` | two `v...` labels (badge and footer line) |
| `src/components/WordPressRankMathSettings.tsx` | `WordPress Plugin v...` label |

Then confirm: `grep -rn '<old version>' src/ --include='*.ts' --include='*.tsx'` returns nothing.

Note: these strings live inside TypeScript template literals, so a literal backtick in new
readme/PHP text must be escaped as `` \` `` or the template literal ends early and the build fails.

## Building the installable ZIP

The ZIP is normally produced by the "Download Plugin (.zip)" button in the app, which runs
`downloadWordPressPluginZip()` in `src/utils/wordpressPluginFiles.ts`. To build it headlessly:

1. `bun install --frozen-lockfile` (only `jszip` is actually needed; delete `node_modules`
   afterwards if the folder should stay dependency-free).
2. Run a throwaway script that imports `WORDPRESS_PLUGIN_FILES` and mirrors the generator:
   `zip.folder('gopixel-seo-studio')`, add each file at `file.path` minus the leading
   `gopixel-seo-studio/`, then `generateAsync({ type: 'nodebuffer', compression: 'DEFLATE',
   compressionOptions: { level: 9 } })` and write it to `gopixel-seo-studio.zip`.
3. Sanity-check the archive: 37 entries under a single `gopixel-seo-studio/` folder, and
   `php -l` clean on all 33 PHP files.

## Conventions

- Generated PHP lives only in the template strings under `src/utils/wpPlugin/*.ts`; never
  hand-edit an extracted or packaged copy of the plugin.
- Plugin floor is PHP 7.4 / WordPress 6.0.
