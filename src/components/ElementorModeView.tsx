import React, { useState } from 'react';
import {
  Flame,
  Search,
  Sparkles,
  Layers,
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Save,
  Compass,
  FileCode2,
  Copy,
  Check,
  Plus,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { SeoAuditResult } from '../types/seo';
import { detectSearchIntent } from '../utils/searchIntent';

interface ElementorModeViewProps {
  postTitle: string;
  postSlug: string;
  postContent: string;
  focusKeyword: string;
  seoTitle: string;
  seoDescription: string;
  auditResult: SeoAuditResult;
  onUpdateFocusKeyword: (kw: string) => void;
  onUpdateSeoTitle: (title: string) => void;
  onUpdateSeoDescription: (desc: string) => void;
  onUpdatePostTitle: (title: string) => void;
  onUpdatePostContent: (content: string) => void;
  onSwitchToGutenberg: () => void;
  onShowToast: (msg: string) => void;
}

export const ElementorModeView: React.FC<ElementorModeViewProps> = ({
  postTitle,
  postSlug,
  postContent,
  focusKeyword,
  seoTitle,
  seoDescription,
  auditResult,
  onUpdateFocusKeyword,
  onUpdateSeoTitle,
  onUpdateSeoDescription,
  onUpdatePostTitle,
  onUpdatePostContent,
  onSwitchToGutenberg,
  onShowToast,
}) => {
  const [activeElementorTab, setActiveElementorTab] = useState<'seo' | 'elements' | 'settings'>('seo');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [devicePreview, setDevicePreview] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const searchIntent = detectSearchIntent(focusKeyword);

  const copyShortcode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    onShowToast(`Copied ${code} to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40';
    if (score >= 50) return 'text-amber-400 bg-amber-500/20 border-amber-500/40';
    return 'text-rose-400 bg-rose-500/20 border-rose-500/40';
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#1e2327] text-slate-200 overflow-hidden select-none font-sans">
      {/* 1. TOP ELEMENTOR BAR */}
      <header className="h-12 bg-[#262c31] border-b border-black/50 px-4 flex items-center justify-between shrink-0 z-40 text-xs">
        {/* Left: Back to WP / Switch to Gutenberg */}
        <div className="flex items-center gap-3">
          <button
            onClick={onSwitchToGutenberg}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#343b42] hover:bg-[#404850] text-slate-200 font-semibold transition-colors cursor-pointer"
            title="Switch back to WordPress Gutenberg Block Editor"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit to Gutenberg</span>
          </button>

          <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
            <div className="w-5 h-5 rounded bg-[#71d7f7] text-[#1e2327] font-black text-xs flex items-center justify-center">
              E
            </div>
            <span className="font-bold text-white tracking-wide text-xs">Elementor Page Builder</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              GoPixel SEO Studio Active
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher */}
        <div className="flex items-center bg-[#1d2226] p-1 rounded-lg border border-slate-700/80 gap-1">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'desktop' ? 'bg-[#3e444b] text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Desktop View"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'tablet' ? 'bg-[#3e444b] text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Tablet View"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded transition-colors cursor-pointer ${
              viewport === 'mobile' ? 'bg-[#3e444b] text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Mobile View"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Update Button & Quick Score */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-[#1e2327] border border-slate-700/80">
            <Flame className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[11px] font-bold text-slate-300">SEO Score:</span>
            <span className={`px-1.5 py-0.2 rounded font-black text-[11px] border ${getScoreColor(auditResult.overallScore)}`}>
              {auditResult.overallScore}/100
            </span>
          </div>

          <button
            onClick={() => onShowToast('Elementor changes & GoPixel SEO metadata saved successfully!')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#39b54a] hover:bg-[#2fa03f] text-white font-bold transition-all shadow cursor-pointer text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Update</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE: LEFT ELEMENTOR PANEL + RIGHT LIVE STYLED CANVAS */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT ELEMENTOR CONTROL PANEL (380px) */}
        <aside className="w-96 bg-[#262c31] border-r border-black/50 flex flex-col shrink-0 overflow-hidden z-30">
          {/* Elementor Panel Tab Switcher */}
          <div className="h-10 bg-[#1f2428] border-b border-black/40 flex items-center px-2 text-xs font-semibold">
            <button
              onClick={() => setActiveElementorTab('seo')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors cursor-pointer border-b-2 ${
                activeElementorTab === 'seo'
                  ? 'border-indigo-500 text-white font-bold bg-[#262c31]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-indigo-400" />
              <span>GoPixel SEO</span>
              <span className={`ml-1 px-1 rounded text-[10px] font-black border ${getScoreColor(auditResult.overallScore)}`}>
                {auditResult.overallScore}
              </span>
            </button>

            <button
              onClick={() => setActiveElementorTab('elements')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors cursor-pointer border-b-2 ${
                activeElementorTab === 'elements'
                  ? 'border-indigo-500 text-white font-bold bg-[#262c31]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Elements</span>
            </button>

            <button
              onClick={() => setActiveElementorTab('settings')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors cursor-pointer border-b-2 ${
                activeElementorTab === 'settings'
                  ? 'border-indigo-500 text-white font-bold bg-[#262c31]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Page Settings</span>
            </button>
          </div>

          {/* Panel Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs text-slate-300 no-scrollbar">
            {activeElementorTab === 'seo' && (
              <>
                {/* Elementor Deep Integration Banner */}
                <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-200 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-white text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Elementor Compatibility Active</span>
                  </div>
                  <p className="text-[10px] text-indigo-300 leading-relaxed">
                    Automatically scans all Elementor text blocks, headings, images, and buttons in real time.
                  </p>
                </div>

                {/* Focus Keyword & Search Intent */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-white">Focus Keyword</label>
                    {/* Search Intent Badge */}
                    <div
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${searchIntent.badgeColor} ${searchIntent.borderColor} ${searchIntent.textColor}`}
                      title={searchIntent.description}
                    >
                      <Compass className="w-3 h-3" />
                      <span>{searchIntent.intent} Intent</span>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={focusKeyword}
                      onChange={(e) => onUpdateFocusKeyword(e.target.value)}
                      placeholder="e.g. Best WordPress SEO Studio"
                      className="w-full bg-[#1b1f23] border border-slate-700 rounded-lg px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>

                  {/* Search Intent Advice */}
                  <div className="p-2.5 rounded-lg bg-[#1a2026] border border-slate-800 text-[11px] space-y-1 text-slate-400">
                    <span className="font-semibold text-slate-200 block">
                      Targeting {searchIntent.intent} Intent:
                    </span>
                    <ul className="space-y-0.5 list-disc pl-4 text-[10px]">
                      {searchIntent.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Snippet SERP Preview */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Search Snippet Preview</span>
                    <div className="flex bg-[#1b1f23] rounded p-0.5 border border-slate-700 text-[10px]">
                      <button
                        onClick={() => setDevicePreview('desktop')}
                        className={`px-1.5 py-0.5 rounded ${devicePreview === 'desktop' ? 'bg-[#343b42] text-white font-bold' : 'text-slate-400'}`}
                      >
                        Desktop
                      </button>
                      <button
                        onClick={() => setDevicePreview('mobile')}
                        className={`px-1.5 py-0.5 rounded ${devicePreview === 'mobile' ? 'bg-[#343b42] text-white font-bold' : 'text-slate-400'}`}
                      >
                        Mobile
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1b1f23] border border-slate-800 space-y-1 font-sans">
                    <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                      <span className="text-slate-300 font-semibold">https://gopixel.in</span>
                      <span>›</span>
                      <span>{postSlug || 'elementor-guide'}</span>
                    </div>
                    <div className="text-sm font-semibold text-[#8ab4f8] hover:underline cursor-pointer leading-snug">
                      {seoTitle || postTitle || 'Add an SEO Title...'}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {seoDescription || 'Add a meta description to explain what this page is about...'}
                    </div>
                  </div>
                </div>

                {/* SEO Title & Description Controls */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-semibold text-slate-300">SEO Title</label>
                      <span className={`text-[10px] ${seoTitle.length >= 40 && seoTitle.length <= 60 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {seoTitle.length} / 60
                      </span>
                    </div>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => onUpdateSeoTitle(e.target.value)}
                      placeholder={postTitle || 'Enter SEO title...'}
                      className="w-full bg-[#1b1f23] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-semibold text-slate-300">Meta Description</label>
                      <span className={`text-[10px] ${seoDescription.length >= 120 && seoDescription.length <= 160 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {seoDescription.length} / 160
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={seoDescription}
                      onChange={(e) => onUpdateSeoDescription(e.target.value)}
                      placeholder="Enter 140-160 characters summary..."
                      className="w-full bg-[#1b1f23] border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>
                </div>

                {/* 1-Click Shortcodes for Elementor */}
                <div className="p-3 rounded-xl bg-[#1b1f23] border border-slate-800 space-y-2">
                  <span className="font-bold text-white text-[11px] block">
                    1-Click Shortcodes for Elementor Shortcode Widget
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => copyShortcode('[gopixel_toc]')}
                      className="p-1.5 rounded bg-[#262c31] hover:bg-[#343b42] text-indigo-300 text-[10px] font-semibold border border-slate-700 flex items-center justify-between cursor-pointer"
                    >
                      <span>Table of Contents</span>
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => copyShortcode('[gopixel_author_box]')}
                      className="p-1.5 rounded bg-[#262c31] hover:bg-[#343b42] text-emerald-300 text-[10px] font-semibold border border-slate-700 flex items-center justify-between cursor-pointer"
                    >
                      <span>Author Box</span>
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => copyShortcode('[gopixel_local_seo]')}
                      className="p-1.5 rounded bg-[#262c31] hover:bg-[#343b42] text-amber-300 text-[10px] font-semibold border border-slate-700 flex items-center justify-between cursor-pointer"
                    >
                      <span>Local SEO Card</span>
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => copyShortcode('[gopixel_related_links]')}
                      className="p-1.5 rounded bg-[#262c31] hover:bg-[#343b42] text-cyan-300 text-[10px] font-semibold border border-slate-700 flex items-center justify-between cursor-pointer"
                    >
                      <span>Related Reading</span>
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Optimization Checklist */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">Elementor SEO Checklist</span>
                    <span className="text-[10px] text-slate-400">
                      {auditResult.checks.filter(c => c.pass).length}/{auditResult.checks.length} Passed
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 no-scrollbar">
                    {auditResult.checks.map((chk, i) => (
                      <div
                        key={i}
                        className={`p-2 rounded-lg border text-[11px] flex items-start gap-2 ${
                          chk.pass
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                        }`}
                      >
                        <span className="font-bold shrink-0">{chk.pass ? '✓' : '✕'}</span>
                        <div>
                          <strong className="block text-slate-200">{chk.name}</strong>
                          <span className="text-[10px] text-slate-400">{chk.advice}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeElementorTab === 'elements' && (
              <div className="space-y-4">
                <span className="font-bold text-white block">Elementor Widgets</span>
                <div className="grid grid-cols-2 gap-2 text-center text-xs">
                  {['Heading', 'Text Editor', 'Image', 'Video', 'Button', 'Divider', 'Spacer', 'Google Maps'].map((w) => (
                    <div
                      key={w}
                      className="p-4 rounded-xl bg-[#1b1f23] border border-slate-700 hover:border-indigo-500 text-slate-300 font-medium cursor-pointer transition-all hover:scale-[1.02]"
                      onClick={() => onShowToast(`Added ${w} widget to Elementor canvas!`)}
                    >
                      {w}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeElementorTab === 'settings' && (
              <div className="space-y-3">
                <span className="font-bold text-white block">Elementor Page Settings</span>
                <div>
                  <label className="text-slate-300 block mb-1">Page Title</label>
                  <input
                    type="text"
                    value={postTitle}
                    onChange={(e) => onUpdatePostTitle(e.target.value)}
                    className="w-full bg-[#1b1f23] border border-slate-700 rounded p-2 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Page Layout</label>
                  <select className="w-full bg-[#1b1f23] border border-slate-700 rounded p-2 text-white text-xs">
                    <option>Default</option>
                    <option>Elementor Canvas</option>
                    <option>Elementor Full Width</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT VISUAL ELEMENTOR CANVAS */}
        <main className="flex-1 bg-[#121517] overflow-y-auto flex items-start justify-center p-6">
          <div
            className={`w-full bg-white text-slate-900 rounded-xl shadow-2xl overflow-hidden transition-all duration-300 border border-slate-300 ${
              viewport === 'desktop'
                ? 'max-w-4xl min-h-[850px]'
                : viewport === 'tablet'
                ? 'max-w-2xl min-h-[750px]'
                : 'max-w-sm min-h-[650px]'
            }`}
          >
            {/* Visual Elementor Hero Section */}
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-8 md:p-12 space-y-4">
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/30 text-indigo-300 text-xs font-bold border border-indigo-400/40">
                Elementor Hero Block
              </span>
              <h1
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => onUpdatePostTitle(e.currentTarget.textContent || '')}
                className="text-2xl md:text-4xl font-black tracking-tight leading-tight outline-none focus:ring-2 focus:ring-indigo-400 rounded p-1"
              >
                {postTitle || 'Crafting High-Ranking Web Experiences'}
              </h1>
              <p className="text-sm md:text-base text-slate-300 max-w-2xl leading-relaxed">
                Seamlessly built with Elementor Page Builder and fully optimized by GoPixel SEO Studio.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => onShowToast('Elementor CTA Clicked')}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition-transform cursor-pointer"
                >
                  Explore Capabilities
                </button>
              </div>
            </div>

            {/* Content Body Canvas */}
            <div className="p-8 space-y-6">
              {/* Dynamic Table of Contents Widget */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Table of Contents (Auto-Rendered by [gopixel_toc])
                </span>
                <ul className="text-xs text-indigo-600 space-y-1 font-medium list-disc pl-4">
                  <li>1. Elementor Architecture &amp; Headless Flexibility</li>
                  <li>2. Search Intent Alignment ({searchIntent.intent})</li>
                  <li>3. Structured Data and Schema Microdata</li>
                </ul>
              </div>

              {/* Editable Content Block */}
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => onUpdatePostContent(e.currentTarget.innerHTML || '')}
                className="prose prose-sm max-w-none text-slate-700 leading-relaxed outline-none focus:ring-2 focus:ring-indigo-300 rounded p-2"
                dangerouslySetInnerHTML={{ __html: postContent || '<p>Write your Elementor content here...</p>' }}
              />

              {/* Author Box Widget */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-4">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Kiran Mishra"
                  className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500"
                />
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">Kiran Mishra</span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Verified Author
                    </span>
                  </div>
                  <p className="text-slate-500">
                    Lead Architect at GoPixel (https://gopixel.in). Specializing in WordPress performance and technical SEO.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
