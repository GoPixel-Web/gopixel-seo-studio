export const README_TXT = `=== GoPixel SEO Studio ===
Contributors: kiranmishra
Tags: seo, schema, sitemap, llms.txt, redirects
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 4.3.11
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Modular SEO plugin for WordPress: 48 schema type presets, XML sitemaps, LLMs.txt, redirects, robots.txt, and a built-in content score.

== Description ==

GoPixel SEO Studio 4.3 is engineered by GoPixel (Developer: Kiran Mishra) with a zero-bloat modular architecture. Toggle any module card on or off from the GoPixel SEO Dashboard to dynamically load only the hooks and WordPress Admin submenus you need.

=== 15 Modules ===
* **XML Sitemap**: Full \`/sitemap_index.xml\` with post, page and taxonomy maps, plus correct \`lastmod\` values and canonical URLs.
* **404 Monitor**: Throttled 404 logging with referers, hit counts, and 1-click 301 redirect creation.
* **Redirections Manager**: 301, 302, 307, 410, and 451 redirects with exact URL matching plus automatic slug-change redirects.
* **Complete Schema (Structured Data)**: 48 Schema.org JSON-LD type presets (plus a Custom raw JSON-LD option), including Article, BlogPosting, NewsArticle, TechArticle, Product, Service, Offer, FAQPage, HowTo, QAPage, ClaimReview, DiscussionForumPosting, LocalBusiness, Organization, Restaurant, Person, ProfilePage, VideoObject, AudioObject, PodcastSeries, PodcastEpisode, Book, Movie, MusicAlbum, Event, Course, JobPosting, SoftwareApplication, Recipe, Dataset, Review, MedicalWebPage, RealEstateListing, Vehicle, and SpecialAnnouncement. A type whose required fields the site does not hold (FAQPage, HowTo, QAPage, ItemList, Event, JobPosting, Review, Recipe, FactCheck, ImageObject) is published as a valid WebPage entity, so the page stays in the graph without made-up values.
* **LLMs Txt**: Serves clean Markdown \`/llms.txt\` and \`/llms-full.txt\` indexes for AI models.
* **Link Counter**: Tracks internal outbound, external outbound, and incoming internal links per post with orphan page filtering and a WP Posts admin column.
* **Image SEO**: Automated missing ALT & Title attribute injection with dynamic variables (\`%title%\`, \`%filename%\`, \`%sitename%\`, \`%focuskw%\`). WordPress core handles the lazy-loading attribute.
* **Instant Indexing**: IndexNow auto-ping (Bing, Yandex, Naver) with the provider's real HTTP response recorded in the submission log.
* **Local SEO & Knowledge Graph**: LocalBusiness JSON-LD with opening hours, plus the \`[gopixel_local_seo]\` shortcode.
* **Table of Contents**: Automatic H2-H4 jump links plus the \`[gopixel_toc]\` shortcode.
* **Author Box & E-E-A-T**: Author bio card and Person Schema through \`[gopixel_author_box]\`.
* **Google Analytics 4 & Search Console**: Your own GA4 tag, loaded through the WordPress script API, and a sitemap ping to the search engines.
* **Webmaster Tools**: Verification tags for Google, Bing, Baidu, Yandex and Pinterest.
* **Robots.txt Manager**: A virtual robots.txt through the WordPress \`robots_txt\` filter, with crawler directives and the sitemap pointer. It never reads or writes \`.htaccess\`.
* **RSS Feed Optimizer**: Attribution before and after feed entries with \`%site%\`, \`%url%\`, \`%link%\`, \`%title%\`, \`%author%\` and \`%year%\` variables, plus an optional media stripper.

Breadcrumbs and the Content AI screen are built in and always on. They have no card and no toggle.

=== GoPixel SEO Pro add-on ===

Thirteen modules live in the separate GoPixel SEO Pro plugin, which runs on top of this one and needs its own licence:
* **AI Visibility (GEO)**: AI citation readiness audit plus GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, and Google-Extended robots.txt access controls.
* **Site-Wide SEO Analyzer**: 14-point technical, basic SEO, performance, security, and AI readiness scanner inside WordPress Admin.
* **News Sitemap**: Google News compliant \`/news-sitemap.xml\` with a 48-hour sliding window and genres.
* **Video Sitemap**: Auto-detects YouTube, Vimeo, Wistia, and HTML5 MP4 videos to build \`/video-sitemap.xml\` and \`VideoObject\` Schema.
* **Google Web Stories**: \`web-story\` CPT meta and OpenGraph hooks, AMP Story safe validation, and \`/web-story-sitemap.xml\`.
* **Podcast**: Apple Podcasts & Spotify compliant \`/feed/podcast\` RSS feed with \`itunes:*\` tags plus \`PodcastSeries\` and \`PodcastEpisode\` JSON-LD.
* **ACF (Advanced Custom Fields)**: Scans WYSIWYG, Repeater, Flexible Content, and Image fields into SEO scoring, sitemaps, and \`%acf(field)%\` variables.
* **AMP Support**: Official AMP and AMPforWP canonical, meta, OpenGraph, and single-schema parity hooks.
* **bbPress Support**: Forum and Topic meta templates, \`DiscussionForumPosting\` / \`QAPage\` Schema, and thin reply noindex rules.
* **BuddyPress Support**: Member Profile & Group SEO titles, \`ProfilePage\` / \`Person\` Schema, and activity stream noindex controls.
* **WooCommerce SEO**: Product & Offer JSON-LD with Brand, AggregateRating, and optional noindex for out-of-stock products.
* **Smart Interlinking**: Automated keyword-to-URL linking and the \`[gopixel_related_links]\` widget.
* **Author Profiles**: A per-user profile image in place of Gravatar, per-user job title and social links, and a \`Person\` node on author archives. It runs on the schema the free plugin already prints.

The Modules screen shows one card for each Pro module. A Pro card stays locked and shows no toggle until the add-on is installed, licensed and the module is enabled.

== External services ==

GoPixel SEO Studio does not send any data to GoPixel or to any GoPixel server, and it never phones home for updates, statistics or licence checks. The services below are contacted only when the feature that uses them runs, and each one is off until you enable its module or save your own credentials for it.

= Google Gemini API (generativelanguage.googleapis.com) =
Used by the Content AI screen and the AI tab in the block editor sidebar, which only an administrator sees. When you click one of those buttons, the focus keyword you typed is sent to Google's Gemini API and the generated text is returned to your site. No post title and no post content is sent. The request is authenticated with an API key that you create in Google AI Studio and save in GoPixel SEO Studio > General Settings; the key is stored in the gopixel_credentials option with autoload off and is only ever sent to Google. Nothing is sent while no key is saved, and no AI request happens without a click.
* Service: Google Gemini API, https://ai.google.dev/gemini-api/terms
* Privacy policy: https://policies.google.com/privacy

= IndexNow (api.indexnow.org) =
Used by the Instant Indexing module. When you publish or update a post, or press "Submit all URLs" on the Instant Indexing screen, the affected URLs and your IndexNow key are posted to the IndexNow endpoint, which shares them with the participating search engines: Bing, Yandex, Naver, Seznam and Yep.
* Service: https://www.indexnow.org/
* Privacy policy: https://privacy.microsoft.com/privacystatement

= Google Analytics 4 (www.googletagmanager.com) =
Loaded only when you paste your own GA4 measurement ID into the Analytics & Search Console module. From then on, visits to your site are measured by Google Analytics under your own account. No Analytics tag is printed while the field is empty.
* Service: https://support.google.com/analytics/answer/9304153
* Privacy policy: https://policies.google.com/privacy

= Google Maps (maps.google.com) =
The [gopixel_local_seo] shortcode can render a map of the business address you entered when "Show map" is enabled. The iframe is loaded from Google, so Google receives the visitor's IP address and the address you configured.
* Service: https://developers.google.com/maps/documentation/embed
* Privacy policy: https://policies.google.com/privacy

Search engine verification codes for Google, Bing, Baidu, Yandex and Pinterest are only printed as meta tags in your own HTML. The plugin never contacts those services to verify anything.

== Installation ==

1. Download \`gopixel-seo-studio.zip\`.
2. In your WordPress Admin Dashboard, navigate to **Plugins > Add New > Upload Plugin**.
3. Upload \`gopixel-seo-studio.zip\` and click **Install Now**, then **Activate Plugin**.
4. Open **GoPixel SEO Studio** in the WordPress sidebar to toggle your desired modules on or off.
5. Visit **Settings > Permalinks** and click **Save Changes** once if activating a new sitemap route. The GoPixel SEO Pro add-on uses the same step for its news, video and web story sitemaps.

== Frequently Asked Questions ==

= Does this plugin stop working when another SEO plugin is active? =
No. When Rank Math, Yoast SEO, All in One SEO, SEOPress or Slim SEO is active, GoPixel pauses its own titles, meta descriptions, canonical, robots, Open Graph, Twitter and schema output plus its sitemaps, so the site never carries duplicate tags. Redirects, analytics, IndexNow, the post metabox and every GoPixel admin screen keep working, and a notice on the GoPixel screens tells you which plugin currently owns the frontend tags.

= Does the plugin delete my data when I deactivate it? =
No. Deactivating keeps every setting, redirect, log and SEO value. General Settings has an opt-in "Delete all data on uninstall" switch, off by default; when it is on, uninstalling removes this plugin's own options, its transients and the _gopixel_ post, term and user meta, and nothing else.

= Does it edit .htaccess? =
No. The robots.txt manager serves a virtual robots.txt through WordPress's robots_txt filter, so no file is written and .htaccess is never touched.

= Which AI crawler rules does it add? =
The robots.txt manager can allow or block GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot and Google-Extended, and it leaves the rest of your robots.txt rules alone.

= Does it work with WooCommerce, ACF, AMP, bbPress and BuddyPress? =
The free plugin ships no code for those five integrations. They are in the GoPixel SEO Pro add-on, together with AI Visibility, the site-wide SEO Analyzer, the news and video sitemaps, Web Stories, Podcast, Smart Interlinking and Author Profiles. The free plugin shows a locked card for each one, so you see what the add-on adds.

= Do I need an API key? =
Only for the AI features. Sitemaps, schema, redirects, the robots.txt manager, IndexNow, the content score and every other free module work without any third-party account.

== Screenshots ==

1. The dashboard module cards. Each free module has its own toggle, and a disabled module loads no code.
2. A locked Pro card. The module is listed and marked Pro, and only the GoPixel SEO Pro add-on runs it.
3. The XML Sitemap screen: the free index map, and the image, video and web story maps marked Pro.
4. The 404 Monitor: logged broken URLs, each with a one-click 301 redirect.

== Changelog ==

= 4.3.11 =
* Changed: the Author Box settings screen now has a Select or Upload Image button and a Remove button for the Avatar Image field. Before, the field took a URL only.
* Changed: the plugin header says thirteen Pro modules, to match this readme.

= 4.3.10 =
* Fixed: the [gopixel_author_box] shortcode now shows the author's own image before the site-wide Avatar URL setting. Before, the site-wide URL always won, so a per-user profile image never appeared in the box.
* Added: the gopixel_author_box_user_avatar filter. The Pro Author Profiles module uses it to put the author's own profile image into the box.

= 4.3.9 =
* Added: the gopixel_seo_schema_author filter. The Pro Author Profiles module uses it to put the author image, job title and social links into the Person node that the post schema already prints, so a page does not carry a second Person.
* Added: the Author Profiles card on the Modules screen, marked Pro.

= 4.3.8 =
* Added: the gopixel_seo_sitemap_extra_files filter. The Pro Video Sitemap and News Sitemap modules use it to add /video-sitemap.xml and /news-sitemap.xml to the sitemap index, so a search engine finds them from the index.

= 4.3.7 =
* Changed: on a site without the Pro add-on, the XML Sitemap screen shows /image-sitemap.xml, /video-sitemap.xml and /web-story-sitemap.xml as Pro cards. Before, it offered them as links that answered 404.
* Changed: the sitemap page title is "XML Sitemap Engine" again. The free plugin serves the index, post, page and taxonomy maps, not the media maps.
* Changed: the four sitemap card labels are now translatable.
* Changed: the XML Sitemap line in this readme no longer lists image sitemaps, which the Pro add-on serves.

= 4.3.6 =
* Changed: the Screenshots list in this readme now has four entries that match the screenshots of the plugin on WordPress.org. No code and no settings change.

= 4.3.5 =
* Changed: the Pro module checks now use is_pro(), which reads the gopixel_seo_is_pro filter, instead of class_exists(). An installed Pro add-on without a license no longer hides the "these modules now need Pro" notice, and a PodcastSeries publishes the plain WebPage that a site without a working feed needs.

= 4.3.4 =
* Changed: a PodcastSeries schema keeps its webFeed only while the Pro Podcast module is switched on. The module class can be loaded while the toggle is off, and in that state the feed address was still published.
* Changed: dismissing the one-time Pro module notice returns to the same screen without the dismiss and nonce arguments in the address bar.

= 4.3.3 =
* Changed: the Get Pro link on the locked Pro cards now points at the store by default, so it appears on a site without the add-on. The gopixel_seo_pro_url filter still replaces it.
* Changed: a PodcastSeries schema keeps its webFeed only while the Pro Podcast module is active; without it the page publishes a plain WebPage, so the data never points at a missing feed.
* Changed: the plugin include list no longer names the twelve Pro module files.
* Changed: the SEO title hint names %title% instead of %acf(field)%, and an unresolved %acf(...)% token is removed from the title and description instead of printed.
* Added: a one-time dismissible notice on the GoPixel screens lists the modules that stopped when their code moved to the Pro add-on, so an update from 4.1.x does not switch them off without a word.

= 4.3.2 =
* Removed: the trial-site link in the Modules screen header, the desktop app and the readme. The plugin no longer points anyone at a third-party test site.

= 4.3.1 =
* Added: the gopixel_seo_og_type, gopixel_seo_og_title, gopixel_seo_og_description and gopixel_seo_og_url filters. An add-on plugin replaces those values on its own pages, so a page carries one og:type tag.
* Added: the gopixel_seo_sitemap_post_types filter. An add-on plugin adds its public post types to the XML sitemap.
* Fixed: a page with no permalink, such as a BuddyPress member page, printed an empty og:url. It now uses the requested URL.

= 4.3.0 =
* Changed: the plugin is split in two. Twelve modules moved to the separate GoPixel SEO Pro add-on: AI Visibility, SEO Analyzer, News Sitemap, Video Sitemap, Google Web Stories, Podcast, ACF, AMP, bbPress, BuddyPress, WooCommerce and Smart Interlinking.
* Changed: the free plugin keeps 15 modules: XML Sitemap, 404 Monitor, Redirections, Schema, LLMs.txt, Link Counter, Image SEO, Instant Indexing, Local SEO, Table of Contents, Author Box, Google Analytics, Webmaster Tools, robots.txt and RSS Feed Optimizer.
* Changed: the Modules screen still lists the twelve Pro cards. A Pro card shows a Pro label, no toggle and a Get Pro link while the add-on is absent.
* Added: the gopixel_seo_pro_url filter sets the address behind the Get Pro link. The Pro add-on fills it with the store page.
* Note: saved data of the twelve modules stays in the database. Install and activate the Pro add-on to run those modules again.

= 4.2.0 =
* Added: the gopixel_seo_modules and gopixel_seo_module_defaults filters, so an add-on plugin adds its modules to the same Modules screen with the same cards and toggles.
* Added: GoPixel_SEO_Studio_Plugin::is_pro(), which is true when the Pro add-on is installed and licensed.
* Changed: the module toggle and "Enable All" read the filtered default list, so a module from an add-on is saved like a built-in module.

= 4.1.9 =
* Fixed: Instant Indexing now uses the post types that exist after init, so a custom post type and a WooCommerce product are submitted to IndexNow as described in 4.1.8.

= 4.1.8 =
* Fixed: an auto link with both "new tab" and "nofollow" gets one rel attribute, so the browser no longer drops nofollow.
* Fixed: the Table of Contents finds a heading whose text spans more than one line.
* Fixed: Instant Indexing submits every public post type, so a custom post type and a WooCommerce product are sent to IndexNow too.
* Changed: Instant Indexing does not submit while "Discourage search engines" is on, so a staging site stays out of the index.
* Changed: the 404 log redirect link is passed through esc_url().

= 4.1.7 =
* Fixed: the manual Instant Indexing screen shows the answer IndexNow gave, not a fixed success message.
* Fixed: a redirection rule that points at its own path is refused, so a rule from /a to /a can no longer loop.
* Fixed: the blog posts page uses its own page title. A static front page no longer makes the posts page show the site tagline.
* Fixed: "Page 2" carries the title separator, so a paged archive reads "Category - Site - Page 2".
* Fixed: deactivation and uninstall remove the queued IndexNow WP-Cron events.
* Fixed: a FactCheck schema type is published as a valid WebPage entity, because Google needs a rating on ClaimReview.
* Fixed: an ImageObject without a featured image is published as a valid WebPage entity instead of an empty contentUrl.
* Changed: the readme calls the 48 entries schema type presets in both places.

= 4.1.6 =
* Fixed: the Rank Math importer no longer turns stored data into PHP objects. A redirect source list is read as JSON first, and a serialized value is accepted only as an array.
* Fixed: the Table of Contents gives every heading its own anchor, so two headings with the same text no longer share one ID. The Collapsible setting is now honoured instead of always on.
* Fixed: Instant Indexing submits from WP-Cron after the save instead of holding the publish request for up to 10 seconds. A noindex post is not submitted, and the request limit is 5 seconds.
* Fixed: the sitemap caches its post ID list for an hour and clears the cache on every post save, so the slow noindex query does not run on each sitemap request.
* Fixed: home and archive titles use the saved separator, the site name and the page number instead of the theme separator.
* Fixed: a Recipe schema type without ingredients and instructions is published as a valid WebPage entity, so Search Console no longer reports an invalid item.

= 4.1.5 =
* Fixed: a password-protected post no longer leaks its text. The meta description, the Open Graph and Twitter descriptions and the schema description skip the post content while the password is required, and /llms-full.txt leaves protected posts out.
* Fixed: the admin-bar SEO score shows only to a user who can edit that post.
* Fixed: the redirection source keeps its path. A source typed without the leading slash, such as old-page, no longer becomes a rule for /http://old-page, and a percent-encoded slug typed into the form keeps its bytes.
* Fixed: a redirect to another site no longer deletes a local rule that shares its path.
* Fixed: the canonical URL of a comment page points at the post. Comment pages live at /post/comment-page-2/, a URL this plugin does not build.
* Fixed: schema types with required fields the plugin does not hold (FAQPage, HowTo, QAPage, ItemList, Event, JobPosting, Review) are published as a valid WebPage entity, so Search Console no longer reports an invalid item.
* Fixed: /llms.txt lists the newest posts first, and protected posts are left out of both llms endpoints.
* Fixed: the block editor sidebar uses wp.editor.PluginSidebar on WordPress 6.6 and later, with wp.editPost as the fallback.
* Fixed: the AI tab in the block editor shows only to an administrator, because the endpoint needs manage_options. Authors and Editors no longer see a button that always fails.
* Fixed: uninstall removes the gopixel_video_url and gopixel_video_duration meta, which carry no leading underscore.
* Changed: the readme states what the Gemini request sends: the focus keyword only, not the post title and content.

= 4.1.4 =
* Fixed: the XML sitemap is no longer capped at 100 posts. Each map is split into post-sitemap.xml, post-sitemap2.xml and so on, the saved items-per-page limit is used, and the index lists every part.
* Fixed: lastmod dates are written in GMT, and the sitemap index shows the real newest modified date of each sub-sitemap instead of the current time.
* Fixed: SEO title templates such as %title% %sep% %sitename% are resolved in the Open Graph, Twitter Card and JSON-LD output instead of being printed raw.
* Fixed: schema output no longer invents data. FAQPage answers, HowTo steps, QAPage answers and ItemList entries built from the meta description are gone, and so are the Event start date, the JobPosting employment type and the AudioObject audio format.
* Fixed: redirects and the 404 log keep percent-encoded URLs, so a non-English slug no longer becomes a rule for the date archive. A new redirect also removes the rule that points back at its source, which stops redirect loops.
* Fixed: the canonical URL of a paged single post uses /post/2/ and covers comment pages through cpage.
* Fixed: rewrite rules flush late on init, after the modules have registered their routes.
* Fixed: the WordPress core sitemap is disabled while this plugin's sitemap module is on.
* Fixed: robots.txt no longer gives an allowed AI crawler a group that skips the general rules.
* Changed: Instant Indexing is off on new installations and is switched on from the Modules screen.
* Changed: the image module no longer adds loading="lazy", so WordPress core decides and the first image stays eager.
* Changed: the dead Bing sitemap ping is removed, together with the settings that did nothing: the image, video and web story sitemap toggles and auto-generate slugs.
* Changed: the [toc] and [author_box] shortcode aliases are removed. Use [gopixel_toc] and [gopixel_author_box].
* Changed: "Tested up to" is 7.2.

= 4.1.3 =
* Changed: the plugin now passes WordPress Plugin Check with no errors and no warnings. Unprefixed bootstrap globals were renamed, request data is unslashed and sanitized before use, and the Rank Math importer writes copied keys through add_metadata() instead of a raw meta table insert.
* Changed: direct queries against the plugin's own tables and the read-only admin notice flags that were previously reported as issues now carry phpcs:ignore annotations with a stated reason, and every one of them is a prepared query or a table name from a plugin-owned allow-list.
* Fixed: the podcast episode meta box unslashes the audio URL and duration it saves, the Elementor style handle is registered with a version, and the podcast feed's meta query is annotated.

= 4.1.2 =
* Changed: the Google Analytics 4 tag is registered with wp_enqueue_script() and wp_add_inline_script() instead of being printed into the page, so consent plugins can remove it by handle.
* Changed: the Rank Math importer and the migration statistics pass their meta key lists to $wpdb->prepare(), and the importer only accepts the post and term meta tables it is meant to copy.
* Changed: the few output lines that print markup this plugin has already escaped, such as JSON-LD, the author avatar and llms.txt, carry a phpcs:ignore annotation with a stated reason.
* Fixed: the readme now captions all six screenshots.

= 4.1.0 =
* Fixed: every translated string in the admin screens is now printed through esc_html_e() or esc_attr_e() instead of _e(), and printed counts, feed episode and season numbers, video durations, webmaster verification codes, the GA4 measurement ID and the IndexNow key are escaped or cast before output.
* Fixed: parse_url() is replaced with wp_parse_url(), the sitemap lastmod uses gmdate() instead of date(), and the formatted strings carry translators comments.
* Changed: the readme short description now fits the 150 characters the directory shows.

= 4.1.0-rc.5 =
* Fixed: the 4.1.0-rc.4 upgrade notice described the Elementor document settings fix, which shipped in 4.1.0-rc.3, instead of the 4.1.0-rc.4 changes. It now matches its changelog section.
= 4.1.0-rc.4 =
* Fixed: WordPress.org plugin directory compliance. The readme now carries five tags instead of sixteen, documents every external service the plugin can contact, credits only a real WordPress.org contributor, and no longer repeats the Author and Author URI headers that belong in the plugin file. The readme also reports the plugin as tested up to WordPress 7.1 and gained the FAQ and Upgrade Notice sections.
* Fixed: "Delete all data on uninstall" now removes only this plugin's own option names instead of every option that starts with gopixel_, so an unrelated plugin using that prefix keeps its settings.
* Changed: the "another SEO plugin is active" notice on the GoPixel screens can be dismissed.

= 4.1.0-rc.3 =
* Fixed: the Elementor document settings panel now opens on the current SEO values. Elementor kept its own stale copy of the GoPixel SEO fields in its page settings, so after editing them from the GoPixel dashboard or the block editor the Elementor panel still showed the old values and publishing the page wrote them back over the newer ones. The panel now reads the shared post meta each time it loads.

= 4.1.0-rc.2 =
* Fixed: saving from the block editor sidebar now keeps the SEO title, meta description, focus keyword and the Advanced/Schema/Social fields. The classic metabox is no longer registered for post types that use the block editor, because the editor posts that form back with the values from page load and overwrote what the sidebar had just saved.
* Added: coexistence mode. When Rank Math, Yoast SEO, All in One SEO, SEOPress or Slim SEO is active, GoPixel stops printing its own title, meta description, canonical, robots, Open Graph, Twitter and schema tags and its sitemaps, so the site never carries duplicate head tags. Redirects, analytics, IndexNow, the metabox and the admin screens keep working, and a notice on the GoPixel screens explains which plugin owns the frontend.
* Fixed: turning the other SEO plugin on or off now flushes the stored rewrite rules, so /sitemap_index.xml switches to the surviving plugin without saving Permalinks by hand.

= 4.0.15 =
* Fixed: IndexNow key verification on WordPress installed in a subdirectory. The key file is served at the site path, and the key is no longer regenerated and written on every request.
* Security: the Gemini, Search Console and IndexNow keys moved to their own \`gopixel_credentials\` option with autoload off, so they are no longer loaded into memory on every page view. Existing keys migrate automatically.
* Fixed: robots index/follow, noarchive, nosnippet and the schema type are validated in the classic metabox and in Elementor, matching the builder panel. Invalid values fall back to index/follow/Article.
* Added: the classic metabox now edits robots follow, noarchive, nosnippet and the social title, description and image, like the Gutenberg sidebar.
* Fixed: 410 and 451 rules can be created from the redirections screen without a destination URL.
* Fixed: redirect hit counters are written once per request instead of on every matched redirect, and the rule list is capped at 500 entries.
* Fixed: the AI and IndexNow REST endpoints are rate limited per user (429 with Retry-After), and a rejected IndexNow submission returns an error status instead of HTTP 200.
* Fixed: the GA4 measurement ID and the search engine verification tokens are validated before they are saved.
* Fixed: post titles in the title tag and the og:/twitter: tags are stripped of markup instead of being encoded twice.
* Fixed: /sitemap.xml serves the plugin sitemap index instead of core's wp-sitemap.xml, matching robots.txt.
* Fixed: the readme reports the plugin as tested up to WordPress 6.8.

= 4.0.14 =
* Fixed: a redirect with status 451 imported from Rank Math, Yoast SEO or All in One SEO keeps its 451 instead of being downgraded to 301.
* Fixed: the plugin header no longer claims 28 modules. The dashboard, the readme and the docs all list 27.

= 4.0.13 =
* Added: RSS Feed Optimizer module, with attribution before and after feed entries (\`%site%\`, \`%url%\`, \`%link%\`, \`%title%\`, \`%author%\`, \`%year%\`) and an optional media stripper.
* Added: robots.txt manager screen that edits the virtual robots.txt, shows the default rules and links to the live file.
* Added: a CI workflow that typechecks the app and verifies the plugin package: every file under one folder, \`php -l\` on every PHP file, and matching version strings.
* Fixed: robots.txt rules no longer override \"Discourage search engines from indexing this site\". A private site keeps WordPress core's \`Disallow: /\`, and the core private and password rules survive when no custom index or follow value is saved.
* Fixed: sitemap pings go to Bing only, because Google retired its sitemap ping endpoint in 2023. TLS verification is never disabled for the ping request.
* Fixed: redirect rules match with or without a query string or trailing slash, 451 is now actually served instead of silently becoming 301, and any other unknown status falls back to 301 instead of printing a 200 in a Location header.
* Fixed: the Search Console API key is masked in the settings screen, with a last-four hint and a clear action, exactly like the Gemini key.
* Fixed: the redirect table and the 404 log are stored with autoload off, so they are no longer loaded from the options table on every request.
* Fixed: the robots.txt and RSS feed module descriptions no longer claim an \`.htaccess\` editor, and the module count in the readme matches the plugin.

= 4.0.12 =
* Added: 13 more Schema.org types (Report, ScholarlyArticle, ProductGroup, ItemList, Store, Hotel, ImageObject, CreativeWorkSeries, EducationalOrganization, Festival, SportsEvent, MusicEvent, TouristAttraction), for 48 types in total.
* Added: a Custom schema type that outputs the raw JSON-LD entered for the post, so any Schema.org type can be used. Invalid JSON falls back to Article and is discarded on save.
* Added: a GoPixel SEO panel in the Elementor page settings with title, description, focus keyword, canonical, robots, schema type and custom JSON, saved to the same meta keys as the SEO dashboard.
* Added: a floating GoPixel SEO panel for the Divi, SeedProd, Beaver Builder and Bricks Builder editors with the same fields, AJAX saving and a refreshed score.
* Added: the Gutenberg sidebar and the classic metabox now list every supported schema type and show a custom JSON-LD box when Custom is selected.

= 4.0.10 =
* Fixed: WooCommerce product pages no longer carry an extra Article entity next to WooCommerce's Product schema; the WebSite, Organization and Breadcrumb entities are kept.
* Fixed: internal search results, 404s, password-protected posts and empty taxonomy archives are now noindexed through WordPress's single robots tag, and per-post robots, noarchive and nosnippet settings feed that same tag instead of printing a second one.
* Fixed: LocalBusiness JSON-LD is only output on the front page or a page that embeds the Local SEO shortcode, and only when a postal address (street or city) is configured, so name/url-only markup is no longer injected on every URL.
* Fixed: the author box no longer prints a hard-coded "Verified Author (E-E-A-T)" badge that the plugin cannot verify.
* Fixed: %acf(field)% and %title% style variables in SEO titles and descriptions now resolve: the ACF resolver is registered on the meta-variable filter and saving through the metabox or the block editor no longer strips the leading %ac.
* Fixed: WooCommerce products now have their own XML sitemap, listed in the sitemap index, and out-of-stock products are skipped when "Noindex permanently out-of-stock products" is on.
* Fixed: bbPress forum and topic titles no longer repeat the site name ("Topic | Site - Site").
* Fixed: IndexNow submissions are validated against the site host and http(s) scheme before being sent, so unrelated URLs cannot make the batch fail.
* Fixed: AMP pages keep the AMP plugin's own metadata; the option that emptied it (and broke AMP metadata) is gone.
* Fixed: the Gemini API key is never printed into the settings page HTML; the field shows only the last four characters, an empty submit keeps the stored key, and removal is an explicit checkbox.
* Changed: the Anti-Spam & CAPTCHA module was advertised in the app but never existed in the plugin, so it has been removed from the module list, the analyzer checks and the readme instead of claiming protection that is not there.

= 4.0.9 =
* Fixed: the Rank Math migration now copies title, description, canonical, robots, social and schema values into GoPixel keys instead of rewriting Rank Math's own rows. Rank Math data is never renamed or deleted, existing GoPixel values are preserved, and the import runs in batches.
* Fixed: the AI meta and AI keyword endpoints now call Gemini and return its JSON, or a clear error when no API key is saved or the request fails. Hard-coded sentence templates and invented keyword volumes are gone, and the editor sidebar no longer shows made-up suggestions when the call fails.
* Fixed: the video, image, news and web story sitemaps are no longer shadowed by the post sitemap route, so each of those URLs serves its own document again.
* Fixed: exactly one canonical tag is printed per page and none on search or 404 pages; home, archive and paged views now get their own canonical instead of none.

= 4.0.8 =
* Added: one-click migration from Rank Math SEO, Yoast SEO and All in One SEO, including post titles, descriptions, focus keywords, canonical URLs, robots directives, social tags, schema type, title separator, webmaster verification codes and exact-match redirects. Source data is copied, never deleted.
* Added: optional "Delete all data on uninstall" setting under General Settings, off by default. When enabled, uninstalling removes GoPixel options, SEO metadata, redirects, logs and reports without touching other plugins.

= 4.0.7 =
* Changed: fresh installs now enable only the core SEO modules (XML sitemap, Schema, SEO Analyzer, 404 Monitor, Redirections, Image SEO, Instant Indexing, LLMs.txt, Webmaster Tools and robots.txt management). News/Video/Web Story sitemaps, Podcast, WooCommerce, ACF, AMP, bbPress, BuddyPress, AI Visibility, Local SEO, TOC, Author Box, Interlinking, Analytics and Link Counter are opt-in.
* Fixed: sites still on the previous all-on default set are migrated once to the recommended set; custom module toggles are preserved.
* Fixed: inactive module cards now use a dashed border, muted icon and grey status pill so they no longer look active.

= 4.0.5 =
* Fixed: sitemap, news/video/web-story sitemaps and llms.txt now answer 200 directly instead of redirecting to a trailing-slash URL first.
* Changed: the SEO analyzer ignores shortcode tags from Divi, WPBakery, Beaver Builder and SiteOrigin, so builder attributes no longer skew word count or keyword density.

= 4.0.3 =
* Changed: redesigned the Dashboard module cards with per-category accent colours, gradient icon tiles, hover lift and glow, and clearer active/inactive states.

= 4.0.2 =
* Changed: webmaster verification fields now accept a pasted meta tag with either quote style, extracted by one regex instead of an 18-line parser.
* Changed: the SEO analyzer no longer credits the \`[rank_math_toc\` shortcode as a table of contents.

= 4.0.1 =
* Security: sanitized and unslashed every admin POST field before use, and normalized the admin save handlers.
* Fixed: settings saves now redirect back to the admin page and keep their success/error notices visible.
* Fixed: redirection targets starting with \`//\` are rejected to close a protocol-relative open redirect.
* Fixed: adding an invalid redirection target now reports an error instead of a false success message.
* Changed: editor and admin CSS/JS class names renamed from \`rm-*\` to \`gopixel-*\`.

= 4.0.0 =
* Added modular toggleable dashboard with dynamic WordPress Admin submenus.
* Added AI Visibility, SEO Analyzer, Link Counter, News Sitemap, Podcast, ACF, AMP, bbPress, BuddyPress, and Google Web Stories modules.
* Expanded Schema Builder to 35 Schema.org JSON-LD types.
* Upgraded Image SEO, Instant Indexing, Video Sitemap, 404 Monitor, and Redirections.

== Credits ==

* **Plugin Name**: GoPixel SEO Studio
* **Author**: GoPixel
* **Official Website**: https://gopixel.in
* **Lead Developer**: Kiran Mishra

== Upgrade Notice ==

= 4.3.11 =
Small release: the Author Box settings screen can pick the avatar image from the media library. No settings change.

= 4.3.10 =
Small release: the author box shows a per-user profile image before the site-wide Avatar URL setting. No settings change.

= 4.3.9 =
Small release: one new filter for the Pro Author Profiles module and its card on the Modules screen. No settings change.

= 4.3.8 =
Small release: the sitemap index now lists the Pro video and news sitemaps while those modules run. No settings change.

= 4.3.7 =
Bug-fix release: the XML Sitemap screen no longer links to the image, video and web story maps on a site without the Pro add-on. No settings change.

= 4.3.6 =
Documentation only: the readme screenshot list is updated. No code and no settings change.

= 4.3.5 =
Bug-fix release: the Pro checks follow the license, so an unlicensed Pro add-on no longer hides the notice or brings back a PodcastSeries feed address. No settings change.

= 4.3.4 =
Small fix: a PodcastSeries publishes its webFeed only while the Pro Podcast module is switched on. No settings change.

= 4.3.3 =
Bug-fix release: the Get Pro link appears, a PodcastSeries no longer points at a missing feed, and a one-time notice lists the modules that now need the Pro add-on. No settings change.

= 4.3.2 =
Small release: the trial-site link is gone from the plugin screen and the readme. No settings change.

= 4.3.1 =
Small release: two filters for add-on plugins and a correct og:url on pages without a permalink. No settings change.

= 4.3.0 =
Split release: twelve modules moved to the GoPixel SEO Pro add-on and no longer run in the free plugin. Install the add-on to keep them. Your saved settings are kept.

= 4.2.0 =
Feature release: two filters let an add-on plugin register modules in the Modules screen. No settings change; every module keeps its state.

= 4.1.9 =
Bug-fix release: Instant Indexing covers custom post types and WooCommerce products, because the publish hooks register after the post types are registered. No settings change.

= 4.1.8 =
Bug-fix release: a nofollow auto link keeps its rel attribute, a multi-line Table of Contents heading is found, and Instant Indexing covers custom post types and skips a site where search engines are discouraged. No settings change.

= 4.1.7 =
Bug-fix release: the Instant Indexing screen reports the real result, a self-redirect is refused, the posts page and paged titles are correct, queued IndexNow events are cleared on deactivation, and FactCheck and ImageObject fall back to a valid WebPage. No settings change.

= 4.1.6 =
Bug-fix release: unique Table of Contents anchors, the Collapsible setting is honoured, Instant Indexing runs from WP-Cron and skips noindex posts, the sitemap caches its ID list, home and archive titles use the saved separator, and Recipe falls back to a valid WebPage. No settings change.

= 4.1.5 =
Security release: a password-protected post no longer leaks its text in meta tags, schema or /llms-full.txt, and the admin-bar score is limited to editors. Redirection sources keep their path and encoding, and comment-page canonicals point at the post.

= 4.1.4 =
Bug-fix release: uncapped XML sitemaps, correct lastmod and canonical URLs, real redirect handling for non-English slugs, no invented schema data and no raw %title% placeholders. Instant Indexing is opt-in on new installs. Review your redirects and the Modules screen after the update.

= 4.1.3 =
Maintenance release: WordPress Plugin Check now reports no errors and no warnings. No settings change; existing data is kept.

= 4.1.2 =
Maintenance release: the GA4 tag now loads through the WordPress script API and Plugin Check reports no errors. No settings change; existing data is kept.

= 4.1.0 =
First stable 4.1.0 release. WordPress.org compliance, escaped admin output, stricter uninstall cleanup and a shorter readme description. No settings change; existing data is kept.
`;
