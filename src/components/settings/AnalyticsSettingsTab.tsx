import React, { useState } from 'react';
import {
  BarChart2,
  CheckCircle2,
  Globe,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Send,
  TrendingUp,
  Search,
  Check,
  Zap,
} from 'lucide-react';

interface AnalyticsSettingsTabProps {
  onShowToast: (msg: string) => void;
}

export const AnalyticsSettingsTab: React.FC<AnalyticsSettingsTabProps> = ({ onShowToast }) => {
  const [isConnected, setIsConnected] = useState(true);
  const [ga4Id, setGa4Id] = useState('G-GP982SEO01');
  const [autoSubmitSitemap, setAutoSubmitSitemap] = useState(true);
  const [trackOutboundLinks, setTrackOutboundLinks] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [verifiedConsole, setVerifiedConsole] = useState(true);

  const handleConnectGoogle = () => {
    setIsConnected(!isConnected);
    onShowToast(isConnected ? 'Disconnected Google Account.' : 'Successfully authenticated with Google Search Console & Analytics!');
  };

  const handleVerifySearchConsole = () => {
    setVerifiedConsole(true);
    onShowToast('1-Click Verification Successful! Google Search Console ownership verified for https://gopixel.in');
  };

  const handleSubmitSitemaps = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      onShowToast('Successfully submitted sitemap_index.xml, video-sitemap.xml, and image-sitemap.xml to Google Search Console!');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Google Account, Analytics &amp; Search Console</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Zero 3rd-Party Plugins
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Connect your Google account to verify Search Console ownership in one click, install Google Analytics 4 (GA4) with zero code,
            automatically submit XML sitemaps, and track real-time organic keyword rankings.
          </p>
        </div>

        <button
          onClick={handleConnectGoogle}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            isConnected
              ? 'bg-slate-800 hover:bg-rose-950/40 text-slate-200 border border-slate-700 hover:border-rose-500/50 hover:text-rose-300'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{isConnected ? 'Connected: sugandhmishra@gmail.com' : 'Connect Google Account'}</span>
        </button>
      </div>

      {/* 4 Core Features Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. 1-Click Search Console Verification */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-bold text-white">1-Click Search Console Ownership</span>
            </div>
            {verifiedConsole ? (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified
              </span>
            ) : (
              <span className="text-[11px] text-amber-400">Pending</span>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Verify site ownership on Google Search Console in a single click using OAuth token authentication without manual HTML file uploads.
          </p>
          <button
            onClick={handleVerifySearchConsole}
            className="w-full py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verify Ownership in 1-Click</span>
          </button>
        </div>

        {/* 2. Google Analytics 4 Setup */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-white">Google Analytics 4 (GA4) Setup</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Async Tag
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Install GA4 directly into WordPress without any external plugins (MonsterInsights, Site Kit). Injects lightweight gtag.js.
          </p>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-300 font-semibold">GA4 Measurement ID</label>
            <input
              type="text"
              value={ga4Id}
              onChange={(e) => setGa4Id(e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* 3. Automatic Sitemap Submission */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-400" />
              <span className="text-sm font-bold text-white">Auto Sitemap Submission</span>
            </div>
            <input
              type="checkbox"
              checked={autoSubmitSitemap}
              onChange={(e) => setAutoSubmitSitemap(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Whenever a post or product is published or modified, automatically notify Google Search Console API and ping your XML sitemaps.
          </p>
          <button
            onClick={handleSubmitSitemaps}
            disabled={isSyncing}
            className="w-full py-2 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Submitting to Google...' : 'Submit Sitemaps Now'}</span>
          </button>
        </div>

        {/* 4. Keyword & Ranking Tracker */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-bold text-white">Advanced Rank &amp; Page Tracker</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Live API
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="p-2 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Total Clicks</span>
              <span className="text-sm font-bold text-white">14.8k</span>
            </div>
            <div className="p-2 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Impressions</span>
              <span className="text-sm font-bold text-white">392k</span>
            </div>
            <div className="p-2 rounded bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Avg Position</span>
              <span className="text-sm font-bold text-emerald-400">#4.2</span>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 block text-center">
            Updated hourly via Google Search Console API synchronization.
          </span>
        </div>
      </div>
    </div>
  );
};
