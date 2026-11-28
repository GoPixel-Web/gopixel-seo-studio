import React, { useMemo, useState } from 'react';
import { Users, Save, Copy, Check } from 'lucide-react';

interface BuddyPressTabProps {
  onShowToast: (msg: string) => void;
}

export const BuddyPressTab: React.FC<BuddyPressTabProps> = ({ onShowToast }) => {
  const [memberTitleTemplate, setMemberTitleTemplate] = useState('%display_name% (@%username%) | %sitename%');
  const [groupTitleTemplate, setGroupTitleTemplate] = useState('%group_name% Community Group | %sitename%');
  const [outputProfileSchema, setOutputProfileSchema] = useState(true);
  const [noindexActivityStream, setNoindexActivityStream] = useState(true);
  const [noindexPrivateGroups, setNoindexPrivateGroups] = useState(true);
  const [copied, setCopied] = useState(false);

  const jsonLdPreview = useMemo(() => {
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        dateCreated: '2025-03-14T10:00:00Z',
        mainEntity: {
          '@type': 'Person',
          name: 'Kiran Mishra',
          alternateName: '@kiranmishra',
          url: 'https://gopixel.in/members/kiranmishra/',
          description: 'WordPress SEO architect and GoPixel community founder.',
        },
      },
      null,
      2
    );
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonLdPreview);
    setCopied(true);
    onShowToast('Copied BuddyPress ProfilePage JSON-LD.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">BuddyPress Profiles &amp; Groups SEO</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Dynamic meta titles, OpenGraph cards, and ProfilePage Schema for BuddyPress communities.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved BuddyPress SEO configuration.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Member Profile Title Template</label>
            <input
              type="text"
              value={memberTitleTemplate}
              onChange={(e) => setMemberTitleTemplate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Group Directory / Single Group Template</label>
            <input
              type="text"
              value={groupTitleTemplate}
              onChange={(e) => setGroupTitleTemplate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {[
            {
              title: 'Output ProfilePage + Person JSON-LD on Member Pages',
              desc: 'Publishes verified creator profile structured data for public BuddyPress members.',
              checked: outputProfileSchema,
              set: setOutputProfileSchema,
            },
            {
              title: 'Noindex Ephemeral Activity Stream Feeds',
              desc: 'Prevents thin /activity/ feed items from diluting domain index quality.',
              checked: noindexActivityStream,
              set: setNoindexActivityStream,
            },
            {
              title: 'Noindex Private & Hidden Groups',
              desc: 'Injects noindex, nofollow on non-public community groups.',
              checked: noindexPrivateGroups,
              set: setNoindexPrivateGroups,
            },
          ].map((opt) => (
            <label key={opt.title} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="font-semibold text-white block">{opt.title}</span>
                <span className="text-[11px] text-slate-400">{opt.desc}</span>
              </div>
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded shrink-0"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Member ProfilePage JSON-LD Preview</h3>
            <p className="text-[11px] text-slate-400">Injected on BuddyPress member routes when enabled</p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
          {jsonLdPreview}
        </pre>
      </div>
    </div>
  );
};
