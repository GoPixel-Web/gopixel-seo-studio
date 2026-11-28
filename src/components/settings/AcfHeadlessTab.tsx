import React, { useState } from 'react';
import { Database, Save, CheckCircle2, Code, Server, Globe, ExternalLink, Key, Zap } from 'lucide-react';

interface AcfHeadlessTabProps {
  onShowToast: (msg: string) => void;
}

export const AcfHeadlessTab: React.FC<AcfHeadlessTabProps> = ({ onShowToast }) => {
  const [acfEnabled, setAcfEnabled] = useState(true);
  const [headlessEnabled, setHeadlessEnabled] = useState(true);
  const [corsEnabled, setCorsEnabled] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('https://nextjs-app.vercel.app/api/revalidate-seo');

  const handleSave = () => {
    onShowToast('ACF integration and Headless CMS REST API endpoints updated successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">ACF Integration &amp; Headless CMS Architecture</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              REST &amp; GraphQL Ready
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Seamlessly scan Advanced Custom Fields (ACF) for on-page SEO scoring and expose structured GoPixel SEO metadata via
            WordPress REST API endpoints for modern headless frontends (Next.js, Nuxt, Astro, Remix).
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Settings</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ACF Integration Card */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-bold text-white">Advanced Custom Fields (ACF)</span>
            </div>
            <input
              type="checkbox"
              checked={acfEnabled}
              onChange={(e) => setAcfEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Automatically include ACF text, WYSIWYG, and image fields in real-time content analysis, word counts, and keyword density calculations.
          </p>
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span>Detected ACF Field Groups:</span>
              <span className="text-emerald-400 font-bold">3 Groups (14 Fields)</span>
            </div>
            <span className="text-[10px] text-slate-500 block">
              Includes: hero_subtitle, feature_bullets, faq_items, case_study_metrics
            </span>
          </div>
        </div>

        {/* Headless CMS REST API Card */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-white">Headless CMS REST API</span>
            </div>
            <input
              type="checkbox"
              checked={headlessEnabled}
              onChange={(e) => setHeadlessEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Expose full SEO titles, meta descriptions, OpenGraph tags, canonicals, and Schema.org JSON-LD over the WP REST API.
          </p>
          <div className="space-y-1 font-mono text-[11px] bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-300">
            <div className="text-emerald-400">GET /wp-json/gopixel/v1/meta/:post_id</div>
            <div className="text-indigo-400">GET /wp-json/gopixel/v1/schema/:post_id</div>
          </div>
        </div>
      </div>

      {/* Headless Webhook & CORS */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-white block">Enable Cross-Origin Resource Sharing (CORS)</span>
            <span className="text-xs text-slate-400">Allows your frontend domain to query SEO metadata without browser CORS blocks.</span>
          </div>
          <input
            type="checkbox"
            checked={corsEnabled}
            onChange={(e) => setCorsEnabled(e.target.checked)}
            className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300">
            Next.js / Astro On-Demand Revalidation Webhook URL
          </label>
          <input
            type="text"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://your-frontend.com/api/revalidate-seo"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
          <span className="text-[10px] text-slate-500 block">
            Pings this endpoint with secret token upon any post publish or metadata edit to trigger instant ISR cache revalidation.
          </span>
        </div>
      </div>
    </div>
  );
};
