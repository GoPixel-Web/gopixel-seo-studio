import React, { useState } from 'react';
import {
  Download,
  FileCode,
  Check,
  Copy,
  FolderArchive,
  Terminal,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Layers,
  X,
  MapPin,
  ListTree,
  UserCheck,
  Link2,
} from 'lucide-react';
import { WORDPRESS_PLUGIN_FILES, downloadWordPressPluginZip, PluginFile } from '../utils/wordpressPluginFiles';

interface WordPressPluginDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const WordPressPluginDownloadModal: React.FC<WordPressPluginDownloadModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [selectedFile, setSelectedFile] = useState<PluginFile>(WORDPRESS_PLUGIN_FILES[0]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'download' | 'code' | 'install-guide'>('download');

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadWordPressPluginZip();
      onShowToast('Successfully generated and downloaded gopixel-seo-studio.zip!');
    } catch (err: any) {
      console.error(err);
      onShowToast('Error generating zip: ' + (err.message || 'unknown error'));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    onShowToast(`Copied ${selectedFile.name} to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-black text-sm">
              GP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">GoPixel SEO Studio — WordPress Plugin Package</h2>
                <span className="text-xs font-mono text-emerald-400">
                  v4.1.0-rc.3 Ready to Install
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Crafted by <strong className="text-slate-300">GoPixel</strong> · Developer: <strong className="text-slate-300">Kiran Mishra</strong> · Official Link:{' '}
                <a href="https://gopixel.in" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                  https://gopixel.in
                </a>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-2 border-b border-slate-800 bg-slate-900/60 text-xs">
          <button
            onClick={() => setActiveTab('download')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
              activeTab === 'download'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Download ZIP Package</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
              activeTab === 'code'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Inspect Plugin Source ({WORDPRESS_PLUGIN_FILES.length} Files)</span>
          </button>
          <button
            onClick={() => setActiveTab('install-guide')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
              activeTab === 'install-guide'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Installation &amp; Shortcodes Guide</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'download' && (
            <div className="space-y-6">
              {/* Hero Download Card */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <div className="text-[11px] font-semibold text-indigo-300">
                    WordPress 6.0–6.8 · v4.1.0-rc.3 Modular Architecture · {WORDPRESS_PLUGIN_FILES.length} Packaged Files
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    gopixel-seo-studio.zip
                  </h3>
                  <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                    Production-ready WordPress plugin with toggleable module cards and dynamic WP Admin submenus: AI Visibility, 25-point SEO Analyzer, 48 Schema.org types plus custom JSON-LD, News/Video/Web Stories Sitemaps, Podcast RSS, Link Counter, LLMs.txt, 404 Monitor, Redirections, Instant Indexing, Image SEO, WooCommerce, ACF, AMP, bbPress, and BuddyPress.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      GPLv2 Licensed
                    </span>
                    <span>·</span>
                    <span>PHP 7.4–8.3+</span>
                    <span>·</span>
                    <span>GoPixel (Kiran Mishra)</span>
                    <span>·</span>
                    <span>No build step required</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0">
                  <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`} />
                    <span>{isDownloading ? 'Building ZIP...' : 'Download GoPixel SEO Studio (.zip)'}</span>
                  </button>
                  <span className="text-[10px] text-slate-400">Upload to WordPress &gt; Plugins &gt; Add New</span>
                  <a
                    href="https://tastewp.com/r/0Ju0wOa5"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 hover:text-emerald-200 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Try it out on your free dummy site
                  </a>
                  <span className="text-[10px] text-slate-500">Click here =&gt; https://tastewp.com</span>
                </div>
              </div>

              {/* What's Inside the Plugin Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Comprehensive Feature Modules Packaged in this Plugin
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                      <MapPin className="w-4 h-4" />
                      Local SEO &amp; Knowledge Graph
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Full Schema.org LocalBusiness JSON-LD, operating hours, coordinates, and <code className="text-slate-300">[gopixel_local_seo]</code> shortcode with map embed.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-400">
                      <ListTree className="w-4 h-4" />
                      Table of Contents Shortcode
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Auto-anchor generation on H2-H4 headings, collapsible navigation box, and <code className="text-slate-300">[gopixel_toc]</code> for instant Google sitelinks.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                      <UserCheck className="w-4 h-4" />
                      Author Box &amp; E-E-A-T
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Verified author credentials card with Person schema markup, social channels, and <code className="text-slate-300">[gopixel_author_box]</code> shortcode.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                      <Link2 className="w-4 h-4" />
                      Smart Interlinking Engine
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Automated keyword-to-URL matching to distribute page authority, plus <code className="text-slate-300">[gopixel_related_links]</code> reading widget.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-violet-400">
                      <Layers className="w-4 h-4" />
                      Gutenberg Live Sidebar
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Interactive 0-100 score gauge, live Google desktop/mobile snippet preview, keyword density, and 30+ SEO checks.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                      <Terminal className="w-4 h-4" />
                      XML Sitemaps &amp; IndexNow
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Generates <code className="text-slate-300">sitemap_index.xml</code>, post/page sitemaps, and direct URL pinging to Bing and Yandex.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Install summary */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                    1-2-3
                  </div>
                  <div>
                    <span className="font-semibold text-white">How to install in WordPress:</span>
                    <p className="text-[11px] text-slate-400">
                      In your WordPress Admin, click <strong>Plugins &gt; Add New &gt; Upload Plugin</strong> and select <code className="text-indigo-300">gopixel-seo-studio.zip</code>.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('install-guide')}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  View Guide &amp; Shortcodes &rarr;
                </button>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">Plugin File:</span>
                  <select
                    value={selectedFile.name}
                    onChange={(e) => {
                      const f = WORDPRESS_PLUGIN_FILES.find((item) => item.name === e.target.value);
                      if (f) setSelectedFile(f);
                    }}
                    className="bg-slate-950 border border-slate-700 text-xs text-indigo-300 font-medium rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer max-w-xs"
                  >
                    {WORDPRESS_PLUGIN_FILES.map((f) => (
                      <option key={f.name} value={f.name}>
                        {f.path} ({f.language.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>

                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download All (.zip)</span>
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>{selectedFile.description}</span>
                <span className="text-[11px] text-slate-500 font-mono">{selectedFile.path}</span>
              </div>

              {/* Code viewer */}
              <div className="relative rounded-xl bg-slate-950 border border-slate-800 overflow-hidden font-mono text-xs max-h-[440px] overflow-y-auto p-4">
                <pre className="text-slate-300 leading-relaxed whitespace-pre-wrap select-all">
                  {selectedFile.content}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'install-guide' && (
            <div className="space-y-6 text-xs text-slate-300">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-white">How to Install GoPixel SEO Studio on WordPress</h4>

                <a
                  href="https://tastewp.com/r/0Ju0wOa5"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 hover:bg-emerald-500/15 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-emerald-300 text-sm">Try it out on your free dummy site</div>
                    <p className="text-emerald-200/70">
                      No WordPress install yet? TasteWP launches a disposable WordPress site in the browser — upload the ZIP there and test it safely.
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-emerald-300 font-bold shrink-0">
                    Click here =&gt; https://tastewp.com <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                      1
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm">Download the ZIP</div>
                      <p className="text-slate-400">
                        Click the &ldquo;Download GoPixel SEO Studio (.zip)&rdquo; button to save <code className="text-indigo-300">gopixel-seo-studio.zip</code>.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                      2
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm">Upload to WordPress Admin</div>
                      <p className="text-slate-400">
                        In your WordPress dashboard, navigate to <strong>Plugins &gt; Add New</strong>. At the top of the screen, click <strong>Upload Plugin</strong>, choose your downloaded <code className="text-indigo-300">gopixel-seo-studio.zip</code> file, and click <strong>Install Now</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                      3
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm">Activate &amp; Enjoy Full Features</div>
                      <p className="text-slate-400">
                        Click <strong>Activate Plugin</strong>. The <strong>GoPixel SEO</strong> menu will appear in your WordPress sidebar with Local SEO, Table of Contents, Author Box, and Interlinking ready for action!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shortcode Reference Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 font-bold text-white text-sm">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  Available Shortcodes Reference
                </div>
                <div className="space-y-2">
                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <code className="text-indigo-300 font-bold">[gopixel_toc]</code>
                      <p className="text-[11px] text-slate-400 mt-0.5">Embeds an interactive, collapsible Table of Contents with jump links.</p>
                    </div>
                    <span className="text-[10px] text-slate-500">Aliases: [toc]</span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <code className="text-emerald-300 font-bold">[gopixel_author_box]</code>
                      <p className="text-[11px] text-slate-400 mt-0.5">Embeds a verified author box with E-E-A-T credentials and Person Schema.</p>
                    </div>
                    <span className="text-[10px] text-slate-500">Alias: [author_box]</span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <code className="text-amber-300 font-bold">[gopixel_local_seo show_map="true" show_hours="true"]</code>
                      <p className="text-[11px] text-slate-400 mt-0.5">Embeds a Local Business card with Google Maps embed and operating hours.</p>
                    </div>
                    <span className="text-[10px] text-slate-500">Alias: [gopixel_local_business]</span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <code className="text-cyan-300 font-bold">[gopixel_related_links count="3"]</code>
                      <p className="text-[11px] text-slate-400 mt-0.5">Renders contextual internal recommended reading cards.</p>
                    </div>
                    <span className="text-[10px] text-slate-500">Alias: [gopixel_interlink]</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>GoPixel SEO Studio by GoPixel (https://gopixel.in)</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .zip</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
