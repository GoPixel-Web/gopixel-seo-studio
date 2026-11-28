import React, { useState } from 'react';
import { Zap, Send, RefreshCw, Copy, Check, Save, CheckCircle2 } from 'lucide-react';

interface InstantIndexingTabProps {
  onShowToast: (msg: string) => void;
}

interface SubmissionLogItem {
  id: string;
  url: string;
  engine: 'IndexNow' | 'Google Indexing API';
  status: number;
  timestamp: string;
}

export const InstantIndexingTab: React.FC<InstantIndexingTabProps> = ({ onShowToast }) => {
  const [indexNowKey, setIndexNowKey] = useState('gp7d4f2a9c18b34e6f901a2c8b4e7d21');
  const [endpoint, setEndpoint] = useState('https://api.indexnow.org/indexnow');
  const [autoSubmitPosts, setAutoSubmitPosts] = useState(true);
  const [autoSubmitPages, setAutoSubmitPages] = useState(true);
  const [autoSubmitProducts, setAutoSubmitProducts] = useState(true);
  const [googleJsonConfigured, setGoogleJsonConfigured] = useState(false);
  const [googleServiceAccount, setGoogleServiceAccount] = useState('');
  const [manualUrls, setManualUrls] = useState(
    'https://gopixel.in/wordpress-seo-guide/\nhttps://gopixel.in/llms-txt-wordpress/'
  );
  const [copiedKey, setCopiedKey] = useState(false);

  const [history, setHistory] = useState<SubmissionLogItem[]>([
    { id: 'log-1', url: 'https://gopixel.in/wordpress-seo-guide/', engine: 'IndexNow', status: 200, timestamp: '2026-11-26 09:42' },
    { id: 'log-2', url: 'https://gopixel.in/schema-markup-types/', engine: 'IndexNow', status: 202, timestamp: '2026-11-25 18:15' },
    { id: 'log-3', url: 'https://gopixel.in/woocommerce-seo-checklist/', engine: 'Google Indexing API', status: 200, timestamp: '2026-11-25 14:04' },
  ]);

  const regenerateKey = () => {
    const chars = 'abcdef0123456789';
    let key = 'gp';
    for (let i = 0; i < 30; i++) {
      key += chars[Math.floor(Math.random() * chars.length)];
    }
    setIndexNowKey(key);
    onShowToast('Generated a fresh 32-character IndexNow verification key.');
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(indexNowKey);
    setCopiedKey(true);
    onShowToast('Copied IndexNow API key.');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleManualSubmit = (engine: 'IndexNow' | 'Google Indexing API') => {
    const urls = manualUrls
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.startsWith('http'));

    if (urls.length === 0) {
      onShowToast('Enter at least one valid https:// URL to submit.');
      return;
    }

    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const entries: SubmissionLogItem[] = urls.map((url, idx) => ({
      id: `log-${Date.now()}-${idx}`,
      url,
      engine,
      status: 200,
      timestamp: stamp,
    }));

    setHistory((prev) => [...entries, ...prev].slice(0, 20));
    onShowToast(`Queued ${urls.length} URL${urls.length > 1 ? 's' : ''} via ${engine}.`);
  };

  const handleSaveGoogleJson = () => {
    if (!googleServiceAccount.trim().startsWith('{')) {
      onShowToast('Paste valid Google Cloud Service Account JSON to enable Google Indexing API.');
      return;
    }
    setGoogleJsonConfigured(true);
    onShowToast('Saved Google Indexing API Service Account credentials for WordPress export.');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: IndexNow + Google Indexing API */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">Instant Indexing (IndexNow &amp; Google)</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Push published or updated URLs directly to Bing, Yandex, Naver, and Google Indexing API.
              </p>
            </div>
            <button
              onClick={() => onShowToast('Saved Instant Indexing configuration.')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-slate-300 font-semibold">IndexNow Key (auto-hosted at /{indexNowKey.slice(0, 8)}….txt)</label>
                <button
                  type="button"
                  onClick={regenerateKey}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Regenerate</span>
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={indexNowKey}
                  onChange={(e) => setIndexNowKey(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Copy key"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">IndexNow Endpoint</label>
              <select
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="https://api.indexnow.org/indexnow">https://api.indexnow.org/indexnow (Global)</option>
                <option value="https://www.bing.com/indexnow">https://www.bing.com/indexnow (Bing)</option>
                <option value="https://yandex.com/indexnow">https://yandex.com/indexnow (Yandex)</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="text-slate-300 font-semibold">Auto-Ping on Publish / Update</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Posts', checked: autoSubmitPosts, set: setAutoSubmitPosts },
                  { label: 'Pages', checked: autoSubmitPages, set: setAutoSubmitPages },
                  { label: 'Products', checked: autoSubmitProducts, set: setAutoSubmitProducts },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <span className="text-slate-200 font-medium">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.set(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600 rounded"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Google Indexing API JSON */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-slate-300 font-semibold">Google Indexing API (Service Account JSON)</label>
                <span className={`text-[11px] font-semibold ${googleJsonConfigured ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {googleJsonConfigured ? 'Configured' : 'Optional'}
                </span>
              </div>
              <textarea
                rows={3}
                value={googleServiceAccount}
                onChange={(e) => setGoogleServiceAccount(e.target.value)}
                placeholder='{"type": "service_account", "client_email": "..."}'
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleSaveGoogleJson}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                Validate &amp; Store Service Account JSON
              </button>
            </div>
          </div>
        </div>

        {/* Right: Manual Batch Submission */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
          <div className="space-y-4 text-xs">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Manual Batch URL Submitter</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Enter up to 100 URLs (one per line) to trigger immediate crawl notifications.
              </p>
            </div>

            <textarea
              rows={8}
              value={manualUrls}
              onChange={(e) => setManualUrls(e.target.value)}
              placeholder="https://gopixel.in/new-article/"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleManualSubmit('IndexNow')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to IndexNow</span>
              </button>
              <button
                type="button"
                onClick={() => handleManualSubmit('Google Indexing API')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to Google API</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-3 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Virtual key verification route is served automatically by WordPress rewrite rules.</span>
          </div>
        </div>
      </div>

      {/* Submission History Log */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden text-xs">
        <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <span className="font-bold text-white">Recent Indexing Submissions</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">{history.length} entries</span>
        </div>
        <div className="divide-y divide-slate-800">
          {history.map((item) => (
            <div key={item.id} className="px-4 py-2.5 flex items-center justify-between gap-4">
              <span className="font-mono text-indigo-300 truncate">{item.url}</span>
              <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
                <span className="text-slate-400">{item.engine}</span>
                <span className="text-emerald-400">HTTP {item.status}</span>
                <span className="text-slate-500">{item.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
