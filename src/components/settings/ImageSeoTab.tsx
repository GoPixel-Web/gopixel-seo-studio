import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, Save } from 'lucide-react';

interface ImageSeoTabProps {
  onShowToast: (msg: string) => void;
}

export const ImageSeoTab: React.FC<ImageSeoTabProps> = ({ onShowToast }) => {
  const [addMissingAlt, setAddMissingAlt] = useState(true);
  const [altTemplate, setAltTemplate] = useState('%title% - %focuskw%');
  const [addMissingTitle, setAddMissingTitle] = useState(true);
  const [titleTemplate, setTitleTemplate] = useState('%filename% | %sitename%');
  const [casing, setCasing] = useState<'none' | 'title' | 'sentence' | 'lowercase'>('title');
  const [nativeLazyLoad, setNativeLazyLoad] = useState(true);

  const sampleContext = {
    title: 'WordPress Technical SEO Checklist',
    filename: 'core-web-vitals-waterfall-chart',
    sitename: 'GoPixel',
    focuskw: 'WordPress SEO',
  };

  const formatValue = (template: string) => {
    let val = template
      .replace(/%title%/g, sampleContext.title)
      .replace(/%filename%/g, sampleContext.filename.replace(/[-_]+/g, ' '))
      .replace(/%sitename%/g, sampleContext.sitename)
      .replace(/%focuskw%/g, sampleContext.focuskw)
      .trim();

    if (casing === 'title') {
      val = val.replace(/\b\w/g, (c) => c.toUpperCase());
    } else if (casing === 'sentence') {
      val = val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
    } else if (casing === 'lowercase') {
      val = val.toLowerCase();
    }
    return val;
  };

  const transformedHtml = useMemo(() => {
    const attrs: string[] = ['src="/wp-content/uploads/2026/11/core-web-vitals-waterfall-chart.webp"'];
    if (addMissingAlt) attrs.push(`alt="${formatValue(altTemplate)}"`);
    if (addMissingTitle) attrs.push(`title="${formatValue(titleTemplate)}"`);
    if (nativeLazyLoad) attrs.push('loading="lazy"');
    attrs.push('decoding="async"');
    return `<img\n  ${attrs.join('\n  ')}\n/>`;
  }, [addMissingAlt, altTemplate, addMissingTitle, titleTemplate, casing, nativeLazyLoad]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Automated Image SEO</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Injects missing ALT/Title attributes on the fly without modifying post database markup.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved Image SEO attribute templates.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Rules</span>
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-semibold text-white block">Add Missing ALT Attributes</span>
                <span className="text-[11px] text-slate-400">Applies only when an image has no alt text or empty alt="".</span>
              </div>
              <input
                type="checkbox"
                checked={addMissingAlt}
                onChange={(e) => setAddMissingAlt(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </label>
            <input
              type="text"
              value={altTemplate}
              disabled={!addMissingAlt}
              onChange={(e) => setAltTemplate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono disabled:opacity-40 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-semibold text-white block">Add Missing Title Attributes</span>
                <span className="text-[11px] text-slate-400">Populates hover title metadata for images missing a title attribute.</span>
              </div>
              <input
                type="checkbox"
                checked={addMissingTitle}
                onChange={(e) => setAddMissingTitle(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </label>
            <input
              type="text"
              value={titleTemplate}
              disabled={!addMissingTitle}
              onChange={(e) => setTitleTemplate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono disabled:opacity-40 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Casing Transform</label>
              <select
                value={casing}
                onChange={(e) => setCasing(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="title">Title Case</option>
                <option value="sentence">Sentence case</option>
                <option value="lowercase">lowercase</option>
                <option value="none">No Transform (Raw)</option>
              </select>
            </div>

            <label className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer">
              <div>
                <span className="font-semibold text-white block">Native Lazy Loading</span>
                <span className="text-[11px] text-slate-400">Inject loading="lazy"</span>
              </div>
              <input
                type="checkbox"
                checked={nativeLazyLoad}
                onChange={(e) => setNativeLazyLoad(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
            </label>
          </div>

          <div className="text-[11px] text-slate-400">
            Supported tokens: <code className="font-mono text-indigo-300">%title%</code> ·{' '}
            <code className="font-mono text-indigo-300">%filename%</code> ·{' '}
            <code className="font-mono text-indigo-300">%sitename%</code> ·{' '}
            <code className="font-mono text-indigo-300">%focuskw%</code>
          </div>
        </div>
      </div>

      {/* Live Output Preview */}
      <div className="lg:col-span-5 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white">Live &lt;img&gt; Transformation</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Previewing WordPress content filter output</p>
        </div>

        <div className="space-y-2 text-xs">
          <div className="text-[11px] font-semibold text-slate-400">Before (Raw Editor Markup)</div>
          <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-500 overflow-x-auto">
            {`<img src="/wp-content/uploads/2026/11/core-web-vitals-waterfall-chart.webp" />`}
          </pre>
        </div>

        <div className="space-y-2 text-xs">
          <div className="text-[11px] font-semibold text-emerald-400">After (GoPixel Image SEO Filter)</div>
          <pre className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            {transformedHtml}
          </pre>
        </div>
      </div>
    </div>
  );
};
