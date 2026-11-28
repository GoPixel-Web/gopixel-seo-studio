export type SearchIntentType = 'Informational' | 'Commercial' | 'Transactional' | 'Navigational';

export interface SearchIntentInfo {
  intent: SearchIntentType;
  badgeColor: string;
  borderColor: string;
  textColor: string;
  description: string;
  recommendations: string[];
}

export function detectSearchIntent(keyword: string): SearchIntentInfo {
  if (!keyword || !keyword.trim()) {
    return {
      intent: 'Informational',
      badgeColor: 'bg-blue-500/20',
      borderColor: 'border-blue-500/40',
      textColor: 'text-blue-300',
      description: 'General informational content answering audience queries.',
      recommendations: [
        'Add a clear H2 answering the core query',
        'Include FAQs or step-by-step bullet points',
        'Use Table of Contents shortcode [gopixel_toc]',
      ],
    };
  }

  const kw = keyword.toLowerCase().trim();

  // 1. Transactional patterns
  const transactionalWords = [
    'buy', 'purchase', 'order', 'cheap', 'price', 'pricing', 'discount', 'coupon',
    'deal', 'deals', 'sale', 'shop', 'store', 'cart', 'checkout', 'hire', 'service',
    'subscribe', 'subscription', 'cost', 'quote', 'get quote', 'license'
  ];
  if (transactionalWords.some(w => new RegExp(`\\b${w}\\b`, 'i').test(kw))) {
    return {
      intent: 'Transactional',
      badgeColor: 'bg-emerald-500/20',
      borderColor: 'border-emerald-500/40',
      textColor: 'text-emerald-300',
      description: 'Users intend to make a purchase, hire a service, or complete a transaction.',
      recommendations: [
        'Place clear Call-To-Action (CTA) buttons above the fold',
        'Include pricing tables, guarantees, and WooCommerce Product Schema',
        'Address objections, refund policies, and customer security badges',
      ],
    };
  }

  // 2. Commercial / Investigation patterns
  const commercialWords = [
    'best', 'top', 'review', 'reviews', 'vs', 'versus', 'comparison', 'compare',
    'alternative', 'alternatives', 'pros and cons', 'recommended', 'ratings',
    'difference between', 'which is better'
  ];
  if (commercialWords.some(w => new RegExp(`\\b${w}\\b`, 'i').test(kw))) {
    return {
      intent: 'Commercial',
      badgeColor: 'bg-purple-500/20',
      borderColor: 'border-purple-500/40',
      textColor: 'text-purple-300',
      description: 'Users are investigating solutions, comparing options, and preparing to decide.',
      recommendations: [
        'Include a comparison table highlighting key feature differences',
        'Add pros & cons lists for each option evaluated',
        'Implement Review or Product Schema with star ratings',
        'Provide an unbiased verdict with an author bio [gopixel_author_box]',
      ],
    };
  }

  // 3. Navigational patterns
  const navigationalWords = [
    'login', 'log in', 'sign in', 'signin', 'portal', 'dashboard', 'official site',
    'homepage', 'customer service', 'support desk', 'account', 'app download'
  ];
  if (navigationalWords.some(w => new RegExp(`\\b${w}\\b`, 'i').test(kw))) {
    return {
      intent: 'Navigational',
      badgeColor: 'bg-amber-500/20',
      borderColor: 'border-amber-500/40',
      textColor: 'text-amber-300',
      description: 'Users are looking for a specific website, brand page, or login portal.',
      recommendations: [
        'Ensure exact brand name in the SEO Title and H1',
        'Provide direct links to official sign-in and account portals',
        'Use Organization or Brand Schema with official sameAs social links',
      ],
    };
  }

  // 4. Default: Informational
  return {
    intent: 'Informational',
    badgeColor: 'bg-blue-500/20',
    borderColor: 'border-blue-500/40',
    textColor: 'text-blue-300',
    description: 'Users are searching for knowledge, answers, tutorials, or guides.',
    recommendations: [
      'Provide a direct, concise summary answer within the first 100 words',
      'Use structured subheadings (H2, H3) with Table of Contents [gopixel_toc]',
      'Add FAQPage Schema to capture Google "People Also Ask" rich snippets',
      'Use smart internal links [gopixel_related_links] to deep topical guides',
    ],
  };
}
