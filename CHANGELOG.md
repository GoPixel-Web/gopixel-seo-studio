# Changelog

All notable changes to GoPixel SEO Studio are documented here.

This file covers the **v4.0.14 Beta → v4.1.9 review release** range. It mirrors the `== Changelog ==` sections the plugin generates into its own `readme.txt` (`src/utils/wpPlugin/readmeText.ts`), which stays the source of truth for the WordPress.org listing. The project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses the plugin version in `src/utils/wpPlugin/mainPlugin.ts`. Versions **4.0.4** and **4.0.6** were never published.

## [4.1.9] — 2026-12-09 — IndexNow post types

WordPress Plugin Check on the packaged ZIP, run on WordPress 7.2: **0 errors, 0 warnings**.

### Fixed

- Instant Indexing now covers custom post types and WooCommerce products. `init()` runs while the plugin file loads, before `init`, so `indexable_post_types()` returned `post`, `page` and `attachment` only. The `publish_{$post_type}` hooks now register in a separate `register_publish_hooks()` method on `init` at priority 99, after plugins and themes have registered their post types. `indexable_post_types()` is unchanged and still leaves attachments out.
- Version strings, `Stable tag`, `package.json` and the readme changelog and upgrade notice are 4.1.9.

## [4.1.8] — 2026-12-09 — Final-audit fixes

WordPress Plugin Check on the packaged ZIP, run on WordPress 7.2: **0 errors, 0 warnings**.

### Fixed

- An auto link whose rule sets both "new tab" and "nofollow" gets one `rel` attribute, `rel="noopener nofollow"`. The old code wrote two `rel` attributes, and a browser keeps only the first, so nofollow was silently dropped.
- `GoPixel_TOC` matches a heading whose text spans more than one line. Both heading patterns carry the `s` flag, so the description and the shortcode path find the same headings.
- Instant Indexing registers `publish_{$post_type}` for every public post type instead of `publish_post` and `publish_page` only, so a custom post type and a WooCommerce product are submitted. Attachments are left out.
- The 404 log redirect link is built with `esc_url()` around the `urlencode()` value.

### Changed

- `auto_submit_on_publish()` returns early when `blog_public` is off, so a staging site or a site set to discourage search engines does not send a URL to IndexNow.
- Version strings, `Stable tag`, `package.json` and the readme changelog and upgrade notice are 4.1.8.

## [4.1.7] — 2026-12-09 — Audit polish

WordPress Plugin Check on the packaged ZIP, run on WordPress 7.2: **0 errors, 0 warnings**.

### Fixed

- The manual Instant Indexing screen reports what `submit_urls()` returned instead of a fixed "submitted successfully" notice. An accepted batch says the endpoint accepted it; a failed one shows an error and points at the log and the key file.
- `add_redirect()` refuses a rule whose target path equals its own source path. A rule from `/a` to `/a` used to loop in the browser forever; it now fails with the `self` error and the admin screen explains why.
- The document title checks `is_front_page()` before `is_home()`. With a static front page, the blog posts page now uses its own page title (`Blog – Site`) instead of the site name and tagline.
- `with_page_number()` puts the saved separator before the page number, so a paged archive reads `Category – Site – Page 2` instead of `Category – Site Page 2`.
- Deactivation and uninstall call `wp_unschedule_hook( 'gopixel_indexnow_submit' )`, so no queued IndexNow submission survives a plugin stop or removal. `wp_clear_scheduled_hook()` with no arguments would leave the events that carry a URL argument.
- A `FactCheck` type is published as a valid `WebPage` with `additionalType`, because Google requires a rating and a claim on `ClaimReview` and the plugin holds neither.
- An `ImageObject` type on a post with no featured image is published as a valid `WebPage` instead of an `ImageObject` with an empty `contentUrl`.

### Changed

- The readme short description says "48 schema type presets", the same wording the description section already uses.
- Version strings, `Stable tag`, `package.json` and the readme changelog and upgrade notice are 4.1.7.

## [4.1.6] — 2026-12-09 — Second-audit fixes

WordPress Plugin Check on the packaged ZIP, run on WordPress 7.2: **0 errors, 0 warnings**.

### Fixed

