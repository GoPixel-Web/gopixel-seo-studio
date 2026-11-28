import React, { useMemo, useState } from 'react';
import { MessageSquare, Save, Copy, Check } from 'lucide-react';

interface BbPressTabProps {
  onShowToast: (msg: string) => void;
}

export const BbPressTab: React.FC<BbPressTabProps> = ({ onShowToast }) => {
  const [forumTitleTemplate, setForumTitleTemplate] = useState('%title% Forum | %sitename%');
  const [topicTitleTemplate, setTopicTitleTemplate] = useState('%title% - %forum% | %sitename%');
  const [schemaMode, setSchemaMode] = useState<'DiscussionForumPosting' | 'QAPage'>('DiscussionForumPosting');
  const [noindexReplies, setNoindexReplies] = useState(true);
  const [noindexUserProfiles, setNoindexUserProfiles] = useState(true);
  const [includeTopicsInSitemap, setIncludeTopicsInSitemap] = useState(true);
  const [copied, setCopied] = useState(false);

  const jsonLdPreview = useMemo(() => {
    if (schemaMode === 'QAPage') {
      return JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'QAPage',
          mainEntity: {
            '@type': 'Question',
            name: 'How do I flush WordPress rewrite rules for sitemaps?',
            answerCount: 3,
            author: { '@type': 'Person', name: 'Community Member' },
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Visit Settings > Permalinks in WordPress Admin and click Save Changes.',
            },
          },
        },
        null,
        2
      );
    }
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'DiscussionForumPosting',
        headline: 'How do I flush WordPress rewrite rules for sitemaps?',
        text: 'After enabling Video and News Sitemaps, do I need to manually regenerate permalinks?',
        datePublished: '2026-11-26T09:15:00Z',
        author: { '@type': 'Person', name: 'Community Member' },
        commentCount: 3,
        interactionStatistic: {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/CommentAction',
          userInteractionCount: 3,
        },
      },
      null,
      2
    );
  }, [schemaMode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonLdPreview);
    setCopied(true);
    onShowToast(`Copied ${schemaMode} JSON-LD preview.`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">bbPress Forums &amp; Topics SEO</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Structured forum schema, topic meta templates, and thin-reply crawl protection.
            </p>
          </div>
          <button
            onClick={() => onShowToast('Saved bbPress SEO settings.')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Forum Title Template</label>
            <input
              type="text"
              value={forumTitleTemplate}
              onChange={(e) => setForumTitleTemplate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Topic Title Template</label>
            <input
              type="text"
              value={topicTitleTemplate}
              onChange={(e) => setTopicTitleTemplate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Topic Structured Data Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(['DiscussionForumPosting', 'QAPage'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSchemaMode(mode)}
                  className={`py-2 px-3 rounded-lg font-mono text-xs border cursor-pointer ${
                    schemaMode === mode
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {[
            {
              title: 'Noindex Standalone Reply Permalinks',
              desc: 'Prevents thin individual bbPress replies from competing with the parent topic URL.',
              checked: noindexReplies,
              set: setNoindexReplies,
            },
            {
              title: 'Noindex Empty Forum User Profiles',
              desc: 'Protects crawl budget by hiding member profile pages with zero topics.',
              checked: noindexUserProfiles,
              set: setNoindexUserProfiles,
            },
            {
              title: 'Include Public Topics in XML Sitemap',
              desc: 'Publishes open bbPress forums and topics inside your XML Sitemap index.',
              checked: includeTopicsInSitemap,
              set: setIncludeTopicsInSitemap,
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
            <h3 className="text-sm font-bold text-white">Topic JSON-LD Preview ({schemaMode})</h3>
            <p className="text-[11px] text-slate-400">Eligible for Google Discussions &amp; Forums SERP features</p>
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
