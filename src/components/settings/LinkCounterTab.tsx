import React, { useMemo, useState } from 'react';
import { Link2, RefreshCw, Search, AlertTriangle, ArrowUpRight } from 'lucide-react';

interface LinkCounterTabProps {
  onShowToast: (msg: string) => void;
  onNavigateToSubTab?: (subTab: string) => void;
}

interface PostLinkRow {
  id: number;
  title: string;
  slug: string;
  postType: string;
  internalOut: number;
  externalOut: number;
  incoming: number;
  updatedAt: string;
}

const INITIAL_ROWS: PostLinkRow[] = [
  { id: 101, title: 'Complete WordPress SEO Guide 2026', slug: '/wordpress-seo-guide/', postType: 'post', internalOut: 14, externalOut: 6, incoming: 19, updatedAt: '2026-11-24' },
  { id: 102, title: 'How to Configure /llms.txt for ChatGPT & Perplexity', slug: '/llms-txt-wordpress/', postType: 'post', internalOut: 8, externalOut: 4, incoming: 7, updatedAt: '2026-11-22' },
  { id: 103, title: 'Schema Markup Types Reference (35 Templates)', slug: '/schema-markup-types/', postType: 'post', internalOut: 11, externalOut: 5, incoming: 12, updatedAt: '2026-11-20' },
  { id: 104, title: 'WooCommerce Product Schema & GTIN Checklist', slug: '/woocommerce-seo-checklist/', postType: 'post', internalOut: 6, externalOut: 3, incoming: 4, updatedAt: '2026-11-18' },
  { id: 105, title: 'Google News Sitemap 48-Hour Window Rules', slug: '/google-news-sitemap-guide/', postType: 'post', internalOut: 4, externalOut: 2, incoming: 0, updatedAt: '2026-11-15' },
  { id: 106, title: 'Headless WordPress SEO with ACF & REST API', slug: '/headless-acf-seo/', postType: 'post', internalOut: 5, externalOut: 3, incoming: 0, updatedAt: '2026-11-11' },
  { id: 107, title: 'Podcast RSS Feed & iTunes Tag Validator', slug: '/podcast-seo-wordpress/', postType: 'page', internalOut: 3, externalOut: 2, incoming: 0, updatedAt: '2026-11-08' },
  { id: 108, title: 'Core Web Vitals & Native Lazy Loading Guide', slug: '/core-web-vitals-images/', postType: 'post', internalOut: 9, externalOut: 4, incoming: 5, updatedAt: '2026-11-04' },
];

export const LinkCounterTab: React.FC<LinkCounterTabProps> = ({ onShowToast, onNavigateToSubTab }) => {
  const [rows, setRows] = useState<PostLinkRow[]>(INITIAL_ROWS);
  const [search, setSearch] = useState('');
  const [orphansOnly, setOrphansOnly] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);

  const stats = useMemo(() => {
    const totalInternal = rows.reduce((s, r) => s + r.internalOut, 0);
    const totalExternal = rows.reduce((s, r) => s + r.externalOut, 0);
    const orphanCount = rows.filter((r) => r.incoming === 0).length;
    return { totalPosts: rows.length, totalInternal, totalExternal, orphanCount };
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (orphansOnly && r.incoming > 0) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return r.title.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, search, orphansOnly]);

  const handleRecalculate = () => {
    setIsRecalculating(true);
    setTimeout(() => {
      setRows((prev) =>
        prev.map((r) => ({
          ...r,
          updatedAt: new Date().toISOString().split('T')[0],
        }))
      );
      setIsRecalculating(false);
      onShowToast(`Recalculated link graph across ${rows.length} published posts.`);
    }, 350);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Link Counter &amp; Orphan Page Audit</h2>
            </div>
            <p className="text-xs text-slate-400">
              Counts internal outbound, external outbound, and incoming internal links per post (mirrored in the WP Posts admin column).
            </p>
          </div>

          <button
            onClick={handleRecalculate}
            disabled={isRecalculating}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
            <span>{isRecalculating ? 'Recalculating...' : 'Recalculate All Links'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Indexed Posts &amp; Pages</div>
            <div className="text-xl font-bold font-mono tabular-nums text-white mt-1">{stats.totalPosts}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Internal Outbound</div>
            <div className="text-xl font-bold font-mono tabular-nums text-indigo-400 mt-1">{stats.totalInternal}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">External Outbound</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-200 mt-1">{stats.totalExternal}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800">
            <div className="text-[11px] text-slate-400">Orphan Pages (0 Incoming)</div>
            <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${stats.orphanCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {stats.orphanCount}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOrphansOnly(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              !orphansOnly ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            All Content ({rows.length})
          </button>
          <button
            onClick={() => setOrphansOnly(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
              orphansOnly ? 'bg-amber-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Orphan Pages Only ({stats.orphanCount})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title or slug..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto text-xs">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400">
            <tr>
              <th className="px-4 py-3 font-semibold">Post / Page</th>
              <th className="px-4 py-3 font-semibold text-right">Internal Out</th>
              <th className="px-4 py-3 font-semibold text-right">External Out</th>
              <th className="px-4 py-3 font-semibold text-right">Incoming</th>
              <th className="px-4 py-3 font-semibold text-right">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((row) => {
              const isOrphan = row.incoming === 0;
              return (
                <tr key={row.id} className="hover:bg-slate-950/60 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{row.title}</div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      {row.slug} · {row.postType} · {row.updatedAt}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-indigo-300">{row.internalOut}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-300">{row.externalOut}</td>
                  <td className={`px-4 py-3 text-right font-mono tabular-nums font-semibold ${isOrphan ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {row.incoming}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-[11px] font-semibold ${isOrphan ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {isOrphan ? 'Orphan' : 'Connected'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {onNavigateToSubTab && (
                      <button
                        onClick={() => onNavigateToSubTab('interlinking')}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer whitespace-nowrap"
                      >
                        <span>Add Link Rule</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