- The Rank Math importer no longer calls `maybe_unserialize()` on values it reads. `get_post_meta()` already unserializes a meta value, so the schema reader uses the stored array or JSON directly. The redirect source list goes through `decode_sources()`: JSON first, then a serialized value accepted only as an array with `allowed_classes => false`, so an imported row cannot create a PHP object.
- `GoPixel_TOC` gives every heading a unique anchor. A generated ID that is already used gets a `-2`, `-3` suffix, and the TOC links use the same IDs, so two headings with the same text no longer jump to the first one. The shortcode default for `collapsible` follows the saved option instead of always `'true'`, and `collapsible="false"` removes the button.
- Instant Indexing no longer blocks the publish request. `auto_submit_on_publish()` queues one `gopixel_indexnow_submit` WP-Cron event for the URL, skips a post with `_gopixel_robots_index` set to `noindex`, and the HTTP timeout is 5 seconds. A manual submission still runs at once and reports the real result.
- The sitemap stores its post ID list, including the noindex `meta_query`, in an hour-long transient and deletes it on `save_post` and `deleted_post`, so the slow query does not run on every sitemap request.
- Home and archive views build their own document title: `<view name> <separator> <site name>`, with `Page N` when paged. The separator is the saved `title_separator`. Archive names come from the term, author or post type, not from `get_the_archive_title()` with its "Category:" prefix.
- A `Recipe` entity without `recipeIngredient` and `recipeInstructions` is published as a valid `WebPage` with `additionalType` set to `https://schema.org/Recipe`, like the other types whose required fields the site does not hold.

### Changed

- The readme lists Recipe among the types that fall back to `WebPage`.
- Version strings, `Stable tag`, `package.json` and the readme changelog and upgrade notice are 4.1.6.

## [4.1.5] — 2026-12-09 — Security and validity release

WordPress Plugin Check on the packaged ZIP: **0 errors, 0 warnings**.

### Fixed

- A password-protected post no longer leaks its text. `post_password_required()` now guards the meta description, the Open Graph and Twitter description fallbacks and the schema description, so `post_content` is not used while the password is required. `/llms-full.txt` and `/llms.txt` leave protected posts out.
- The admin-bar SEO score shows only to a user with `edit_post` on that post, not to every logged-in user.
- `GoPixel_Redirections::normalize_source()` keeps the path of a source. It no longer passes a bare slug through `esc_url_raw()`, which prepended `http://` and stored a rule for `/http://old-page`, and it strips only whitespace, quotes and angle brackets so `%xx` bytes survive. The classic admin form reads the source with `wp_unslash()` and passes it to `normalize_source()` instead of `sanitize_text_field()`.
- A redirect whose target is on another site no longer deletes a local rule that shares its path. `is_local_target()` gates the loop cleanup, and an empty or `/` target no longer removes rules.
- The canonical URL of a comment page points at the post. `cpage > 1` returns the permalink, because comment pages live at `/post/comment-page-2/`, a URL this plugin does not build.
- FAQPage, HowTo, QAPage, ItemList, Event, Festival, SportsEvent, MusicEvent, JobPosting and Review, whose required fields the plugin cannot supply, are published as a valid `WebPage` entity with `additionalType` set to the chosen Schema.org type. Search Console no longer sees an invalid item.
- `/llms.txt` and `/llms-full.txt` list the newest posts first and skip protected posts.
- The block editor sidebar uses `wp.editor.PluginSidebar` on WordPress 6.6 and later and keeps `wp.editPost` as the fallback, so it loads after the slot moved.
- The AI tab in the block editor sidebar is shown only to a user with `manage_options`, because the REST endpoints require it. Authors and Editors no longer get a button that always fails.
- Uninstall deletes the `gopixel_video_url` and `gopixel_video_duration` post meta, which carry no leading underscore and were not matched by the `_gopixel_%` pattern.

### Changed

- The readme states what the Gemini request sends: the focus keyword only, not the post title and content.
- The readme calls the 48 entries Schema.org type settings and explains the `WebPage` fallback.

## [4.1.4] — 2026-12-09 — Review release

WordPress Plugin Check on the packaged ZIP: **0 errors, 0 warnings**.

### Fixed

- The XML sitemap paginates. A large site now gets `post-sitemap2.xml`, `post-sitemap3.xml` and so on from the `items_per_page` setting instead of a silent cut at the first batch.
- The sitemap index lists every part with its own last-modified time, and every entry uses `get_post_modified_time('c', true)` so the time is UTC and not the local clock with a `+00:00` label.
- `/wp-sitemap.xml` from WordPress core is off while the sitemap module is active, so one sitemap set is published.
- `og:title`, `og:description`, `twitter:title`, `twitter:description` and the schema title and description run through `replace_vars()`. A custom title such as `%title% %sep% %sitename%` no longer shows raw on the live site.
- Schema entities no longer carry values the plugin invents. FAQPage, HowTo and QAPage output name, description and URL only; Event has no start date; JobPosting has no employment type; ItemList has no item list; AudioObject has no encoding format.
- Redirections keep percent-encoded paths. `esc_url_raw()` stores and compares the decoded path, so a Hindi or Arabic slug is a rule for that slug, not for the date archive, and the 404 log records the real URL.
- `add_redirect()` deletes the rule whose source equals the new target, so A→B and then B→A can no longer loop.
- The rewrite rules flush at `init` priority 99, after the modules add their routes. `/sitemap_index.xml` and `/llms.txt` no longer 404 after an update.
- The canonical URL on a paged post follows WordPress: `user_trailingslashit(trailingslashit($url) . $paged)`, with `max(page, cpage)` for comment pages.
- The robots.txt output emits a `User-agent` group only for blocked bots. Allowed bots inherit `User-agent: *`, so they keep the `/wp-admin/` and custom Disallow rules.
- The 404 log uses `wp_get_raw_referer()`, so an external broken backlink is recorded instead of "Direct".
- The `llms.txt` `<link>` tag prints only while the LLMs.txt module is on.
- The Image SEO lazy-load option, code and checkbox are removed. WordPress core handles lazy loading, and the plugin no longer marks the hero image lazy.
- The avatar and the breadcrumb HTML are escaped, and `Active`, `Inactive` and `Orphan Page` are translated.

