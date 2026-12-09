<div align="center">
  <img src="screenshots/logo.png" alt="GoPixel SEO Studio" width="112" height="112" />
</div>

<h1 align="center">GoPixel SEO Studio</h1>

<p align="center">
  <strong>A modular WordPress SEO suite for the AI-search era.</strong><br />
  27 modules · 48 schema types · 14-point site audit · 15-point content score
</p>

<p align="center">
  <a href="https://github.com/GoPixel-Web/gopixel-seo-studio/releases/tag/v4.2.0"><img src="https://img.shields.io/badge/version-4.2.0-4f46e5?style=for-the-badge" alt="Version 4.2.0" /></a>
  <a href="https://github.com/GoPixel-Web/gopixel-seo-studio/releases/tag/v4.2.0"><img src="https://img.shields.io/badge/status-stable-16a34a?style=for-the-badge" alt="Stable release" /></a>
  <a href="https://wordpress.org/"><img src="https://img.shields.io/badge/WordPress-6.0%2B-21759b?style=for-the-badge&logo=wordpress&logoColor=white" alt="WordPress 6.0+" /></a>
  <a href="https://www.php.net/"><img src="https://img.shields.io/badge/PHP-7.4%2B-777bb4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 7.4+" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--2.0--or--later-34d399?style=for-the-badge" alt="GPL-2.0-or-later" /></a>
</p>

<p align="center">
  <a href="gopixel-seo-studio.zip"><img src="https://img.shields.io/badge/Download-GoPixel_SEO_Studio_4.2.0-4f46e5?style=for-the-badge&logo=wordpress&logoColor=white" alt="Download GoPixel SEO Studio 4.2.0" /></a>
  &nbsp;
  <a href="https://github.com/GoPixel-Web/gopixel-seo-studio/releases/tag/v4.2.0"><img src="https://img.shields.io/badge/Latest_release-v4.2.0-6d28d9?style=for-the-badge" alt="Latest release v4.2.0" /></a>
  &nbsp;
  <a href="GoPixel-SEO-Studio-v4.0.8-Beta-Launch-Guide.pdf"><img src="https://img.shields.io/badge/Read-Launch_Guide-0f172a?style=for-the-badge" alt="Read the launch guide" /></a>
  &nbsp;
  <a href="https://tastewp.com/r/0Ju0wOa5"><img src="https://img.shields.io/badge/Try_it_free-TasteWP_dummy_site-22c55e?style=for-the-badge" alt="Try GoPixel SEO Studio on a free TasteWP dummy site" /></a>
</p>

<div align="center">
  <img src="screenshots/banner.png" alt="GoPixel SEO Studio — modular WordPress SEO for the AI-search era" width="100%" />
</div>

