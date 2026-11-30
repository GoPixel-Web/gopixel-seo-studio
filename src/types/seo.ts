export type CheckStatus = 'passed' | 'warning' | 'failed';

export interface SeoCheckItem {
  id: string;
  category: 'basic' | 'additional' | 'title' | 'content';
  title: string;
  status: CheckStatus;
  scoreWeight: number;
  earnedScore: number;
  description: string;
  beginnerTip: string;
  metricValue?: string | number;
  fixAction?: 'ai-title' | 'ai-desc' | 'ai-slug' | 'ai-content' | 'ai-subheading' | 'ai-links';
}

export interface SeoAuditResult {
  overallScore: number; // 0 - 100
  scoreTier: 'poor' | 'fair' | 'good' | 'great';
  categoryScores: {
    basic: { score: number; max: number; percentage: number; passed: number; total: number };
    additional: { score: number; max: number; percentage: number; passed: number; total: number };
    title: { score: number; max: number; percentage: number; passed: number; total: number };
    content: { score: number; max: number; percentage: number; passed: number; total: number };
  };
  checks: SeoCheckItem[];
  stats: {
    wordCount: number;
    charCount: number;
    readingTimeMin: number;
    paragraphCount: number;
    headingCounts: { h1: number; h2: number; h3: number; h4: number };
    keywordDensity: number;
    keywordOccurrences: number;
    keywordInFirst10Percent: boolean;
    imageCount: number;
    imagesWithAlt: number;
    internalLinksCount: number;
    externalLinksCount: number;
    fleschReadingScore: number;
    readabilityGrade: string;
  };
}

export interface FocusKeyword {
  keyword: string;
  isPrimary: boolean;
  occurrences: number;
  density: number;
  foundInTitle: boolean;
  foundInDesc: boolean;
  foundInUrl: boolean;
  foundInHeadings: boolean;
}

export interface SnippetData {
  title: string;
  slug: string;
  description: string;
  canonicalUrl?: string;
  siteName?: string;
  publishDate?: string;
  author?: string;
}

export interface SocialPreviewData {
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterCard: 'summary_large_image' | 'summary';
}

export type SchemaType =
  | 'Article'
  | 'BlogPosting'
  | 'NewsArticle'
  | 'TechArticle'
  | 'Report'
  | 'ScholarlyArticle'
  | 'Product'
  | 'ProductGroup'
  | 'Service'
  | 'Offer'
  | 'FAQPage'
  | 'FAQ'
  | 'HowTo'
  | 'QAPage'
  | 'FactCheck'
  | 'LocalBusiness'
  | 'Organization'
  | 'Restaurant'
  | 'Person'
  | 'ProfilePage'
  | 'VideoObject'
  | 'AudioObject'
  | 'PodcastSeries'
  | 'PodcastEpisode'
  | 'Book'
  | 'Movie'
  | 'MusicAlbum'
  | 'Event'
  | 'Course'
  | 'JobPosting'
  | 'SoftwareApplication'
  | 'Recipe'
  | 'Dataset'
  | 'DiscussionForumPosting'
  | 'ItemList'
  | 'Store'
  | 'Hotel'
  | 'ImageObject'
  | 'CreativeWorkSeries'
  | 'EducationalOrganization'
  | 'Festival'
  | 'SportsEvent'
  | 'MusicEvent'
  | 'TouristAttraction'
  | 'Review'
  | 'MedicalWebPage'
  | 'RealEstateListing'
  | 'Vehicle'
  | 'SpecialAnnouncement'
  | 'Custom';

export interface SchemaData {
  schemaType: SchemaType;
  headline: string;
  description: string;
  authorName: string;
  publisherName: string;
  publisherLogo: string;
  imageUrl: string;
  datePublished: string;
  dateModified: string;
  price?: string;
  rating?: string;
  extraFields?: Record<string, string>;
}

export interface AiKeywordSuggestion {
  keyword: string;
  intent: string;
  volume: string;
  difficulty: string;
  cpc: string;
  trend: string;
}

export interface AiInternalLinkRecommendation {
  anchorText: string;
  targetTitle: string;
  targetUrl: string;
  contextSnippet: string;
  rationale: string;
  priority: string;
}

export interface ClientReportData {
  clientName: string;
  websiteUrl: string;
  reportDate: string;
  auditScore: number;
  summary: string;
  keyStrengths: string[];
  priorityFixes: string[];
}

export interface LocalSeoSettings {
  businessType: string;
  businessName: string;
  alternateName: string;
  url: string;
  logo: string;
  image: string;
  streetAddress: string;
  locality: string;
  region: string;
  postalCode: string;
  country: string;
  latitude: number;
  longitude: number;
  telephone: string;
  email: string;
  priceRange: string;
  openingHours: Array<{
    day: string;
    opens: string;
    closes: string;
    closed?: boolean;
  }>;
  mapEmbedUrl: string;
  socialProfiles: string[];
}

export interface TocSettings {
  enabled: boolean;
  title: string;
  depth: number;
  collapsible: boolean;
  autoInsert: boolean;
  shortcodeTag: string;
}

export interface AuthorBoxSettings {
  enabled: boolean;
  authorName: string;
  authorTitle: string;
  bio: string;
  avatarUrl: string;
  website: string;
  socialLinks: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    youtube?: string;
  };
  autoAppend: boolean;
  shortcodeTag: string;
  enablePersonSchema: boolean;
}

export interface InterlinkingRule {
  id: string;
  keyword: string;
  targetUrl: string;
  openInNewTab: boolean;
  isNofollow: boolean;
}

export interface InterlinkingSettings {
  enabled: boolean;
  rules: InterlinkingRule[];
  maxTotalLinksPerPost: number;
  linkOncePerKeyword: boolean;
  shortcodeTag: string;
}