### Changed

- Instant Indexing is off by default, and the Bing sitemap ping is removed. The endpoint answered HTTP 410, so the ping could not work.
- Sitemap settings that did nothing are removed: the image, video and web story toggles, and `auto_generate_slug`. `items_per_page` and `exclude_empty_terms` now take effect.
- The `[toc]` and `[author_box]` shortcode aliases are removed. Use `[gopixel_toc]` and `[gopixel_author_box]`.
- Plugin readme: `Tested up to: 7.2`, `Stable tag: 4.1.4`, a 4.1.4 changelog section and a matching upgrade notice.
- `package.json` version is 4.1.4, the same as the plugin.

## [4.1.3] — 2026-12-07 — Final build

WordPress Plugin Check on the packaged ZIP: **0 errors, 0 warnings** (the 4.1.2 ZIP reported 18 errors and 170 warnings).

### Changed

- Unprefixed bootstrap globals renamed to `$gopixel_inc` and `$gopixel_inc_path`.
- Request data is unslashed and sanitized before it is used. The admin screens, the migration screen, the sitemap renderer and the per-builder detection read `$_GET`/`$_POST` once into a sanitized local array instead of touching the superglobal in every expression, and every `$_SERVER['REQUEST_URI']` read in the frontend, redirect, feed and sitemap handlers is passed through `sanitize_text_field( wp_unslash( … ) )`.
- The Rank Math importer copies terms, users and post meta with `add_metadata()` instead of inserting straight into the meta table, so the meta cache stays correct.
- Queries that remain direct are prepared, or target a plugin-owned table whose name comes from an allow-list, and each one carries a `phpcs:ignore` line that states why.
- Read-only notice flags that the admin screens print after a redirect are read as display-only values under one documented nonce exemption.

### Fixed

- The podcast episode meta box unslashes the audio URL and duration it saves.
- The Elementor style handle is registered with `GOPIXEL_SEO_VERSION` instead of no version.
- The podcast feed's episode query is annotated, and the redirect engine's `wp_redirect()` carries a stated reason (the target is validated by `is_safe_target()` and may be an external URL the site owner configured).
- Plugin readme: `Stable tag: 4.1.3`, a 4.1.3 changelog section and a matching upgrade notice.

## [4.1.2] — 2026-12-07

### Changed

- The Google Analytics 4 tag is registered with `wp_enqueue_script()` and `wp_add_inline_script()` instead of being printed into the page, so consent plugins can remove it by handle.
- The Rank Math importer and the migration statistics pass their meta key lists to `$wpdb->prepare()`, and the importer only accepts the post and term meta tables it is meant to copy.
- The few output lines that print markup this plugin has already escaped — JSON-LD, the author avatar, `llms.txt` — carry a `phpcs:ignore` annotation with a stated reason.
- Zero Plugin Check errors in the packaged build, down from 18.

### Fixed

- The readme now captions all six screenshots.
- New directory artwork: 128 px and 256 px icons, 772×250 and 1544×500 banners cut from the version-free banner, and six 1280×960 screenshots.

## [4.1.0] — 2026-12-06

### Added

- First stable release of the 4.1 line; the `-rc` suffix is gone.

### Changed

- WordPress.org review pass over the generated PHP: admin, settings and editor screens escape their output with `esc_html_e()`, `esc_attr_e()`, `esc_url()` and `esc_attr()` instead of `_e()` and unescaped echoes, with translator comments wherever a string carries a placeholder.
- Identifiers are printed through `absint()`/`esc_attr()`, GA4, Webmaster Tools and sitemap URLs through `esc_url()`, `parse_url()` calls moved to `wp_parse_url()`, and sitemap and feed timestamps use `gmdate()`.
- The readme short description fits the 150 characters the directory shows.

## [4.1.0-rc.5] — Release candidate

### Fixed

- The 4.1.0-rc.4 upgrade notice described the Elementor document settings fix, which shipped in 4.1.0-rc.3, instead of the 4.1.0-rc.4 changes. It now matches its changelog section.

