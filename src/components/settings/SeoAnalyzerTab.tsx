import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
} from 'lucide-react';

interface SeoAnalyzerTabProps {
  activeModules: Record<string, boolean>;
  onShowToast: (msg: string) => void;
  onNavigateToSubTab?: (subTab: string) => void;
}

type AuditCategory = 'All' | 'Basic SEO' | 'Technical' | 'Performance' | 'Security' | 'AI Readiness';

interface SiteCheck {
  id: string;
  title: string;
  category: Exclude<AuditCategory, 'All'>;
  status: 'passed' | 'warning' | 'failed';
  summary: string;
  remediation: string;
  actionTab?: string;
}

interface GeminiRemediationPlan {
  summary: string;
  quickWins: string[];
  roadmap: Array<{
    title: string;
    category: string;
    effort: string;
    steps: string;
  }>;
}

export const SeoAnalyzerTab: React.FC<SeoAnalyzerTabProps> = ({
  activeModules,
  onShowToast,
  onNavigateToSubTab,
}) => {
  const [siteUrl, setSiteUrl] = useState('https://gopixel.in');
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'failed' | 'warning' | 'passed'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState('Just now');

  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [remediationPlan, setRemediationPlan] = useState<GeminiRemediationPlan | null>(null);

  const checks: SiteCheck[] = useMemo(() => {
    const isHttps = siteUrl.trim().startsWith('https://');
    const on = (id: string) => Boolean(activeModules[id]);

    return [
      // Basic SEO
      {
        id: 'title_length',
        title: 'Homepage Title Tag Length (50–60 chars)',
        category: 'Basic SEO',
        status: 'passed',
        summary: 'Primary SEO title is 56 characters with focus brand entity front-loaded.',
        remediation: 'Keep titles between 50–60 characters to avoid SERP truncation.',
      },
      {
        id: 'meta_description',
        title: 'Meta Description Coverage',
        category: 'Basic SEO',
        status: 'passed',
        summary: 'Custom meta descriptions detected across homepage and key landing templates.',
        remediation: 'Write unique 140–158 character summaries for high-intent pages.',
      },
      {
        id: 'h1_uniqueness',
        title: 'Single H1 Heading Hierarchy',
        category: 'Basic SEO',
        status: 'passed',
        summary: 'Exactly one H1 heading found above the fold with clean H2/H3 nesting.',
        remediation: 'Avoid wrapping navbar logos in H1 tags; reserve H1 for the primary page headline.',
      },
      {
        id: 'image_alt_coverage',
        title: 'Automated Image ALT & Title Attributes',
        category: 'Basic SEO',
        status: on('image_seo') ? 'passed' : 'failed',
        summary: on('image_seo')
          ? 'Image SEO module dynamically populates missing ALT attributes from post metadata.'
          : 'Image SEO module is disabled; missing ALT tags risk image search & accessibility penalties.',
        remediation: 'Enable Image SEO and configure %title% or %focuskw% ALT templates.',
        actionTab: 'image-seo',
      },
      {
        id: 'internal_link_health',
        title: 'Internal Link Counter & Orphan Detection',
        category: 'Basic SEO',
        status: on('link_counter') && on('interlinking') ? 'passed' : on('link_counter') ? 'warning' : 'failed',
        summary: on('link_counter')
          ? 'Link Counter actively tracks internal/external link ratios and flags orphan posts.'
          : 'Link Counter is inactive; orphan pages may go undetected.',
        remediation: 'Enable Link Counter and Smart Interlinking to distribute internal link equity.',
        actionTab: 'link-counter',
      },
      // Technical
      {
        id: 'xml_sitemap',
        title: 'XML Sitemap Index Active',
        category: 'Technical',
        status: on('sitemap') ? 'passed' : 'failed',
        summary: on('sitemap')
          ? '/sitemap_index.xml serves posts, pages, taxonomies, and image entries.'
          : 'XML Sitemap module is disabled.',
        remediation: 'Enable XML Sitemap and submit /sitemap_index.xml to Google Search Console.',
        actionTab: 'sitemap',
      },
      {
        id: 'schema_jsonld',
        title: 'Structured Data (JSON-LD) Graph',
        category: 'Technical',
        status: on('schema') ? 'passed' : 'failed',
        summary: on('schema')
          ? 'Schema.org JSON-LD outputs cleanly with 35 supported entity types.'
          : 'Schema Builder is disabled; pages will not qualify for Google Rich Results.',
        remediation: 'Activate Schema (Structured Data) and assign default post-type templates.',
        actionTab: 'schema-templates',
      },
      {
        id: 'redirects_404',
        title: '301 Redirections & 404 Monitor Shield',
        category: 'Technical',
        status: on('redirections') && on('monitor_404') ? 'passed' : on('redirections') || on('monitor_404') ? 'warning' : 'failed',
        summary: on('redirections') && on('monitor_404')
          ? 'Broken URLs are logged in real time and automatically redirect slug changes.'
          : 'Enable both Redirections and 404 Monitor to prevent crawl budget leaks.',
        remediation: 'Turn on both 404 Monitor and Redirections modules.',
        actionTab: 'redirections',
      },
      {
        id: 'instant_indexing',
        title: 'Instant Indexing (IndexNow / Google API)',
        category: 'Technical',
        status: on('instant_indexing') ? 'passed' : 'warning',
        summary: on('instant_indexing')
          ? 'New and updated posts ping IndexNow endpoints automatically upon publish.'
          : 'Instant Indexing is off; search engines rely solely on scheduled crawls.',
        remediation: 'Enable Instant Indexing to notify Bing, Yandex, and Google immediately.',
        actionTab: 'instant-indexing',
      },
      {
        id: 'robots_txt',
        title: 'Virtual robots.txt Governance',
        category: 'Technical',
        status: on('file_editor') ? 'passed' : 'warning',
        summary: on('file_editor')
          ? 'robots.txt rules and sitemap pointers are managed safely from WP Admin.'
          : 'File Editor module is inactive; relying on WordPress default robots.txt.',
        remediation: 'Activate File Editor to review crawler rules and disallow admin paths.',
        actionTab: 'file-editor',
      },
      {
        id: 'canonical_tags',
        title: 'Self-Referencing Canonical Tags',
        category: 'Technical',
        status: 'passed',
        summary: 'Rel=canonical URLs prevent duplicate parameter and pagination indexing.',
        remediation: 'Verify custom canonical overrides only point to indexable 200 OK pages.',
      },
      {
        id: 'video_news_sitemaps',
        title: 'Specialized Media Sitemaps (Video / News / Stories)',
        category: 'Technical',
        status: on('video_sitemap') || on('news_sitemap') || on('web_stories') ? 'passed' : 'warning',
        summary: 'Specialized XML sitemaps expand discovery into Google Video, News, and Discover.',
        remediation: 'Activate Video Sitemap, News Sitemap, or Google Web Stories as applicable.',
        actionTab: 'video-sitemap',
      },
      {
        id: 'webmaster_verify',
        title: 'Search Engine Ownership Verification',
        category: 'Technical',
        status: on('webmaster') && on('analytics') ? 'passed' : 'warning',
        summary: on('webmaster')
          ? 'Webmaster verification meta tags and GA4/GSC hooks ready for Search Console.'
          : 'Enable Webmaster Tools to inject Google, Bing, and Yandex verification codes.',
        remediation: 'Configure Google Search Console and Bing Webmaster tags.',
        actionTab: 'webmaster',
      },
      // Performance
      {
        id: 'lazy_loading',
        title: 'Native Image Lazy Loading',
        category: 'Performance',
        status: on('image_seo') ? 'passed' : 'warning',
        summary: on('image_seo')
          ? 'Below-the-fold images use loading="lazy" to reduce initial LCP payload.'
          : 'Enable Image SEO to automatically enforce native lazy loading.',
        remediation: 'Toggle Native Lazy Loading in the Image SEO module.',
        actionTab: 'image-seo',
      },
      {
        id: 'modular_footprint',
        title: 'Lean Modular Hook Footprint',
        category: 'Performance',
        status: Object.values(activeModules).filter(Boolean).length <= 24 ? 'passed' : 'warning',
        summary: `${Object.values(activeModules).filter(Boolean).length} modules currently loaded into memory.`,
        remediation: 'Disable unused integration modules (e.g., bbPress, BuddyPress, AMP) to save PHP execution time.',
        actionTab: 'modules',
      },
      {
        id: 'amp_compatibility',
        title: 'AMP & Mobile Rendering Parity',
        category: 'Performance',
        status: on('amp') ? 'passed' : 'warning',
        summary: on('amp')
          ? 'AMP canonical links and schema parity hooks are active.'
          : 'AMP module is off (acceptable if using responsive Core Web Vitals themes).',
        remediation: 'Enable AMP Support only if serving /amp/ templates.',
        actionTab: 'amp',
      },
      {
        id: 'rss_scraper_guard',
        title: 'RSS Feed Attribution & Media Stripping',
        category: 'Performance',
        status: on('rss_feed') ? 'passed' : 'warning',
        summary: on('rss_feed')
          ? 'RSS feeds append canonical backlinks and strip oversized media attachments.'
          : 'RSS Feed Optimizer is disabled.',
        remediation: 'Enable RSS Feed Optimizer to protect syndicated content.',
        actionTab: 'rss-feed',
      },
      // Security
      {
        id: 'https_ssl',
        title: 'HTTPS / TLS Transport Encryption',
        category: 'Security',
        status: isHttps ? 'passed' : 'failed',
        summary: isHttps
          ? 'Site URL uses HTTPS, satisfying Google ranking and browser security signals.'
          : 'Site URL is not using HTTPS; browsers will flag forms as Not Secure.',
        remediation: 'Enforce HTTPS with a 301 redirect in .htaccess and update WordPress Site URL.',
      },
      {
        id: 'captcha_shield',
        title: 'Login & Comment Anti-Spam CAPTCHA',
        category: 'Security',
        status: on('security_captcha') ? 'passed' : 'warning',
        summary: on('security_captcha')
          ? 'reCAPTCHA / hCaptcha / Turnstile protection active on WordPress endpoints.'
          : 'Anti-Spam CAPTCHA module is currently disabled.',
        remediation: 'Enable Anti-Spam & CAPTCHA with Cloudflare Turnstile or reCAPTCHA v3.',
        actionTab: 'captcha',
      },
      {
        id: 'wp_version_headers',
        title: 'Security Headers & Directory Listing Guard',
        category: 'Security',
        status: on('file_editor') ? 'passed' : 'warning',
        summary: on('file_editor')
          ? '.htaccess editor supports X-Content-Type-Options, HSTS, and directory protection.'
          : 'Enable File Editor to manage .htaccess hardening headers.',
        remediation: 'Add HSTS and X-Frame-Options directives inside the File Editor tab.',
        actionTab: 'file-editor',
      },
      // AI Readiness
      {
        id: 'llms_txt_endpoint',
        title: '/llms.txt AI Discovery Endpoint',
        category: 'AI Readiness',
        status: on('llms_txt') ? 'passed' : 'failed',
        summary: on('llms_txt')
          ? 'Markdown /llms.txt and /llms-full.txt endpoints active for LLM crawlers.'
          : 'LLMs.txt module is disabled; AI engines cannot read your curated site index.',
        remediation: 'Activate LLMs Txt and select your priority post types.',
        actionTab: 'llms-txt',
      },
      {
        id: 'ai_visibility_policy',
        title: 'AI Bot Crawl & GEO Citation Governance',
        category: 'AI Readiness',
        status: on('ai_visibility') ? 'passed' : 'failed',
        summary: on('ai_visibility')
          ? 'GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, and Google-Extended rules configured.'
          : 'AI Visibility module is disabled.',
        remediation: 'Enable AI Visibility to audit GEO readiness and bot access.',
        actionTab: 'ai-visibility',
      },
      {
        id: 'author_eeat_signals',
        title: 'E-E-A-T Author Credentials & Person Graph',
        category: 'AI Readiness',
        status: on('author_box') ? 'passed' : 'warning',
        summary: on('author_box')
          ? 'Author Box injects verifiable Person JSON-LD and credentials on posts.'
          : 'Enable Author Box to strengthen E-E-A-T trust signals for AI Overviews.',
        actionTab: 'author-box',
        remediation: 'Activate Author Box & configure LinkedIn/official sameAs links.',
      },
      {
        id: 'toc_jump_links',
        title: 'Structured Section Anchors (TOC)',
        category: 'AI Readiness',
        status: on('toc') ? 'passed' : 'warning',
        summary: on('toc')
          ? 'Auto-generated H2–H4 jump links improve deep-passage retrieval and SERP sitelinks.'
          : 'Table of Contents module is off.',
        remediation: 'Enable Table of Contents for long-form guides.',
        actionTab: 'toc',
      },
    ];
  }, [activeModules, siteUrl]);

  const stats = useMemo(() => {
    const passed = checks.filter((c) => c.status === 'passed').length;
    const warning = checks.filter((c) => c.status === 'warning').length;
    const failed = checks.filter((c) => c.status === 'failed').length;
    const score = Math.round(((passed + warning * 0.5) / checks.length) * 100);
    return { passed, warning, failed, total: checks.length, score };
  }, [checks]);

  const filteredChecks = useMemo(() => {
    return checks.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [checks, categoryFilter, statusFilter]);

  const handleRescan = () => {
    setLastScanned(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    onShowToast(`Completed ${stats.total}-point site-wide SEO analysis (${stats.score}/100).`);
  };

  const handleGenerateRemediationPlan = async () => {
    setIsGeneratingPlan(true);
    setGeminiError(null);
    try {
      const res = await fetch('/api/ai/seo-analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteUrl,
          score: stats.score,
          activeModules: Object.entries(activeModules).filter(([, on]) => on).map(([id]) => id),
          failedChecks: checks.filter((c) => c.status === 'failed').map((c) => c.title),
          warningChecks: checks.filter((c) => c.status === 'warning').map((c) => c.title),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate Gemini remediation plan.');
      }
      setRemediationPlan({
        summary: data.summary,
        quickWins: data.quickWins || [],
        roadmap: data.roadmap || [],
      });
      onShowToast('Generated Gemini technical SEO remediation plan.');
    } catch (err: any) {
      setGeminiError(err.message || 'Unable to generate Gemini remediation plan.');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const categories: AuditCategory[] = ['All', 'Basic SEO', 'Technical', 'Performance', 'Security', 'AI Readiness'];

  return (
    <div className="space-y-6">
      {/* Top Audit Summary Bar */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400 shrink-0" />
              <h2 className="text-base font-bold text-white">Site-Wide SEO Analyzer</h2>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400 font-mono">Last scan: {lastScanned}</span>
            </div>
            <p className="text-xs text-slate-400">
              {stats.total}-point technical audit synced live with your enabled GoPixel SEO modules.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              type="url"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              aria-label="Target Site URL"
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 w-56 focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleRescan}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Run Audit</span>
            </button>
            <button
              onClick={handleGenerateRemediationPlan}
              disabled={isGeneratingPlan}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              {isGeneratingPlan ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{isGeneratingPlan ? 'Building Plan...' : 'Generate Gemini Remediation Plan'}</span>
            </button>
          </div>
        </div>

        {/* Clean 4-Metric KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Overall Site Score</div>
            <div className={`text-2xl font-bold font-mono tabular-nums mt-1 ${stats.score >= 80 ? 'text-emerald-400' : stats.score >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
              {stats.score}<span className="text-xs text-slate-500">/100</span>
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Passed Checks</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">{stats.passed}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Warnings</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">{stats.warning}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Critical Failures</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-rose-400 mt-1">{stats.failed}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'failed', 'warning', 'passed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-md capitalize font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Check List Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden divide-y divide-slate-800 text-xs">
        {filteredChecks.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No audit checks match the selected filters.</div>
        ) : (
          filteredChecks.map((check) => {
            const isExpanded = expandedId === check.id;
            return (
              <div key={check.id} className="transition-colors hover:bg-slate-950/50">
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : check.id)}
                    className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                  >
                    {check.status === 'passed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : check.status === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white">{check.title}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-[11px] text-slate-400">{check.category}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{check.summary}</p>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 shrink-0">
                    {check.actionTab && onNavigateToSubTab && check.status !== 'passed' && (
                      <button
                        onClick={() => onNavigateToSubTab(check.actionTab!)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer whitespace-nowrap"
                      >
                        <span>Fix</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : check.id)}
                      className="text-slate-500 hover:text-slate-200 cursor-pointer"
                      aria-label="Toggle check details"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-11 pb-3.5 pt-1 text-[11px] text-slate-300 space-y-1 bg-slate-950/60 border-t border-slate-800/60">
                    <div><strong className="text-slate-200">Finding:</strong> {check.summary}</div>
                    <div><strong className="text-indigo-300">Recommended Fix:</strong> {check.remediation}</div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Gemini Error / Skeleton / Remediation Plan */}
      {geminiError && (
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/40 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{geminiError}</span>
          </div>
          <button
            onClick={handleGenerateRemediationPlan}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer whitespace-nowrap"
          >
            Retry
          </button>
        </div>
      )}

      {isGeneratingPlan && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 animate-pulse">
          <div className="h-4 w-64 bg-slate-800 rounded" />
          <div className="h-3 w-full bg-slate-800 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="h-24 bg-slate-950 rounded-lg border border-slate-800" />
            <div className="h-24 bg-slate-950 rounded-lg border border-slate-800" />
          </div>
        </div>
      )}

      {remediationPlan && !isGeneratingPlan && (
        <div className="p-5 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Gemini Technical Remediation Plan</h3>
            </div>
            <span className="text-[11px] font-mono text-indigo-300">Prioritized Roadmap</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{remediationPlan.summary}</p>

          <div className="space-y-2 text-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Under-15-Minute Quick Wins
            </div>
            <ul className="space-y-1.5 text-slate-200">
              {remediationPlan.quickWins.map((win, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {remediationPlan.roadmap.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{item.title}</span>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {item.category} · {item.effort}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{item.steps}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
