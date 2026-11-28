import React, { useState } from 'react';
import { Sliders, Shield, Globe, Link, HelpCircle } from 'lucide-react';

interface AdvancedSettingsTabProps {
  canonicalUrl?: string;
  onUpdateCanonical: (url: string) => void;
  postTitle: string;
}

export const AdvancedSettingsTab: React.FC<AdvancedSettingsTabProps> = ({
  canonicalUrl = 'https://example.com/blog/article',
  onUpdateCanonical,
  postTitle,
}) => {
  const [isIndex, setIsIndex] = useState(true);
  const [isNofollow, setIsNofollow] = useState(false);
  const [isNoarchive, setIsNoarchive] = useState(false);
  const [isNosnippet, setIsNosnippet] = useState(false);
  const [maxSnippet, setMaxSnippet] = useState('-1');
  const [breadcrumbTitle, setBreadcrumbTitle] = useState(postTitle);

  return (
    <div className="space-y-5 text-slate-200">
      {/* Robots Meta Box */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Robots Meta Directives
          </h3>
        </div>

        <p className="text-xs text-slate-400">
          Control how search engine crawlers crawl, index, and cache this page.
        </p>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={isIndex}
              onChange={e => setIsIndex(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <div>
              <span className="font-semibold text-slate-200 block">Index</span>
              <span className="text-[10px] text-slate-500">Allow in search engines</span>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={isNofollow}
              onChange={e => setIsNofollow(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <div>
              <span className="font-semibold text-slate-200 block">No Follow</span>
              <span className="text-[10px] text-slate-500">Do not pass link juice</span>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={isNoarchive}
              onChange={e => setIsNoarchive(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <div>
              <span className="font-semibold text-slate-200 block">No Archive</span>
              <span className="text-[10px] text-slate-500">Disallow cached copies</span>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
            <input
              type="checkbox"
              checked={isNosnippet}
              onChange={e => setIsNosnippet(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <div>
              <span className="font-semibold text-slate-200 block">No Snippet</span>
              <span className="text-[10px] text-slate-500">Hide text preview</span>
            </div>
          </label>
        </div>
      </div>

      {/* Canonical URL & Breadcrumbs */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <div className="flex items-center gap-2">
          <Link className="w-4 h-4 text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Canonical & Breadcrumb URL
          </h3>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-semibold text-slate-300">Canonical URL</label>
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <HelpCircle className="w-3 h-3" /> Prevents duplicate content
            </span>
          </div>
          <input
            type="text"
            value={canonicalUrl}
            onChange={e => onUpdateCanonical(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500"
            placeholder="https://example.com/canonical-source"
          />
        </div>

        <div>
          <label className="font-semibold text-slate-300 block mb-1">
            Custom Breadcrumb Title
          </label>
          <input
            type="text"
            value={breadcrumbTitle}
            onChange={e => setBreadcrumbTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
            placeholder="Shorter label for navigation breadcrumbs..."
          />
        </div>
      </div>
    </div>
  );
};
