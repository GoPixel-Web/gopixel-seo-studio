import React, { useMemo, useState } from 'react';
import {
  Bot,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  RefreshCw,
  Save,
  Shield,
  ArrowUpRight,
} from 'lucide-react';

interface AiVisibilityTabProps {
  activeModules: Record<string, boolean>;
  onShowToast: (msg: string) => void;
  onNavigateToSubTab?: (subTab: string) => void;
}

interface CrawlerPolicy {
  id: string;
  agent: string;
  engine: string;
  purpose: string;
  allowed: boolean;
}

interface GeminiVisibilityReport {
  executiveSummary: string;
  engineInsights: Array<{
    engine: string;
    readiness: string;
    specificRecommendation: string;
  }>;
  entityGaps: string[];
  priorityActions: Array<{
    action: string;
    impact: string;
    expectedOutcome: string;
  }>;
}

export const AiVisibilityTab: React.FC<AiVisibilityTabProps> = ({
  activeModules,
  onShowToast,
  onNavigateToSubTab,
}) => {
  const [brandName, setBrandName] = useState('GoPixel');
  const [domain, setDomain] = useState('https://gopixel.in');
  const [primaryTopic, setPrimaryTopic] = useState('WordPress SEO, Structured Data & Technical Optimization');
  const [crawlers, setCrawlers] = useState<CrawlerPolicy[]>([
    { id: 'gptbot', agent: 'GPTBot', engine: 'OpenAI / ChatGPT Training', purpose: 'Model pre-training & citation corpus', allowed: true },
    { id: 'oai_search', agent: 'OAI-SearchBot', engine: 'ChatGPT Search', purpose: 'Live answer citations & link attribution', allowed: true },
    { id: 'perplexity', agent: 'PerplexityBot', engine: 'Perplexity AI', purpose: 'Real-time answer retrieval & footnotes', allowed: true },
    { id: 'claudebot', agent: 'ClaudeBot', engine: 'Anthropic Claude', purpose: 'Web context & entity verification', allowed: true },
    { id: 'google_ext', agent: 'Google-Extended', engine: 'Gemini & AI Overviews', purpose: 'Vertex/Gemini grounding & AI Overviews', allowed: true },
  ]);

  const [copiedRobots, setCopiedRobots] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [geminiReport, setGeminiReport] = useState<GeminiVisibilityReport | null>(null);

  const toggleCrawler = (id: string) => {
    setCrawlers((prev) => prev.map((c) => (c.id === id ? { ...c, allowed: !c.allowed } : c)));
  };

  const heuristicChecks = useMemo(() => {
    const allowedCount = crawlers.filter((c) => c.allowed).length;
    const llmsOn = Boolean(activeModules.llms_txt);
    const schemaOn = Boolean(activeModules.schema);
    const authorOn = Boolean(activeModules.author_box);
    const localOn = Boolean(activeModules.local_seo);
    const sitemapOn = Boolean(activeModules.sitemap);
    const newsOn = Boolean(activeModules.news_sitemap);
    const hasHttps = domain.trim().startsWith('https://');
    const hasTopic = primaryTopic.trim().length >= 18;

    const checks = [
      {
        id: 'llms_txt',
        label: '/llms.txt & /llms-full.txt Index',
        category: 'Discovery',
        weight: 20,
        status: llmsOn ? 'passed' : 'failed',
        detail: llmsOn
          ? 'Curated Markdown index active for ChatGPT, Perplexity, and Claude ingestion.'
          : 'Enable the LLMs Txt module to serve structured Markdown context.',
        actionTab: 'llms-txt',
      },
      {
        id: 'crawler_access',
        label: 'AI Crawler Robots Directives',
        category: 'Crawlability',
        weight: 20,
        status: allowedCount >= 4 ? 'passed' : allowedCount >= 2 ? 'warning' : 'failed',
        detail: `${allowedCount} of ${crawlers.length} major answer-engine user-agents permitted in robots.txt.`,
      },
      {
        id: 'schema_entities',
        label: 'JSON-LD Entity Graph (Schema.org)',
        category: 'Entity Clarity',
        weight: 20,
        status: schemaOn ? 'passed' : 'failed',
        detail: schemaOn
          ? 'Structured JSON-LD disambiguates Organization, Article, FAQ, and Product entities.'
          : 'Schema module is disabled; AI models rely heavily on explicit JSON-LD entities.',
        actionTab: 'schema-templates',
      },
      {
        id: 'author_eeat',
        label: 'Author E-E-A-T & Person Schema',
        category: 'Trust & Authority',
        weight: 15,
        status: authorOn ? 'passed' : 'warning',
        detail: authorOn
          ? 'Verified author credentials, bio, and sameAs links reinforce citation trust.'
          : 'Enable Author Box to attach verifiable Person entities to editorial content.',
        actionTab: 'author-box',
      },
      {
        id: 'org_kg',
        label: 'Organization / Local Knowledge Graph',
        category: 'Entity Clarity',
        weight: 10,
        status: localOn ? 'passed' : 'warning',
        detail: localOn
          ? 'Brand identity, NAP, and official social sameAs properties published.'
          : 'Activate Local SEO & Knowledge Graph to anchor brand identity.',
        actionTab: 'local-seo',
      },
      {
        id: 'freshness_feeds',
        label: 'XML & News Freshness Signals',
        category: 'Freshness',
        weight: 10,
        status: sitemapOn && newsOn ? 'passed' : sitemapOn ? 'warning' : 'failed',
        detail: sitemapOn && newsOn
          ? 'XML Sitemap + 48-hour News Sitemap provide rapid crawl discovery.'
          : 'Enable XML Sitemap and News Sitemap for faster AI retrieval indexing.',
        actionTab: 'sitemap',
      },
      {
        id: 'canonical_https',
        label: 'HTTPS & Topical Definition',
        category: 'Technical',
        weight: 5,
        status: hasHttps && hasTopic ? 'passed' : 'warning',
        detail: hasHttps && hasTopic
          ? 'Canonical HTTPS domain and clear topical positioning defined.'
          : 'Specify an HTTPS domain and descriptive primary topic focus.',
      },
    ] as const;

    const score = checks.reduce((acc, c) => {
      if (c.status === 'passed') return acc + c.weight;
      if (c.status === 'warning') return acc + Math.round(c.weight * 0.5);
      return acc;
    }, 0);

    return { checks, score };
  }, [activeModules, crawlers, domain, primaryTopic]);

  const robotsSnippet = useMemo(() => {
    const lines = [
      '# GoPixel SEO Studio — AI Visibility Crawler Directives',
      ...crawlers.flatMap((c) => [
        `User-agent: ${c.agent}`,
        c.allowed ? 'Allow: /' : 'Disallow: /',
        '',
      ]),
      `# AI Markdown Index`,
      `# ${domain.replace(/\/$/, '')}/llms.txt`,
    ];
    return lines.join('\n');
  }, [crawlers, domain]);

  const handleCopyRobots = () => {
    navigator.clipboard.writeText(robotsSnippet);
    setCopiedRobots(true);
    onShowToast('Copied AI crawler directives for robots.txt.');
    setTimeout(() => setCopiedRobots(false), 2000);
  };

  const handleRunGeminiAnalysis = async () => {
    setIsAnalyzing(true);
    setGeminiError(null);
    try {
      const enabledList = Object.entries(activeModules)
        .filter(([, on]) => on)
        .map(([id]) => id);
      const crawlerRules = crawlers.reduce<Record<string, string>>((acc, c) => {
        acc[c.agent] = c.allowed ? 'Allow' : 'Disallow';
        return acc;
      }, {});

      const res = await fetch('/api/ai/visibility-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          domain,
          primaryTopic,
          activeModules: enabledList,
          llmsEnabled: Boolean(activeModules.llms_txt),
          schemaTypes: ['Organization', 'Article', 'FAQPage', 'Product', 'Person'],
          crawlerRules,
          heuristicScore: heuristicChecks.score,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gemini AI Visibility audit failed.');
      }
      setGeminiReport({
        executiveSummary: data.executiveSummary,
        engineInsights: data.engineInsights || [],
        entityGaps: data.entityGaps || [],
        priorityActions: data.priorityActions || [],
      });
      onShowToast('Completed Gemini AI Visibility deep analysis.');
    } catch (err: any) {
      setGeminiError(err.message || 'Unable to reach Gemini analysis endpoint.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const scoreTone =
    heuristicChecks.score >= 80
      ? 'text-emerald-400'
      : heuristicChecks.score >= 60
      ? 'text-amber-400'
      : 'text-rose-400';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400 shrink-0" />
            <h2 className="text-base font-bold text-white">AI Visibility &amp; GEO Readiness</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            Audit how ChatGPT Search, Perplexity, Claude, and Google AI Overviews crawl, parse, and cite your WordPress site.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">GEO Readiness Score</div>
            <div className={`text-2xl font-bold font-mono tabular-nums ${scoreTone}`}>
              {heuristicChecks.score}<span className="text-sm text-slate-500">/100</span>
            </div>
          </div>

          <button
            onClick={handleRunGeminiAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAnalyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{isAnalyzing ? 'Analyzing with Gemini...' : 'Run Gemini Deep Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Brand Identity & AI Crawlers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Brand Entity &amp; AI Crawler Policy</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure entity metadata and granular robots.txt access per LLM bot.
              </p>
            </div>
            <button
              onClick={() => onShowToast('Saved AI Visibility crawler policy to WordPress options.')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Policy</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Brand / Entity Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Canonical Site Domain</label>
              <input
                type="url"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-slate-300 font-semibold block">Primary Topical Authority / Niche</label>
              <input
                type="text"
                value={primaryTopic}
                onChange={(e) => setPrimaryTopic(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              AI Bot Access Matrix ({crawlers.filter((c) => c.allowed).length}/{crawlers.length} Allowed)
            </div>
            <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
              {crawlers.map((crawler) => (
                <div key={crawler.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-white">{crawler.agent}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400 truncate">{crawler.engine}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{crawler.purpose}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-[11px] font-semibold ${crawler.allowed ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {crawler.allowed ? 'Allow' : 'Disallow'}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCrawler(crawler.id)}
                      aria-label={`Toggle ${crawler.agent}`}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        crawler.allowed ? 'bg-indigo-600' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          crawler.allowed ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: robots.txt AI Directives Preview */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Generated robots.txt Directives</h3>
              </div>
              <button
                onClick={handleCopyRobots}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                {copiedRobots ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRobots ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[340px]">
              {robotsSnippet}
            </pre>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            Automatically appended via WordPress <code className="font-mono text-slate-300">robots_txt</code> filter when the AI Visibility module is active.
          </p>
        </div>
      </div>

      {/* Built-in Heuristic Audit Checklist */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Built-In Citation Readiness Checks</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluated live against your active GoPixel SEO Studio modules and crawler configuration.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {heuristicChecks.checks.filter((c) => c.status === 'passed').length}/{heuristicChecks.checks.length} Passed
          </span>
        </div>

        <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden bg-slate-950 text-xs">
          {heuristicChecks.checks.map((check) => (
            <div key={check.id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                {check.status === 'passed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : check.status === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{check.label}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-[11px] text-slate-400">{check.category}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">{check.weight} pts</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{check.detail}</p>
                </div>
              </div>

              {'actionTab' in check && check.actionTab && onNavigateToSubTab && (
                <button
                  onClick={() => onNavigateToSubTab(check.actionTab)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Configure</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Optional Gemini Deep Analysis Panel */}
      {geminiError && (
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/40 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{geminiError}</span>
          </div>
          <button
            onClick={handleRunGeminiAnalysis}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {isAnalyzing && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 animate-pulse">
          <div className="h-4 w-56 bg-slate-800 rounded" />
          <div className="h-3 w-full bg-slate-800 rounded" />
          <div className="h-3 w-5/6 bg-slate-800 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="h-20 bg-slate-950 rounded-lg border border-slate-800" />
            <div className="h-20 bg-slate-950 rounded-lg border border-slate-800" />
          </div>
        </div>
      )}

      {geminiReport && !isAnalyzing && (
        <div className="p-5 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Gemini AI Visibility Deep Analysis</h3>
            </div>
            <span className="text-[11px] font-mono text-indigo-300">Live Model Audit</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{geminiReport.executiveSummary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {geminiReport.engineInsights.map((ins, i) => (
              <div key={i} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{ins.engine}</span>
                  <span
                    className={`text-[11px] font-semibold ${
                      ins.readiness === 'Strong'
                        ? 'text-emerald-400'
                        : ins.readiness === 'Moderate'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {ins.readiness}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{ins.specificRecommendation}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Semantic Entity Gaps
              </div>
              <ul className="space-y-1.5 text-slate-300">
                {geminiReport.entityGaps.map((gap, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-400 font-mono">0{i + 1}.</span>
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Prioritized GEO Actions
              </div>
              <div className="space-y-2">
                {geminiReport.priorityActions.map((act, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{act.action}</span>
                      <span className="text-[10px] font-mono uppercase text-indigo-300 shrink-0">{act.impact}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{act.expectedOutcome}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
