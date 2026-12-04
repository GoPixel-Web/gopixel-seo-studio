import JSZip from 'jszip';
import { MAIN_PLUGIN_PHP } from './wpPlugin/mainPlugin';
import { FRONTEND_PHP } from './wpPlugin/frontendClass';
import { SCHEMA_PHP } from './wpPlugin/schemaClass';
import { SITEMAP_PHP } from './wpPlugin/sitemapClass';
import { BREADCRUMBS_PHP } from './wpPlugin/breadcrumbsClass';
import { REDIRECTIONS_PHP } from './wpPlugin/redirectionsClass';
import { IMAGE_SEO_PHP } from './wpPlugin/imageSeoClass';
import { INSTANT_INDEXING_PHP } from './wpPlugin/instantIndexingClass';
import { ANALYZER_PHP } from './wpPlugin/analyzerClass';
import { ADMIN_PHP } from './wpPlugin/adminClass';
import { REST_API_PHP } from './wpPlugin/restApiClass';
import { LOCAL_SEO_PHP } from './wpPlugin/localSeoClass';
import { TOC_PHP } from './wpPlugin/tocClass';
import { AUTHOR_BOX_PHP } from './wpPlugin/authorBoxClass';
import { INTERLINKING_PHP } from './wpPlugin/interlinkingClass';
import { ELEMENTOR_PHP } from './wpPlugin/elementorClass';
import { BUILDER_SEO_PHP } from './wpPlugin/builderSeoClass';
import { BUILDER_SEO_JS, BUILDER_SEO_CSS } from './wpPlugin/builderSeoAssets';
import { LLMS_TXT_PHP } from './wpPlugin/llmsTxtClass';
import { WEBMASTER_PHP } from './wpPlugin/webmasterClass';
import { FILE_EDITOR_PHP } from './wpPlugin/fileEditorClass';
import { RSS_FEED_PHP } from './wpPlugin/rssFeedClass';
import { VIDEO_SITEMAP_PHP } from './wpPlugin/videoSitemapClass';
import { WOOCOMMERCE_PHP } from './wpPlugin/woocommerceClass';
import { ANALYTICS_PHP } from './wpPlugin/analyticsClass';
import { AI_VISIBILITY_PHP } from './wpPlugin/aiVisibilityClass';
import { SEO_ANALYZER_PHP } from './wpPlugin/seoAnalyzerClass';
import { LINK_COUNTER_PHP } from './wpPlugin/linkCounterClass';
import { NEWS_SITEMAP_PHP } from './wpPlugin/newsSitemapClass';
import { PODCAST_PHP } from './wpPlugin/podcastClass';
import { ACF_PHP } from './wpPlugin/acfClass';
import { AMP_PHP } from './wpPlugin/ampClass';
import { BBPRESS_PHP } from './wpPlugin/bbpressClass';
import { BUDDYPRESS_PHP } from './wpPlugin/buddypressClass';
import { WEB_STORIES_PHP } from './wpPlugin/webStoriesClass';
import { ADMIN_PAGES_PHP } from './wpPlugin/adminPagesClass';
import { MIGRATOR_PHP } from './wpPlugin/migratorClass';
import { UNINSTALL_PHP } from './wpPlugin/uninstallFile';
import { GUTENBERG_JS, GUTENBERG_CSS, ADMIN_CSS } from './wpPlugin/gutenbergAssets';
import { README_TXT } from './wpPlugin/readmeText';

export interface PluginFile {
  name: string;
  path: string;
  language: string;
  content: string;
  description: string;
}

