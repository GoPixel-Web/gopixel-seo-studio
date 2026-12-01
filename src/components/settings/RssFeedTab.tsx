import React, { useState } from 'react';
import { Rss, Save, CheckCircle2, Copy, Check, Eye, Trash2 } from 'lucide-react';

interface RssFeedTabProps {
  onShowToast: (msg: string) => void;
}

export const RssFeedTab: React.FC<RssFeedTabProps> = ({ onShowToast }) => {
  const [beforeContent, setBeforeContent] = useState('');
  const [afterContent, setAfterContent] = useState(
    'The post %title% (%link%) appeared first on %site% (%url%). Copyright &copy; %year%.'
  );
  const [removeMedia, setRemoveMedia] = useState(true);

  const handleSave = () => {
    onShowToast('RSS Feed optimization settings saved successfully!');
  };

  const simulatedOutput = `${beforeContent ? `<p>${beforeContent}</p>\n` : ''}<p>In this guide, Kiran Mishra explains the essential SEO architecture for WordPress websites...</p>\n<p class="gopixel-rss-after">The post <a href="https://gopixel.in/guide">Definitive Guide</a> appeared first on <a href="https://gopixel.in">GoPixel</a>. Copyright &copy; GoPixel.</p>`;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">RSS Feed Optimization &amp; Content Attribution</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Scraper Protection
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Prevent content scraping and protect your authorship by adding custom backlinks before and after each post in your RSS feed.
            Optionally strip heavy media enclosures to reduce bandwidth and RSS feed file size.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save RSS Options</span>
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-200 block">Content Before RSS Post</label>
            <textarea
              rows={3}
              value={beforeContent}
              onChange={(e) => setBeforeContent(e.target.value)}
              placeholder="e.g. Exclusive article published on %site%:"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-200 block">Content After RSS Post (Backlink)</label>
            <textarea
              rows={3}
              value={afterContent}
              onChange={(e) => setAfterContent(e.target.value)}
              placeholder="e.g. The post %title% appeared first on %site%."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
            <div>
              <span className="text-xs font-bold text-white block">Remove Media Data from RSS Feed</span>
              <span className="text-[11px] text-slate-400">
                Strips &lt;img&gt;, &lt;figure&gt;, and &lt;enclosure&gt; tags from RSS to deter image hotlinking.
              </span>
            </div>
            <input
              type="checkbox"
              checked={removeMedia}
              onChange={(e) => setRemoveMedia(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <span className="font-semibold text-slate-300 block">Available Dynamic Variables:</span>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-indigo-300">
              <span>%title% : Post Title</span>
              <span>%link% : Post Permalink</span>
              <span>%site% : Site Name</span>
              <span>%url% : Site URL</span>
              <span>%author% : Post Author</span>
              <span>%year% : Current Year</span>
            </div>
          </div>
        </div>

        {/* Live RSS Output Simulator */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Live RSS Output Preview</span>
            <span className="text-[10px] font-mono text-slate-400">/feed/ (Atom/RSS 2.0)</span>
          </div>

          <pre className="flex-1 p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-y-auto max-h-72 leading-relaxed">
            {simulatedOutput}
          </pre>

          {removeMedia && (
            <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Media stripped: Feed delivers 100% lightweight pure HTML text.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
