import React from 'react';
import {
  Sparkles,
  FileText,
  BarChart3,
  Download,
  Flame,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { ScoreGauge } from './ScoreGauge';
import { SAMPLE_PRESETS, SamplePreset } from '../utils/sampleData';

interface HeaderProps {
  score: number;
  activeView: 'editor' | 'dashboard';
  setActiveView: (view: 'editor' | 'dashboard') => void;
  onOpenReport: () => void;
  onSelectPreset: (preset: SamplePreset) => void;
  onResetContent: () => void;
  hasGeminiKey: boolean;
  isAnalyzing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  score,
  activeView,
  setActiveView,
  onOpenReport,
  onSelectPreset,
  onResetContent,
  hasGeminiKey,
  isAnalyzing,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-blue-600 shadow-md shadow-indigo-500/20 text-white font-extrabold">
            <Flame className="w-5 h-5 text-white animate-pulse" />
            <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-[8px] font-bold text-slate-950">
              ✓
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                Rank Math <span className="text-indigo-400 font-semibold">Pro</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                SEO Suite
              </span>
              {hasGeminiKey ? (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <Sparkles className="w-2.5 h-2.5" />
                  Gemini AI Active
                </span>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700" title="Smart heuristic engine active (Gemini key can be added in Settings)">
                  <Sparkles className="w-2.5 h-2.5" />
                  AI Engine
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-400">
              WordPress Plugin Replicate & Real-Time Content Optimizer
            </span>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setActiveView('editor')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'editor'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Content Editor & Sidebar
          </button>
          <button
            onClick={() => setActiveView('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Analytics Dashboard
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Preset Demos Dropdown */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
            <span className="text-[11px] text-slate-400 font-medium pl-1">Preset:</span>
            <select
              className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer pr-1"
              onChange={(e) => {
                const preset = SAMPLE_PRESETS.find(p => p.id === e.target.value);
                if (preset) onSelectPreset(preset);
              }}
              defaultValue="seo-tips-2026"
            >
              {SAMPLE_PRESETS.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Score Gauge */}
          <div className="hidden sm:block">
            <ScoreGauge score={score} size="sm" showLabel={true} />
          </div>

          {/* Export Client Report Button */}
          <button
            onClick={onOpenReport}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Client Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
