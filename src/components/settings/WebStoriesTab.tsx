import React, { useMemo, useState } from 'react';
import { Smartphone, CheckCircle2, Copy, Check, Save } from 'lucide-react';

interface WebStoriesTabProps {
  onShowToast: (msg: string) => void;
}

export const WebStoriesTab: React.FC<WebStoriesTabProps> = ({ onShowToast }) => {
  const [enableCptHooks, setEnableCptHooks] = useState(true);
  const [enableStorySitemap, setEnableStorySitemap] = useState(true);
  const [ampValidationSafe, setAmpValidationSafe] = useState(true);
  const [publisherName, setPublisherName] = useState('GoPixel');
  const [publisherLogo, setPublisherLogo] = useState('https://gopixel.in/assets/logo-96x96.png');
  const [copied, setCopied] = useState(false);

  const xmlPreview = useMemo(() => {
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://gopixel.in/web-stories/ai-visibility-2026/</loc>
    <lastmod>2026-11-26T08:00:00+00:00</lastmod>
    <image:image>
      <image:loc>https://gopixel.in/uploads/stories/ai-visibility-poster-640x853.jpg</image:loc>
      <image:title>AI Visibility Checklist for 2026</image:title>
    </image:image>
  </url>
  <url>
    <loc>https://gopixel.in/web-stories/core-web-vitals-tips/</loc>
    <lastmod>2026-11-22T14:30:00+00:00</lastmod>
    <image:image>
      <image:loc>https://gopixel.in/uploads/stories/cwv-poster-640x853.jpg</image:loc>
      <image:title>5 Fast Core Web Vitals Wins</image:title>
    </image:image>
  </url>
</urlset>`;
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlPreview);
    setCopied(true);
    onShowToast('Copied /web-story-sitemap.xml preview.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Google Web Stories SEO</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Native compatibility for the <code className="font-mono text-indigo-300">web-story</code> CPT, Discover poster images, and AMP Story validation.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved Google Web Stories configuration.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {[
            {
              title: 'Inject Meta, OpenGraph & Schema on web_stories_story_head',
              desc: 'Hooks directly into the official Google Web Stories plugin head action.',
              checked: enableCptHooks,
              set: setEnableCptHooks,
            },
            {
              title: 'Dedicated /web-story-sitemap.xml',
              desc: 'Generates a standalone XML sitemap with vertical 3:4 poster images for Google Discover.',
              checked: enableStorySitemap,
              set: setEnableStorySitemap,
            },
            {
              title: 'Strict AMP Story Validation Mode',
              desc: 'Suppresses disallowed scripts/styles and ensures single valid NewsArticle/Article JSON-LD.',
              checked: ampValidationSafe,
              set: setAmpValidationSafe,
            },
          ].map((opt) => (
            <label key={opt.title} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="font-semibold text-white block">{opt.title}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded shrink-0"
              />
            </label>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">Publisher Name</label>
              <input
                type="text"
                value={publisherName}
                onChange={(e) => setPublisherName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">Publisher Logo (96×96px min)</label>
              <input
                type="url"
                value={publisherLogo}
                onChange={(e) => setPublisherLogo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">/web-story-sitemap.xml Preview</h3>
            <p className="text-[11px] text-slate-400">Indexed automatically inside /sitemap_index.xml</p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
          {xmlPreview}
        </pre>

        <div className="space-y-1.5 text-xs pt-2 border-t border-slate-800">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Discover Readiness Checklist</div>
          {[
            'Poster portrait image >= 640×853px (3:4 aspect ratio)',
            `Publisher "${publisherName}" & square logo configured`,
            'Self-referencing canonical & valid AMP Story JSON-LD',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
