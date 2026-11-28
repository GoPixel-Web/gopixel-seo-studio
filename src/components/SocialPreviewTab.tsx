import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  Image as ImageIcon,
  ExternalLink,
  Smartphone,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { SocialPreviewData } from '../types/seo';

interface SocialPreviewTabProps {
  social: SocialPreviewData;
  onUpdateSocial: (data: SocialPreviewData) => void;
  postTitle: string;
  postDescription: string;
}

const STOCK_IMAGES = [
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop&q=80',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=630&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&h=630&fit=crop&q=80',
  'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=1200&h=630&fit=crop&q=80',
];

export const SocialPreviewTab: React.FC<SocialPreviewTabProps> = ({
  social,
  onUpdateSocial,
  postTitle,
  postDescription,
}) => {
  const [activePlatform, setActivePlatform] = useState<'facebook' | 'twitter' | 'linkedin'>('facebook');
  const [copiedMeta, setCopiedMeta] = useState(false);

  const generateMetaHtml = () => {
    return `<!-- Open Graph / Facebook -->
<meta property="og:type" content="${social.ogType}" />
<meta property="og:url" content="https://example.com/blog/article" />
<meta property="og:title" content="${social.ogTitle || postTitle}" />
<meta property="og:description" content="${social.ogDescription || postDescription}" />
<meta property="og:image" content="${social.ogImage}" />

<!-- Twitter / X -->
<meta name="twitter:card" content="${social.twitterCard}" />
<meta name="twitter:title" content="${social.twitterTitle || postTitle}" />
<meta name="twitter:description" content="${social.twitterDescription || postDescription}" />
<meta name="twitter:image" content="${social.twitterImage || social.ogImage}" />`;
  };

  const handleCopyMeta = () => {
    navigator.clipboard.writeText(generateMetaHtml());
    setCopiedMeta(true);
    setTimeout(() => setCopiedMeta(false), 2000);
  };

  const syncFromSeo = () => {
    onUpdateSocial({
      ...social,
      ogTitle: postTitle,
      ogDescription: postDescription,
      twitterTitle: postTitle,
      twitterDescription: postDescription,
    });
  };

  return (
    <div className="space-y-5 text-slate-200">
      {/* Platform Switcher & Sync */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Social Media Card Preview
            </span>
          </div>

          <button
            type="button"
            onClick={syncFromSeo}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            title="Copy Title & Description from SEO Snippet"
          >
            <RefreshCw className="w-3 h-3" />
            Sync from SEO
          </button>
        </div>

        {/* Platform tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          <button
            onClick={() => setActivePlatform('facebook')}
            className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
              activePlatform === 'facebook'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Facebook / OpenGraph
          </button>
          <button
            onClick={() => setActivePlatform('twitter')}
            className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
              activePlatform === 'twitter'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Twitter / X Card
          </button>
          <button
            onClick={() => setActivePlatform('linkedin')}
            className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
              activePlatform === 'linkedin'
                ? 'bg-indigo-700 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            LinkedIn
          </button>
        </div>
      </div>

      {/* LIVE INTERACTIVE CARD PREVIEWS */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <span className="text-xs font-bold text-slate-300 block">
          {activePlatform === 'facebook' && 'Facebook Feed Card Preview (1200 × 630)'}
          {activePlatform === 'twitter' && 'Twitter / X Summary Card Preview'}
          {activePlatform === 'linkedin' && 'LinkedIn Sponsored / Organic Post Preview'}
        </span>

        {/* FACEBOOK CARD */}
        {activePlatform === 'facebook' && (
          <div className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 font-sans shadow-lg max-w-lg mx-auto">
            {/* Image */}
            <div className="relative aspect-[1.91/1] w-full bg-slate-800 overflow-hidden">
              <img
                src={social.ogImage || STOCK_IMAGES[0]}
                alt="Facebook Preview"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Text block */}
            <div className="p-3 bg-[#18191a] border-t border-slate-800 text-left">
              <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                EXAMPLE.COM
              </span>
              <h4 className="text-[15px] font-bold text-slate-100 line-clamp-2 mt-0.5 leading-snug">
                {social.ogTitle || postTitle || 'Your Open Graph Headline'}
              </h4>
              <p className="text-[12px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                {social.ogDescription || postDescription || 'Your article summary will display here on Facebook.'}
              </p>
            </div>
          </div>
        )}

        {/* TWITTER / X CARD */}
        {activePlatform === 'twitter' && (
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 font-sans shadow-lg max-w-lg mx-auto">
            {/* Image */}
            <div className="relative aspect-[1.91/1] w-full bg-slate-800 overflow-hidden">
              <img
                src={social.twitterImage || social.ogImage || STOCK_IMAGES[0]}
                alt="Twitter Preview"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[10px] text-white font-mono">
                example.com
              </span>
            </div>
            {/* Content */}
            <div className="p-3 bg-slate-900 border-t border-slate-800 text-left">
              <h4 className="text-[14px] font-bold text-slate-100 line-clamp-1">
                {social.twitterTitle || postTitle || 'Your Twitter Card Title'}
              </h4>
              <p className="text-[12px] text-slate-400 line-clamp-2 mt-0.5">
                {social.twitterDescription || postDescription || 'Compelling snippet tailored for X/Twitter feeds.'}
              </p>
              <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500">
                <span>From example.com</span>
              </div>
            </div>
          </div>
        )}

        {/* LINKEDIN PREVIEW */}
        {activePlatform === 'linkedin' && (
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 font-sans shadow-lg max-w-lg mx-auto">
            {/* Author info */}
            <div className="p-3 flex items-center gap-2.5 border-b border-slate-800/80">
              <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                RM
              </div>
              <div className="text-left">
                <span className="text-xs font-bold text-slate-200 block">Author / Company Name</span>
                <span className="text-[10px] text-slate-400">12,450 followers • 1h • 🌐</span>
              </div>
            </div>
            {/* Image */}
            <div className="aspect-[1.91/1] w-full bg-slate-800 overflow-hidden">
              <img
                src={social.ogImage || STOCK_IMAGES[0]}
                alt="LinkedIn Preview"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Card footer */}
            <div className="p-3 bg-slate-900 text-left">
              <h4 className="text-xs font-bold text-slate-100 line-clamp-1">
                {social.ogTitle || postTitle}
              </h4>
              <span className="text-[10px] text-slate-400">example.com • 4 min read</span>
            </div>
          </div>
        )}
      </div>

      {/* EDIT SOCIAL FIELDS */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
        <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
          Customize {activePlatform.toUpperCase()} Metadata
        </h4>

        {/* Title */}
        <div>
          <label className="font-semibold text-slate-300 block mb-1">
            Social Title
          </label>
          <input
            type="text"
            value={activePlatform === 'twitter' ? social.twitterTitle : social.ogTitle}
            onChange={e => {
              if (activePlatform === 'twitter') {
                onUpdateSocial({ ...social, twitterTitle: e.target.value });
              } else {
                onUpdateSocial({ ...social, ogTitle: e.target.value });
              }
            }}
            placeholder="Custom title for social shares..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-xs"
          />
        </div>

        {/* Description */}
        <div>
          <label className="font-semibold text-slate-300 block mb-1">
            Social Description
          </label>
          <textarea
            rows={2}
            value={activePlatform === 'twitter' ? social.twitterDescription : social.ogDescription}
            onChange={e => {
              if (activePlatform === 'twitter') {
                onUpdateSocial({ ...social, twitterDescription: e.target.value });
              } else {
                onUpdateSocial({ ...social, ogDescription: e.target.value });
              }
            }}
            placeholder="Custom description for social shares..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-xs resize-none"
          />
        </div>

        {/* Image URL */}
        <div>
          <label className="font-semibold text-slate-300 block mb-1">
            Social Share Image URL (1200 × 630 recommended)
          </label>
          <input
            type="text"
            value={activePlatform === 'twitter' ? social.twitterImage : social.ogImage}
            onChange={e => {
              if (activePlatform === 'twitter') {
                onUpdateSocial({ ...social, twitterImage: e.target.value });
              } else {
                onUpdateSocial({ ...social, ogImage: e.target.value, twitterImage: e.target.value });
              }
            }}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-xs font-mono"
          />

          {/* Quick preset images */}
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-medium">Presets:</span>
            {STOCK_IMAGES.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onUpdateSocial({ ...social, ogImage: img, twitterImage: img })}
                className="w-8 h-8 rounded-md overflow-hidden border border-slate-700 hover:border-indigo-400 transition-all cursor-pointer"
              >
                <img src={img} alt={`Preset ${i}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Copy HTML Meta Tags Button */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Ready to deploy to your website header?</span>
          <button
            type="button"
            onClick={handleCopyMeta}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors cursor-pointer shadow-sm"
          >
            {copiedMeta ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMeta ? 'Copied HTML Tags!' : 'Copy <meta> Tags'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
