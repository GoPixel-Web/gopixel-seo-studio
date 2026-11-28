import {
  SnippetData,
  SocialPreviewData,
  SchemaData,
  LocalSeoSettings,
  TocSettings,
  AuthorBoxSettings,
  InterlinkingSettings,
} from '../types/seo';

export interface SamplePreset {
  id: string;
  name: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  snippet: SnippetData;
  content: string;
  social: SocialPreviewData;
  schema: SchemaData;
}

export const DEFAULT_LOCAL_SEO_SETTINGS: LocalSeoSettings = {
  businessType: 'LocalBusiness',
  businessName: 'GoPixel Digital Agency',
  alternateName: 'GoPixel',
  url: 'https://gopixel.in',
  logo: 'https://gopixel.in/wp-content/uploads/gopixel-logo.png',
  image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=800&fit=crop&q=80',
  streetAddress: 'Plot 42, Tech Cyber City, Sector 5',
  locality: 'Bengaluru',
  region: 'Karnataka',
  postalCode: '560103',
  country: 'IN',
  latitude: 12.9716,
  longitude: 77.5946,
  telephone: '+91 98765 43210',
  email: 'contact@gopixel.in',
  priceRange: '$$',
  openingHours: [
    { day: 'Monday', opens: '09:00', closes: '18:00' },
    { day: 'Tuesday', opens: '09:00', closes: '18:00' },
    { day: 'Wednesday', opens: '09:00', closes: '18:00' },
    { day: 'Thursday', opens: '09:00', closes: '18:00' },
    { day: 'Friday', opens: '09:00', closes: '18:00' },
    { day: 'Saturday', opens: '10:00', closes: '16:00' },
    { day: 'Sunday', opens: '00:00', closes: '00:00', closed: true },
  ],
  mapEmbedUrl: 'https://maps.google.com/maps?q=Bengaluru%20Tech%20Park&t=&z=13&ie=UTF8&iwloc=&output=embed',
  socialProfiles: [
    'https://gopixel.in',
    'https://twitter.com/gopixel_in',
    'https://linkedin.com/company/gopixel',
    'https://facebook.com/gopixel.official',
  ],
};

export const DEFAULT_TOC_SETTINGS: TocSettings = {
  enabled: true,
  title: 'Table of Contents',
  depth: 3,
  collapsible: true,
  autoInsert: false,
  shortcodeTag: 'gopixel_toc',
};

export const DEFAULT_AUTHOR_BOX_SETTINGS: AuthorBoxSettings = {
  enabled: true,
  authorName: 'Kiran Mishra',
  authorTitle: 'Founder & Principal SEO Architect',
  bio: 'Kiran Mishra is the founder of GoPixel (https://gopixel.in) with over a decade of hands-on expertise building enterprise WordPress search optimization suites and schema engines.',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&q=80',
  website: 'https://gopixel.in',
  socialLinks: {
    twitter: 'https://twitter.com/kiranmishra',
    linkedin: 'https://linkedin.com/in/kiranmishra-gopixel',
    github: 'https://github.com/gopixel-in',
  },
  autoAppend: true,
  shortcodeTag: 'gopixel_author_box',
  enablePersonSchema: true,
};

