import React, { useMemo, useState } from 'react';
import { Video, Copy, Check, Save } from 'lucide-react';

interface VideoSitemapTabProps {
  onShowToast: (msg: string) => void;
}

export const VideoSitemapTab: React.FC<VideoSitemapTabProps> = ({ onShowToast }) => {
  const [detectYoutube, setDetectYoutube] = useState(true);
  const [detectVimeo, setDetectVimeo] = useState(true);
  const [detectWistia, setDetectWistia] = useState(true);
  const [detectMp4, setDetectMp4] = useState(true);
  const [familyFriendly, setFamilyFriendly] = useState(true);
  const [defaultDuration, setDefaultDuration] = useState('420');
  const [outputVideoObjectSchema, setOutputVideoObjectSchema] = useState(true);
  const [copied, setCopied] = useState(false);

  const xmlPreview = useMemo(() => {
    const entries: string[] = [];
    if (detectYoutube) {
      entries.push(`  <url>
    <loc>https://gopixel.in/wordpress-seo-walkthrough/</loc>
    <video:video>
      <video:thumbnail_loc>https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg</video:thumbnail_loc>
      <video:title>GoPixel SEO Studio 4.0 Complete Walkthrough</video:title>
      <video:description>Configure AI Visibility, 35 Schema types, and automated sitemaps in WordPress.</video:description>
      <video:player_loc>https://www.youtube.com/embed/dQw4w9WgXcQ</video:player_loc>
      <video:duration>${defaultDuration || '420'}</video:duration>
      <video:family_friendly>${familyFriendly ? 'yes' : 'no'}</video:family_friendly>
    </video:video>
  </url>`);
    }
    if (detectVimeo) {
      entries.push(`  <url>
    <loc>https://gopixel.in/woocommerce-schema-tutorial/</loc>
    <video:video>
      <video:thumbnail_loc>https://gopixel.in/assets/vimeo-thumb.jpg</video:thumbnail_loc>
      <video:title>WooCommerce Product Schema Setup</video:title>
      <video:description>Add GTIN, brand, and aggregate ratings to WooCommerce products.</video:description>
      <video:player_loc>https://player.vimeo.com/video/76979871</video:player_loc>
      <video:duration>315</video:duration>
      <video:family_friendly>${familyFriendly ? 'yes' : 'no'}</video:family_friendly>
    </video:video>
  </url>`);
    }
    if (detectMp4) {
      entries.push(`  <url>
    <loc>https://gopixel.in/acf-headless-seo-demo/</loc>
    <video:video>
      <video:thumbnail_loc>https://gopixel.in/assets/acf-demo-poster.jpg</video:thumbnail_loc>
      <video:title>ACF &amp; Headless WordPress REST API Demo</video:title>
      <video:description>Self-hosted MP4 demonstration of ACF SEO analysis.</video:description>
      <video:content_loc>https://gopixel.in/wp-content/uploads/2026/11/acf-demo.mp4</video:content_loc>
      <video:duration>185</video:duration>
      <video:family_friendly>${familyFriendly ? 'yes' : 'no'}</video:family_friendly>
    </video:video>
  </url>`);
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries.join('\n')}
</urlset>`;
  }, [detectYoutube, detectVimeo, detectMp4, familyFriendly, defaultDuration]);

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlPreview);
    setCopied(true);
    onShowToast('Copied /video-sitemap.xml preview.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Video Sitemap Engine</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Scans post embeds &amp; ACF fields to publish <code className="font-mono text-indigo-300">/video-sitemap.xml</code>.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved Video Sitemap scanner settings.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Auto-Detected Video Providers</div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'YouTube Embeds', checked: detectYoutube, set: setDetectYoutube },
              { label: 'Vimeo Players', checked: detectVimeo, set: setDetectVimeo },
              { label: 'Wistia Embeds', checked: detectWistia, set: setDetectWistia },
              { label: 'Self-Hosted HTML5 MP4', checked: detectMp4, set: setDetectMp4 },
            ].map((p) => (
              <label key={p.label} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
                <span className="font-medium text-slate-200">{p.label}</span>
                <input
                  type="checkbox"
                  checked={p.checked}
                  onChange={(e) => p.set(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Fallback Duration (seconds)</label>
              <input
                type="number"
                min={1}
                value={defaultDuration}
                onChange={(e) => setDefaultDuration(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <label className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer self-end">
              <span className="font-medium text-slate-200">Family Friendly Default</span>
              <input
                type="checkbox"
                checked={familyFriendly}
                onChange={(e) => setFamilyFriendly(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </label>
          </div>

          <label className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-semibold text-white block">Auto-Inject VideoObject JSON-LD</span>
              <span className="text-[11px] text-slate-400">Outputs companion VideoObject Schema on posts containing detected videos.</span>
            </div>
            <input
              type="checkbox"
              checked={outputVideoObjectSchema}
              onChange={(e) => setOutputVideoObjectSchema(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
          </label>
        </div>
      </div>

      {/* Live Preview */}
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Live /video-sitemap.xml Preview</h3>
            <p className="text-[11px] text-slate-400">Google Video Sitemap v1.1 Namespace</p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy XML'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed max-h-[420px]">
          {xmlPreview}
        </pre>
      </div>
    </div>
  );
};