### Changed

- The TasteWP links in the desktop app no longer carry a referral code. Plugin code is unchanged from 4.1.0-rc.4.

## [4.1.0-rc.4] — Release candidate

### Fixed

- WordPress.org plugin directory compliance: five tags instead of sixteen, every external service the plugin can contact documented, the TasteWP referral code dropped, a single real WordPress.org contributor credited, and the `Author`/`Author URI` headers left to the plugin file. The readme reports the plugin as tested up to WordPress 7.1 and gained the FAQ and Upgrade Notice sections.
- "Delete all data on uninstall" removes only this plugin's own option names instead of every option that starts with `gopixel_`, so an unrelated plugin using that prefix keeps its settings.

### Changed

- The "another SEO plugin is active" notice on the GoPixel screens can be dismissed.

## [4.1.0-rc.3] — Release candidate

### Fixed

- The Elementor document settings panel opens on the current SEO values. Elementor kept its own stale copy of the GoPixel SEO fields in `_elementor_page_settings`, which is never updated when the title or description changes from the GoPixel dashboard or the block editor: the panel showed the old text and publishing the page wrote it back over the newer post meta. The panel now reads the shared post meta each time it loads.

## [4.1.0-rc.2] — Release candidate

### Fixed

- Saving from the block editor sidebar keeps the SEO title, meta description, focus keyword and the Advanced, Schema and Social fields. The classic metabox is no longer registered for post types that use the block editor, because the editor posts that form back with its page-load values and overwrote what the sidebar had just saved.

### Added

- Coexistence mode: when Rank Math SEO, Yoast SEO, All in One SEO, SEOPress or Slim SEO is active, GoPixel stops printing its own title, meta description, canonical, robots, Open Graph, Twitter and schema tags and its sitemaps, so the site never carries duplicate head tags. Redirects, analytics, IndexNow, the metabox and the admin screens keep working, and a notice on the GoPixel screens names the plugin that owns the frontend.

## [4.1.0-rc.1] — Release candidate

### Fixed

- Turning the other SEO plugin on or off flushes the stored rewrite rules, so `/sitemap_index.xml` follows the surviving plugin without re-saving Permalinks by hand.

## [4.0.15]

### Added

- The classic metabox edits robots follow, noarchive, nosnippet and the social title, description and image, like the Gutenberg sidebar.

### Changed

- The Gemini, Search Console and IndexNow keys moved to their own `gopixel_credentials` option with autoload off, so they are no longer loaded into memory on every page view. Existing keys migrate automatically.
- The AI and IndexNow REST endpoints are rate limited per user (`429` with `Retry-After`), and a rejected IndexNow submission returns an error status instead of HTTP 200.

### Fixed

- IndexNow key verification on WordPress installed in a subdirectory: the key file is served at the site path, and the key is no longer regenerated and written on every request.
- Robots index/follow, noarchive, nosnippet and the schema type are validated in the classic metabox and in Elementor, matching the builder panel; invalid values fall back to index/follow/Article.
- `410` and `451` rules can be created from the redirections screen without a destination URL.
- Redirect hit counters are written once per request instead of on every matched redirect, and the rule list is capped at 500 entries.
- The GA4 measurement ID and the search engine verification tokens are validated before they are saved.
- Post titles in the title tag and the `og:`/`twitter:` tags are stripped of markup instead of being encoded twice.
- `/sitemap.xml` serves the plugin sitemap index instead of core's `wp-sitemap.xml`, matching `robots.txt`.
- The readme reports the plugin as tested up to WordPress 6.8.

## [4.0.14] — Public beta

### Fixed

- A redirect with status `451 Unavailable For Legal Reasons` imported from Rank Math SEO, Yoast SEO or All in One SEO is kept as `451` instead of being silently downgraded to `301`. The redirect engine already served `451`; only the importer's status allow-list disagreed.
- The plugin header no longer advertises 28 modules. The registry, the dashboard, the readme and the docs all list 27.

### Changed

- Verified against the declared platform floor: every PHP file passes `php -l` under PHP 7.4.33, and the admin screens, the virtual `robots.txt`, the RSS feed and the 301/410/451 redirect paths were exercised on a real WordPress 6.1 install running PHP 7.4 with an empty `debug.log`.

## Release status

4.1.4 is the current release. It keeps the 4.1 feature set and adds the fixes from the third-party review. The code was tested on WordPress 6.1.1 and 7.1.5 with PHP 7.4, 8.3 and 8.4; the WordPress 7.2 target is in the plugin readme but a 7.2 install was not run for this build. There is no support SLA. As with any SEO plugin, install the update on a staging copy first and keep a verified restorable backup, then review redirects, robots directives, schema and sitemap output before enabling a module on a live site.
