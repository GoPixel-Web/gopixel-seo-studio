import { SeoAuditResult, SeoCheckItem, SnippetData, CheckStatus } from '../types/seo';

// Power words list matching Rank Math's dictionary
export const POWER_WORDS = [
  'ultimate', 'proven', 'essential', 'master', 'guide', 'best', 'secret', 'powerful',
  'easy', 'fast', 'quick', 'exclusive', 'boost', 'free', 'top', 'epic', 'complete',
  'growth', 'smart', 'hack', 'blueprint', 'formula', 'insider', 'breakthrough',
  'advanced', 'simple', 'actionable', 'effortless', 'supercharge', 'ranking',
];

// Sentiment words list
export const SENTIMENT_WORDS = [
  'best', 'worst', 'great', 'terrible', 'awesome', 'amazing', 'perfect', 'critical',
  'mistake', 'fail', 'flawless', 'warning', 'danger', 'shocking', 'delightful',
  'valuable', 'exceptional', 'essential', 'urgent', 'disaster', 'brilliant', 'effortless',
];

// Helper to count syllables in a word
function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]|ed|es|e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

// Calculate Flesch Reading Ease
export function calculateFleschScore(text: string): { score: number; label: string } {
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  if (words.length < 5) return { score: 75, label: 'Standard' };

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = words.length;

  let totalSyllables = 0;
  for (const w of words) {
    totalSyllables += countSyllables(w);
  }

  const asl = wordCount / sentenceCount; // Average sentence length
  const asw = totalSyllables / wordCount; // Average syllables per word
  const rawScore = 206.835 - (1.015 * asl) - (84.6 * asw);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let label = 'Standard';
  if (score >= 90) label = 'Very Easy (5th Grade)';
  else if (score >= 80) label = 'Easy (6th Grade)';
  else if (score >= 70) label = 'Fairly Easy (7th Grade)';
  else if (score >= 60) label = 'Standard (8th-9th Grade)';
  else if (score >= 50) label = 'Fairly Difficult (High School)';
  else if (score >= 30) label = 'Difficult (College)';
  else label = 'Very Confusing (Graduate)';

  return { score, label };
}

