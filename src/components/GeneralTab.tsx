import React, { useState } from 'react';
import {
  Edit3,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Plus,
  X,
  Star,
  Info,
  ExternalLink,
  Smartphone,
  Monitor,
  Compass,
} from 'lucide-react';
import { SeoAuditResult, SnippetData, SeoCheckItem } from '../types/seo';
import { detectSearchIntent } from '../utils/searchIntent';

interface GeneralTabProps {
  auditResult: SeoAuditResult;
  focusKeywords: string[];
  primaryKeyword: string;
  onAddKeyword: (kw: string) => void;
  onRemoveKeyword: (kw: string) => void;
  onSetPrimaryKeyword: (kw: string) => void;
  snippet: SnippetData;
  onOpenSnippetModal: () => void;
  onFixCheckWithAi: (check: SeoCheckItem) => void;
  isFixingAiCheckId?: string | null;
}

export const GeneralTab: React.FC<GeneralTabProps> = ({
  auditResult,
  focusKeywords,
  primaryKeyword,
  onAddKeyword,
  onRemoveKeyword,
  onSetPrimaryKeyword,
  snippet,
  onOpenSnippetModal,
  onFixCheckWithAi,
  isFixingAiCheckId,
}) => {
  const [newKwInput, setNewKwInput] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<{ [key: string]: boolean }>({
    basic: true,
    additional: true,
    title: true,
    content: true,
  });
  const [expandedCheckDetails, setExpandedCheckDetails] = useState<{ [key: string]: boolean }>({});
  const [snippetDevice, setSnippetDevice] = useState<'desktop' | 'mobile'>('desktop');

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const toggleCheckDetail = (id: string) => {
    setExpandedCheckDetails(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddKeywordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newKwInput.trim()) {
      onAddKeyword(newKwInput.trim());
      setNewKwInput('');
    }
  };

  const categories = [
    { key: 'basic', label: 'Basic SEO', data: auditResult.categoryScores.basic, color: 'text-indigo-400' },
    { key: 'additional', label: 'Additional SEO', data: auditResult.categoryScores.additional, color: 'text-sky-400' },
    { key: 'title', label: 'Title Readability', data: auditResult.categoryScores.title, color: 'text-teal-400' },
    { key: 'content', label: 'Content Readability', data: auditResult.categoryScores.content, color: 'text-emerald-400' },
  ];

  return (
    <div className="space-y-5 text-slate-200">
      {/* 1. FOCUS KEYWORDS MANAGER */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            Focus Keywords
          </label>
          <span className="text-[11px] text-slate-400">
            {focusKeywords.length} active
          </span>
        </div>

        {/* Keywords Tags */}
        <div className="flex flex-wrap gap-2">
          {focusKeywords.map(kw => {
            const isPrimary = kw.toLowerCase() === primaryKeyword.toLowerCase();
            return (
              <div
                key={kw}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  isPrimary
                    ? 'bg-indigo-500/15 text-indigo-200 border-indigo-500/40'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSetPrimaryKeyword(kw)}
                  title={isPrimary ? 'Primary Keyword' : 'Click to make Primary'}
                  className="cursor-pointer"
                >
                  <Star
                    className={`w-3 h-3 ${
                      isPrimary ? 'text-amber-400 fill-amber-400' : 'text-slate-500 hover:text-amber-400'
                    }`}
                  />
                </button>
                <span>{kw}</span>
                {focusKeywords.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveKeyword(kw)}
                    className="p-0.5 text-slate-400 hover:text-rose-400 rounded transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add keyword form */}
        <form onSubmit={handleAddKeywordSubmit} className="flex gap-2">
          <input
            type="text"
            value={newKwInput}
            onChange={e => setNewKwInput(e.target.value)}
            placeholder="Add secondary keyword..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>

        {/* Search Intent Analyzer Box */}
        {(() => {
          const intentInfo = detectSearchIntent(primaryKeyword);
          return (
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-400" />
                  Search Intent:
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${intentInfo.badgeColor} ${intentInfo.borderColor} ${intentInfo.textColor}`}>
                  {intentInfo.intent} Intent
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">
                {intentInfo.description}
              </p>
              <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-[10px] text-slate-400 space-y-1">
                <span className="font-semibold text-slate-300 block">
                  Tailored Content Recommendations:
                </span>
                <ul className="list-disc pl-3.5 space-y-0.5">
                  {intentInfo.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })()}
      </div>

      {/* 2. GOOGLE SNIPPET PREVIEW CARD */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Snippet Preview
            </span>
            <div className="flex items-center bg-slate-950 rounded-md p-0.5 border border-slate-800 text-[10px]">
              <button
                onClick={() => setSnippetDevice('desktop')}
                className={`px-1.5 py-0.5 rounded ${
                  snippetDevice === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                <Monitor className="w-3 h-3" />
              </button>
              <button
                onClick={() => setSnippetDevice('mobile')}
                className={`px-1.5 py-0.5 rounded ${
                  snippetDevice === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                <Smartphone className="w-3 h-3" />
              </button>
            </div>
          </div>

          <button
            onClick={onOpenSnippetModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3 h-3" />
            Edit Snippet
          </button>
        </div>

        {/* Live SERP preview */}
        <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <div className="w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center text-[9px] text-indigo-400 font-bold">
              G
            </div>
            <span className="text-slate-300 font-medium">example.com</span>
            <span className="text-slate-600">›</span>
            <span className="text-slate-500 truncate">blog/{snippet.slug}</span>
          </div>

          <h4 className="text-sm font-semibold text-blue-400 hover:underline cursor-pointer line-clamp-2">
            {snippet.title || 'Add an SEO Title...'}
          </h4>

          <p className="text-[12px] text-slate-300 leading-relaxed line-clamp-2">
            <span className="text-slate-500 font-normal mr-1">{snippet.publishDate || '2026'} —</span>
            {snippet.description || 'Add a meta description to boost click-through rates...'}
          </p>
        </div>
      </div>

      {/* 3. RANK MATH ACCORDION CHECKLISTS */}
      <div className="space-y-3">
        {categories.map(cat => {
          const isExpanded = expandedCategories[cat.key];
          const catChecks = auditResult.checks.filter(c => c.category === cat.key);
          const allPassed = cat.data.passed === cat.data.total;

          return (
            <div
              key={cat.key}
              className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden transition-all"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleCategory(cat.key)}
                className="w-full p-3.5 flex items-center justify-between hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-200 tracking-wide">
                    {cat.label}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    allPassed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {cat.data.passed} / {cat.data.total}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Category Progress Bar */}
                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className={`h-full transition-all duration-500 ${
                        cat.data.percentage >= 80
                          ? 'bg-emerald-500'
                          : cat.data.percentage >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${cat.data.percentage}%` }}
                    />
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Accordion Body */}
              {isExpanded && (
                <div className="divide-y divide-slate-800/80 border-t border-slate-800">
                  {catChecks.map(check => {
                    const isDetailOpen = expandedCheckDetails[check.id];
                    const isPassed = check.status === 'passed';
                    const isWarning = check.status === 'warning';
                    const isFixing = isFixingAiCheckId === check.id;

                    return (
                      <div key={check.id} className="p-3 text-xs hover:bg-slate-850/40 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 flex-1">
                            {/* Status Icon */}
                            <div className="mt-0.5 shrink-0">
                              {isPassed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              ) : isWarning ? (
                                <AlertTriangle className="w-4 h-4 text-amber-400" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-400" />
                              )}
                            </div>

                            {/* Check Title & Quick Status */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`font-semibold ${isPassed ? 'text-slate-200' : 'text-slate-300'}`}>
                                  {check.title}
                                </span>
                                {check.metricValue && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                                    {check.metricValue}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                                {check.description}
                              </p>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {!isPassed && check.fixAction && (
                              <button
                                type="button"
                                onClick={() => onFixCheckWithAi(check)}
                                disabled={isFixing}
                                className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/30 transition-colors cursor-pointer"
                                title="Use AI to generate a fix"
                              >
                                <Sparkles className={`w-3 h-3 ${isFixing ? 'animate-spin' : 'text-indigo-400'}`} />
                                <span>{isFixing ? 'Fixing...' : 'AI Fix'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => toggleCheckDetail(check.id)}
                              className="p-1 text-slate-500 hover:text-slate-300 transition-colors"
                              title="Why this matters (Beginner SEO Insight)"
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Beginner Insight Box ("Why this matters") */}
                        {isDetailOpen && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-slate-950 border border-indigo-500/20 text-[11px] space-y-1 animate-in fade-in duration-150">
                            <span className="font-bold text-indigo-300 flex items-center gap-1">
                              <Info className="w-3 h-3" /> Why This Matters for Beginners:
                            </span>
                            <p className="text-slate-400 leading-relaxed">
                              {check.beginnerTip}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