> ### 🚀 Try it out on your free dummy site
> **Click here => [https://tastewp.com](https://tastewp.com/r/0Ju0wOa5)**
>
> TasteWP spins up a disposable WordPress install in your browser. Upload `gopixel-seo-studio.zip`, switch the modules on and test them on a scratch site — no hosting, no database and no risk to a real WordPress install.

> **Stable release.** GoPixel SEO Studio 4.2.0 adds the hooks that a Pro add-on needs: the `gopixel_seo_modules` and `gopixel_seo_module_defaults` filters, so an add-on plugin adds its modules to the same Modules screen, and `GoPixel_SEO_Studio_Plugin::is_pro()`. No module changed and no setting moved, so every module keeps its state. The 4.1 fixes stay in place: Instant Indexing covers custom post types and WooCommerce products, a nofollow auto link keeps its `rel` attribute, and a Table of Contents heading that spans more than one line is found. Tested on WordPress 6.1.1 and 7.2 with PHP 7.4, 8.3 and 8.4. As with any SEO plugin, install the update on a staging copy first and keep a verified backup you can restore — the plugin writes redirects, meta values and imported data, and it has no rollback. Review the [limitations](#limitations-and-known-issues) below before enabling a module on a live site.

---

## What is GoPixel SEO Studio?

GoPixel SEO Studio is a self-hosted WordPress SEO plugin that puts technical SEO, content optimization, structured data and AI-search visibility in one modular control panel. Every dashboard module can be switched off, so a site only loads the features it actually uses.

The 4.2.0 release ships **27 dashboard modules**, **48 Schema.org JSON-LD type settings** plus a **custom raw JSON-LD** option, a **14-check site-wide audit**, a **15-check per-post content analysis**, and **first-class SEO panels for Elementor, Divi, SeedProd, Beaver Builder and Bricks Builder**. It is built for publishers, agencies and site owners who want a focused alternative to bloated all-in-one SEO suites — without handing their content to a hosted SEO platform.

**Built by [GoPixel](https://gopixel.in). Lead developer: Kiran Mishra.**

### At a glance

| | |
| --- | --- |
| **Version** | 4.2.0 — stable release |
| **Dashboard modules** | 27, each with its own toggle |
| **Schema types** | 48 JSON-LD types plus custom raw JSON-LD |
| **Audits** | 14 site-wide checks · 15 per-post checks |
| **WordPress** | 6.0 or newer — tested on 6.1.1 and 7.2 |
| **PHP** | 7.4 or newer — tested on 7.4, 8.3 and 8.4 |
| **License** | GPL-2.0-or-later |
| **Package** | [`gopixel-seo-studio.zip`](gopixel-seo-studio.zip) · [v4.2.0 release](https://github.com/GoPixel-Web/gopixel-seo-studio/releases/tag/v4.2.0) |
| **Builder support** | Elementor · Divi · SeedProd · Beaver Builder · Bricks Builder · Gutenberg · classic editor |
| **Launch guide** | [`GoPixel-SEO-Studio-v4.0.8-Beta-Launch-Guide.pdf`](GoPixel-SEO-Studio-v4.0.8-Beta-Launch-Guide.pdf) |
| **Free demo site** | [Try it out on your free dummy site](https://tastewp.com/r/0Ju0wOa5) |

---

## Why this plugin is different

**Modular by design.** Every dashboard module has its own toggle. Turn off WooCommerce SEO on a blog, or disable local SEO on a SaaS site; the admin pages and frontend output go away with it.

**Content scoring while you write.** The editor sidebar analyzes the post as you work — title, description, headings, keyword use, links, images, readability and schema — and returns a 0–100 score with concrete fixes.

**Built for answer engines.** AI Visibility audits the signals that help ChatGPT, Perplexity, Gemini, Claude and Google AI Overviews understand and cite a site, and gives you direct control over AI crawler directives and `llms.txt`.

**Your data stays in WordPress.** No account, no cloud dashboard, no per-page API metering for the core SEO features. The Studio app is a local generator for the plugin package; the installed plugin runs on your server.

**No forced content rewriting.** The plugin measures and suggests. It does not silently rewrite your posts, change URLs, or replace your editorial workflow.

---

## Quick start

### Install the plugin

1. **Try it first (recommended):** [try it out on your free dummy site](https://tastewp.com/r/0Ju0wOa5) — TasteWP launches a disposable WordPress install in the browser.
2. Download [`gopixel-seo-studio.zip`](gopixel-seo-studio.zip).
3. In WordPress, go to **Plugins → Add New → Upload Plugin** and upload the ZIP.
4. Click **Install Now**, then **Activate Plugin**.
5. Open **GoPixel SEO Studio** in the WordPress sidebar and enable the modules you need.
6. Go to **Settings → Permalinks** and click **Save Changes** once to register the sitemap, feed and redirect routes.
7. Open the front end and confirm the modules you enabled are working before touching a production site.

A fresh 4.2.0 install enables these core modules: SEO Analyzer, 404 Monitor, Redirections, Schema, LLMs.txt, Image SEO, XML Sitemap, Webmaster Tools and the robots.txt manager. Instant Indexing is off by default, because it sends data to an external service. Everything else is opt-in.

### Verify the install

| Check | Expected result |
| --- | --- |
| `/sitemap_index.xml` | XML sitemap index, `200 OK` |
| `/llms.txt` | Markdown index, `200 OK` (module enabled) |
| `/news-sitemap.xml` | News sitemap (module enabled) |
| `/video-sitemap.xml` | Video sitemap (module enabled) |
| `/web-story-sitemap.xml` | Web Stories sitemap (module enabled) |
| `/feed/podcast/` | Podcast RSS feed (module enabled) |
| **GoPixel SEO → SEO Analyzer** | Site audit runs and stores a report |

> If a route returns `404`, re-save **Settings → Permalinks**. The plugin registers rewrite rules on activation, but a permalink flush is the reliable fix after moving a site or restoring a backup.

### Run the Studio app

The Studio app is the local React/Vite interface used to configure, preview and package the WordPress plugin. It is **not** required on the WordPress server.

```bash
git clone https://github.com/GoPixel-Web/gopixel-seo-studio.git
cd gopixel-seo-studio
bun install
cp .env.example .env    # optional: add your Gemini API key for AI features
bun run dev
```

Open **http://localhost:3000**. The app runs without a Gemini key; AI-assisted features stay disabled until `GEMINI_API_KEY` is set in `.env`.

```bash
bun run lint     # TypeScript check (tsc --noEmit)
bun run build    # Vite client build + bundled Express server in dist/
bun run start    # serve the production build
```

Use `npm` instead of `bun` if you prefer; the scripts are the same. The repository ships a `bun.lock`, so Bun is the reproducible default.

---

## Feature highlights

### 🔍 Technical SEO

A 14-point site-wide audit, a 404 monitor that logs hits and referrers, exact-match redirects with hit counters, IndexNow submission, XML sitemaps, webmaster verification and a virtual `robots.txt` manager.

### ✍️ Content optimization

A 15-point analysis covering title and description length, keyword placement and density, heading structure, internal and external links, image ALT text, readability, canonical URL, robots directives and schema. Scores appear in the editor and in the posts list.

### 🤖 AI-search visibility

A deterministic six-check GEO audit, controls for five major AI crawlers, `llms.txt` and `llms-full.txt` generation, and discovery links that help answer engines find your content. No AI provider is called for the local audit.

### 🧩 Structured data

48 Schema.org JSON-LD types (plus a Custom raw JSON-LD option) with a connected `WebSite` / `Organization` / `BreadcrumbList` graph, plus dedicated Product, LocalBusiness, Podcast, FAQ, HowTo and article markup.

### 🧱 Page-builder compatibility

SEO controls live inside the editor you already build in — no switching to the WordPress post screen to set a title, canonical or schema.

| Builder | Where the panel lives |
| --- | --- |
| **Elementor** | *GoPixel SEO Studio* section in the page settings (Settings tab): live score badge, SEO title, description, focus keyword, canonical, robots index/follow, the 48-type schema picker and custom JSON-LD. The panel reads the shared post meta every time the editor loads and writes it back on save, so a value changed in the dashboard or the block editor can never be overwritten by a stale copy. |
| **Divi** | Floating GoPixel SEO panel in the Visual Builder canvas, opened with `?et_fb=1`. |
| **SeedProd** | Floating panel on SeedProd builder screens (`page=seedprod*`). |
| **Beaver Builder** | Floating panel when the builder canvas is active (`FLBuilderModel`). |
| **Bricks Builder** | Floating panel in the Bricks builder canvas (`?bricks=run`). |
| **Gutenberg** | Document sidebar with the full schema type list and a raw JSON-LD box. |
| **Classic editor** | GoPixel SEO metabox under the content editor. |

Every surface writes the same `_gopixel_*` meta keys, so the frontend head output, the stored content score and the REST meta stay in sync no matter which editor saved the post. The builder panels load only for logged-in users who can edit the current post, and save through a nonce- and capability-checked AJAX endpoint.

### 🚀 Publishing workflows

Table of contents, author box, related-link shortcodes, image SEO, local SEO, Google Web Stories metadata, news and video sitemaps, and a podcast RSS feed.

### 🔁 Migration and cleanup

One-click import from Rank Math, Yoast SEO and All in One SEO for supported fields, plus an optional uninstall cleanup setting that is **off by default**.

---

## Screenshots

Every screen below is a real WordPress install with the 4.2.0 package active.

### Module dashboard

All 27 modules on one screen, sorted by category, each with its own status badge and toggle. Disabled modules add no admin pages and no frontend output.

![GoPixel SEO Studio module cards: core SEO and technical modules](screenshots/module-cards-core-seo.png)

Core SEO and technical modules: Table of Contents, Author Box & E-E-A-T, Smart Interlinking, Analytics & GSC, Webmaster Tools, robots.txt Manager, RSS Feed Optimizer.

![GoPixel SEO Studio module cards: AI, audits, schema, indexing and sitemaps](screenshots/module-cards-ai-audit.png)

AI and audit modules alongside schema, indexing and sitemap modules: AI Visibility, SEO Analyzer, 404 Monitor, Redirections, Schema, LLMs Txt, Link Counter, Image SEO, Instant Indexing, XML Sitemap, News Sitemap, Video Sitemap.

![GoPixel SEO Studio module cards: integrations and local SEO](screenshots/module-cards-integrations.png)

Integrations and publishing: Google Web Stories, Podcast, ACF, AMP, bbPress, BuddyPress, WooCommerce and Local SEO.

### Block editor

The GoPixel SEO document sidebar: live content score, focus keyword, SEO title, meta description, canonicals, robots directives, the 48-type schema picker and a raw JSON-LD box.

![GoPixel SEO sidebar in the WordPress block editor](screenshots/block-editor-panel.png)

### Elementor

The *GoPixel SEO Studio* section in Elementor's page settings, reading and writing the same `_gopixel_*` post meta as the dashboard and the block editor.

![GoPixel SEO Studio section in the Elementor page settings](screenshots/elementor-panel.png)

### Site-wide SEO analyzer

Fourteen technical, security, performance and AI-readiness checks with the observed metric and a recommended action for every failure.

![Site-Wide SEO Analyzer with per-check status, metric and recommended action](screenshots/site-wide-analyzer.png)

---

## All 27 modules

Downtime is the enemy of SEO. Every module is independently switchable, so an unused integration cannot add admin clutter or frontend output.

### AI, audits & core SEO

| # | Module | What it does |
| --- | --- | --- |
| 1 | **AI Visibility** | Six-check citation-readiness audit for ChatGPT, Perplexity, Gemini, Claude and Google AI Overviews; allow/block `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot` and `Google-Extended`; AI discovery links. |
| 2 | **SEO Analyzer** | 14-point site-wide audit with weighted scores, stored reports and prioritised fixes. |
| 3 | **LLMs.txt** | Publishes `/llms.txt` and `/llms-full.txt` with curated site context for language models. |
| 4 | **Link Counter** | Counts internal outbound, external outbound and incoming links across published posts and pages; surfaces orphan content. |
| 5 | **Image SEO** | Flags missing ALT text and applies ALT/title templates on upload. WordPress core handles lazy loading. |
| 6 | **Table of Contents** | `[gopixel_toc]` shortcode with H2–H4 depth, ordered/unordered lists, optional title and custom class. |
| 7 | **Author Box** | `[gopixel_author_box]` with bio, social profiles, archive link and optional `Person` schema. |
| 8 | **Smart Interlinking** | `[gopixel_related_links]` renders contextually related posts; it does not inject links automatically. |
| 9 | **Local SEO** | Business profile, address, geo coordinates, opening hours, map and social links; outputs `LocalBusiness` or `Restaurant` schema. |
| 10 | **Schema Builder** | 48 JSON-LD types plus custom raw JSON-LD with a connected `WebSite` / `Organization` / `BreadcrumbList` graph and per-post schema selection. |

### Sitemaps, feeds & discovery

| # | Module | What it does |
| --- | --- | --- |
| 11 | **XML Sitemap** | Sitemap index plus posts, pages and categories, paginated by the `items_per_page` setting so every entry is listed. |
| 12 | **News Sitemap** | Google News sitemap for the last 48 hours with publication name, language, genres and stock tickers. |
| 13 | **Video Sitemap** | Discovers YouTube, Vimeo, Wistia and direct MP4 embeds and adds video metadata. |
| 14 | **Google Web Stories** | Publisher metadata, OpenGraph tags, canonicals and a dedicated `/web-story-sitemap.xml` for the `web-story` post type. |
| 15 | **Podcast** | `/feed/podcast/` RSS with episode audio, duration and artwork, plus `PodcastSeries` and `PodcastEpisode` schema. |
| 16 | **Instant Indexing** | IndexNow submission on publish and on demand, with key-file generation and an HTTP response log. |
| 17 | **Webmaster Tools** | Verification codes for Google, Bing, Baidu, Yandex and Pinterest, including pasted meta-tag extraction. |
| 18 | **Analytics & GSC** | GA4 `gtag` injection, IP anonymisation and administrator exclusion. |
| 19 | **robots.txt Manager** | Virtual `robots.txt` through the `robots_txt` filter: crawler directives, the sitemap pointer and a live default preview. It never reads or writes `.htaccess`. |
| 20 | **RSS Feed Optimizer** | Attribution before and after feed entries with `%site%`, `%url%`, `%link%`, `%title%`, `%author%` and `%year%` tokens, plus an optional media stripper. |

> **Note:** the Analytics module does **not** display Search Console reports. It provides GA4 tracking only. Google retired the sitemap ping endpoint in 2023, and the Bing ping never returned a success code, so both pings are gone.

### Commerce, community & integrations

| # | Module | What it does |
| --- | --- | --- |
| 21 | **WooCommerce** | Product and Offer schema with price, currency, availability, brand and reviews; product OpenGraph tags; optional `noindex` for out-of-stock products. |
| 22 | **ACF** | Scans ACF fields for content analysis, resolves `%acf(field_name)%` variables and supports image sitemaps. |
| 23 | **AMP** | Keeps canonical URLs, robots directives, OpenGraph tags and schema consistent on AMP endpoints. |
| 24 | **bbPress** | Adds `QAPage` and `DiscussionForumPosting` schema, improves forum canonical handling and `noindex`es thin replies. |
| 25 | **BuddyPress** | Profiles and groups get `Person` / `ProfilePage` schema and SEO metadata; the activity stream is `noindex`. |
| 26 | **Redirections** | Exact-match `301`, `302`, `307`, `410` and `451` rules with hit counters, plus automatic redirects when a post slug changes. |
| 27 | **404 Monitor** | Logs 404 URLs with hit counts and referrers, and turns any logged URL into a redirect in one click. |

### Also included

- **Breadcrumbs** — `[gopixel_breadcrumbs]` shortcode and `BreadcrumbList` JSON-LD.
- **Elementor integration** — a GoPixel SEO section in the Elementor page settings with score, title, description, focus keyword, canonical, robots, schema type and custom JSON-LD, saved to the same meta keys as the dashboard.
- **Divi, SeedProd, Beaver Builder and Bricks Builder** — a floating GoPixel SEO panel in each builder with the same fields and AJAX saving.
- **Gutenberg sidebar** — SEO title, description, canonical, robots, social tags and every supported schema type.
- **Rank Math / Yoast / AIOSEO importer** — copies supported fields without deleting source data.
- **Uninstall cleanup** — optional, disabled by default.

---

## Shortcodes

| Shortcode | Module | Purpose |
| --- | --- | --- |
| `[gopixel_toc]` | Table of Contents | In-post table of contents |
| `[gopixel_author_box]` | Author Box | Author bio and social links |
| `[gopixel_related_links]` | Smart Interlinking | Related posts by shared categories/tags |
| `[gopixel_local_seo]` | Local SEO | Renders the business details card |
| `[gopixel_breadcrumbs]` | Core | Breadcrumb trail |

---

## Architecture

This repository contains two deliverables:

1. **The installable plugin** — [`gopixel-seo-studio.zip`](gopixel-seo-studio.zip), a conventional WordPress plugin with an admin UI, editor integrations and frontend modules.
2. **The Studio generator app** — a React/Vite interface that assembles, previews and packages the plugin.

```text
.
├── assets/banner.svg                 Legacy artwork (previous release)
├── screenshots/                      README artwork: logo, banner, product shots
├── public/                           Static app assets
├── src/
│   ├── App.tsx                       Studio application entry
│   ├── components/                   Studio UI (dashboard, editor, download modal)
│   └── utils/
│       ├── wpPlugin/                 PHP source of truth (TypeScript template strings)
│       │   ├── mainPlugin.ts         Plugin bootstrap + version constant
│       │   ├── adminClass.ts         Menu, module cards, SEO columns
│       │   ├── analyzerClass.ts      Per-post checks
│       │   ├── seoAnalyzerClass.ts   Site-wide checks
│       │   └── readmeText.ts         Generated WordPress readme/changelog
│       └── wordpressPluginFiles.ts   ZIP assembly
├── server.ts                         Express server + optional Gemini API
├── gopixel-seo-studio.zip            Current 4.2.0 package
└── GoPixel-SEO-Studio-v4.0.8-Beta-Launch-Guide.pdf
```

### Source of truth

**The generated PHP lives only inside the TypeScript template strings under `src/utils/wpPlugin/*.ts`.** Do not unzip the package, edit its PHP, and re-zip it: the next Studio build will overwrite your changes. Edit the TypeScript template, then rebuild and re-test the package.

Because the PHP is inside template literals, a literal backtick in PHP or readme text must be escaped as `` \` ``. An unescaped backtick ends the template early and breaks the build.

### How the plugin runs

- `mainPlugin.ts` defines the plugin header, `GOPIXEL_SEO_VERSION` and the bootstrap.
- `adminClass.ts` registers the dashboard and conditionally adds submenus only for enabled modules.
- Frontend classes hook into WordPress only when their module is active.
- The robots.txt manager and the RSS feed optimizer are ordinary cards in the 27-module dashboard, each with its own toggle and admin page.
- Uninstall cleanup is opt-in; by default, deactivating or uninstalling leaves SEO data in place.

---

## Development

### Requirements

- Node.js 20+ or Bun 1.2+
- PHP 7.4+ with the `php` binary on `PATH` (for linting generated plugin files)
- WordPress 6.0+ on PHP 7.4+ for integration testing

### Install and run

```bash
bun install
cp .env.example .env
bun run dev
```

The Studio app starts at **http://localhost:3000**. See [`.env.example`](.env.example) for the optional Gemini key.

### Build and package

```bash
bun run lint
bun run build
```

The Studio's **Download Plugin (.zip)** button produces the installable package. The release ZIP in this repository is the current tested artifact and must not be regenerated for documentation-only changes.

### Testing checklist for plugin changes

- Run `bun run lint` and `bun run build`.
- Generate a fresh ZIP from the Studio.
- Unzip into a disposable WordPress install; activate with `WP_DEBUG` enabled.
- Check the PHP error log for notices and warnings.
- Exercise the changed module on the front end and in wp-admin.
- Confirm disabled modules add no menus or frontend output.
- Re-save permalinks after route changes.
- Test with a non-administrator role and confirm capability checks.
- Never test unreleased changes on a production site.

Release/versioning rules live in [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## Limitations and known issues

Read this before enabling the plugin on any site you care about.

| Area | 4.2.0 status |
| --- | --- |
| **Production use** | Supported for the WordPress and PHP versions listed above. Test the update on staging first and keep a verified restorable backup. |
| **Rollback** | No automatic rollback. Disabling a module stops its output, but it does not undo redirects, meta changes or imported data. |
| **`.htaccess` editor** | Not implemented. The plugin only manages a virtual `robots.txt`; WordPress core owns `.htaccess`. |
| **CAPTCHA** | Not implemented. The plugin ships no comment, login or form CAPTCHA; pair it with a dedicated anti-spam plugin. |
| **Gutenberg schema picker** | The sidebar exposes all 48 types plus custom JSON-LD. Custom JSON that is not valid JSON yet is discarded when the post saves — paste complete JSON-LD. |
| **Migration** | Copies supported fields only. Regex and conditional redirects are not migrated; review every imported record. |
| **Search Console** | No Search Console reporting or OAuth connection. Analytics covers GA4 tracking only. |
| **AI features** | AI-assisted keyword suggestions send the focus keyword only, never the post title or content, to Google Gemini. The buttons are shown to administrators. Do not submit confidential material as a keyword. |
| **Data changes** | Importing and redirect changes write to the database. Back up first; there is no undo. |

If any of these gaps block your use case, open an issue rather than assuming the feature is present.

---

## Documentation

| Document | What is inside |
| --- | --- |
| [**Beta launch guide (PDF)**](GoPixel-SEO-Studio-v4.0.8-Beta-Launch-Guide.pdf) | 11-page overview: install, module map, configuration, testing and launch checklist. |
| [**CHANGELOG.md**](CHANGELOG.md) | Full release history from 4.0.14 Beta to the 4.2.0 build. |
| [**CONTRIBUTING.md**](CONTRIBUTING.md) | Development setup, generated-PHP rules, release checklist and PR expectations. |
| [**SECURITY.md**](SECURITY.md) | Supported versions and private vulnerability reporting. |
| [**AGENTS.md**](AGENTS.md) | Internal version-bump and ZIP-build procedure. |
| [**Plugin readme**](src/utils/wpPlugin/readmeText.ts) | The WordPress-facing readme generated into the package. |

### Public endpoints

| Endpoint | Provided by |
| --- | --- |
| `/sitemap_index.xml` | XML Sitemap |
| `/news-sitemap.xml` | News Sitemap |
| `/video-sitemap.xml` | Video Sitemap |
| `/web-story-sitemap.xml` | Google Web Stories |
| `/feed/podcast/` | Podcast (slug configurable) |
| `/llms.txt` · `/llms-full.txt` | LLMs.txt |
| `/{indexnow-key}.txt` | Instant Indexing |
| `/robots.txt` | robots.txt manager (virtual filter) |

Rewrite rules are registered on activation. Re-save **Settings → Permalinks** after activation, migration or restore if an endpoint 404s.

---

## Changelog highlights

### 4.2.0

- **Modules from an add-on** — the `gopixel_seo_modules` and `gopixel_seo_module_defaults` filters let a separate plugin add modules to the Modules screen, with the same cards, toggles and "Enable All" behaviour.
- **One Pro check** — `GoPixel_SEO_Studio_Plugin::is_pro()` is true when the Pro add-on is installed and licensed. The free plugin ships no Pro code.

### 4.1.9

- **Every public post type in IndexNow** — the `publish_{$post_type}` hooks now register on `init` at priority 99, so a custom post type and a WooCommerce product registered by another plugin are submitted too, not only posts and pages.

### 4.1.8

- **No lost nofollow** — an auto link rule with both "new tab" and "nofollow" writes one `rel="noopener nofollow"` instead of two attributes, so the browser no longer drops nofollow.
- **Multi-line TOC headings** — the Table of Contents finds a heading whose text spans more than one line.
- **Every public post type in IndexNow** — the post type list now comes from `get_post_types()`, and attachments are left out.
- **Staging sites stay out** — no automatic submission runs while "Discourage search engines" is on.

### 4.1.7

- **Honest IndexNow result** — the manual Instant Indexing screen reports what the endpoint answered. An accepted batch and a refused one no longer read the same.
- **No self-redirect** — a rule whose target path equals its own source path is refused with a clear notice, so `/a` → `/a` cannot loop in the browser.
- **Correct titles** — the blog posts page uses its own page title when a static front page is set, and a paged archive reads `Category – Site – Page 2` instead of `Category – Site Page 2`.
- **Clean cron queue** — deactivation and uninstall remove the queued IndexNow events, so no submission runs while the plugin is off.
- **Valid schema only** — `FactCheck` (no rating) and `ImageObject` without a featured image fall back to a valid `WebPage` entity instead of an incomplete item.

### 4.1.6

- **Safe Rank Math import** — the importer no longer turns stored data into PHP objects. A redirect source list is read as JSON first, and a serialized value is accepted only as an array, with objects refused.
- **Table of Contents fixes** — two headings with the same text get `same-heading` and `same-heading-2` instead of one shared anchor, and the Collapsible setting is honoured instead of always on.
- **Instant Indexing leaves the save request** — a publish queues one WP-Cron event instead of a blocking call of up to 10 seconds, a noindex post is not submitted, and the request limit is 5 seconds.
- **Sitemap caching** — the post ID list behind the noindex `meta_query` is cached for an hour and cleared on every post save, so a sitemap request does not run the slow query.
- **Home and archive titles** — these views now use the saved title separator, the site name and the page number instead of the theme separator.
- **Recipe is valid** — a Recipe type without ingredients and instructions is published as a valid `WebPage` entity with `additionalType`, like the other types whose required fields the plugin does not hold.

### 4.1.5

- **Protected posts stop leaking text** — the meta description, the Open Graph and Twitter descriptions and the schema description no longer fall back to `post_content` while the post password is required, and `/llms-full.txt` leaves protected posts out. The admin-bar SEO score now needs `edit_post` on that post.
- **Redirect sources keep their path** — `add_redirect()` no longer passes a bare slug through `esc_url_raw()`, which turned `old-page` into a rule for `/http://old-page`. The admin form keeps `%xx` bytes, so a Hindi or Arabic slug pasted by hand matches. The loop check only deletes a local rule when the new target is local.
- **Valid schema, no invalid shells** — FAQPage, HowTo, QAPage, ItemList, Event, JobPosting and Review, whose required fields the plugin does not hold, are published as a valid `WebPage` entity with `additionalType` set to the chosen type.
- **Comment pages point home** — the canonical of `/post/comment-page-2/` is the post URL, because the comment pager is not `/post/2/`.
- **Smaller fixes** — `wp.editor.PluginSidebar` on WordPress 6.6 and later, the AI tab limited to administrators, newest-first `llms.txt`, and uninstall removes the non-underscored `gopixel_video_url` and `gopixel_video_duration` meta.

### 4.1.4

- **WordPress Plugin Check is clean** — the packaged build reports **no errors and no warnings**. Unprefixed bootstrap globals were renamed, every request value is unslashed and sanitized before it is used, and the Rank Math importer writes copied keys through `add_metadata()` instead of inserting into the meta table directly.
- **Annotations are the exception, not the rule** — the handful of direct queries that remain run against the plugin's own tables with prepared statements or a plugin-owned allow-list for the table name, and each carries a `phpcs:ignore` line that states why.
- **Smaller fixes** — the podcast meta box unslashes the audio URL and duration it saves, the Elementor style handle is registered with a version, and the notice flags the admin screens read after a redirect are sanitized display-only values.

### 4.1.0

- **Elementor panels open on the current values** — Elementor keeps its own copy of the GoPixel SEO fields in its page settings, and that copy went stale after a title or description was edited in the dashboard or the block editor: the panel showed the old text and publishing the page wrote it back over the newer values. The panel now takes the shared post meta on load and returns it on save, so both stores agree and nothing is lost.
- **Block editor saves stick** — the classic metabox is no longer registered for post types that use the block editor, because the editor posted that form back with page-load values and overwrote the sidebar. SEO title, description, focus keyword, Advanced, Schema and Social fields now keep what was typed.
- **Coexistence mode** — when Rank Math, Yoast SEO, All in One SEO, SEOPress or Slim SEO is active, GoPixel stops printing its own title, description, canonical, robots, social and schema tags and its sitemaps, so a site never ships duplicate head tags. Redirects, analytics, IndexNow, the metabox and the admin screens keep working, a notice names the plugin that owns the frontend, and rewrite rules are flushed when the other plugin is switched on or off.

### 4.0.14

- **451 survives migration** — a `451 Unavailable For Legal Reasons` rule imported from Rank Math SEO, Yoast SEO or All in One SEO keeps its status instead of being downgraded to `301`, matching what the redirect engine already accepts.
- **Module count corrected in the plugin header** — the WordPress plugin list now says 27 modules, like the dashboard, the readme and these docs.
- **Verified at the PHP floor** — every PHP file passes `php -l` under PHP 7.4.33, and the plugin runs clean (no notices, warnings or deprecations in `debug.log`) on a real WordPress 6.1 install as well as the PHP 8.3 test site.

### 4.0.13

- **RSS Feed Optimizer** — a new module that appends source attribution before and after every feed entry, using `%title%`, `%link%`, `%site%`, `%url%`, `%author%` and `%year%` tokens, and can strip images, video, audio, figures and iframes from feed content so scrapers cannot republish whole posts.
- **robots.txt Manager is now a real admin page** — a dedicated screen for the virtual `robots.txt` with crawler directives, AI bot rules and the sitemap pointer. When WordPress is set to discourage search engines, the module now steps aside and returns core's own output instead of overriding it.
- **Module catalogue completed** — all 27 modules appear in the dashboard, and the readme, Studio copy, README and docs agree on the count.
- **Redirect engine** — `451 Unavailable For Legal Reasons` is now honoured instead of silently falling back to `301`, and path matching ignores query strings and trailing slashes.
- **Lighter options table** — the redirect table, 404 log, index log and migration history are stored with autoload off, so they are no longer loaded from the options table on every request.
- **Instant Indexing** — off by default. When you turn it on, IndexNow submissions go to the configured search engines; the dead Bing sitemap ping is removed and TLS verification is no longer disabled.
- **Webmaster Tools** — the stored Search Console key is no longer echoed back into the settings form; the field shows the last four characters and a clear button instead.
- **Studio app hardening** — the local server binds to `127.0.0.1` by default, `/api/ai` rejects cross-origin calls and rate-limits requests, and API failures return generic messages.
- **Removed the `.htaccess` promises** — the plugin only manages a virtual `robots.txt`; the marketing copy and Studio screen no longer claim an `.htaccess` editor.

### 4.0.12

- **Schema library grown to 48 types** — Report, ScholarlyArticle, ItemList, ImageObject, ProductGroup, CreativeWorkSeries, Store, Hotel, EducationalOrganization, TouristAttraction, Festival, SportsEvent, MusicEvent, Service and more, each with its own field set and JSON-LD builder.
- **Custom raw JSON-LD** — pick `Custom` in any editor and the plugin emits your JSON-LD verbatim (adding `@context` when only `@graph` is present). Invalid or empty JSON falls back to the article entity.
- **SEO panels in page builders** — Elementor page settings plus a floating panel in Divi, SeedProd, Beaver Builder and Bricks Builder, all writing the shared meta keys and recomputing the content score.
- **Gutenberg sidebar** — the schema picker now lists every supported type and accepts custom JSON-LD.

### 4.0.8

- One-click migration from Rank Math SEO, Yoast SEO and All in One SEO for titles, descriptions, focus keywords, canonicals, robots directives, social tags, schema type, title separator, webmaster codes and exact-match redirects. Source data is copied, never deleted.
- Optional **Delete all data on uninstall** setting, off by default.

### 4.0.7

- Fresh installs now enable a focused ten-module core set; the rest are opt-in.
- Existing all-on installs migrate once to the recommended set without losing custom toggles.

### 4.0.0

- Modular dashboard with dynamic admin submenus.
- AI Visibility, SEO Analyzer, Link Counter, News Sitemap, Podcast, ACF, AMP, bbPress, BuddyPress and Web Stories modules.
- Schema Builder expanded to 35 types.

See [**CHANGELOG.md**](CHANGELOG.md) for 4.0.1–4.0.7 fixes, including the 4.0.1 security hardening and the 4.0.5 sitemap response fix.

---

## Support

- **Bug reports and feature requests:** [GitHub Issues](https://github.com/GoPixel-Web/gopixel-seo-studio/issues)
- **Security vulnerabilities:** use [private vulnerability reporting](https://github.com/GoPixel-Web/gopixel-seo-studio/security/advisories/new) — never a public issue. See [SECURITY.md](SECURITY.md).
- **Product and company:** [gopixel.in](https://gopixel.in)

When reporting a bug, include the plugin version, WordPress and PHP versions, active theme, the modules enabled, exact reproduction steps, and the relevant PHP or browser console error. Remove personal data and license keys from logs.

This is a volunteer-maintained project. There is no guaranteed response time or support SLA.

---

## Contributing

Contributions are welcome, especially reproducible bug reports, compatibility testing and documentation fixes. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. All contributions are accepted under GPL-2.0-or-later.

---

## License

GoPixel SEO Studio is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License, version 2 or (at your option) any later version**. It is distributed in the hope that it will be useful, but **without any warranty**, including without the implied warranty of merchantability or fitness for a particular purpose.

See [LICENSE](LICENSE) for the complete GPLv2 text, or <https://www.gnu.org/licenses/gpl-2.0.html>.

---

<p align="center">
  <strong>GoPixel SEO Studio 4.2.0 · Stable Release</strong><br />
  Built by <a href="https://gopixel.in">GoPixel</a> · Lead developer Kiran Mishra<br />
  <sub>Test on staging. Keep a backup. Ship carefully.</sub>
</p>
