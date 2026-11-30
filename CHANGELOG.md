# Changelog

All notable changes to GoPixel SEO Studio are documented here.

The project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses the plugin version in `src/utils/wpPlugin/mainPlugin.ts`. Versions **4.0.4** and **4.0.6** were never published; there are no sections for them.

## [4.0.12]

### Added

- 13 more Schema.org types (Report, ScholarlyArticle, ProductGroup, ItemList, Store, Hotel, ImageObject, CreativeWorkSeries, EducationalOrganization, Festival, SportsEvent, MusicEvent, TouristAttraction), for 48 types in total.
- A **Custom** schema type that outputs raw JSON-LD entered for the post, for any Schema.org type outside the catalog. Invalid JSON falls back to `Article` and is discarded on save.
- A GoPixel SEO section in the **Elementor** page settings (score, title, description, focus keyword, canonical, robots, schema type, custom JSON-LD) synced to the shared post meta.
- A floating GoPixel SEO panel in the **Divi, SeedProd, Beaver Builder and Bricks Builder** editors with the same fields and AJAX saving.
- The Gutenberg sidebar and the classic metabox now list every supported schema type and show a custom JSON-LD box for the Custom type.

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

Version 4.0.8 is a public beta. It is not production-ready, has no rollback guarantee, and can affect indexing, redirects or stored data. Test on staging with a verified backup. See the [README](README.md#beta-limitations) for the current known gaps.
