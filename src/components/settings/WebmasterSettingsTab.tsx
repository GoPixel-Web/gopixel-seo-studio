import React, { useState } from 'react';
import { ShieldCheck, Save, CheckCircle2, Globe, ExternalLink, Key, Search } from 'lucide-react';

interface WebmasterSettingsTabProps {
  onShowToast: (msg: string) => void;
}

export const WebmasterSettingsTab: React.FC<WebmasterSettingsTabProps> = ({ onShowToast }) => {
  const [codes, setCodes] = useState({
    google: 'google-site-verification=abcdef1234567890_gopixel_seo_studio',
    bing: 'A1B2C3D4E5F6G7H8I9J0KLMNOPQRSTUV',
    baidu: 'bd_verify_gopixel_789123',
    yandex: 'yx_verify_456789abcdef0123',
    pinterest: 'p:domain_verify_gopixel_987654',
    norton: 'norton_safe_web_token_gopixel_112233',
  });

  const [tested, setTested] = useState(false);

  const handleSave = () => {
    onShowToast('Webmaster verification codes saved & injected into <head>!');
  };

  const handleTestMetaTags = () => {
    setTested(true);
    onShowToast('Simulating <head> scan: All 6 Webmaster verification meta tags verified!');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Webmaster Tools Verification</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Header Meta Tags
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Verify site ownership with Google Search Console, Bing Webmaster, Baidu, Yandex, Pinterest, and Norton Safe Web.
            GoPixel SEO Studio automatically renders the required meta verification tags into your theme’s &lt;head&gt;.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTestMetaTags}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-indigo-400" />
            <span>Verify Live Meta</span>
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Codes</span>
          </button>
        </div>
      </div>

      {tested && (
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>All Verification Tags Output Successfully:</strong> &lt;meta name="google-site-verification" content="..."&gt;, &lt;meta name="msvalidate.01" content="..."&gt;
            </span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400/80">HTTP 200 OK</span>
        </div>
      )}

      {/* Verification Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Google Search Console */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Google Search Console
            </label>
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Get code</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <input
            type="text"
            value={codes.google}
            onChange={(e) => setCodes({ ...codes, google: e.target.value })}
            placeholder="Enter google-site-verification token or full tag"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="google-site-verification" content="..." /&gt;
          </span>
        </div>

        {/* Bing Webmaster Tools */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500" />
              Bing Webmaster Tools
            </label>
            <a
              href="https://www.bing.com/webmasters"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>Get code</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <input
            type="text"
            value={codes.bing}
            onChange={(e) => setCodes({ ...codes, bing: e.target.value })}
            placeholder="Enter 32-character Bing verification authentication code"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="msvalidate.01" content="..." /&gt;
          </span>
        </div>

        {/* Baidu Webmaster Tools */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Baidu Webmaster Tools
            </label>
            <span className="text-[10px] text-slate-400">China Search Engine</span>
          </div>
          <input
            type="text"
            value={codes.baidu}
            onChange={(e) => setCodes({ ...codes, baidu: e.target.value })}
            placeholder="Enter Baidu verification token"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="baidu-site-verification" content="..." /&gt;
          </span>
        </div>

        {/* Yandex Webmaster Tools */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Yandex Webmaster Tools
            </label>
            <span className="text-[10px] text-slate-400">Eastern Europe</span>
          </div>
          <input
            type="text"
            value={codes.yandex}
            onChange={(e) => setCodes({ ...codes, yandex: e.target.value })}
            placeholder="Enter Yandex verification hash code"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="yandex-verification" content="..." /&gt;
          </span>
        </div>

        {/* Pinterest Verification */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Pinterest Domain Verification
            </label>
            <span className="text-[10px] text-slate-400">Rich Pins</span>
          </div>
          <input
            type="text"
            value={codes.pinterest}
            onChange={(e) => setCodes({ ...codes, pinterest: e.target.value })}
            placeholder="Enter Pinterest domain verification key"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="p:domain_verify" content="..." /&gt;
          </span>
        </div>

        {/* Norton Safe Web */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              Norton Safe Web Verification
            </label>
            <span className="text-[10px] text-slate-400">Security Certificate</span>
          </div>
          <input
            type="text"
            value={codes.norton}
            onChange={(e) => setCodes({ ...codes, norton: e.target.value })}
            placeholder="Enter Norton Safe Web verification token"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Generated tag: &lt;meta name="norton-safeweb-site-verification" content="..." /&gt;
          </span>
        </div>
      </div>
    </div>
  );
};
