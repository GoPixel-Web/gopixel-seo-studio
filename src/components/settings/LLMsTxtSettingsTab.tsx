import React, { useState } from 'react';
import { FileText, Save, ExternalLink, Copy, Check, Sparkles, Download, Eye, Bot } from 'lucide-react';

interface LLMsTxtSettingsTabProps {
  onShowToast: (msg: string) => void;
}

export const LLMsTxtSettingsTab: React.FC<LLMsTxtSettingsTabProps> = ({ onShowToast }) => {
  const [enabled, setEnabled] = useState(true);
  const [siteTitle, setSiteTitle] = useState('GoPixel SEO Studio');
  const [siteSummary, setSiteSummary] = useState(
    'GoPixel SEO Studio is an enterprise-grade WordPress SEO optimization plugin offering AI content generation, automated Schema JSON-LD, instant IndexNow indexing, and deep Elementor compatibility.'
  );
  const [maxLinks, setMaxLinks] = useState(40);
  const [copied, setCopied] = useState(false);

  const previewContent = `# ${siteTitle}

> ${siteSummary}

Website: https://gopixel.in
Developer: Kiran Mishra
Standard: https://llmstxt.org

## Core Sections & Documentation

- [Table of Contents Engine](https://gopixel.in/features/toc): Automatic anchor tagging on H2-H4 headings and [gopixel_toc] shortcode for sitelinks.
- [Author Box & E-E-A-T](https://gopixel.in/features/author-box): Verified author credentials card and Person Schema markup.
- [Smart Interlinking Engine](https://gopixel.in/features/interlinking): Pass link equity across related articles automatically.
- [Elementor SEO Compatibility](https://gopixel.in/features/elementor): Real-time analysis of Elementor widget JSON data and inline scoring.
- [Local SEO Knowledge Graph](https://gopixel.in/features/local-seo): LocalBusiness Schema JSON-LD with operating hours and geo coordinates.
- [WooCommerce Optimization](https://gopixel.in/features/woocommerce): Product Schema with live price, availability, and rating aggregation.

## AI Crawling Policy

This website provides structured, high-quality knowledge and welcomes indexing by modern LLMs and semantic retrieval systems (ChatGPT, Claude, Gemini, Perplexity).
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(previewContent);
    setCopied(true);
    onShowToast('Copied /llms.txt content to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([previewContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'llms.txt';
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Downloaded llms.txt successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">LLMs.txt AI Model & Crawler Support</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              llmstxt.org Standard
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Generate a clean, curated markdown index at <code className="text-indigo-300 bg-slate-900 px-1 py-0.5 rounded">/llms.txt</code> for
            AI assistants (ChatGPT, Claude, Gemini, Perplexity) to discover, understand, and cite your website accurately.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download llms.txt</span>
          </button>
          <button
            onClick={() => onShowToast('Saved LLMs.txt rewrite rules and index options!')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Settings Options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-white block">Enable /llms.txt Endpoint</span>
              <span className="text-xs text-slate-400">Serves virtual markdown at https://yoursite.com/llms.txt</span>
            </div>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Site Title / Project Name</label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Curated Summary for LLMs</label>
            <textarea
              rows={4}
              value={siteSummary}
              onChange={(e) => setSiteSummary(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Maximum Key Pages to Index</label>
            <input
              type="number"
              value={maxLinks}
              onChange={(e) => setMaxLinks(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Live Preview Box */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white">Live /llms.txt Preview</span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="flex-1 p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-y-auto max-h-72 leading-relaxed">
            {previewContent}
          </pre>
        </div>
      </div>
    </div>
  );
};
