# Changelog

All notable changes to GoPixel SEO Studio are documented here.

The project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses the plugin version in `src/utils/wpPlugin/mainPlugin.ts`. Versions **4.0.4** and **4.0.6** were never published; there are no sections for them.

## [4.1.0] — 2026-12-06

### Changed

- First stable release of the 4.1 line; the `-rc` suffix is gone. No functional change since 4.1.0-rc.3.
- WordPress.org review pass over the generated PHP: admin, settings and editor screens now escape their output with `esc_html_e()`, `esc_attr_e()`, `esc_url()` and `esc_attr()` instead of raw `_e()` and unescaped echoes, with translator comments wherever a string carries a placeholder. Every file still passes `php -l` on PHP 7.4 and PHP 8.4.
- Form and query handling: identifiers are printed through `absint()`/`esc_attr()`, GA4, Webmaster Tools and sitemap URLs through `esc_url()`, `parse_url` calls moved to `wp_parse_url`, and sitemap/feed timestamps use `gmdate()`.
- Plugin readme: refreshed short description, a screenshots section, and the 4.1.0 changelog and upgrade notice.

## [4.1.0-rc.3] — Release candidate

### Fixed

- The Elementor page settings panel opened on a stale copy of the GoPixel SEO fields. Elementor stores its own copy in `_elementor_page_settings`, which is never updated when the title or description is changed from the GoPixel dashboard or the block editor: the panel rendered the old values, and publishing the page wrote them back over the newer post meta. `GoPixel_Elementor` now filters `elementor/editor/localize_settings` and replaces every `gopixel_*` value in the localized document configuration with its `_gopixel_*` post meta value (empty meta falls back to the control default). Nothing is written to the database on load, and a save leaves both stores in agreement.

## [4.1.0-rc.2] — Release candidate

### Fixed

- Saving from the block editor sidebar now keeps the SEO title, meta description, focus keyword and the Advanced, Schema and Social fields. The classic metabox is no longer registered for post types that use the block editor, because the editor posts that form back with its page-load values and overwrote what the sidebar had just saved.

## [4.1.0-rc.1] — Release candidate

### Added

- Coexistence mode: when Rank Math SEO, Yoast SEO, All in One SEO, SEOPress or Slim SEO is active, GoPixel stops printing its own title, meta description, canonical, robots, Open Graph, Twitter and schema tags and its sitemaps, so the site never carries duplicate head tags. Redirects, analytics, IndexNow, the metabox and the admin screens keep working, and a notice on the GoPixel screens names the plugin that owns the frontend.

### Fixed

- Turning the other SEO plugin on or off now flushes the stored rewrite rules, so `/sitemap_index.xml` follows the surviving plugin without re-saving Permalinks by hand.

## [4.0.14]

### Fixed

- A redirect with status `451 Unavailable For Legal Reasons` imported from Rank Math SEO, Yoast SEO or All in One SEO is now kept as `451` instead of being silently downgraded to `301`. The redirect engine already served `451`; only the importer's status allow-list disagreed.
- The plugin header no longer advertises 28 modules. The registry, the dashboard, the readme and the docs all list 27.

### Changed

- Verified against the declared platform floor: every PHP file passes `php -l` under PHP 7.4.33, and all admin screens, the virtual `robots.txt`, the RSS feed, and the 301/410/451 redirect paths were exercised on a real WordPress 6.1 install running PHP 7.4 with an empty `debug.log`.

## [4.0.13]

### Added

- RSS Feed Optimizer module: attribution before and after every feed entry with `%site%`, `%url%`, `%link%`, `%title%`, `%author%` and `%year%` tokens, plus optional stripping of images, video, audio, figures and iframes from feed content.
- A dedicated robots.txt manager screen that edits the virtual `robots.txt`, shows the default rules and links to the live file.
- A CI workflow that typechecks the app and validates the plugin package: one top-level folder, `php -l` on every PHP file, and matching version strings.

### Fixed

- `robots.txt` rules no longer override "Discourage search engines from indexing this site": a private site keeps core's `Disallow: /`, and core's private and password rules survive when no custom index or follow value is saved.
- Sitemap pings go to Bing only, because Google retired its sitemap ping endpoint in 2023. TLS verification is never disabled for the ping request.
- Redirect rules match with or without a query string or trailing slash, `451` is served instead of becoming `301`, and an unknown status falls back to `301` instead of printing a `200` in a `Location` header.
- The Search Console API key is masked on the settings screen with a last-four hint and a clear action, like the Gemini key.
- The redirect table, the 404 log, the index log and the migration history are stored with autoload off.
- The robots.txt and RSS feed module descriptions no longer claim an `.htaccess` editor, and the documented module count matches the plugin.

## [4.0.12]

### Added

- 13 more Schema.org types (Report, ScholarlyArticle, ProductGroup, ItemList, Store, Hotel, ImageObject, CreativeWorkSeries, EducationalOrganization, Festival, SportsEvent, MusicEvent, TouristAttraction), for 48 types in total.
- A **Custom** schema type that outputs raw JSON-LD entered for the post, for any Schema.org type outside the catalog. Invalid JSON falls back to `Article` and is discarded on save.
- A GoPixel SEO section in the **Elementor** page settings (score, title, description, focus keyword, canonical, robots, schema type, custom JSON-LD) synced to the shared post meta.
- A floating GoPixel SEO panel in the **Divi, SeedProd, Beaver Builder and Bricks Builder** editors with the same fields and AJAX saving.
- The Gutenberg sidebar and the classic metabox now list every supported schema type and show a custom JSON-LD box for the Custom type.

## [4.0.11]

### Added