// Parse markdown & HTML content for elements
export function analyzeContent(
  content: string,
  focusKeyword: string,
  snippet: SnippetData
): SeoAuditResult {
  const normKw = (focusKeyword || '').trim().toLowerCase();
  const title = (snippet.title || '').trim();
  const normTitle = title.toLowerCase();
  const desc = (snippet.description || '').trim();
  const normDesc = desc.toLowerCase();
  const slug = (snippet.slug || '').trim().toLowerCase();
  const normContent = content.toLowerCase();

  // Words & Paragraphs
  const words = content.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const charCount = content.length;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  const paragraphs = content
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0);
  const paragraphCount = paragraphs.length;

  // Headings detection (both Markdown # and HTML <h>)
  const h1Matches = content.match(/^#\s+.+$|<h1[^>]*>.*?<\/h1>/gim) || [];
  const h2Matches = content.match(/^##\s+.+$|<h2[^>]*>.*?<\/h2>/gim) || [];
  const h3Matches = content.match(/^###\s+.+$|<h3[^>]*>.*?<\/h3>/gim) || [];
  const h4Matches = content.match(/^####\s+.+$|<h4[^>]*>.*?<\/h4>/gim) || [];
  const allSubheadings = [...h2Matches, ...h3Matches];

  // Images & Alt detection
  const mdImgMatches = content.match(/!\[(.*?)\]\((.*?)\)/g) || [];
  const htmlImgMatches = content.match(/<img[^>]+>/g) || [];
  const totalImages = mdImgMatches.length + htmlImgMatches.length;

  let imagesWithAlt = 0;
  let kwInImageAlt = false;
  mdImgMatches.forEach(img => {
    const alt = img.match(/!\[(.*?)\]/)?.[1] || '';
    if (alt.trim().length > 0) imagesWithAlt++;
    if (normKw && alt.toLowerCase().includes(normKw)) kwInImageAlt = true;
  });
  htmlImgMatches.forEach(img => {
    const alt = img.match(/alt=["'](.*?)["']/i)?.[1] || '';
    if (alt.trim().length > 0) imagesWithAlt++;
    if (normKw && alt.toLowerCase().includes(normKw)) kwInImageAlt = true;
  });

  // Links detection
  // Internal: starts with / or # or domain relative; External: starts with http/https
  const mdLinks = content.match(/\[(.*?)\]\((.*?)\)/g) || [];
  const htmlLinks = content.match(/<a\s+(?:[^>]*?\s+)?href=["'](.*?)["']/g) || [];
  let internalLinksCount = 0;
  let externalLinksCount = 0;

  mdLinks.forEach(l => {
    const urlMatch = l.match(/\]\((.*?)\)/)?.[1] || '';
    if (urlMatch.startsWith('http://') || urlMatch.startsWith('https://')) {
      externalLinksCount++;
    } else if (urlMatch.startsWith('/') || urlMatch.startsWith('#') || urlMatch.startsWith('.')) {
      internalLinksCount++;
    }
  });

  htmlLinks.forEach(l => {
    const urlMatch = l.match(/href=["'](.*?)["']/i)?.[1] || '';
    if (urlMatch.startsWith('http://') || urlMatch.startsWith('https://')) {
      externalLinksCount++;
    } else {
      internalLinksCount++;
    }
  });

  // Keyword Occurrences & Density
  let keywordOccurrences = 0;
  if (normKw.length > 0) {
    const escapedKw = normKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKw}\\b`, 'gi');
    const matches = normContent.match(regex);
    keywordOccurrences = matches ? matches.length : 0;
  }
  const keywordDensity = wordCount > 0 ? Number(((keywordOccurrences / wordCount) * 100).toFixed(2)) : 0;

  // First 10% check
  const first10PercentWordCount = Math.max(20, Math.floor(wordCount * 0.1));
  const first10PercentText = words.slice(0, first10PercentWordCount).join(' ').toLowerCase();
  const keywordInFirst10Percent = normKw ? first10PercentText.includes(normKw) : false;

  // Keyword in subheadings
  const kwInSubheadings = normKw
    ? allSubheadings.some(sh => sh.toLowerCase().includes(normKw))
    : false;

  // Table of contents detection
  const hasToc =
    normContent.includes('table of contents') ||
    normContent.includes('[toc]') ||
    normContent.includes('[gopixel_toc') ||
    normContent.includes('quick navigation') ||
    (content.includes('- [') && content.includes('](#'));

  // Paragraph length check (no paragraph > 120 words)
  let longParagraphsCount = 0;
  paragraphs.forEach(p => {
    const pWords = p.split(/\s+/).filter(w => w.length > 0).length;
    if (pWords > 120) longParagraphsCount++;
  });
  const shortParagraphsOk = longParagraphsCount === 0 && paragraphCount > 0;

  // Title analysis
  const kwInTitle = normKw ? normTitle.includes(normKw) : false;
  const kwAtTitleStart = normKw
    ? normTitle.startsWith(normKw) || normTitle.indexOf(normKw) < Math.floor(normTitle.length * 0.4)
    : false;
  const titleHasSentiment = SENTIMENT_WORDS.some(w => normTitle.includes(w));
  const titleHasPowerWord = POWER_WORDS.some(w => normTitle.includes(w));
  const titleHasNumber = /\d+/.test(title);

  // Meta Desc & Slug
  const kwInDesc = normKw ? normDesc.includes(normKw) : false;
  const cleanSlug = slug.replace(/[^a-z0-9-]/g, '');
  const kwInSlug = normKw ? cleanSlug.includes(normKw.replace(/\s+/g, '-')) : false;

  // Readability
  const flesch = calculateFleschScore(content);

  // BUILD CHECKLIST ITEMS ACCORDING TO RANK MATH RULES
  const checks: SeoCheckItem[] = [];

  // =================== 1. BASIC SEO ===================
  // 1. Focus Keyword in SEO Title (10 pts)
  checks.push({
    id: 'basic-kw-title',
    category: 'basic',
    title: 'Focus Keyword in the SEO Title',
    status: kwInTitle ? 'passed' : 'failed',
    scoreWeight: 10,
    earnedScore: kwInTitle ? 10 : 0,
    description: kwInTitle
      ? `Hurray! Your focus keyword "${focusKeyword}" appears in the SEO title.`
      : `Add your focus keyword "${focusKeyword || 'your keyword'}" to the SEO title so search engines understand your topic instantly.`,
    beginnerTip: 'The SEO title is the single most impactful on-page SEO signal. Searchers look for exact keyword matches when choosing which link to click.',
    fixAction: 'ai-title',
  });

  // 2. Focus Keyword in Meta Description (8 pts)
  checks.push({
    id: 'basic-kw-desc',
    category: 'basic',
    title: 'Focus Keyword in Meta Description',
    status: kwInDesc ? 'passed' : 'failed',
    scoreWeight: 8,
    earnedScore: kwInDesc ? 8 : 0,
    description: kwInDesc
      ? `Great! Your focus keyword appears in the meta description.`
      : `Insert your focus keyword in the meta description snippet to maximize click-through rate.`,
    beginnerTip: 'Google bolds keyword matches in the search results snippets, making your snippet stand out from competitors.',
    fixAction: 'ai-desc',
  });

  // 3. Focus Keyword in URL / Slug (5 pts)
  checks.push({
    id: 'basic-kw-slug',
    category: 'basic',
    title: 'Focus Keyword used in the URL / Slug',
    status: kwInSlug ? 'passed' : 'failed',
    scoreWeight: 5,
    earnedScore: kwInSlug ? 5 : 0,
    description: kwInSlug
      ? `Focus keyword was found in the permalink slug.`
      : `Use your focus keyword in the permalink URL slug (e.g. /${normKw.replace(/\s+/g, '-')}).`,
    beginnerTip: 'Short, keyword-rich permalinks look trustworthy and give bots direct confirmation of the page topic.',
    fixAction: 'ai-slug',
  });

  // 4. Focus Keyword in First 10% (5 pts)
  checks.push({
    id: 'basic-kw-first10',
    category: 'basic',
    title: 'Focus Keyword appears in the first 10% of content',
    status: keywordInFirst10Percent ? 'passed' : 'failed',
    scoreWeight: 5,
    earnedScore: keywordInFirst10Percent ? 5 : 0,
    description: keywordInFirst10Percent
      ? `Focus keyword appears near the beginning of your content.`
      : `Introduce your focus keyword in the introductory paragraph within the first 10% of the article.`,
    beginnerTip: 'Placing the primary keyword early confirms the page intent for readers immediately, reducing pogo-sticking (bounce rate).',
    fixAction: 'ai-content',
  });

  // 5. Focus Keyword found in content (4 pts)
  const kwFound = keywordOccurrences > 0;
  checks.push({
    id: 'basic-kw-content',
    category: 'basic',
    title: 'Focus Keyword found in the content',
    status: kwFound ? 'passed' : 'failed',
    scoreWeight: 4,
    earnedScore: kwFound ? 4 : 0,
    description: kwFound
      ? `Focus keyword found ${keywordOccurrences} time(s) across your article.`
      : `Your focus keyword does not appear in the body content. Use it naturally throughout the article.`,
    beginnerTip: 'Keywords tell crawlers what semantic topic this page covers.',
    metricValue: `${keywordOccurrences} times`,
  });

  // 6. Content Length (8 pts)
  let wordCountScore = 0;
  let wordCountStatus: CheckStatus = 'failed';
  if (wordCount >= 1000) {
    wordCountScore = 8;
    wordCountStatus = 'passed';
  } else if (wordCount >= 600) {
    wordCountScore = 5;
    wordCountStatus = 'passed';
  } else if (wordCount >= 300) {
    wordCountScore = 2;
    wordCountStatus = 'warning';
  }
  checks.push({
    id: 'basic-word-count',
    category: 'basic',
    title: 'Content length is sufficient',
    status: wordCountStatus,
    scoreWeight: 8,
    earnedScore: wordCountScore,
    description: wordCount >= 600
      ? `Your content is ${wordCount} words long. Good job on providing in-depth coverage!`
      : `Content is ${wordCount} words. Consider expanding to at least 600-1000 words for competitive topics.`,
    beginnerTip: 'Long-form comprehensive articles generally rank higher on Google because they answer follow-up queries.',
    metricValue: `${wordCount} words`,
  });

  // =================== 2. ADDITIONAL SEO ===================
  // 7. Focus Keyword in Subheading H2/H3 (6 pts)
  checks.push({
    id: 'add-kw-subheading',
    category: 'additional',
    title: 'Focus Keyword found in Subheadings (H2, H3)',
    status: kwInSubheadings ? 'passed' : (allSubheadings.length > 0 ? 'warning' : 'failed'),
    scoreWeight: 6,
    earnedScore: kwInSubheadings ? 6 : 0,
    description: kwInSubheadings
      ? `Focus keyword was found in at least one subheading.`
      : `Include the focus keyword in an H2 or H3 heading to structure the page hierarchy.`,
    beginnerTip: 'Subheadings guide Googlebot on how your content is partitioned into subtopics.',
    fixAction: 'ai-subheading',
  });

  // 8. Focus Keyword in Image Alt (4 pts)
  const imgAltOk = kwInImageAlt || (totalImages > 0 && imagesWithAlt > 0);
  checks.push({
    id: 'add-kw-image-alt',
    category: 'additional',
    title: 'Focus Keyword in image ALT attribute',
    status: kwInImageAlt ? 'passed' : (totalImages > 0 ? 'warning' : 'failed'),
    scoreWeight: 4,
    earnedScore: kwInImageAlt ? 4 : (totalImages > 0 ? 2 : 0),
    description: kwInImageAlt
      ? `Focus keyword found in image alt text.`
      : totalImages > 0
      ? `Add your focus keyword to the alt text of at least one descriptive image.`
      : `No images found. Adding relevant images with alt text helps Google Image search discovery.`,
    beginnerTip: 'Alt text assists visually impaired readers and gives Google context about visual content.',
  });

  // 9. Keyword Density (optimal 1.0% - 2.5%) (5 pts)
  let densityStatus: CheckStatus = 'failed';
  let densityScore = 0;
  if (keywordDensity >= 1.0 && keywordDensity <= 2.5) {
    densityStatus = 'passed';
    densityScore = 5;
  } else if ((keywordDensity > 0.5 && keywordDensity < 1.0) || (keywordDensity > 2.5 && keywordDensity <= 3.5)) {
    densityStatus = 'warning';
    densityScore = 3;
  } else if (keywordDensity > 3.5) {
    densityStatus = 'failed';
    densityScore = 1;
  }
  checks.push({
    id: 'add-kw-density',
    category: 'additional',
    title: 'Keyword Density is optimal (1.0% - 2.5%)',
    status: densityStatus,
    scoreWeight: 5,
    earnedScore: densityScore,
    description: densityStatus === 'passed'
      ? `Keyword density is ${keywordDensity}%, right in the sweet spot.`
      : keywordDensity > 2.5
      ? `Keyword density is high (${keywordDensity}%). Avoid keyword stuffing to prevent search penalties.`
      : `Keyword density is ${keywordDensity}%. Mention the keyword naturally a few more times.`,
    beginnerTip: 'Maintain a natural writing tone. Over-optimizing triggers helpful content filters.',
    metricValue: `${keywordDensity}%`,
  });

  // 10. URL Length (< 75 characters) (4 pts)
  const slugLength = slug.length;
  const slugShort = slugLength > 0 && slugLength <= 75;
  checks.push({
    id: 'add-url-length',
    category: 'additional',
    title: 'URL / Slug length is concise (< 75 chars)',
    status: slugShort ? 'passed' : 'warning',
    scoreWeight: 4,
    earnedScore: slugShort ? 4 : 2,
    description: slugShort
      ? `URL length is ${slugLength} characters. Nice and concise.`
      : `URL length is ${slugLength} characters. Shorter URLs (< 75 chars) look cleaner in search.`,
    beginnerTip: 'Keep slugs focused only on target terms; strip out stop words like "the", "a", "of".',
    metricValue: `${slugLength} chars`,
  });

  // 11. External Links (4 pts)
  const hasExternal = externalLinksCount > 0;
  checks.push({
    id: 'add-external-links',
    category: 'additional',
    title: 'Link to external authoritative resources',
    status: hasExternal ? 'passed' : 'failed',
    scoreWeight: 4,
    earnedScore: hasExternal ? 4 : 0,
    description: hasExternal
      ? `You are linking to ${externalLinksCount} external resource(s). Great for citation trustworthiness!`
      : `Add at least one external link to an authoritative study, documentation, or source.`,
    beginnerTip: 'Linking out to credible external references demonstrates thorough research and builds trust.',
    metricValue: `${externalLinksCount} links`,
  });

  // 12. Internal Links (4 pts)
  const hasInternal = internalLinksCount > 0;
  checks.push({
    id: 'add-internal-links',
    category: 'additional',
    title: 'Internal links added to other articles',
    status: hasInternal ? 'passed' : 'failed',
    scoreWeight: 4,
    earnedScore: hasInternal ? 4 : 0,
    description: hasInternal
      ? `You have ${internalLinksCount} internal link(s) guiding readers deeper into your website.`
      : `No internal links detected. Add links to relevant guides or products on your own domain.`,
    beginnerTip: 'Internal links pass PageRank authority between pages and keep visitors engaged longer.',
    metricValue: `${internalLinksCount} links`,
    fixAction: 'ai-links',
  });

  // 13. URL contains numbers / clean structure (3 pts)
  const urlClean = !/[_?&=%]/.test(slug) && slug.length > 0;
  checks.push({
    id: 'add-url-clean',
    category: 'additional',
    title: 'URL uses clean lowercase hyphens',
    status: urlClean ? 'passed' : 'warning',
    scoreWeight: 3,
    earnedScore: urlClean ? 3 : 1,
    description: urlClean
      ? `URL structure is clean without query strings or underscores.`
      : `Ensure the URL only contains lowercase alphanumeric characters and hyphens.`,
    beginnerTip: 'Hyphens are interpreted by search engines as word separators, whereas underscores can merge words.',
  });

  // =================== 3. TITLE READABILITY ===================
  // 14. Focus Keyword at start of title (6 pts)
  checks.push({
    id: 'title-kw-start',
    category: 'title',
    title: 'Focus Keyword near the beginning of SEO title',
    status: kwAtTitleStart ? 'passed' : (kwInTitle ? 'warning' : 'failed'),
    scoreWeight: 6,
    earnedScore: kwAtTitleStart ? 6 : (kwInTitle ? 3 : 0),
    description: kwAtTitleStart
      ? `Focus keyword appears near the start of the SEO title.`
      : `Place the focus keyword within the first few words of the title for maximum weight.`,
    beginnerTip: 'Users read search engine results in an F-shaped pattern, scanning the leftmost words first.',
  });

  // 15. Title has sentiment (5 pts)
  checks.push({
    id: 'title-sentiment',
    category: 'title',
    title: 'SEO Title contains positive or negative sentiment',
    status: titleHasSentiment ? 'passed' : 'warning',
    scoreWeight: 5,
    earnedScore: titleHasSentiment ? 5 : 2,
    description: titleHasSentiment
      ? `Your title triggers emotional curiosity with sentiment words.`
      : `Include an emotional hook (e.g. Best, Effortless, Critical, Proven) to boost CTR.`,
    beginnerTip: 'Titles with emotional sentiment receive up to 7% higher CTR than neutral headlines.',
  });

  // 16. Title has Power Word (5 pts)
  checks.push({
    id: 'title-power-word',
    category: 'title',
    title: 'SEO Title contains a Power Word',
    status: titleHasPowerWord ? 'passed' : 'warning',
    scoreWeight: 5,
    earnedScore: titleHasPowerWord ? 5 : 2,
    description: titleHasPowerWord
      ? `Power word detected in your title. Great job!`
      : `Add at least one power word (e.g. Ultimate, Complete, Blueprint, Secret, Fast) to draw attention.`,
    beginnerTip: 'Power words make a promise of value that compels the user to click your link.',
  });

  // 17. Title has a number (4 pts)
  checks.push({
    id: 'title-number',
    category: 'title',
    title: 'SEO Title contains a number',
    status: titleHasNumber ? 'passed' : 'warning',
    scoreWeight: 4,
    earnedScore: titleHasNumber ? 4 : 1,
    description: titleHasNumber
      ? `Title contains a number (e.g., "7 Tips" or year "2026").`
      : `Headlines with numbers (e.g., "10 Proven Ways" or "2026") generate up to 36% more clicks.`,
    beginnerTip: 'Digits stand out visually from text blocks and signal structured, easy-to-digest content.',
  });

  // =================== 4. CONTENT READABILITY ===================
  // 18. Table of Contents (5 pts)
  checks.push({
    id: 'content-toc',
    category: 'content',
    title: 'Use a Table of Contents to structure content',
    status: hasToc ? 'passed' : 'warning',
    scoreWeight: 5,
    earnedScore: hasToc ? 5 : 1,
    description: hasToc
      ? `Table of Contents found! Enables Google sitelinks in search results.`
      : `Add a Table of Contents so readers can jump straight to the sections they need.`,
    beginnerTip: 'Google uses anchor jump links in tables of contents to award mini-sitelinks in search snippets.',
  });

  // 19. Short Paragraphs (5 pts)
  checks.push({
    id: 'content-short-paragraphs',
    category: 'content',
    title: 'Use short, scannable paragraphs (< 120 words)',
    status: shortParagraphsOk ? 'passed' : (paragraphCount === 0 ? 'failed' : 'warning'),
    scoreWeight: 5,
    earnedScore: shortParagraphsOk ? 5 : 2,
    description: shortParagraphsOk
      ? `All paragraphs are bite-sized and easy to read on mobile devices.`
      : `Found ${longParagraphsCount} paragraph(s) over 120 words. Break them up into 2-3 sentence chunks.`,
    beginnerTip: 'Mobile users get intimidated by walls of text. Keep paragraphs short with ample white space.',
  });

  // 20. Media in Content (5 pts)
  const hasMedia = totalImages > 0;
  checks.push({
    id: 'content-media',
    category: 'content',
    title: 'Content contains rich media (images or videos)',
    status: hasMedia ? 'passed' : 'warning',
    scoreWeight: 5,
    earnedScore: hasMedia ? 5 : 1,
    description: hasMedia
      ? `Content includes ${totalImages} image(s) or media assets.`
      : `Add visuals, infographics, or videos to increase dwell time and explain complex ideas.`,
    beginnerTip: 'Visual content reduces bounce rates and encourages readers to share the article.',
    metricValue: `${totalImages} media`,
  });

  // CALCULATE AGGREGATE SCORES
  let totalScore = 0;
  const categoryScores = {
    basic: { score: 0, max: 0, percentage: 0, passed: 0, total: 0 },
    additional: { score: 0, max: 0, percentage: 0, passed: 0, total: 0 },
    title: { score: 0, max: 0, percentage: 0, passed: 0, total: 0 },
    content: { score: 0, max: 0, percentage: 0, passed: 0, total: 0 },
  };

  checks.forEach(c => {
    totalScore += c.earnedScore;
    const cat = categoryScores[c.category];
    cat.score += c.earnedScore;
    cat.max += c.scoreWeight;
    cat.total += 1;
    if (c.status === 'passed') cat.passed += 1;
  });

  Object.values(categoryScores).forEach(cat => {
    cat.percentage = Math.round((cat.score / cat.max) * 100);
  });

  // Scale total score to 0 - 100
  const overallScore = Math.min(100, Math.max(0, Math.round(totalScore)));

  let scoreTier: 'poor' | 'fair' | 'good' | 'great' = 'poor';
  if (overallScore >= 80) scoreTier = 'great';
  else if (overallScore >= 65) scoreTier = 'good';
  else if (overallScore >= 50) scoreTier = 'fair';
  else scoreTier = 'poor';

  return {
    overallScore,
    scoreTier,
    categoryScores,
    checks,
    stats: {
      wordCount,
      charCount,
      readingTimeMin,
      paragraphCount,
      headingCounts: {
        h1: h1Matches.length,
        h2: h2Matches.length,
        h3: h3Matches.length,
        h4: h4Matches.length,
      },
      keywordDensity,
      keywordOccurrences,
      keywordInFirst10Percent,
      imageCount: totalImages,
      imagesWithAlt,
      internalLinksCount,
      externalLinksCount,
      fleschReadingScore: flesch.score,
      readabilityGrade: flesch.label,
    },
  };
}
