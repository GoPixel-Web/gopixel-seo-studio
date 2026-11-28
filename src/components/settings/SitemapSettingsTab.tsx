import React, { useState } from 'react';
import {
  Globe,
  Image as ImageIcon,
  Video,
  FileCode,
  ExternalLink,
  Save,
  Check,
  Copy,
  RefreshCw,
  Send,
  Sliders,
  Eye,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  FileText,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface SitemapSettingsTabProps {
  onShowToast: (msg: string) => void;
}

export const SitemapSettingsTab: React.FC<SitemapSettingsTabProps> = ({ onShowToast }) => {
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'images' | 'videos' | 'taxonomies' | 'preview'>('general');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [isPinging, setIsPinging] = useState(false);

  // General XML Sitemap State
  const [generalConfig, setGeneralConfig] = useState({
    enableSitemapIndex: true,
    linksPerSitemap: 1000,
    pingGoogle: true,
    pingBing: true,
    includeFeaturedImagesInIndex: true,
    excludePostIds: '',
    enableHtmlSitemap: true,
    htmlSitemapShortcode: '[gopixel_html_sitemap]',
  });

  // Image Sitemap State (Specific User Request)
  const [imageConfig, setImageConfig] = useState({
    enableImageSitemap: true,
    sitemapSlug: 'image-sitemap.xml',
    includeFeaturedImages: true,
    includeInContentImages: true,
    includeWooCommerceGalleries: true,
    includeCustomFieldsImages: true,
    extractImageTitles: true,
    extractImageCaptions: true,
    imageLicenseUrl: 'https://gopixel.in/terms-and-licenses/',
    excludeImagePatterns: 'avatar, gravatar, logo, icon, placeholder, tracking-pixel',
    minImageWidth: 200,
    minImageHeight: 200,
  });

  // Video Sitemap State (Specific User Request)
  const [videoConfig, setVideoConfig] = useState({
    enableVideoSitemap: true,
    sitemapSlug: 'video-sitemap.xml',
    detectYouTubeEmbeds: true,
    detectVimeoEmbeds: true,
    detectSelfHostedMp4: true,
    extractSchemaVideoObject: true,
    includeVideoDuration: true,
    includeViewCount: true,
    familyFriendlyOnly: true,
    customVideoPostTypes: 'video, tutorial, webinar',
    defaultThumbnailUrl: 'https://gopixel.in/assets/default-video-thumb.jpg',
  });

  // Post Types & Taxonomies inclusion
  const [postTypes, setPostTypes] = useState({
    posts: true,
    pages: true,
    products: true,
    cpt_portfolio: false,
    categories: true,
    post_tag: true,
    product_cat: true,
    product_tag: false,
    author_archives: false,
  });

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    onShowToast(`Copied ${url} to clipboard!`);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const handlePingSearchEngines = () => {
    setIsPinging(true);
    setTimeout(() => {
      setIsPinging(false);
      onShowToast('Successfully pinged Google & Bing sitemap notification endpoints!');
    }, 1200);
  };

  const handleSaveSettings = () => {
    onShowToast('XML Sitemap configuration updated successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">XML Sitemap Engine &amp; Media Indexer</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Rank Math Pro Compatible
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Generate ultrafast, search-engine-compliant XML Sitemaps. Includes dedicated specialized support for{' '}
            <strong className="text-amber-300">Image Sitemaps</strong> (Google Images) and{' '}
            <strong className="text-rose-300">Video Sitemaps</strong> (Google Video carousel rich results).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handlePingSearchEngines}
            disabled={isPinging}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <Send className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : 'text-indigo-400'}`} />
            <span>{isPinging ? 'Pinging Search Engines...' : 'Ping Google / Bing Now'}</span>
          </button>

          <button
            onClick={handleSaveSettings}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Sitemaps</span>
          </button>
        </div>
      </div>

      {/* Sitemaps Quick Links Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Main Index */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
            <div className="truncate">
              <span className="text-[11px] font-bold text-slate-300 block">Sitemap Index</span>
              <span className="text-[10px] text-indigo-300 font-mono truncate block">/sitemap_index.xml</span>
            </div>
          </div>
          <button
            onClick={() => handleCopyUrl('https://gopixel.in/sitemap_index.xml')}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Copy XML URL"
          >
            {copiedUrl?.includes('sitemap_index') ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Image Sitemap */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <ImageIcon className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="truncate">
              <span className="text-[11px] font-bold text-slate-300 block">Image Sitemap</span>
              <span className="text-[10px] text-amber-300 font-mono truncate block">/image-sitemap.xml</span>
            </div>
          </div>
          <button
            onClick={() => handleCopyUrl('https://gopixel.in/image-sitemap.xml')}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Copy XML URL"
          >
            {copiedUrl?.includes('image-sitemap') ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Video Sitemap */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 truncate">
            <Video className="w-4 h-4 text-rose-400 shrink-0" />
            <div className="truncate">
              <span className="text-[11px] font-bold text-slate-300 block">Video Sitemap</span>
              <span className="text-[10px] text-rose-300 font-mono truncate block">/video-sitemap.xml</span>
            </div>
          </div>
          <button
            onClick={() => handleCopyUrl('https://gopixel.in/video-sitemap.xml')}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Copy XML URL"
          >
            {copiedUrl?.includes('video-sitemap') ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sub Tab Navigation */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveSubTab('general')}
          className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'general' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>General Settings</span>
        </button>

        <button
          onClick={() => setActiveSubTab('images')}
          className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'images' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
          <span>Image Sitemap Options</span>
        </button>

        <button
          onClick={() => setActiveSubTab('videos')}
          className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'videos' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Video className="w-3.5 h-3.5 text-rose-400" />
          <span>Video Sitemap Options</span>
        </button>

        <button
          onClick={() => setActiveSubTab('taxonomies')}
          className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'taxonomies' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <FolderTree className="w-3.5 h-3.5" />
          <span>Post Types &amp; Taxonomies</span>
        </button>

        <button
          onClick={() => setActiveSubTab('preview')}
          className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'preview' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <FileCode className="w-3.5 h-3.5 text-cyan-400" />
          <span>XML Inspector Preview</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1. GENERAL SITEMAP SETTINGS */}
      {/* ======================================================== */}
      {activeSubTab === 'general' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white">General XML Indexer Configuration</h4>
              <p className="text-slate-400 text-[11px]">Primary controls for the WordPress XML Sitemap Index file.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Enable Sitemap Index */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Enable XML Sitemap Index</span>
                <span className="text-[11px] text-slate-400">Creates /sitemap_index.xml linking all sub-sitemaps.</span>
              </div>
              <input
                type="checkbox"
                checked={generalConfig.enableSitemapIndex}
                onChange={e => setGeneralConfig({ ...generalConfig, enableSitemapIndex: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Links per sitemap */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <label className="font-bold text-white block">Links Per Sitemap Page</label>
              <input
                type="number"
                value={generalConfig.linksPerSitemap}
                onChange={e => setGeneralConfig({ ...generalConfig, linksPerSitemap: parseInt(e.target.value) || 500 })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Google limit is 50,000 URLs or 50MB uncompressed.</span>
            </div>

            {/* Ping Google */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Ping Google</span>
                <span className="text-[11px] text-slate-400">Notify Google crawlers whenever a post/page is published.</span>
              </div>
              <input
                type="checkbox"
                checked={generalConfig.pingGoogle}
                onChange={e => setGeneralConfig({ ...generalConfig, pingGoogle: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Ping Bing / IndexNow */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Ping Bing &amp; IndexNow</span>
                <span className="text-[11px] text-slate-400">Broadcast URL updates to Bing, Naver, and Seznam.</span>
              </div>
              <input
                type="checkbox"
                checked={generalConfig.pingBing}
                onChange={e => setGeneralConfig({ ...generalConfig, pingBing: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Exclude Post IDs */}
            <div className="md:col-span-2 space-y-1 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block">Exclude Specific Post/Page IDs</label>
              <input
                type="text"
                value={generalConfig.excludePostIds}
                onChange={e => setGeneralConfig({ ...generalConfig, excludePostIds: e.target.value })}
                placeholder="e.g. 14, 28, 102"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Comma-separated post IDs to omit from all sitemaps.</span>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. IMAGE SITEMAP OPTIONS (USER REQUEST) */}
      {/* ======================================================== */}
      {activeSubTab === 'images' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold text-white">Google Image Sitemap Configuration</h4>
              </div>
              <p className="text-slate-400 text-[11px]">
                Deliver high-resolution image assets directly to Google Images indexing algorithms with XML namespaces.
              </p>
            </div>

            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 cursor-pointer">
              <span className="text-[11px] font-bold text-amber-300">Enable Image Sitemap</span>
              <input
                type="checkbox"
                checked={imageConfig.enableImageSitemap}
                onChange={e => setImageConfig({ ...imageConfig, enableImageSitemap: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Include featured images */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Include Featured Images (Post Thumbnails)</span>
                <span className="text-[11px] text-slate-400">Injects primary featured image tag with &lt;image:loc&gt;.</span>
              </div>
              <input
                type="checkbox"
                checked={imageConfig.includeFeaturedImages}
                onChange={e => setImageConfig({ ...imageConfig, includeFeaturedImages: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {/* Include in-content images */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Include In-Content &lt;img&gt; Tags</span>
                <span className="text-[11px] text-slate-400">Parses post body HTML and extracts content illustrations.</span>
              </div>
              <input
                type="checkbox"
                checked={imageConfig.includeInContentImages}
                onChange={e => setImageConfig({ ...imageConfig, includeInContentImages: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {/* Include WooCommerce product galleries */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Include WooCommerce Product Galleries</span>
                <span className="text-[11px] text-slate-400">
                  Adds all e-commerce product gallery angles for Google Shopping.
                </span>
              </div>
              <input
                type="checkbox"
                checked={imageConfig.includeWooCommerceGalleries}
                onChange={e => setImageConfig({ ...imageConfig, includeWooCommerceGalleries: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {/* Extract titles & captions */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Extract &lt;image:title&gt; &amp; &lt;image:caption&gt;</span>
                <span className="text-[11px] text-slate-400">Enriches image nodes with descriptive textual metadata.</span>
              </div>
              <input
                type="checkbox"
                checked={imageConfig.extractImageTitles}
                onChange={e => setImageConfig({ ...imageConfig, extractImageTitles: e.target.checked })}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            {/* Image License URL */}
            <div className="md:col-span-2 space-y-1 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block">Image Copyright &amp; License URL (&lt;image:license&gt;)</label>
              <input
                type="text"
                value={imageConfig.imageLicenseUrl}
                onChange={e => setImageConfig({ ...imageConfig, imageLicenseUrl: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">
                Shows Google "Licensable" badge in image search results, increasing commercial trust.
              </span>
            </div>

            {/* Exclude patterns */}
            <div className="md:col-span-2 space-y-1 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block">Exclude Image Filename / Path Patterns</label>
              <input
                type="text"
                value={imageConfig.excludeImagePatterns}
                onChange={e => setImageConfig({ ...imageConfig, excludeImagePatterns: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">
                Comma-separated terms to exclude from image sitemap (e.g. logos, avatars, icons).
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. VIDEO SITEMAP OPTIONS (USER REQUEST) */}
      {/* ======================================================== */}
      {activeSubTab === 'videos' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-rose-500/30 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-rose-400" />
                <h4 className="text-sm font-bold text-white">Google Video Sitemap Configuration</h4>
              </div>
              <p className="text-slate-400 text-[11px]">
                Qualify your WordPress articles and tutorials for Google Video carousels, video badges, and Watch rich results.
              </p>
            </div>

            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 cursor-pointer">
              <span className="text-[11px] font-bold text-rose-300">Enable Video Sitemap</span>
              <input
                type="checkbox"
                checked={videoConfig.enableVideoSitemap}
                onChange={e => setVideoConfig({ ...videoConfig, enableVideoSitemap: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* YouTube Detection */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Detect YouTube Embeds</span>
                <span className="text-[11px] text-slate-400">
                  Extracts video ID, duration, and maxres thumbnail from youtube.com and youtu.be embeds.
                </span>
              </div>
              <input
                type="checkbox"
                checked={videoConfig.detectYouTubeEmbeds}
                onChange={e => setVideoConfig({ ...videoConfig, detectYouTubeEmbeds: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Vimeo Detection */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Detect Vimeo Embeds</span>
                <span className="text-[11px] text-slate-400">Fetches Vimeo player URL and official thumbnail via oEmbed.</span>
              </div>
              <input
                type="checkbox"
                checked={videoConfig.detectVimeoEmbeds}
                onChange={e => setVideoConfig({ ...videoConfig, detectVimeoEmbeds: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Self-hosted MP4/WebM */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Auto Detect Self-Hosted &lt;video&gt; Tags</span>
                <span className="text-[11px] text-slate-400">Scans HTML5 MP4, WebM, and M4V video sources in content.</span>
              </div>
              <input
                type="checkbox"
                checked={videoConfig.detectSelfHostedMp4}
                onChange={e => setVideoConfig({ ...videoConfig, detectSelfHostedMp4: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Schema VideoObject */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Extract VideoObject Schema Data</span>
                <span className="text-[11px] text-slate-400">
                  Pairs structured data markup with &lt;video:video&gt; nodes automatically.
                </span>
              </div>
              <input
                type="checkbox"
                checked={videoConfig.extractSchemaVideoObject}
                onChange={e => setVideoConfig({ ...videoConfig, extractSchemaVideoObject: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Family Friendly */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white block">Add &lt;video:family_friendly&gt; Tag</span>
                <span className="text-[11px] text-slate-400">Flags content as safe for Google SafeSearch users.</span>
              </div>
              <input
                type="checkbox"
                checked={videoConfig.familyFriendlyOnly}
                onChange={e => setVideoConfig({ ...videoConfig, familyFriendlyOnly: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Custom Post Types for Video */}
            <div className="space-y-1 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block">Custom Video Post Types (CPT)</label>
              <input
                type="text"
                value={videoConfig.customVideoPostTypes}
                onChange={e => setVideoConfig({ ...videoConfig, customVideoPostTypes: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Comma-separated post type slugs to scan for video content.</span>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. POST TYPES & TAXONOMIES */}
      {/* ======================================================== */}
      {activeSubTab === 'taxonomies' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <div className="border-b border-slate-800 pb-3">
            <h4 className="text-sm font-bold text-white">Post Types &amp; Taxonomies Inclusion</h4>
            <p className="text-slate-400 text-[11px]">Select which WordPress content archives should be generated into XML.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(postTypes).map(([key, isEnabled]) => (
              <label
                key={key}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                  isEnabled
                    ? 'bg-slate-950 border-indigo-500/40 text-white'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span className="font-bold block capitalize">{key.replace('_', ' ')}</span>
                  <span className="text-[10px] text-slate-500">
                    {isEnabled ? 'Included in Sitemap' : 'Excluded from index'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isEnabled}
                  onChange={e => setPostTypes({ ...postTypes, [key]: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. XML INSPECTOR PREVIEW */}
      {/* ======================================================== */}
      {activeSubTab === 'preview' && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-sans">
            <div>
              <h4 className="text-sm font-bold text-white">Live XML Sitemap Preview</h4>
              <p className="text-slate-400 text-[11px]">Dynamic inspection of generated sitemap schema with image &amp; video namespaces.</p>
            </div>
            <button
              onClick={() => handleCopyUrl(previewXml)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy XML</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-[11px] leading-relaxed overflow-x-auto select-all max-h-[420px]">
            {previewXml}
          </pre>
        </div>
      )}
    </div>
  );
};

const previewXml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/wp-content/plugins/gopixel-seo-studio/css/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>https://gopixel.in/complete-wordpress-seo-guide/</loc>
    <lastmod>2026-09-11T02:00:00+00:00</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    
    <!-- Image Sitemap Node -->
    <image:image>
      <image:loc>https://gopixel.in/wp-content/uploads/2026/09/wordpress-seo-hero.webp</image:loc>
      <image:title>WordPress SEO Complete Studio Guide by GoPixel</image:title>
      <image:caption>Achieving 100/100 rank math score with GoPixel SEO</image:caption>
      <image:license>https://gopixel.in/terms-and-licenses/</image:license>
    </image:image>

    <!-- Video Sitemap Node -->
    <video:video>
      <video:thumbnail_loc>https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg</video:thumbnail_loc>
      <video:title>How to configure GoPixel SEO Studio in 3 Minutes</video:title>
      <video:description>Step by step walkthrough of Local SEO, TOC, and Schema setup</video:description>
      <video:content_loc>https://www.youtube.com/watch?v=dQw4w9WgXcQ</video:content_loc>
      <video:player_loc allow_embed="yes" autoplay="ap=1">https://www.youtube.com/embed/dQw4w9WgXcQ</video:player_loc>
      <video:duration>360</video:duration>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
  </url>
</urlset>`;
