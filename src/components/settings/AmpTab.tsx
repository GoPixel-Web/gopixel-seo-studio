import React, { useMemo, useState } from 'react';
import { Zap, Save } from 'lucide-react';

interface AmpTabProps {
  onShowToast: (msg: string) => void;
}

export const AmpTab: React.FC<AmpTabProps> = ({ onShowToast }) => {
  const [officialAmp, setOfficialAmp] = useState(true);
  const [ampForWp, setAmpForWp] = useState(true);
  const [suppressDuplicateSchema, setSuppressDuplicateSchema] = useState(true);
  const [enforceCanonical, setEnforceCanonical] = useState(true);
  const [includeSocialMeta, setIncludeSocialMeta] = useState(true);

  const headPreview = useMemo(() => {
    const lines = [
      '<!-- GoPixel SEO Studio — AMP Head Output -->',
      enforceCanonical ? '<link rel="canonical" href="https://gopixel.in/wordpress-seo-guide/" />' : null,
      '<meta name="description" content="Complete technical guide to WordPress SEO and AMP schema parity." />',
      includeSocialMeta ? '<meta property="og:title" content="Complete WordPress SEO Guide" />' : null,
      includeSocialMeta ? '<meta name="twitter:card" content="summary_large_image" />' : null,
      '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"Complete WordPress SEO Guide"}</script>',
      suppressDuplicateSchema ? '<!-- Native AMP plugin duplicate schema suppressed -->' : null,
    ].filter(Boolean);
    return lines.join('\n');
  }, [enforceCanonical, includeSocialMeta, suppressDuplicateSchema]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">AMP SEO Compatibility</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Guarantees meta, canonical, OpenGraph, and JSON-LD parity across AMP endpoints.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved AMP SEO compatibility hooks.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {[
            {
              title: 'Official AMP for WordPress Hooks',
              desc: 'Binds amp_post_template_head and amp_post_template_metadata filters.',
              checked: officialAmp,
              set: setOfficialAmp,
            },
            {
              title: 'AMPforWP Plugin Integration',
              desc: 'Hooks into amp_post_template_head with AMPforWP SEO override compatibility.',
              checked: ampForWp,
              set: setAmpForWp,
            },
            {
              title: 'Suppress Duplicate Default AMP Schema',
              desc: 'Prevents conflicting dual Article JSON-LD blocks inside AMP validation.',
              checked: suppressDuplicateSchema,
              set: setSuppressDuplicateSchema,
            },
            {
              title: 'Enforce Canonical Back to Standard URL',
              desc: 'Links /amp/ pages cleanly to the canonical non-AMP permalink.',
              checked: enforceCanonical,
              set: setEnforceCanonical,
            },
            {
              title: 'Inject OpenGraph & Twitter Cards in AMP',
              desc: 'Preserves rich social cards when users share AMP URLs.',
              checked: includeSocialMeta,
              set: setIncludeSocialMeta,
            },
          ].map((item) => (
            <label key={item.title} className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="font-semibold text-white block">{item.title}</span>
                <span className="text-[11px] text-slate-400">{item.desc}</span>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded shrink-0"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white">AMP &lt;head&gt; Output Preview</h3>
          <p className="text-[11px] text-slate-400">Rendered via GoPixel_AMP PHP module</p>
        </div>

        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
          {headPreview}
        </pre>
      </div>
    </div>
  );
};
