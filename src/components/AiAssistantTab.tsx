import React, { useState } from 'react';
import {
  Sparkles,
  Link2,
  Search,
  Plus,
  Check,
  ArrowUpRight,
  TrendingUp,
  Flame,
  HelpCircle,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { AiKeywordSuggestion, AiInternalLinkRecommendation } from '../types/seo';

interface AiAssistantTabProps {
  content: string;
  focusKeyword: string;
  title: string;
  onAddKeyword: (kw: string) => void;
  onInsertLinkToContent: (anchor: string, url: string) => void;
  onApplyTitle: (title: string) => void;
  onApplyDescription: (desc: string) => void;
  onAppendContent: (text: string) => void;
}

export const AiAssistantTab: React.FC<AiAssistantTabProps> = ({
  content,
  focusKeyword,
  title,
  onAddKeyword,
  onInsertLinkToContent,
  onApplyTitle,
  onApplyDescription,
  onAppendContent,
}) => {
  // Keyword suggestions state
  const [keywordInput, setKeywordInput] = useState(focusKeyword || 'Rank Math SEO');
  const [loadingKeywords, setLoadingKeywords] = useState(false);
  const [keywordsList, setKeywordsList] = useState<AiKeywordSuggestion[]>([]);
  const [addedKwSet, setAddedKwSet] = useState<{ [key: string]: boolean }>({});

  // Internal linking state
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [internalLinksList, setInternalLinksList] = useState<AiInternalLinkRecommendation[]>([]);
  const [insertedLinksSet, setInsertedLinksSet] = useState<{ [key: string]: boolean }>({});

  // Quick generator state
  const [quickGenerating, setQuickGenerating] = useState<string | null>(null);

  // Fetch Keyword Suggestions
  const handleFetchKeywords = async (kwQuery = keywordInput) => {
    setLoadingKeywords(true);
    try {
      const res = await fetch('/api/ai/keyword-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: kwQuery,
          focusKeyword: kwQuery,
          content: content.slice(0, 500),
        }),
      });
      const data = await res.json();
      if (data.keywords) {
        setKeywordsList(data.keywords);
      }
    } catch (err) {
      console.error('Error fetching keywords:', err);
    } finally {
      setLoadingKeywords(false);
    }
  };

  // Fetch Internal Linking Recommendations
  const handleFetchInternalLinks = async () => {
    setLoadingLinks(true);
    try {
      const res = await fetch('/api/ai/internal-linking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.slice(0, 2000),
          title,
        }),
      });
      const data = await res.json();
      if (data.recommendations) {
        setInternalLinksList(data.recommendations);
      }
    } catch (err) {
      console.error('Error fetching internal links:', err);
    } finally {
      setLoadingLinks(false);
    }
  };

  // Quick generator helpers
  const handleQuickOptimizeTitle = async () => {
    setQuickGenerating('title');
    try {
      const res = await fetch('/api/ai/optimize-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focusKeyword, currentTitle: title, content }),
      });
      const data = await res.json();
      if (data.titles && data.titles.length > 0) {
        onApplyTitle(data.titles[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setQuickGenerating(null);
    }
  };

  const handleQuickOptimizeDesc = async () => {
    setQuickGenerating('desc');
    try {
      const res = await fetch('/api/ai/optimize-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ focusKeyword, currentTitle: title, content }),
      });
      const data = await res.json();
      if (data.descriptions && data.descriptions.length > 0) {
        onApplyDescription(data.descriptions[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setQuickGenerating(null);
    }
  };

  const handleQuickAddIntro = async () => {
    setQuickGenerating('intro');
    try {
      const res = await fetch('/api/ai/content-improvements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focusKeyword,
          targetIssue: 'Missing focus keyword in the first 10% of content',
          content,
        }),
      });
      const data = await res.json();
      if (data.revisedSnippet) {
        onAppendContent(`\n\n${data.revisedSnippet}\n\n`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setQuickGenerating(null);
    }
  };

  return (
    <div className="space-y-6 text-slate-200">
      {/* 1. AUTOMATED KEYWORD RESEARCH */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Automated Keyword Suggestions
              </h3>
              <p className="text-[11px] text-slate-400">
                AI research for primary, LSI, and long-tail ranking targets
              </p>
            </div>
          </div>
        </div>

        {/* Input bar */}
        <div className="flex gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={e => setKeywordInput(e.target.value)}
            placeholder="Enter seed keyword or topic..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={() => handleFetchKeywords()}
            disabled={loadingKeywords}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loadingKeywords ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Generate</span>
          </button>
        </div>

        {/* Suggestions List */}
        {keywordsList.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium px-1">
              <span>Keyword Target</span>
              <span>Volume / Intent</span>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {keywordsList.map((item, idx) => {
                const isAdded = addedKwSet[item.keyword];
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-200">{item.keyword}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 font-medium">
                          {item.intent}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
                        <span>Vol: <strong className="text-slate-300">{item.volume}</strong></span>
                        <span>Diff: <strong className="text-slate-300">{item.difficulty}</strong></span>
                        <span>CPC: <strong className="text-slate-300">{item.cpc}</strong></span>
                        <span className="text-emerald-400 flex items-center gap-0.5">
                          <TrendingUp className="w-2.5 h-2.5" /> {item.trend}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddKeyword(item.keyword);
                        setAddedKwSet(prev => ({ ...prev, [item.keyword]: true }));
                      }}
                      disabled={isAdded}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        isAdded
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 text-indigo-400" />
                          <span>Track</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
            Click <strong>Generate</strong> to discover high-intent keyword opportunities tailored to your topic.
          </div>
        )}
      </div>

      {/* 2. AI INTERNAL LINKING ENGINE */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                AI Internal Linking Engine
              </h3>
              <p className="text-[11px] text-slate-400">
                Scans article text to recommend high-authority contextual links
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFetchInternalLinks}
            disabled={loadingLinks}
            className="px-3 py-1 rounded-lg bg-teal-600/20 text-teal-300 hover:bg-teal-600/30 border border-teal-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loadingLinks ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            )}
            <span>Scan Content</span>
          </button>
        </div>

        {/* Links Recommendations List */}
        {internalLinksList.length > 0 ? (
          <div className="space-y-2.5">
            {internalLinksList.map((rec, idx) => {
              const isInserted = insertedLinksSet[rec.anchorText];
              return (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200">
                          "{rec.anchorText}"
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                          rec.priority === 'High'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/20'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/20'
                        }`}>
                          {rec.priority} Priority
                        </span>
                      </div>
                      <span className="text-[11px] text-teal-400 block mt-0.5">
                        Target: {rec.targetTitle} ({rec.targetUrl})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onInsertLinkToContent(rec.anchorText, rec.targetUrl);
                        setInsertedLinksSet(prev => ({ ...prev, [rec.anchorText]: true }));
                      }}
                      disabled={isInserted}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        isInserted
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-teal-600 hover:bg-teal-500 text-white cursor-pointer shadow-sm'
                      }`}
                    >
                      {isInserted ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Inserted</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight className="w-3 h-3" />
                          <span>Insert Link</span>
                        </>
                      )}
                    </button>
                  </div>

                  {rec.contextSnippet && (
                    <blockquote className="border-l-2 border-slate-700 pl-2 text-[11px] text-slate-400 italic">
                      "{rec.contextSnippet}"
                    </blockquote>
                  )}

                  <div className="p-2 rounded bg-slate-900/80 text-[11px] text-slate-400 space-y-0.5">
                    <span className="font-semibold text-slate-300 flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-indigo-400" /> SEO Rationale:
                    </span>
                    <p>{rec.rationale}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
            Click <strong>Scan Content</strong> to detect natural anchor phrases and link to relevant internal articles.
          </div>
        )}
      </div>

      {/* 3. 1-CLICK AI ENHANCERS */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              1-Click AI SEO Fixers
            </h3>
            <p className="text-[11px] text-slate-400">
              Instantly resolve failed checks with generative SEO optimizations
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 pt-1">
          <button
            type="button"
            onClick={handleQuickOptimizeTitle}
            disabled={quickGenerating !== null}
            className="w-full p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors flex items-center justify-between group"
          >
            <div>
              <span className="font-semibold text-slate-200 group-hover:text-indigo-300 block">
                Generate High-CTR Title with Power Words & Numbers
              </span>
              <span className="text-[11px] text-slate-400">
                Guarantees passing title sentiment, power words, and number checks.
              </span>
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />
          </button>

          <button
            type="button"
            onClick={handleQuickOptimizeDesc}
            disabled={quickGenerating !== null}
            className="w-full p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors flex items-center justify-between group"
          >
            <div>
              <span className="font-semibold text-slate-200 group-hover:text-indigo-300 block">
                Write 155-Character Click-Worthy Meta Description
              </span>
              <span className="text-[11px] text-slate-400">
                Injects focus keyword naturally with an action-oriented call to action.
              </span>
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />
          </button>

          <button
            type="button"
            onClick={handleQuickAddIntro}
            disabled={quickGenerating !== null}
            className="w-full p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors flex items-center justify-between group"
          >
            <div>
              <span className="font-semibold text-slate-200 group-hover:text-indigo-300 block">
                Inject Keyword Into Opening Paragraph
              </span>
              <span className="text-[11px] text-slate-400">
                Fixes the "Focus keyword in first 10%" requirement.
              </span>
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};
