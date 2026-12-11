# Changelog

All notable changes to GoPixel SEO Studio are documented here, one line per release.

The `== Changelog ==` section in the plugin readme (`src/utils/wpPlugin/readmeText.ts`) stays the
source of truth for the WordPress.org listing. This file is the short history a reader can scan.
The plugin version lives in `src/utils/wpPlugin/mainPlugin.ts`. Versions **4.0.4** and **4.0.6**
were never published.

## Release history

| Version | Date | Change |
| --- | --- | --- |
| 4.3.5 | 2026-12-11 | The Pro checks use `is_pro()` (the `gopixel_seo_is_pro` filter) instead of `class_exists()`, so an unlicensed Pro add-on no longer hides the "needs Pro" notice or restores a `PodcastSeries` feed address. |
| 4.3.4 | 2026-12-11 | A `PodcastSeries` publishes its `webFeed` only while the Pro Podcast module is switched on, and dismissing the one-time notice leaves a clean URL. |
| 4.3.3 | 2026-12-11 | Audit fixes: the Get Pro link appears without the add-on, `PodcastSeries` keeps `webFeed` only while the Pro Podcast module runs, the include list drops the twelve Pro files, the `%acf(field)%` hint and leftover token are gone, and a one-time notice lists the modules that now need the Pro add-on. |
| 4.3.2 | 2026-12-10 | The trial-site link is removed from the plugin screen, the download modal, the readme and the README. |
| 4.3.1 | 2026-12-10 | Open Graph filters, a correct `og:url` on pages without a permalink, and the `gopixel_seo_sitemap_post_types` filter for add-ons. |
| 4.2.0 | 2026-12-09 | The `gopixel_seo_modules` and `gopixel_seo_module_defaults` filters and `is_pro()`, so a separate Pro add-on registers its modules in the same Modules screen. No module changed and no setting moved. |
| 4.1.9 | 2026-12-09 | Instant Indexing covers custom post types and WooCommerce products: the publish hooks now register on `init` at priority 99, after other plugins register their post types. |
| 4.1.8 | 2026-12-09 | A nofollow auto link keeps one `rel` attribute, a multi-line Table of Contents heading is found, IndexNow skips a site that discourages search engines, and the 404 log link is escaped. |
| 4.1.7 | 2026-12-09 | The Instant Indexing screen reports the real result, a self-redirect is refused, the posts page and paged titles are correct, queued IndexNow events are cleared, and FactCheck and ImageObject fall back to a valid WebPage. |
| 4.1.6 | 2026-12-09 | Safe Rank Math import, unique Table of Contents anchors, Instant Indexing moved to WP-Cron, a cached sitemap ID list, home and archive titles, and Recipe falling back to WebPage. |
| 4.1.5 | 2026-12-09 | Security release: a password-protected post no longer leaks its text, the admin-bar score needs `edit_post`, redirect sources keep their path, and schema types without required fields fall back to WebPage. |
| 4.1.4 | 2026-12-09 | Uncapped sitemaps with correct `lastmod`, real variable replacement in social and schema tags, no invented schema data, percent-encoded redirect paths, and Instant Indexing off by default. |
| 4.1.3 | 2026-12-07 | WordPress Plugin Check reports 0 errors and 0 warnings; request data is unslashed and sanitized, bootstrap globals renamed, and the Rank Math importer uses `add_metadata()`. |
| 4.1.2 | 2026-12-07 | GA4 loads as a registered script, plugin-owned queries are prepared, escaped output carries stated `phpcs:ignore` lines, and the readme captions all six screenshots. |
| 4.1.0 | 2026-12-06 | First stable release of the 4.1 line, with the WordPress.org review pass over escaping and identifiers. |
| 4.1.0-rc.5 | — | The upgrade notice matches its own changelog section; the TasteWP links drop the referral code. |
| 4.1.0-rc.4 | — | Directory compliance: five tags, documented external services, one contributor, FAQ and Upgrade Notice sections, and "delete all data" limited to this plugin's options. |
| 4.1.0-rc.3 | — | The Elementor panel reads the shared SEO meta each time it loads, so it no longer writes a stale title or description back over the post meta. |
| 4.1.0-rc.2 | — | Block editor saves keep the SEO fields, and coexistence mode stops duplicate head tags while Rank Math, Yoast, All in One SEO, SEOPress or Slim SEO is active. |
| 4.1.0-rc.1 | — | A change to the competing SEO plugin flushes the rewrite rules, so the sitemap URL follows the surviving plugin. |
| 4.0.15 | — | Credentials move to a non-autoloaded option, the AI and IndexNow endpoints are rate limited, and IndexNow works on a subdirectory install. |
| 4.0.14 | — | Public beta. A `451` redirect imported from Rank Math, Yoast or All in One SEO keeps its status, and the docs list 27 modules, not 28. |

## Release status

4.2.0 is the current release. WordPress Plugin Check on the packaged ZIP, run on WordPress 7.2,
reports 0 errors and 0 warnings. As with any SEO plugin, install the update on a staging copy
first and keep a verified restorable backup, then review redirects, robots directives, schema and
sitemap output before you enable a module on a live site. There is no support SLA.
