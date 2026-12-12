# WordPress.org listing — what to send

The ZIP for the listing is `gopixel-seo-studio.zip` v4.3.7. It passed `bun run build:plugin`
and the official Plugin Check (no errors).

## 1. Before you submit

- Log in to WordPress.org with the account named `kiranmishra`. The readme says
  `Contributors: kiranmishra`, so the plugin is listed under that account. If the account has a
  different name, change the `Contributors:` line in `src/utils/wpPlugin/readmeText.ts` first.
- Upload form: <https://wordpress.org/plugins/developers/add/>
- Send the ZIP, not a link. Wait for the review answer by email.

## 2. What the form shows

| Field | Value |
| --- | --- |
| Plugin name | GoPixel SEO Studio |
| Slug | `gopixel-seo-studio` (from the plugin name and the folder in the ZIP) |
| Short description | Modular SEO plugin for WordPress: 48 schema type presets, XML sitemaps, LLMs.txt, redirects, robots.txt, and a built-in content score. |
| Tags | seo, schema, sitemap, llms.txt, redirects |
| Requires at least | 6.0 |
| Tested up to | 7.2 |
| Requires PHP | 7.4 |
| License | GPLv2 or later |

`Tested up to: 7.2` matches the local test site, which runs WordPress 7.2. Raise the number only
after a test on the newer version.

## 3. Text you may need to paste in the form

**Why this plugin exists:** GoPixel SEO Studio puts the work that most sites need in one place,
with one card per module, so a site loads only the code of the modules it uses.

**The paid add-on:** a separate plugin, GoPixel SEO Pro, adds twelve modules. The free plugin
lists them as locked cards, marked `Pro`, with a link to the store. No free feature stops working
without it, and no feature is time-limited.

**Data and privacy:** the plugin sends nothing to GoPixel. AI features call the Google Gemini API
only when an administrator clicks a button, with the key that the site owner saves. Instant
Indexing calls IndexNow. The readme has an `External services` section for both.

**No self-update:** the free plugin has no `Update URI` header and no update server. Updates come
from WordPress.org only.

## 4. SVN assets (after the plugin is approved)

Screenshots, banner and icon are not in the ZIP. Put them in the SVN `/assets` folder:

```
svn co https://plugins.svn.wordpress.org/gopixel-seo-studio/ gopixel-seo-studio-svn
cd gopixel-seo-studio-svn
cp "../assets/wp-org/"*.png assets/
svn add assets/*.png
svn ci -m "Add listing assets" --username kiranmishra
```

Files in `assets/wp-org`:

- `banner-1544x500.png`, `banner-772x250.png`, `icon-128x128.png`, `icon-256x256.png`
- `screenshot-1.png` — the dashboard module cards
- `screenshot-2.png` — locked Pro cards
- `screenshot-3.png` — the XML Sitemap screen on a free-only site (the media maps show as Pro)
- `screenshot-4.png` — the 404 Monitor

The four screenshots match the four captions in the readme `== Screenshots ==` section. If you
change one, change the other.

## 5. After the plugin is live

- Point the plugin URI and the docs link at the listing or at `gopixel.in/docs`.
- Add the WordPress.org link to the Freemius product form.
- Update the plugin from WordPress.org from then on: SVN trunk, not the GitHub release ZIP.
