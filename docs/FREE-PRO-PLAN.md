# GoPixel SEO Studio: Free and Pro plan

Status: plan only. No code from this plan is built yet.

## Goal

Ship two products:

- **GoPixel SEO Studio (free):** a complete, useful SEO plugin. It goes to WordPress.org.
- **GoPixel SEO Studio Pro:** an add-on plugin with the heavy features. It needs the free plugin.

## Repos

| Repo | Visibility | Holds |
|---|---|---|
| `GoPixel-Web/gopixel-seo-studio` | public, as now | Free plugin and the Studio generator |
| `GoPixel-Web/gopixel-seo-studio-pro` | new, private | Pro add-on plugin, build script, license client |

Rules for the split:

1. The free ZIP holds no Pro code. WordPress.org rejects locked features inside a free plugin.
2. The free plugin must work alone. The Pro plugin never replaces free files.
3. The importer from Rank Math and Yoast stays free. It is the switch-over tool.

## What is never locked

Titles, meta description, canonical, OpenGraph and Twitter tags, breadcrumbs, module toggles, and the importer.

A crippled basic SEO plugin gets 1-star reviews. Keep the basics free.

## Modules free (15)

XML Sitemap, robots.txt Manager, Redirections, 404 Monitor, Analytics and GSC ping, Webmaster Tools,
Image SEO, Table of Contents, Author Box, RSS Feed Optimizer, Schema, Instant Indexing,
Link Counter, LLMs Txt, Local SEO.

## Modules Pro only (12)

AI Visibility, Site-wide SEO Analyzer, News Sitemap, Video Sitemap, Google Web Stories, Podcast,
ACF Support, AMP, bbPress, BuddyPress, WooCommerce, Smart Interlinking.

## Partial lines inside a module

| Module | Free | Pro |
|---|---|---|
| Schema | Article, WebPage, Organization, LocalBusiness, Person, Breadcrumb | 48+ other types, custom JSON-LD |
| Redirections | Exact match | Regex, wildcards, 410/451, bulk import, hit stats |
| 404 Monitor | Last 100 hits | Full log, export, auto-redirect |
| Instant Indexing | Submit the post you just saved | Automatic on publish, log, Google Indexing API |
| Image SEO | Templates for existing images | Bulk fill from file name, per-image override |
| Link Counter | Counts per post | Site-wide scan, orphan page report |

## First Pro release (5 modules)

AI Visibility, Site-wide SEO Analyzer, Smart Interlinking, WooCommerce, ACF Support.

Build the rest after the first five sell.

## Free 4.2.0: the hooks (done)

Small changes in the free plugin. No visible change, no module moved:

1. `apply_filters('gopixel_seo_modules', $modules)` in the dashboard module list.
2. `apply_filters('gopixel_seo_module_defaults', $defaults)` in `get_default_modules()`.
3. `GoPixel_SEO_Studio_Plugin::is_pro()` returns `class_exists('GoPixel_SEO_Pro_License')`, filtered by `gopixel_seo_is_pro`.

The Pro cards wait for the split release. The free ZIP still holds all 27 modules today. A card that
says "Pro" next to a module that still works would confuse users.

## The split release (with Pro)

This release removes the Pro modules from the free ZIP and adds the cards:

1. Move the 12 Pro module classes to the private repo, with their settings pages.
2. Add the Pro cards to the dashboard. Each card has a "Pro" badge and a link to the Pro page.
3. Mark the partial free/Pro behaviour inside the six shared modules.
4. Ship the free release together with Pro 1.0.0, so nobody loses a feature.

The Pro plugin:

1. Loads on `plugins_loaded` only if `GOPIXEL_SEO_VERSION` is 4.2.0 or later.
2. Shows one admin notice if the free plugin is missing or too old.
3. Registers its modules and pages with the two filters above.
4. Checks the license with your store. Shows a notice when the license is not active.

## Release order

1. Free 4.2.0: the hooks. Done.
2. Private repo: Pro skeleton, license client, one module. Test with a real license key.
3. Add the other four modules, then the split release with the cards.

Free stays on 4.x. Pro starts at 1.0.0.

## Risks

- **Existing beta users have all modules today.** Locking modules later looks like a bait and switch.
  Give every current install a free Pro license.
- **WordPress.org upsell rules.** Honest cards are allowed. Nag screens and hidden features are not.
  One card per module, one dismissible notice at most.
- **Support load.** Each Pro module doubles the surface you must test.

## Next step

Create the private repo and build the Pro skeleton. The free plugin has the hooks it needs.
