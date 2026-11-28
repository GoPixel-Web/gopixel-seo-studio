import React, { useState } from 'react';
import { AlertCircle, ExternalLink, ArrowRight, Trash2, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';

interface Error404Entry {
  id: string;
  uri: string;
  referrer: string;
  hits: number;
  lastAccess: string;
}

interface Monitor404TabProps {
  onShowToast: (msg: string) => void;
}

export const Monitor404Tab: React.FC<Monitor404TabProps> = ({ onShowToast }) => {
  const [mode, setMode] = useState<'simple' | 'advanced'>('advanced');
  const [entries, setEntries] = useState<Error404Entry[]>([
    {
      id: '1',
      uri: '/old-seo-tips-2024/',
      referrer: 'https://google.com/search?q=seo+tips',
      hits: 42,
      lastAccess: '12 mins ago',
    },
    {
      id: '2',
      uri: '/products/obsolete-rankmath-addon/',
      referrer: 'https://twitter.com/seo_daily/status/192837',
      hits: 19,
      lastAccess: '1 hour ago',
    },
    {
      id: '3',
      uri: '/wp-content/uploads/old-banner.png',
      referrer: 'https://external-blog.com/review',
      hits: 87,
      lastAccess: '3 hours ago',
    },
    {
      id: '4',
      uri: '/pricing-deprecated/',
      referrer: 'Direct / Bookmark',
      hits: 6,
      lastAccess: 'Yesterday',
    },
  ]);

  const handleCreateRedirect = (uri: string) => {
    onShowToast(`Created 301 Permanent Redirect: ${uri} -> /home/`);
  };

  const handleClearLog = () => {
    setEntries([]);
    onShowToast('Cleared 404 Monitor log successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">404 Error Monitor &amp; Smart Redirection</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Active Logger
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Detect broken links and non-existent URLs visited by users and search engine bots. Create 301 Permanent Redirects
            in 1-click to rescue lost page rank and prevent user bounces.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleClearLog}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Log</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex items-center justify-between">
        <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setMode('simple')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              mode === 'simple' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Simple Mode (URI &amp; Hits)
          </button>
          <button
            onClick={() => setMode('advanced')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              mode === 'advanced' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Advanced Mode (Referrer &amp; User-Agent)
          </button>
        </div>
        <span className="text-xs text-slate-400">Showing {entries.length} captured 404 errors</span>
      </div>

      {/* Log Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden text-xs">
        <div className="grid grid-cols-12 gap-3 p-3 bg-slate-950 font-semibold text-slate-400 border-b border-slate-800">
          <div className="col-span-5">404 URI Path</div>
          {mode === 'advanced' && <div className="col-span-3">Referrer Source</div>}
          <div className="col-span-2 text-center">Hits</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {entries.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No 404 errors logged. Your website link structure is pristine!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {entries.map((entry) => (
              <div key={entry.id} className="grid grid-cols-12 gap-3 p-3 items-center hover:bg-slate-800/40 transition-colors">
                <div className="col-span-5 font-mono text-rose-300 truncate">
                  {entry.uri}
                </div>
                {mode === 'advanced' && (
                  <div className="col-span-3 text-slate-400 truncate text-[11px]">
                    {entry.referrer}
                  </div>
                )}
                <div className="col-span-2 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 font-bold text-[10px]">
                    {entry.hits} hits
                  </span>
                </div>
                <div className="col-span-2 flex justify-end">
                  <button
                    onClick={() => handleCreateRedirect(entry.uri)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <span>Redirect 301</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