- A "try it out on your free dummy site" link (TasteWP) in the plugin description, the installation steps and the dashboard header, so the plugin can be tested on a disposable WordPress install before it goes near a real site.

## [4.0.10]

### Fixed

- WooCommerce product pages no longer carry an extra Article entity next to WooCommerce's Product schema; the WebSite, Organization and Breadcrumb entities are kept.
- Internal search results, 404s, password-protected posts and empty taxonomy archives are now noindexed through WordPress's single robots tag, and per-post robots, noarchive and nosnippet settings feed that same tag instead of printing a second one.
- LocalBusiness JSON-LD is only output on the front page or a page that embeds the Local SEO shortcode, and only when a postal address (street or city) is configured, so name/url-only markup is no longer injected on every URL.
- The author box no longer prints a hard-coded "Verified Author (E-E-A-T)" badge that the plugin cannot verify.
- `%acf(field)%` and `%title%` style variables in SEO titles and descriptions now resolve: the ACF resolver is registered on the meta-variable filter, and saving through the metabox or the block editor no longer strips the leading `%ac`.
- WooCommerce products now have their own XML sitemap, listed in the sitemap index, and out-of-stock products are skipped when "Noindex permanently out-of-stock products" is on.
- bbPress forum and topic titles no longer repeat the site name ("Topic | Site - Site").
- IndexNow submissions are validated against the site host and http(s) scheme before being sent, so unrelated URLs cannot make the batch fail.
- AMP pages keep the AMP plugin's own metadata; the option that emptied it (and broke AMP metadata) is gone.
- The Gemini API key is never printed into the settings page HTML; the field shows only the last four characters, an empty submit keeps the stored key, and removal is an explicit checkbox.

### Changed

- The Anti-Spam & CAPTCHA module was advertised in the app but never existed in the plugin, so it has been removed from the module list, the analyzer checks and the readme instead of claiming protection that is not there.

## [4.0.9]

### Fixed

- The Rank Math migration now copies title, description, canonical, robots, social and schema values into GoPixel keys instead of rewriting Rank Math's own rows. Rank Math data is never renamed or deleted, existing GoPixel values are preserved, and the import runs in batches.
- The AI meta and AI keyword endpoints now call Gemini and return its JSON, or a clear error when no API key is saved or the request fails. Hard-coded sentence templates and invented keyword volumes are gone, and the editor sidebar no longer shows made-up suggestions when the call fails.
- The video, image, news and web story sitemaps are no longer shadowed by the post sitemap route, so each of those URLs serves its own document again.
- Exactly one canonical tag is printed per page and none on search or 404 pages; home, archive and paged views now get their own canonical instead of none.

## [4.0.8] — Public beta

### Added

- One-click migration from Rank Math SEO, Yoast SEO and All in One SEO. Supported fields include post titles, descriptions, focus keywords, canonical URLs, robots directives, social tags, schema type, title separator, webmaster verification codes and exact-match redirects.
- Optional **Delete all data on uninstall** setting under General Settings. It is off by default. When enabled, uninstalling removes GoPixel options, SEO metadata, redirects, logs and reports without touching other plugins.
- Source data is copied during migration, never deleted.

## [4.0.7]

### Changed

- Fresh installs now enable only the core SEO modules: XML Sitemap, Schema, SEO Analyzer, 404 Monitor, Redirections, Image SEO, Instant Indexing, LLMs.txt, Webmaster Tools and robots.txt management.
- News, Video and Web Story sitemaps, Podcast, WooCommerce, ACF, AMP, bbPress, BuddyPress, AI Visibility, Local SEO, Table of Contents, Author Box, Smart Interlinking, Analytics and Link Counter are now opt-in.

### Fixed

- Sites still on the previous all-on default set are migrated once to the recommended set; custom module toggles are preserved.
- Inactive module cards now use a dashed border, muted icon and grey status pill so they no longer look active.

## [4.0.5]

### Fixed

- Sitemap, news, video and web-story sitemaps and `llms.txt` now answer `200` directly instead of redirecting to a trailing-slash URL first.

### Changed

- The SEO analyzer ignores shortcode tags from Divi, WPBakery, Beaver Builder and SiteOrigin, so builder attributes no longer skew word count or keyword density.

## [4.0.3]

### Changed

- Redesigned the Dashboard module cards with per-category accent colours, gradient icon tiles, hover lift and glow, and clearer active/inactive states.

## [4.0.2]

### Changed

- Webmaster verification fields now accept a pasted meta tag with either quote style, extracted by one regex instead of an 18-line parser.
- The SEO analyzer no longer credits the `[rank_math_toc]` shortcode as a table of contents.

## [4.0.1]

### Security

- Sanitized and unslashed every admin POST field before use, and normalized the admin save handlers.
- Redirection targets starting with `//` are rejected to close a protocol-relative open redirect.

### Fixed

- Settings saves now redirect back to the admin page and keep their success/error notices visible.
- Adding an invalid redirection target now reports an error instead of a false success message.

### Changed

- Editor and admin CSS/JS class names renamed from `rm-*` to `gopixel-*`.

## [4.0.0] — First modular beta

### Added

- Modular, toggleable dashboard with dynamic WordPress Admin submenus.
- AI Visibility, SEO Analyzer, Link Counter, News Sitemap, Podcast, ACF, AMP, bbPress, BuddyPress and Google Web Stories modules.
- Expanded Schema Builder to 35 Schema.org JSON-LD types.
- Image SEO, Instant Indexing, Video Sitemap, 404 Monitor and Redirections modules.

## Beta status

Version 4.0.14 is a public beta. It is not production-ready, has no rollback guarantee, and can affect indexing, redirects or stored data. Test on staging with a verified backup. See the [README](README.md#beta-limitations) for the current known gaps.
