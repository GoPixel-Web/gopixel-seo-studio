import React, { useMemo, useState } from 'react';
import { Newspaper, Copy, Check, Save, Download } from 'lucide-react';

interface NewsSitemapTabProps {
  onShowToast: (msg: string) => void;
}

export const NewsSitemapTab: React.FC<NewsSitemapTabProps> = ({ onShowToast }) => {
  const [publicationName, setPublicationName] = useState('GoPixel News');
  const [language, setLanguage] = useState('en');
  const [genres, setGenres] = useState('PressRelease, Blog');
  const [postTypes, setPostTypes] = useState<string[]>(['post']);
  const [excludedCategories, setExcludedCategories] = useState('uncategorized, sponsored');
  const [includeStockTickers, setIncludeStockTickers] = useState(false);
  const [copied, setCopied] = useState(false);

  const togglePostType = (pt: string) => {
    setPostTypes((prev) => (prev.includes(pt) ? prev.filter((x) => x !== pt) : [...prev, pt]));
  };

  const xmlPreview = useMemo(() => {
    const now = new Date();
    const iso1 = new Date(now.getTime() - 2 * 3600 * 1000).toISOString();
    const iso2 = new Date(now.getTime() - 14 * 3600 * 1000).toISOString();

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  <url>
    <loc>https://gopixel.in/news/wordpress-seo-ai-visibility-standard/</loc>
    <news:news>
      <news:publication>
        <news:name>${publicationName}</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${iso1}</news:publication_date>
      <news:title>WordPress Publishers Adopt LLMs.txt and AI Visibility Audits</news:title>${
        genres.trim() ? `\n      <news:genres>${genres.trim()}</news:genres>` : ''
      }${includeStockTickers ? '\n      <news:stock_tickers>NASDAQ:GOOGL</news:stock_tickers>' : ''}
    </news:news>
  </url>
  <url>
    <loc>https://gopixel.in/news/google-core-update-structured-data/</loc>
    <news:news>
      <news:publication>
        <news:name>${publicationName}</news:name>
        <news:language>${language}</news:language>
      </news:publication>
      <news:publication_date>${iso2}</news:publication_date>
      <news:title>Core Search Update Emphasizes Validated JSON-LD Entity Graphs</news:title>${
        genres.trim() ? `\n      <news:genres>${genres.trim()}</news:genres>` : ''
      }
    </news:news>
  </url>
</urlset>`;
  }, [publicationName, language, genres, includeStockTickers]);

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlPreview);
    setCopied(true);
    onShowToast('Copied /news-sitemap.xml preview.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([xmlPreview], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'news-sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Downloaded news-sitemap.xml.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Google News Sitemap</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Publishes articles from the last 48 hours at <code className="font-mono text-indigo-300">/news-sitemap.xml</code>.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved Google News Sitemap settings.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-slate-300 font-semibold block">Google News Publication Name</label>
              <input
                type="text"
                value={publicationName}
                onChange={(e) => setPublicationName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">ISO 639 Language</label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="en"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Default Genres (comma-separated)</label>
            <input
              type="text"
              value={genres}
              onChange={(e) => setGenres(e.target.value)}
              placeholder="PressRelease, Blog, Opinion, UserGenerated"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-slate-300 font-semibold block">Included Post Types</label>
            <div className="flex flex-wrap gap-2">
              {['post', 'news', 'press_release'].map((pt) => {
                const active = postTypes.includes(pt);
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => togglePostType(pt)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs border cursor-pointer ${
                      active
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Excluded Category Slugs</label>
            <input
              type="text"
              value={excludedCategories}
              onChange={(e) => setExcludedCategories(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <label className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-semibold text-white block">Include Stock Ticker Meta Field</span>
              <span className="text-[11px] text-slate-400">
                Outputs &lt;news:stock_tickers&gt; when provided on financial coverage posts.
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeStockTickers}
              onChange={(e) => setIncludeStockTickers(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
          </label>
        </div>
      </div>

      {/* Live XML Preview */}
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Live /news-sitemap.xml Preview</h3>
              <p className="text-[11px] text-slate-400">Strict 48-hour sliding publication window · Max 1,000 URLs</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>XML</span>
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed max-h-[390px]">
            {xmlPreview}
          </pre>
        </div>
      </div>
    </div>
  );
};
