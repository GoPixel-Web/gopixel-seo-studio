import React, { useState } from 'react';
import {
  ExternalLink,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Search,
  Filter,
  RefreshCw,
  Save,
  ShieldCheck,
  Zap,
  Sliders,
  Check,
  Copy,
  Clock,
  Eye,
  Settings2,
} from 'lucide-react';

interface RedirectRule {
  id: string;
  sourceUrl: string;
  targetUrl: string;
  statusCode: '301' | '302' | '307' | '410' | '451';
  matchType: 'exact' | 'contains' | 'starts-with' | 'regex';
  hits: number;
  lastAccessed: string;
  active: boolean;
  createdAt: string;
}

interface Error404Item {
  id: string;
  uri: string;
  referrer: string;
  hits: number;
  lastAccess: string;
  userAgent: string;
}

interface RedirectionsSettingsTabProps {
  onShowToast: (msg: string) => void;
  defaultSubView?: 'redirects' | '404-monitor' | 'settings';
}

export const RedirectionsSettingsTab: React.FC<RedirectionsSettingsTabProps> = ({
  onShowToast,
  defaultSubView = 'redirects',
}) => {
  const [subView, setSubView] = useState<'redirects' | '404-monitor' | 'settings'>(defaultSubView);

  // Redirection rules state
  const [redirects, setRedirects] = useState<RedirectRule[]>([
    {
      id: 'r-1',
      sourceUrl: '/old-seo-guide-2024/',
      targetUrl: '/complete-wordpress-seo-guide/',
      statusCode: '301',
      matchType: 'exact',
      hits: 1420,
      lastAccessed: '10 mins ago',
      active: true,
      createdAt: '2026-08-14',
    },
    {
      id: 'r-2',
      sourceUrl: '/summer-promo/',
      targetUrl: '/pricing/',
      statusCode: '302',
      matchType: 'exact',
      hits: 489,
      lastAccessed: '1 hour ago',
      active: true,
      createdAt: '2026-09-01',
    },
    {
      id: 'r-3',
      sourceUrl: '/category/legacy-tools/*',
      targetUrl: '/tools/',
      statusCode: '301',
      matchType: 'starts-with',
      hits: 312,
      lastAccessed: '3 hours ago',
      active: true,
      createdAt: '2026-08-20',
    },
    {
      id: 'r-4',
      sourceUrl: '/deprecated-api-v1/',
      targetUrl: '',
      statusCode: '410',
      matchType: 'exact',
      hits: 95,
      lastAccessed: 'Yesterday',
      active: true,
      createdAt: '2026-07-10',
    },
    {
      id: 'r-5',
      sourceUrl: '^/amp/(.*)$',
      targetUrl: '/$1',
      statusCode: '301',
      matchType: 'regex',
      hits: 840,
      lastAccessed: '2 days ago',
      active: true,
      createdAt: '2026-08-05',
    },
  ]);

  // 404 Monitor logs state
  const [errors404, setErrors404] = useState<Error404Item[]>([
    {
      id: '404-1',
      uri: '/old-seo-tips-2024/',
      referrer: 'https://google.com/search?q=gopixel+seo',
      hits: 42,
      lastAccess: '12 mins ago',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0.0.0',
    },
    {
      id: '404-2',
      uri: '/products/obsolete-rankmath-addon/',
      referrer: 'https://twitter.com/seo_daily/status/192837',
      hits: 19,
      lastAccess: '1 hour ago',
      userAgent: 'Twitterbot/1.0',
    },
    {
      id: '404-3',
      uri: '/wp-content/uploads/2023/banner.png',
      referrer: 'https://techblog.com/seo-review',
      hits: 87,
      lastAccess: '3 hours ago',
      userAgent: 'Googlebot-Image/1.0',
    },
    {
      id: '404-4',
      uri: '/wp-login.php.bak',
      referrer: 'Direct / Scanner',
      hits: 14,
      lastAccess: '5 hours ago',
      userAgent: 'python-requests/2.31.0',
    },
    {
      id: '404-5',
      uri: '/pricing-deprecated/',
      referrer: 'https://news.ycombinator.com/item?id=389102',
      hits: 6,
      lastAccess: 'Yesterday',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    },
  ]);

  // Form state for creating/editing redirects
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formSource, setFormSource] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formType, setFormType] = useState<'301' | '302' | '307' | '410' | '451'>('301');
  const [formMatch, setFormMatch] = useState<'exact' | 'contains' | 'starts-with' | 'regex'>('exact');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Redirection Settings state
  const [settings, setSettings] = useState({
    defaultStatusCode: '301',
    autoRedirectDeletedPosts: true,
    stripQueryParams: false,
    autoTrailingSlash: true,
    monitor404Mode: 'advanced', // 'simple', 'advanced', 'off'
    max404LogEntries: 500,
    exclude404Patterns: 'wp-admin, wp-login, xmlrpc.php, .env, .git',
    emptyTrashSchedule: 30, // days
  });

  const handleSaveRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSource.trim()) {
      onShowToast('Please specify a Source URL path.');
      return;
    }
    if (formType !== '410' && formType !== '451' && !formTarget.trim()) {
      onShowToast('Please specify a Destination URL for this redirect.');
      return;
    }

    const newRule: RedirectRule = {
      id: `r-${Date.now()}`,
      sourceUrl: formSource.trim(),
      targetUrl: formType === '410' || formType === '451' ? '' : formTarget.trim(),
      statusCode: formType,
      matchType: formMatch,
      hits: 0,
      lastAccessed: 'Just now',
      active: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRedirects([newRule, ...redirects]);
    setFormSource('');
    setFormTarget('');
    setIsFormOpen(false);
    onShowToast(`Created ${newRule.statusCode} redirection: "${newRule.sourceUrl}" -> "${newRule.targetUrl || '(Status Code)'}"`);
  };

  const handleToggleRedirectActive = (id: string) => {
    setRedirects(prev =>
      prev.map(r => (r.id === id ? { ...r, active: !r.active } : r))
    );
    onShowToast('Updated redirection status!');
  };

  const handleDeleteRedirect = (id: string) => {
    setRedirects(prev => prev.filter(r => r.id !== id));
    onShowToast('Deleted redirection rule.');
  };

  const handleConvert404ToRedirect = (item: Error404Item) => {
    setFormSource(item.uri);
    setFormTarget('/');
    setFormType('301');
    setFormMatch('exact');
    setIsFormOpen(true);
    setSubView('redirects');
    onShowToast(`Pre-filled 404 URL "${item.uri}". Configure destination and save!`);
  };

  const handleClear404Logs = () => {
    setErrors404([]);
    onShowToast('Cleared all 404 error logs.');
  };

  const handleSaveSettings = () => {
    onShowToast('Redirection & 404 Monitor settings saved successfully!');
  };

  const filteredRedirects = redirects.filter(r => {
    const matchesSearch =
      r.sourceUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.targetUrl.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || r.statusCode === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">301/302 Redirections &amp; 404 Error Monitor</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Link Equity Shield
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Preserve SEO ranking juice and incoming backlinks. Seamlessly manage 301 Permanent, 302 Temporary, 307, 410 Content Deleted,
            and Regex URL redirects. Automatically monitor 404 dead ends and fix them in a single click.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setFormSource('');
              setFormTarget('');
              setIsFormOpen(true);
              setSubView('redirects');
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Redirect</span>
          </button>
        </div>
      </div>

      {/* Sub Tab Switcher */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setSubView('redirects')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === 'redirects' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Redirects Manager ({redirects.length})</span>
          </button>

          <button
            onClick={() => setSubView('404-monitor')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === '404-monitor' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>404 Monitor ({errors404.length})</span>
          </button>

          <button
            onClick={() => setSubView('settings')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              subView === 'settings' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Redirection Settings</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 hidden sm:block">
          Total redirects executed: <strong className="text-white">3,076 hits</strong>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SUBVIEW 1: REDIRECTS MANAGER */}
      {/* ======================================================== */}
      {subView === 'redirects' && (
        <div className="space-y-4">
          {/* Add Redirection Drawer/Card */}
          {isFormOpen && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/40 shadow-xl space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Create New Redirection Rule
                  </span>
                </div>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSaveRedirect} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Source URL */}
                  <div className="md:col-span-6 space-y-1">
                    <label className="text-slate-300 font-semibold block">Source URL (Old Path)</label>
                    <input
                      type="text"
                      placeholder="/old-page-path or ^/old/(.*)$"
                      value={formSource}
                      onChange={e => setFormSource(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Relative path from domain root, or Regex pattern.</span>
                  </div>

                  {/* Destination URL */}
                  <div className="md:col-span-6 space-y-1">
                    <label className="text-slate-300 font-semibold block">
                      Destination URL {formType === '410' || formType === '451' ? '(Disabled for 410/451)' : ''}
                    </label>
                    <input
                      type="text"
                      placeholder={formType === '410' || formType === '451' ? 'N/A for Content Deleted / Legal' : '/new-target-url or https://example.com'}
                      value={formTarget}
                      disabled={formType === '410' || formType === '451'}
                      onChange={e => setFormTarget(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500 disabled:opacity-40"
                    />
                    <span className="text-[10px] text-slate-500">Target internal path or full external URL.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {/* Redirection Type */}
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block">Redirection Type</label>
                    <select
                      value={formType}
                      onChange={e => setFormType(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-indigo-500"
                    >
                      <option value="301">301 Permanent (SEO Moved)</option>
                      <option value="302">302 Temporary (Found)</option>
                      <option value="307">307 Temporary (Strict Method)</option>
                      <option value="410">410 Content Deleted (Gone)</option>
                      <option value="451">451 Unavailable For Legal Reasons</option>
                    </select>
                  </div>

                  {/* Matching Type */}
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block">URL Match Condition</label>
                    <select
                      value={formMatch}
                      onChange={e => setFormMatch(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-indigo-500"
                    >
                      <option value="exact">Exact Match</option>
                      <option value="contains">Contains Substring</option>
                      <option value="starts-with">Starts With Prefix</option>
                      <option value="regex">Regular Expression (Regex)</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="space-y-1 sm:col-span-2 flex items-end">
                    <button
                      type="submit"
                      className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Redirection Rule</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search redirect paths..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
              <span className="text-slate-400 text-[11px]">Filter Type:</span>
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 text-xs focus:outline-none cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="301">301 Permanent</option>
                <option value="302">302 Temporary</option>
                <option value="307">307 Temporary</option>
                <option value="410">410 Deleted</option>
                <option value="451">451 Legal</option>
              </select>
            </div>
          </div>

          {/* Redirects Table */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden text-xs">
            <div className="grid grid-cols-12 gap-3 p-3 bg-slate-950 font-semibold text-slate-400 border-b border-slate-800 text-[11px]">
              <div className="col-span-4">Source URL Path</div>
              <div className="col-span-4">Destination Target</div>
              <div className="col-span-1 text-center">Type</div>
              <div className="col-span-1 text-center">Hits</div>
              <div className="col-span-1 text-center">Active</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            {filteredRedirects.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No redirection rules found matching your query.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/60">
                {filteredRedirects.map(rule => (
                  <div
                    key={rule.id}
                    className={`grid grid-cols-12 gap-3 p-3 items-center hover:bg-slate-800/40 transition-colors ${
                      !rule.active ? 'opacity-50 bg-slate-950/40' : ''
                    }`}
                  >
                    {/* Source */}
                    <div className="col-span-4 font-mono text-indigo-300 truncate flex items-center gap-1.5">
                      <span className="truncate">{rule.sourceUrl}</span>
                      {rule.matchType === 'regex' && (
                        <span className="text-[9px] px-1 rounded bg-purple-500/20 text-purple-300 shrink-0 font-sans">
                          regex
                        </span>
                      )}
                    </div>

                    {/* Target */}
                    <div className="col-span-4 font-mono text-emerald-400 truncate flex items-center gap-1.5">
                      {rule.statusCode === '410' ? (
                        <span className="text-slate-500 italic">[410 Content Deleted]</span>
                      ) : rule.statusCode === '451' ? (
                        <span className="text-amber-500 italic">[451 Legal Block]</span>
                      ) : (
                        <>
                          <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{rule.targetUrl}</span>
                        </>
                      )}
                    </div>

                    {/* Code Badge */}
                    <div className="col-span-1 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rule.statusCode === '301'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : rule.statusCode === '302'
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                            : rule.statusCode === '410'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {rule.statusCode}
                      </span>
                    </div>

                    {/* Hits */}
                    <div className="col-span-1 text-center font-semibold text-slate-300 text-[11px]">
                      {rule.hits.toLocaleString()}
                    </div>

                    {/* Active Toggle */}
                    <div className="col-span-1 flex justify-center">
                      <input
                        type="checkbox"
                        checked={rule.active}
                        onChange={() => handleToggleRedirectActive(rule.id)}
                        className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                        title={rule.active ? 'Deactivate redirect' : 'Activate redirect'}
                      />
                    </div>

                    {/* Delete */}
                    <div className="col-span-1 flex justify-end">
                      <button
                        onClick={() => handleDeleteRedirect(rule.id)}
                        className="p-1 rounded hover:bg-rose-950/50 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                        title="Delete redirection rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SUBVIEW 2: 404 MONITOR */}
      {/* ======================================================== */}
      {subView === '404-monitor' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-300">
              Captured <strong className="text-rose-400">{errors404.length}</strong> non-existent URL hits.
              Convert any error to a 301 Permanent Redirect to rescue traffic.
            </div>
            <button
              onClick={handleClear404Logs}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear 404 Log</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden text-xs">
            <div className="grid grid-cols-12 gap-3 p-3 bg-slate-950 font-semibold text-slate-400 border-b border-slate-800 text-[11px]">
              <div className="col-span-4">404 URI Path</div>
              <div className="col-span-4">Referrer / User Agent</div>
              <div className="col-span-1 text-center">Hits</div>
              <div className="col-span-1 text-center">Last Hit</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {errors404.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No 404 errors logged. Your website link profile is clean!
              </div>
            ) : (
              <div className="divide-y divide-slate-800/60">
                {errors404.map(err => (
                  <div
                    key={err.id}
                    className="grid grid-cols-12 gap-3 p-3 items-center hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="col-span-4 font-mono text-rose-300 truncate">
                      {err.uri}
                    </div>

                    <div className="col-span-4 text-slate-400 truncate text-[11px]">
                      <div className="truncate text-slate-300">{err.referrer}</div>
                      <div className="truncate text-[10px] text-slate-500 font-mono">{err.userAgent}</div>
                    </div>

                    <div className="col-span-1 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 font-bold text-[10px]">
                        {err.hits}
                      </span>
                    </div>

                    <div className="col-span-1 text-center text-[10px] text-slate-400">
                      {err.lastAccess}
                    </div>

                    <div className="col-span-2 flex justify-end">
                      <button
                        onClick={() => handleConvert404ToRedirect(err)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition-colors cursor-pointer"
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
      )}

      {/* ======================================================== */}
      {/* SUBVIEW 3: SETTINGS */}
      {/* ======================================================== */}
      {subView === 'settings' && (
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white">General Redirection &amp; 404 Engine Settings</h4>
              <p className="text-xs text-slate-400">Fine-tune HTTP redirection behaviors and automatic error handling.</p>
            </div>
            <button
              onClick={handleSaveSettings}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Settings</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* 1. Default Redirection Type */}
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">Default Redirection Status Code</label>
              <select
                value={settings.defaultStatusCode}
                onChange={e => setSettings({ ...settings, defaultStatusCode: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-indigo-500"
              >
                <option value="301">301 Permanent Move (Recommended for SEO)</option>
                <option value="302">302 Temporary Move</option>
                <option value="307">307 Temporary (Strict RFC)</option>
              </select>
              <span className="text-[11px] text-slate-500 block">
                Standard HTTP code applied to newly created redirects unless manually overridden.
              </span>
            </div>

            {/* 2. 404 Monitor Mode */}
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">404 Error Monitor Mode</label>
              <select
                value={settings.monitor404Mode}
                onChange={e => setSettings({ ...settings, monitor404Mode: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white cursor-pointer focus:outline-none focus:border-indigo-500"
              >
                <option value="advanced">Advanced (URI, Referrer &amp; User Agent)</option>
                <option value="simple">Simple (URI &amp; Hit Count Only)</option>
                <option value="off">Deactivated (Do not log 404s)</option>
              </select>
              <span className="text-[11px] text-slate-500 block">
                Advanced mode records referring search engines and user agent signatures.
              </span>
            </div>

            {/* 3. Auto-redirect deleted posts */}
            <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Auto-Redirect Deleted Content</span>
                <span className="text-[11px] text-slate-400">
                  Automatically create 301 redirect to homepage or parent category when a post is trashed.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRedirectDeletedPosts}
                onChange={e => setSettings({ ...settings, autoRedirectDeletedPosts: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* 4. Strip Query Parameters */}
            <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Strip Query Parameters on Redirect</span>
                <span className="text-[11px] text-slate-400">
                  Remove UTM tracking parameters (e.g. ?utm_source) during redirect execution.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.stripQueryParams}
                onChange={e => setSettings({ ...settings, stripQueryParams: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* 5. Exclude 404 Patterns */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-slate-300 font-semibold block">Exclude URL Patterns from 404 Logging</label>
              <input
                type="text"
                value={settings.exclude404Patterns}
                onChange={e => setSettings({ ...settings, exclude404Patterns: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[11px] text-slate-500 block">
                Comma-separated strings to ignore (prevents bot vulnerability scans like /wp-login or /.env from polluting logs).
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
