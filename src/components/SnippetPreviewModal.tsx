import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Monitor,
  Sparkles,
  Check,
  AlertCircle,
  RefreshCw,
  Copy,
  Globe,
} from 'lucide-react';
import { SnippetData } from '../types/seo';

interface SnippetPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  snippet: SnippetData;
  focusKeyword: string;
  onUpdateSnippet: (snippet: SnippetData) => void;
  content: string;
}

export const SnippetPreviewModal: React.FC<SnippetPreviewModalProps> = ({
  isOpen,
  onClose,
  snippet,
  focusKeyword,
  onUpdateSnippet,
  content,
}) => {
  if (!isOpen) return null;

  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [formData, setFormData] = useState<SnippetData>({ ...snippet });
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiOptions, setAiOptions] = useState<{ titles: string[]; descriptions: string[]; slug: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Meter calculations
  const titleChars = formData.title.length;
  const titleOptimal = titleChars >= 40 && titleChars <= 60;
  const titleProgress = Math.min(100, Math.round((titleChars / 60) * 100));

  const descChars = formData.description.length;
  const descOptimal = descChars >= 120 && descChars <= 160;
  const descProgress = Math.min(100, Math.round((descChars / 160) * 100));

  const handleSave = () => {
    onUpdateSnippet(formData);
    onClose();
  };

  const handleGenerateWithAi = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/optimize-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focusKeyword,
          currentTitle: formData.title,
          content: content.slice(0, 1500),
        }),
      });
      const data = await res.json();
      setAiOptions(data);
    } catch (err) {
      console.error('AI Metadata error:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl p-6 text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Google Search Snippet Editor</h3>
              <p className="text-xs text-slate-400">Preview & optimize how your page looks in Google SERPs</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Device Mode Toggle */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Live Preview:</span>
          <div className="flex items-center p-1 rounded-lg bg-slate-950 border border-slate-800 text-xs">
            <button
              onClick={() => setDevice('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                device === 'desktop' ? 'bg-indigo-600 text-white font-medium shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop Result
            </button>
            <button
              onClick={() => setDevice('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                device === 'mobile' ? 'bg-indigo-600 text-white font-medium shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile Result
            </button>
          </div>
        </div>

        {/* Google SERP Simulated Preview */}
        <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-800/80 font-sans shadow-inner">
          <div className={device === 'mobile' ? 'max-w-[375px] mx-auto' : 'w-full'}>
            {/* SERP URL / Favicon */}
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-indigo-400 font-bold">
                G
              </div>
              <div className="flex flex-col text-[12px] leading-tight">
                <span className="text-slate-300 font-medium">{formData.siteName || 'example.com'}</span>
                <span className="text-slate-500 text-[11px] truncate">
                  https://example.com/blog/{formData.slug || 'permalink-slug'}
                </span>
              </div>
            </div>

            {/* Title */}
            <h4 className="text-[17px] sm:text-[18px] font-medium text-blue-400 hover:underline cursor-pointer leading-snug line-clamp-2">
              {formData.title || 'Enter your SEO title...'}
            </h4>

            {/* Description */}
            <p className="text-[13px] text-slate-300 mt-1 leading-relaxed line-clamp-3">
              <span className="text-slate-500 font-normal mr-1">{formData.publishDate || 'Mar 15, 2026'} —</span>
              {formData.description || 'Enter a meta description to explain what this page is about...'}
            </p>
          </div>
        </div>

        {/* AI Quick Generator Button */}
        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={handleGenerateWithAi}
            disabled={isGeneratingAi}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/30 transition-all cursor-pointer"
          >
            {isGeneratingAi ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating High-CTR Titles & Descriptions...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>AI Magic: Generate Optimized Title & Description</span>
              </>
            )}
          </button>
        </div>

        {/* AI Options Drawer if generated */}
        {aiOptions && (
          <div className="mt-3 p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-xs">
            <span className="font-semibold text-indigo-300 block mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Click any suggestion to apply:
            </span>

            <div className="space-y-2">
              <div>
                <span className="text-slate-400 text-[11px] font-medium">Suggested Titles:</span>
                <div className="space-y-1 mt-1">
                  {aiOptions.titles.map((t, i) => (
                    <button
                      key={i}
                      onClick={() => setFormData({ ...formData, title: t })}
                      className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{t}</span>
                      <span className="text-[10px] text-indigo-400 shrink-0">Use Title</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <span className="text-slate-400 text-[11px] font-medium">Suggested Meta Descriptions:</span>
                <div className="space-y-1 mt-1">
                  {aiOptions.descriptions.map((d, i) => (
                    <button
                      key={i}
                      onClick={() => setFormData({ ...formData, description: d })}
                      className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors flex items-center justify-between gap-2"
                    >
                      <span className="line-clamp-2">{d}</span>
                      <span className="text-[10px] text-indigo-400 shrink-0">Use Description</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Inputs */}
        <div className="mt-4 space-y-4 text-xs">
          {/* Title input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-300">SEO Title</label>
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`font-mono ${titleOptimal ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {titleChars} / 60 chars
                </span>
                {titleChars > 60 && <span className="text-rose-400 font-medium">May get truncated</span>}
              </div>
            </div>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500 text-xs"
              placeholder="e.g. Focus Keyword: 5 Proven Strategies for 2026"
            />
            {/* Meter Bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  titleChars > 60 ? 'bg-rose-500' : titleChars >= 40 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, titleProgress)}%` }}
              />
            </div>
          </div>

          {/* Permalink / Slug */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-300">Permalink / Slug</label>
              <span className="text-[11px] text-slate-500 font-mono">
                {formData.slug.length} chars
              </span>
            </div>
            <div className="flex rounded-lg overflow-hidden border border-slate-800 bg-slate-950 focus-within:border-indigo-500">
              <span className="px-3 py-2 bg-slate-900 text-slate-400 text-xs border-r border-slate-800 select-none">
                /blog/
              </span>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'),
                  })
                }
                className="w-full px-3 py-2 bg-transparent text-slate-100 focus:outline-none text-xs font-mono"
                placeholder="rank-math-seo-blueprint"
              />
            </div>
          </div>

          {/* Meta Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-300">Meta Description</label>
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`font-mono ${descOptimal ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {descChars} / 160 chars
                </span>
                {descChars > 160 && <span className="text-rose-400 font-medium">May get truncated</span>}
              </div>
            </div>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 placeholder-slate-500 text-xs resize-none"
              placeholder="Provide an actionable summary that entices searchers to click..."
            />
            {/* Meter Bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  descChars > 160 ? 'bg-rose-500' : descChars >= 120 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, descProgress)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-colors cursor-pointer"
          >
            Save Snippet
          </button>
        </div>
      </div>
    </div>
  );
};