export const WORDPRESS_PLUGIN_FILES: PluginFile[] = [
  {
    name: 'gopixel-seo-studio.php',
    path: 'gopixel-seo-studio/gopixel-seo-studio.php',
    language: 'php',
    description: 'Main GoPixel SEO Studio v4.1.0-rc.1 entry file with centralized toggleable module registry and autoloader.',
    content: MAIN_PLUGIN_PHP,
  },
  {
    name: 'uninstall.php',
    path: 'gopixel-seo-studio/uninstall.php',
    language: 'php',
    description: 'Optional uninstall cleanup that removes GoPixel data only when the site owner enabled it in General Settings.',
    content: UNINSTALL_PHP,
  },
  {
    name: 'class-gopixel-migrator.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-migrator.php',
    language: 'php',
    description: 'One-click importer for Rank Math, Yoast SEO and All in One SEO posts, settings, schema and redirects.',
    content: MIGRATOR_PHP,
  },
  {
    name: 'class-gopixel-admin-pages.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-admin-pages.php',
    language: 'php',
    description: 'Dynamic WordPress Admin settings screens and nonce-verified handlers for all v4.0 modules.',
    content: ADMIN_PAGES_PHP,
  },
  {
    name: 'class-gopixel-ai-visibility.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-ai-visibility.php',
    language: 'php',
    description: 'AI Visibility (GEO) audit engine and AI search crawler robots.txt directives (GPTBot, PerplexityBot, ClaudeBot, Google-Extended).',
    content: AI_VISIBILITY_PHP,
  },
  {
    name: 'class-gopixel-seo-analyzer.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-seo-analyzer.php',
    language: 'php',
    description: 'Site-wide technical SEO analyzer auditing WordPress configuration, SSL, permalinks, sitemaps, orphan posts, and security.',
    content: SEO_ANALYZER_PHP,
  },
  {
    name: 'class-gopixel-link-counter.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-link-counter.php',
    language: 'php',
    description: 'Internal outbound, external outbound, and incoming link counter with orphan post detection and WP Posts column.',
    content: LINK_COUNTER_PHP,
  },
  {
    name: 'class-gopixel-news-sitemap.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-news-sitemap.php',
    language: 'php',
    description: 'Google News XML Sitemap (/news-sitemap.xml) with 48-hour sliding window, genres, and stock tickers.',
    content: NEWS_SITEMAP_PHP,
  },
  {
    name: 'class-gopixel-podcast.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-podcast.php',
    language: 'php',
    description: 'Apple Podcasts & Spotify compliant RSS feed (/feed/podcast), episode metabox, and PodcastEpisode JSON-LD Schema.',
    content: PODCAST_PHP,
  },
  {
    name: 'class-gopixel-acf.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-acf.php',
    language: 'php',
    description: 'Advanced Custom Fields (ACF) content scanner, %acf(field_name)% variables, and ACF Image Sitemap integration.',
    content: ACF_PHP,
  },
  {
    name: 'class-gopixel-amp.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-amp.php',
    language: 'php',
    description: 'Official AMP & AMPforWP compatibility outputting canonicals, OpenGraph, and JSON-LD Schema.',
    content: AMP_PHP,
  },
  {
    name: 'class-gopixel-bbpress.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-bbpress.php',
    language: 'php',
    description: 'bbPress Forums & Topics SEO templates, DiscussionForumPosting/QAPage Schema, and thin-archive noindex rules.',
    content: BBPRESS_PHP,
  },
  {
    name: 'class-gopixel-buddypress.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-buddypress.php',
    language: 'php',
    description: 'BuddyPress Member Profiles & Groups SEO with OpenGraph and ProfilePage / Person Schema.',
    content: BUDDYPRESS_PHP,
  },
  {
    name: 'class-gopixel-web-stories.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-web-stories.php',
    language: 'php',
    description: 'Google Web Stories compatibility with AMP-safe OpenGraph tags and /web-story-sitemap.xml.',
    content: WEB_STORIES_PHP,
  },
  {
    name: 'class-gopixel-local-seo.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-local-seo.php',
    language: 'php',
    description: 'Local SEO & Knowledge Graph module generating Schema.org LocalBusiness JSON-LD, operating hours, and [gopixel_local_seo] shortcode.',
    content: LOCAL_SEO_PHP,
  },
  {
    name: 'class-gopixel-toc.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-toc.php',
    language: 'php',
    description: 'Table of Contents module with auto-anchor generation on H2-H4, collapsible navigation, and [gopixel_toc] shortcode.',
    content: TOC_PHP,
  },
  {
    name: 'class-gopixel-author-box.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-author-box.php',
    language: 'php',
    description: 'Author Box & E-E-A-T credentials card with Person Schema.org JSON-LD and [gopixel_author_box] shortcode.',
    content: AUTHOR_BOX_PHP,
  },
  {
    name: 'class-gopixel-interlinking.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-interlinking.php',
    language: 'php',
    description: 'Smart Interlinking Engine matching keywords to target URLs safely in content and rendering [gopixel_related_links].',
    content: INTERLINKING_PHP,
  },
  {
    name: 'class-gopixel-elementor.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-elementor.php',
    language: 'php',
    description: 'Elementor Page Builder compatibility engine extracting widget JSON data and injecting GoPixel SEO controls.',
    content: ELEMENTOR_PHP,
  },
  {
    name: 'class-gopixel-builder-seo.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-builder-seo.php',
    language: 'php',
    description: 'Shared GoPixel SEO panel for the Divi, SeedProd, Beaver Builder and Bricks Builder editors with AJAX meta saving.',
    content: BUILDER_SEO_PHP,
  },
  {
    name: 'class-gopixel-llms-txt.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-llms-txt.php',
    language: 'php',
    description: 'LLMs.txt standard generator providing curated Markdown indexes for ChatGPT, Claude, Gemini, and Perplexity AI crawlers.',
    content: LLMS_TXT_PHP,
  },
  {
    name: 'class-gopixel-webmaster.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-webmaster.php',
    language: 'php',
    description: 'Webmaster verification tags (Google, Bing, Baidu, Yandex, Pinterest).',
    content: WEBMASTER_PHP,
  },
  {
    name: 'class-gopixel-file-editor.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-file-editor.php',
    language: 'php',
    description: 'Virtual robots.txt manager: serves crawler directives through the robots_txt filter without touching .htaccess.',
    content: FILE_EDITOR_PHP,
  },
  {
    name: 'class-gopixel-rss-feed.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-rss-feed.php',
    language: 'php',
    description: 'RSS feed optimizer: before/after source attribution, token replacement and media stripping for scraper protection.',
    content: RSS_FEED_PHP,
  },
  {
    name: 'class-gopixel-video-sitemap.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-video-sitemap.php',
    language: 'php',
    description: 'Google Video sitemap (/video-sitemap.xml) and Image sitemap (/image-sitemap.xml) with ACF hook support.',
    content: VIDEO_SITEMAP_PHP,
  },
  {
    name: 'class-gopixel-woocommerce.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-woocommerce.php',
    language: 'php',
    description: 'WooCommerce SEO optimization engine with Product Schema JSON-LD, stock, price, reviews, and clean store URLs.',
    content: WOOCOMMERCE_PHP,
  },
  {
    name: 'class-gopixel-analytics.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-analytics.php',
    language: 'php',
    description: 'Google Analytics 4 (GA4) gtag tracking engine, Google Search Console integration, and automated sitemap pinging.',
    content: ANALYTICS_PHP,
  },
  {
    name: 'class-gopixel-frontend.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-frontend.php',
    language: 'php',
    description: 'Outputs document title rewriting, meta description, canonical URL, robots meta, OpenGraph tags, and Twitter Cards in wp_head.',
    content: FRONTEND_PHP,
  },
  {
    name: 'class-gopixel-schema.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-schema.php',
    language: 'php',
    description: 'Generates valid Schema.org JSON-LD structured data for Article, Product, FAQ, HowTo, BreadcrumbList, and WebSite.',
    content: SCHEMA_PHP,
  },
  {
    name: 'class-gopixel-sitemap.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-sitemap.php',
    language: 'php',
    description: 'XML Sitemap engine producing sitemap_index.xml, post-sitemap.xml, page-sitemap.xml with automatic search engine pinging.',
    content: SITEMAP_PHP,
  },
  {
    name: 'class-gopixel-breadcrumbs.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-breadcrumbs.php',
    language: 'php',
    description: 'Accessible, schema-compliant breadcrumb engine with shortcode [gopixel_breadcrumb] and template functions.',
    content: BREADCRUMBS_PHP,
  },
  {
    name: 'class-gopixel-redirections.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-redirections.php',
    language: 'php',
    description: '301/302 Redirection manager with auto-redirect on slug change and real-time 404 error logger.',
    content: REDIRECTIONS_PHP,
  },
  {
    name: 'class-gopixel-image-seo.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-image-seo.php',
    language: 'php',
    description: 'Automated Image SEO injecting missing ALT and Title attributes to images inside post content on the frontend.',
    content: IMAGE_SEO_PHP,
  },
  {
    name: 'class-gopixel-instant-indexing.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-instant-indexing.php',
    language: 'php',
    description: 'IndexNow protocol integration submitting published URLs directly to Bing, Yandex, and Naver with dynamic key file serving.',
    content: INSTANT_INDEXING_PHP,
  },
  {
    name: 'class-gopixel-analyzer.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-analyzer.php',
    language: 'php',
    description: '30+ on-page SEO scoring checks categorized into Basic SEO, Additional SEO, Title Readability, and Content Readability.',
    content: ANALYZER_PHP,
  },
  {
    name: 'class-gopixel-admin.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-admin.php',
    language: 'php',
    description: 'WordPress Admin UI for GoPixel SEO Studio with Local SEO, TOC, Author Box, Interlinking, Sitemaps, and Posts column scores.',
    content: ADMIN_PHP,
  },
  {
    name: 'class-gopixel-rest-api.php',
    path: 'gopixel-seo-studio/includes/class-gopixel-rest-api.php',
    language: 'php',
    description: 'REST API endpoints for real-time content analysis, AI keyword research, meta generation, and instant URL indexing.',
    content: REST_API_PHP,
  },
  {
    name: 'gopixel-seo-gutenberg.js',
    path: 'gopixel-seo-studio/assets/js/gopixel-seo-gutenberg.js',
    language: 'javascript',
    description: 'React script that registers the GoPixel SEO Studio sidebar in Gutenberg with live score, SERP preview, and shortcode helpers.',
    content: GUTENBERG_JS,
  },
  {
    name: 'gopixel-seo-gutenberg.css',
    path: 'gopixel-seo-studio/assets/css/gopixel-seo-gutenberg.css',
    language: 'css',
    description: 'Gutenberg editor sidebar styling with color-coded score gauges and SERP preview.',
    content: GUTENBERG_CSS,
  },
  {
    name: 'gopixel-builder-seo.js',
    path: 'gopixel-seo-studio/assets/js/gopixel-builder-seo.js',
    language: 'javascript',
    description: 'Floating GoPixel SEO panel script used inside the Divi, SeedProd, Beaver Builder and Bricks Builder editors.',
    content: BUILDER_SEO_JS,
  },
  {
    name: 'gopixel-builder-seo.css',
    path: 'gopixel-seo-studio/assets/css/gopixel-builder-seo.css',
    language: 'css',
    description: 'Styling for the floating GoPixel SEO builder panel.',
    content: BUILDER_SEO_CSS,
  },
  {
    name: 'gopixel-admin.css',
    path: 'gopixel-seo-studio/assets/css/gopixel-admin.css',
    language: 'css',
    description: 'WordPress Admin panel styles for dashboard modules, settings tables, and post list columns.',
    content: ADMIN_CSS,
  },
  {
    name: 'readme.txt',
    path: 'gopixel-seo-studio/readme.txt',
    language: 'text',
    description: 'Complete WordPress.org standard plugin readme file for GoPixel SEO Studio by GoPixel (Developer: Kiran Mishra).',
    content: README_TXT,
  },
];

/**
 * Creates and triggers the download of the ready-to-install WordPress plugin ZIP file
 */
export async function downloadWordPressPluginZip(): Promise<void> {
  const zip = new JSZip();

  // Create plugin root folder
  const pluginFolder = zip.folder('gopixel-seo-studio');
  if (!pluginFolder) {
    throw new Error('Failed to create plugin directory in ZIP');
  }

  // Add all files
  for (const file of WORDPRESS_PLUGIN_FILES) {
    const relativePath = file.path.replace(/^gopixel-seo-studio\//, '');
    pluginFolder.file(relativePath, file.content);
  }

  // Generate ZIP blob
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  // Trigger browser download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gopixel-seo-studio.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