export const DEFAULT_INTERLINKING_SETTINGS: InterlinkingSettings = {
  enabled: true,
  rules: [
    { id: '1', keyword: 'GoPixel SEO Studio', targetUrl: 'https://gopixel.in/seo-studio', openInNewTab: false, isNofollow: false },
    { id: '2', keyword: 'Local SEO', targetUrl: 'https://gopixel.in/local-seo-services', openInNewTab: false, isNofollow: false },
    { id: '3', keyword: 'Schema Markup', targetUrl: 'https://gopixel.in/schema-generator', openInNewTab: false, isNofollow: false },
    { id: '4', keyword: 'Gutenberg Editor', targetUrl: 'https://gopixel.in/wordpress-gutenberg', openInNewTab: false, isNofollow: false },
  ],
  maxTotalLinksPerPost: 5,
  linkOncePerKeyword: true,
  shortcodeTag: 'gopixel_related_links',
};

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'seo-tips-2026',
    name: 'GoPixel SEO Studio: Complete Optimization Demo',
    focusKeyword: 'GoPixel SEO Studio',
    secondaryKeywords: ['WordPress SEO plugin', 'Local SEO optimization', 'content optimization'],
    snippet: {
      title: 'GoPixel SEO Studio: Complete WordPress SEO Guide for 2026',
      slug: 'gopixel-seo-studio-guide-2026',
      description: 'Master GoPixel SEO Studio with our complete blueprint. Discover Local SEO, Table of Contents shortcodes, Author Box, and Smart Interlinking today!',
      canonicalUrl: 'https://gopixel.in/blog/gopixel-seo-studio-guide-2026',
      siteName: 'GoPixel SEO Studio',
      publishDate: '2026-03-15',
      author: 'Kiran Mishra',
    },
    social: {
      ogTitle: 'GoPixel SEO Studio: Complete WordPress SEO Guide for 2026',
      ogDescription: 'Master GoPixel SEO Studio with our complete blueprint. Discover Local SEO, Table of Contents shortcodes, Author Box, and Smart Interlinking.',
      ogImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop&q=80',
      ogType: 'article',
      twitterTitle: 'GoPixel SEO Studio: Complete WordPress SEO Guide for 2026',
      twitterDescription: 'Master GoPixel SEO Studio with our complete blueprint by Kiran Mishra. Real-time content optimization and rankings.',
      twitterImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop&q=80',
      twitterCard: 'summary_large_image',
    },
    schema: {
      schemaType: 'Article',
      headline: 'GoPixel SEO Studio: Complete WordPress SEO Guide for 2026',
      description: 'Master GoPixel SEO Studio with our complete 2026 blueprint featuring actionable checklists, Local SEO, and schema markup.',
      authorName: 'Kiran Mishra',
      publisherName: 'GoPixel',
      publisherLogo: 'https://gopixel.in/wp-content/uploads/gopixel-logo.png',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop&q=80',
      datePublished: '2026-03-15',
      dateModified: '2026-03-15',
    },
    content: `# GoPixel SEO Studio: The Ultimate WordPress Optimization Suite

In this complete guide, you will learn how **GoPixel SEO Studio** transforms standard WordPress websites into high-ranking organic traffic powerhouses. Developed by Kiran Mishra at GoPixel (https://gopixel.in), this suite unites on-page auditing, rich schema markup, and advanced on-site architecture into one seamless workflow.

[gopixel_toc title="In This Guide" depth="3"]

## Why GoPixel SEO Studio Dominates Modern Search
Google evaluates more than 200 ranking signals, yet on-page signals and technical precision remain the foundational pillars for establishing topic authority. By deploying GoPixel SEO Studio, site owners receive immediate visual feedback on keyword distribution, title appeal, and mobile readability before hitting publish.

![GoPixel SEO Studio Analytics Dashboard](https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&fit=crop&q=80)

Unlike legacy tools that slow down page loading, our modular architecture keeps your WordPress admin fast while maintaining full JSON-LD schema integration and native Gutenberg support.

## Local SEO and Knowledge Graph Architecture
For brick-and-mortar brands and regional service providers, **Local SEO** is the single highest-ROI growth channel. GoPixel SEO Studio embeds full Schema.org \`LocalBusiness\` structured data, geo-coordinates, and opening hours into your site header.

Use the \`[gopixel_local_seo]\` shortcode to instantly render an interactive business card with direct click-to-call links and Google Maps direction routing on your Contact page.

## Setting Up the Focus Keyword Matrix
A great article begins with understanding target search intent. When picking your primary keyword, verify that your title, permalink slug, and meta description communicate the exact value proposition that searchers expect.

For authoritative guidelines on webmaster best practices, check [Google Search Essentials](https://developers.google.com/search/docs/essentials). Adhering to these principles ensures long-term domain sustainability.

Furthermore, explore our internal guide on [on-page SEO fundamentals](https://gopixel.in/blog/on-page-seo-guide) to avoid keyword cannibalization.

## Real-Time Content Optimization and Readability
Writing for humans while optimizing for crawlers is an art form. Short paragraphs prevent reader fatigue on mobile devices, while structured H2 and H3 subheadings help skimmers digest key takeaways.

Keep your keyword density between 1% and 2.5%. Anything higher risks triggering over-optimization algorithmic penalties.

## Advanced Schema Markup and Structured Data
Rich snippets dramatically increase organic click-through rates. Adding Article, FAQ, LocalBusiness, and HowTo structured data gives search engines explicit contextual signals about your publication date, author credentials, and multimedia assets.

Check out our tutorial on [schema markup implementation](https://gopixel.in/blog/schema-markup-tutorial) for a copy-paste JSON-LD blueprint.

## Smart Interlinking and Shortcodes
Internal links pass PageRank and indexation priority through your website architecture. With GoPixel SEO Studio's automated interlinking engine, your defined pillar keywords automatically link to targeted destination pages across your content library.

[gopixel_related_links count="3"]

## Conclusion and Next Steps
With GoPixel SEO Studio as your tactical compass, achieving first-page rankings is no longer guesswork. Audit your title tags, verify your mobile previews, and export client reports to demonstrate tangible organic growth.

[gopixel_author_box]
`,
  },
  {
    id: 'unoptimized-draft',
    name: 'Unoptimized Blog Draft (Fixable Demo - Low Score)',
    focusKeyword: 'e-commerce seo',
    secondaryKeywords: ['online store marketing'],
    snippet: {
      title: 'Guide to Selling Stuff Online',
      slug: 'selling-online-notes',
      description: 'A few thoughts on making your online shop get some customers from Google.',
      canonicalUrl: 'https://example.com/selling-online-notes',
      siteName: 'My Random Blog',
      publishDate: '2026-01-10',
      author: 'Jordan',
    },
    social: {
      ogTitle: 'Guide to Selling Stuff Online',
      ogDescription: 'A few thoughts on making your online shop get some customers.',
      ogImage: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=1200&h=630&fit=crop&q=80',
      ogType: 'article',
      twitterTitle: 'Guide to Selling Stuff Online',
      twitterDescription: 'A few thoughts on making your online shop get some customers.',
      twitterImage: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=1200&h=630&fit=crop&q=80',
      twitterCard: 'summary_large_image',
    },
    schema: {
      schemaType: 'BlogPosting',
      headline: 'Guide to Selling Stuff Online',
      description: 'A brief unoptimized note about e-commerce.',
      authorName: 'Jordan',
      publisherName: 'My Store',
      publisherLogo: 'https://example.com/logo.png',
      imageUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=1200&h=630&fit=crop&q=80',
      datePublished: '2026-01-10',
      dateModified: '2026-01-10',
    },
    content: `Here are some quick notes on how to sell products through your website. Getting traffic is hard and you need to make sure people can find you on Google. You should write good product descriptions and take nice photos.

If you don't take good photos then nobody will want to buy anything from you. Also you need to ship things quickly so people don't leave bad reviews.

In order to do well you need to think about e-commerce seo at some point. Maybe look at other stores to see what they are doing. Good luck with your store.`,
  },
];
