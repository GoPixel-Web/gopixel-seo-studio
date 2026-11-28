import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  Layers,
  Link,
  Image as ImageIcon,
  Sparkles,
  BookOpen,
  Download,
  Info,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { SeoAuditResult, SnippetData, SeoCheckItem } from '../types/seo';
import { ScoreGauge } from './ScoreGauge';

interface AnalyticsDashboardProps {
  auditResult: SeoAuditResult;
  snippet: SnippetData;
  focusKeywords: string[];
  primaryKeyword: string;
  onOpenReport: () => void;
  onSwitchToEditor: () => void;
  onFixCheckWithAi: (check: SeoCheckItem) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  auditResult,
  snippet,
  focusKeywords,
  primaryKeyword,
  onOpenReport,
  onSwitchToEditor,
  onFixCheckWithAi,
}) => {
  const [checkFilter, setCheckFilter] = useState<'all' | 'failed' | 'warning' | 'passed'>('all');

  const { stats, categoryScores, checks, overallScore } = auditResult;

  const filteredChecks = checks.filter(c => {
    if (checkFilter === 'all') return true;
    return c.status === checkFilter;
  });

  const failedCount = checks.filter(c => c.status === 'failed').length;
  const warningCount = checks.filter(c => c.status === 'warning').length;
  const passedCount = checks.filter(c => c.status === 'passed').length;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Banner & Client Report CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Live Optimization Analytics
            </span>
            <span className="text-xs text-slate-400">
              Real-time audit for "{snippet.title || 'Untitled Draft'}"
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Rank Math On-Page Performance Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Instant evaluation of all on-page ranking factors based on Google search algorithms and modern crawlability standards.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onSwitchToEditor}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer flex items-center gap-2"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Open Content Editor</span>
          </button>
          <button
            onClick={onOpenReport}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Client Report</span>
          </button>
        </div>
      </div>

      {/* 4 Category Score Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Score */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Overall Health</span>
            <h3 className="text-2xl font-extrabold text-white mt-0.5">
              {overallScore} <span className="text-xs font-normal text-slate-400">/ 100</span>
            </h3>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {overallScore >= 80 ? 'Page is ready to publish' : overallScore >= 50 ? 'Minor tweaks suggested' : 'Needs attention'}
            </span>
          </div>
          <ScoreGauge score={overallScore} size="md" showLabel={false} />
        </div>

        {/* Basic SEO */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Basic SEO</span>
            <span className="text-xs font-mono font-bold text-slate-300">
              {categoryScores.basic.passed}/{categoryScores.basic.total} Checks
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xl font-bold text-white">{categoryScores.basic.percentage}%</span>
              <span className="text-[11px] text-slate-400">{categoryScores.basic.score} of {categoryScores.basic.max} pts</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${categoryScores.basic.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Additional SEO */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">Additional SEO</span>
            <span className="text-xs font-mono font-bold text-slate-300">
              {categoryScores.additional.passed}/{categoryScores.additional.total} Checks
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xl font-bold text-white">{categoryScores.additional.percentage}%</span>
              <span className="text-[11px] text-slate-400">{categoryScores.additional.score} of {categoryScores.additional.max} pts</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all duration-500"
                style={{ width: `${categoryScores.additional.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Title & Content Readability */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400">Readability</span>
            <span className="text-xs font-mono font-bold text-slate-300">
              {categoryScores.title.passed + categoryScores.content.passed}/{categoryScores.title.total + categoryScores.content.total} Checks
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xl font-bold text-white">
                {Math.round((categoryScores.title.percentage + categoryScores.content.percentage) / 2)}%
              </span>
              <span className="text-[11px] text-slate-400">Flesch: {stats.fleschReadingScore}/100</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 transition-all duration-500"
                style={{ width: `${Math.round((categoryScores.title.percentage + categoryScores.content.percentage) / 2)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Diagnostics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Keyword Matrix */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Focus Keyword Distribution</h3>
            </div>
            <span className="text-xs font-mono font-bold text-slate-300">
              Primary: {primaryKeyword}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[11px]">Primary Density</span>
                <span className="text-lg font-bold text-white">{stats.keywordDensity}%</span>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                stats.keywordDensity >= 1.0 && stats.keywordDensity <= 2.5
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
              }`}>
                {stats.keywordDensity >= 1.0 && stats.keywordDensity <= 2.5 ? 'Optimal (1-2.5%)' : 'Adjust Density'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block">Occurrences:</span>
                <span className="font-bold text-slate-200 text-sm">{stats.keywordOccurrences} times</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <span className="text-slate-500 block">First 10% Intro:</span>
                <span className={`font-bold text-sm ${stats.keywordInFirst10Percent ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {stats.keywordInFirst10Percent ? 'Found ✓' : 'Missing ✗'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 font-medium text-[11px] block mb-1">Tracked Keywords ({focusKeywords.length}):</span>
              <div className="flex flex-wrap gap-1.5">
                {focusKeywords.map(kw => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px] border border-slate-700"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Heading Semantic Structure Tree */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Heading Architecture</h3>
            </div>
            <span className="text-xs text-slate-400">
              Total: {stats.headingCounts.h1 + stats.headingCounts.h2 + stats.headingCounts.h3} headings
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-300">H1 Document Titles</span>
              <span className={`font-mono font-bold ${stats.headingCounts.h1 === 1 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {stats.headingCounts.h1} {stats.headingCounts.h1 === 1 ? '(Perfect)' : '(Avoid multiple H1s)'}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-300">H2 Subsections</span>
              <span className="font-mono font-bold text-indigo-300">{stats.headingCounts.h2} sections</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <span className="font-semibold text-slate-300">H3 Sub-bullets</span>
              <span className="font-mono font-bold text-sky-300">{stats.headingCounts.h3} items</span>
            </div>

            <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
              Maintain an H1 → H2 → H3 sequential hierarchy without skipping levels so web crawlers map page semantics accurately.
            </p>
          </div>
        </div>

        {/* 3. Link Profile & Media Diagnostics */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
                <Link className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Links & Media Audit</h3>
            </div>
            <span className="text-xs text-slate-400">
              {stats.imageCount} media assets
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Internal Links</span>
                <span className="text-lg font-bold text-white">{stats.internalLinksCount}</span>
                <span className="text-[10px] text-slate-500 block">Passes PageRank</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">External Links</span>
                <span className="text-lg font-bold text-white">{stats.externalLinksCount}</span>
                <span className="text-[10px] text-slate-500 block">Authority references</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-300 font-semibold block">Images with Alt Text</span>
                <span className="text-[11px] text-slate-400">
                  {stats.imagesWithAlt} of {stats.imageCount} images have descriptive ALT tags
                </span>
              </div>
              <span className={`font-mono text-xs font-bold ${
                stats.imageCount === 0 || stats.imagesWithAlt === stats.imageCount ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {stats.imageCount === 0 ? 'N/A' : `${Math.round((stats.imagesWithAlt / stats.imageCount) * 100)}%`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Priorities Audit Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              Actionable SEO Priorities Checklist
            </h3>
            <p className="text-xs text-slate-400">
              Every item has a direct ranking correlation with beginner guidance and 1-click AI fixes.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium">
            <button
              onClick={() => setCheckFilter('all')}
              className={`px-3 py-1 rounded-lg transition-all ${
                checkFilter === 'all' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({checks.length})
            </button>
            <button
              onClick={() => setCheckFilter('failed')}
              className={`px-3 py-1 rounded-lg transition-all ${
                checkFilter === 'failed' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Failed ({failedCount})
            </button>
            <button
              onClick={() => setCheckFilter('warning')}
              className={`px-3 py-1 rounded-lg transition-all ${
                checkFilter === 'warning' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Warnings ({warningCount})
            </button>
            <button
              onClick={() => setCheckFilter('passed')}
              className={`px-3 py-1 rounded-lg transition-all ${
                checkFilter === 'passed' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Passed ({passedCount})
            </button>
          </div>
        </div>

        {/* Checks Table */}
        <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
          {filteredChecks.map(check => {
            const isPassed = check.status === 'passed';
            const isWarning = check.status === 'warning';

            return (
              <div
                key={check.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-0.5 shrink-0">
                    {isPassed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-100">{check.title}</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {check.category}
                      </span>
                      {check.metricValue && (
                        <span className="text-xs font-mono font-semibold px-2 py-0.2 rounded bg-slate-900 text-indigo-300 border border-slate-800">
                          {check.metricValue}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300">{check.description}</p>
                    <p className="text-[11px] text-slate-500 italic flex items-center gap-1">
                      <Info className="w-3 h-3 text-indigo-400" />
                      Beginner Tip: {check.beginnerTip}
                    </p>
                  </div>
                </div>

                {/* Fix Action */}
                {!isPassed && check.fixAction && (
                  <div className="shrink-0">
                    <button
                      onClick={() => onFixCheckWithAi(check)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/40 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span>AI Fix Now</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
