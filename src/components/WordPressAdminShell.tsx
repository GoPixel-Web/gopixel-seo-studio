import React, { useMemo, useState } from 'react';
import {
  Flame,
  FileText,
  Sliders,
  BarChart3,
  Download,
  ExternalLink,
  MessageSquare,
  Plus,
  Home,
  Layers,
  Settings,
  FolderTree,
  FileCode,
  Layout,
  Maximize2,
  Minimize2,
  MapPin,
  ListTree,
  UserCheck,
  Link2,
  Globe,
  ShieldCheck,
  Bot,
  Activity,
  AlertCircle,
  Newspaper,
  Video,
  Smartphone,
  Mic,
  Image as ImageIcon,
  Zap,
  Server,
  Users,
  ShoppingBag,
  Terminal,
  Rss,
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../utils/sampleData';
import { MODULE_REGISTRY } from '../utils/moduleRegistry';

interface WordPressAdminShellProps {
  score: number;
  activeView: 'editor' | 'modules' | 'dashboard';
  setActiveView: (view: 'editor' | 'modules' | 'dashboard') => void;
  onOpenReport: () => void;
  onOpenDownloadPlugin: () => void;
  selectedPresetId: string;
  onSelectPreset: (presetId: string) => void;
  children: React.ReactNode;
  isRankMathSidebarOpen: boolean;
  onToggleRankMathSidebar: () => void;
  onNavigateToSubTab?: (subTab: string) => void;
  activeModules: Record<string, boolean>;
  activeSettingsSubTab?: string;
}

const MODULE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  ai_visibility: Bot,
  seo_analyzer: Activity,
  monitor_404: AlertCircle,
  redirections: ExternalLink,
  schema: Layers,
  llms_txt: Bot,
  link_counter: Link2,
  image_seo: ImageIcon,
  instant_indexing: Zap,
  sitemap: Globe,
  news_sitemap: Newspaper,
  video_sitemap: Video,
  web_stories: Smartphone,
  podcast: Mic,
  acf: Server,
  amp: Zap,
  bbpress: MessageSquare,
  buddypress: Users,
  woocommerce: ShoppingBag,
  local_seo: MapPin,
  toc: ListTree,
  author_box: UserCheck,
  interlinking: Link2,
  analytics: BarChart3,
  webmaster: ShieldCheck,
  file_editor: Terminal,
  rss_feed: Rss,
};

export const WordPressAdminShell: React.FC<WordPressAdminShellProps> = ({
  score,
  activeView,
  setActiveView,
  onOpenReport,
  onOpenDownloadPlugin,
  selectedPresetId,
  onSelectPreset,
  children,
  onToggleRankMathSidebar,
  onNavigateToSubTab,
  activeModules,
  activeSettingsSubTab = 'modules',
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [fullScreenMode, setFullScreenMode] = useState(false);

  const enabledModules = useMemo(
    () => MODULE_REGISTRY.filter((m) => Boolean(activeModules[m.id])),
    [activeModules]
  );

  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-emerald-400';
    if (s >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden antialiased select-auto">
      {/* 1. TOP WORDPRESS ADMIN BAR */}
      {!fullScreenMode && (
        <header className="h-9 bg-[#1d2327] border-b border-black/40 text-slate-300 text-xs flex items-center justify-between px-3 z-50 shrink-0 select-none">
          {/* Left section */}
          <div className="flex items-center gap-1.5 sm:gap-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-[#2c3338] text-slate-200 cursor-pointer transition-colors whitespace-nowrap shrink-0">
              <div className="w-4 h-4 rounded-full bg-slate-400 text-[#1d2327] flex items-center justify-center font-bold text-[10px] leading-none">
                W
              </div>
              <span className="hidden sm:inline font-semibold text-[11px]">WordPress 6.7</span>
            </div>

            <div className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-[#2c3338] text-slate-300 hover:text-white cursor-pointer transition-colors text-[11px] whitespace-nowrap shrink-0">
              <Home className="w-3 h-3 text-slate-400" />
              <span className="hidden md:inline font-medium">GoPixel WP Site</span>
            </div>

            <div
              onClick={() => setActiveView('editor')}
              className="hidden md:flex items-center gap-1 px-2 py-0.5 rounded hover:bg-[#2c3338] text-slate-300 hover:text-white cursor-pointer text-[11px] whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3" />
              <span>New Post</span>
            </div>

            <button
              onClick={() => {
                if (activeView !== 'editor') setActiveView('editor');
                onToggleRankMathSidebar();
              }}
              title="Toggle GoPixel SEO Studio Gutenberg Sidebar"
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 hover:bg-slate-800 text-white cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Flame className="w-3 h-3 text-indigo-400" />
              <span className="text-[11px] font-semibold hidden sm:inline">GoPixel SEO</span>
              <span className={`text-[11px] font-mono font-bold tabular-nums ${getScoreColor(score)}`}>
                {score}/100
              </span>
            </button>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden xl:flex items-center gap-1 bg-[#2c3338] px-2 py-0.5 rounded border border-slate-700 text-[11px]">
              <span className="text-slate-400 text-[10px]">Preset:</span>
              <select
                value={selectedPresetId}
                onChange={(e) => onSelectPreset(e.target.value)}
                className="bg-transparent text-slate-200 text-[11px] font-medium focus:outline-none cursor-pointer"
              >
                {SAMPLE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#1d2327] text-slate-200">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onOpenDownloadPlugin}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Download installable WordPress plugin .zip"
            >
              <Download className="w-3 h-3" />
              <span>Download Plugin (.zip)</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 text-slate-300 text-[11px] whitespace-nowrap shrink-0">
              <span>Howdy, <strong className="text-white">Admin</strong></span>
              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
                A
              </div>
            </div>

            <button
              onClick={() => setFullScreenMode(true)}
              className="hidden lg:flex items-center p-1 rounded hover:bg-[#2c3338] text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Fullscreen Gutenberg Mode"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>
      )}

      {/* Main Container: Left WP Menu + Main Content Canvas */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* 2. LEFT WORDPRESS ADMIN SIDEBAR MENU */}
        {!fullScreenMode && (
          <aside
            className={`hidden md:flex flex-col bg-[#1d2327] border-r border-black/40 text-slate-400 text-xs shrink-0 select-none transition-all duration-150 z-30 ${
              sidebarCollapsed ? 'w-12' : 'w-52 lg:w-56'
            }`}
          >
            <div className="flex-1 overflow-y-auto py-2 space-y-0.5 no-scrollbar">
              {/* Primary WP Items */}
              <div
                onClick={() => {
                  setActiveView('modules');
                  onNavigateToSubTab?.('modules');
                }}
                className={`flex items-center gap-3 px-3.5 py-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeView === 'modules' && activeSettingsSubTab === 'modules'
                    ? 'bg-[#2271b1] text-white font-semibold'
                    : 'hover:bg-[#2c3338] hover:text-slate-100'
                }`}
                title="Dashboard & Modules"
              >
                <Sliders className="w-4 h-4 shrink-0 text-slate-300" />
                {!sidebarCollapsed && <span className="truncate">Dashboard &amp; Modules</span>}
              </div>

              <div
                onClick={() => setActiveView('editor')}
                className={`flex items-center gap-3 px-3.5 py-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeView === 'editor'
                    ? 'bg-[#2271b1] text-white font-semibold'
                    : 'hover:bg-[#2c3338] hover:text-slate-100'
                }`}
                title="Posts (Gutenberg)"
              >
                <FileText className="w-4 h-4 shrink-0 text-slate-300" />
                {!sidebarCollapsed && <span className="truncate">Posts (Gutenberg)</span>}
              </div>

              <div
                onClick={() => setActiveView('dashboard')}
                className={`flex items-center gap-3 px-3.5 py-2 cursor-pointer transition-colors whitespace-nowrap ${
                  activeView === 'dashboard'
                    ? 'bg-[#2271b1] text-white font-semibold'
                    : 'hover:bg-[#2c3338] hover:text-slate-100'
                }`}
                title="SEO Analytics"
              >
                <BarChart3 className="w-4 h-4 shrink-0 text-slate-300" />
                {!sidebarCollapsed && <span className="truncate">SEO Analytics</span>}
              </div>

              <div className="my-2 border-t border-slate-700/60" />

              {/* GOPIXEL SEO DYNAMIC MODULE SUBMENU */}
              <div className="px-3.5 pt-1 pb-1.5">
                {!sidebarCollapsed && (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center justify-between">
                    <span>GoPixel SEO</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {enabledModules.length}/{MODULE_REGISTRY.length}
                    </span>
                  </div>
                )}
              </div>

              <div
                onClick={() => {
                  setActiveView('modules');
                  onNavigateToSubTab?.('modules');
                }}
                className={`flex items-center gap-2.5 px-3.5 py-1.5 cursor-pointer transition-colors text-[11px] whitespace-nowrap ${
                  activeView === 'modules' && activeSettingsSubTab === 'modules'
                    ? 'bg-indigo-600/25 text-white font-semibold border-l-2 border-indigo-400'
                    : 'text-slate-300 hover:bg-[#2c3338] hover:text-white'
                }`}
                title="All Modules Control Center"
              >
                <Flame className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                {!sidebarCollapsed && <span className="truncate">Modules Dashboard</span>}
              </div>

              {enabledModules.map((mod) => {
                const Icon = MODULE_ICON_MAP[mod.id] || Sliders;
                const isSelected = activeView === 'modules' && activeSettingsSubTab === mod.subTab;
                return (
                  <div
                    key={mod.id}
                    onClick={() => {
                      setActiveView('modules');
                      onNavigateToSubTab?.(mod.subTab);
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-1.5 cursor-pointer transition-colors text-[11px] whitespace-nowrap ${
                      isSelected
                        ? 'bg-indigo-600/25 text-white font-semibold border-l-2 border-indigo-400'
                        : 'text-slate-400 hover:bg-[#2c3338] hover:text-slate-100'
                    }`}
                    title={mod.title}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-300' : 'text-slate-400'}`} />
                    {!sidebarCollapsed && <span className="truncate">{mod.shortTitle}</span>}
                  </div>
                );
              })}

              <div
                onClick={() => {
                  setActiveView('modules');
                  onNavigateToSubTab?.('general');
                }}
                className={`flex items-center gap-2.5 px-3.5 py-1.5 cursor-pointer transition-colors text-[11px] whitespace-nowrap ${
                  activeView === 'modules' && activeSettingsSubTab === 'general'
                    ? 'bg-indigo-600/25 text-white font-semibold border-l-2 border-indigo-400'
                    : 'text-slate-400 hover:bg-[#2c3338] hover:text-slate-100'
                }`}
                title="General Settings"
              >
                <Settings className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                {!sidebarCollapsed && <span className="truncate">General Settings</span>}
              </div>

              <div className="my-2 border-t border-slate-700/60" />

              <div
                onClick={onOpenDownloadPlugin}
                className="flex items-center gap-3 px-3.5 py-2 hover:bg-[#2c3338] text-emerald-400 hover:text-emerald-300 cursor-pointer font-semibold whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0 text-emerald-400" />
                {!sidebarCollapsed && <span className="truncate">Download Plugin (.zip)</span>}
              </div>

              <a
                href="https://tastewp.com/r/0Ju0wOa5"
                target="_blank"
                rel="noopener noreferrer"
                title="Try it out on your free dummy site (TasteWP)"
                className="flex items-center gap-3 px-3.5 py-2 hover:bg-[#2c3338] text-amber-300 hover:text-amber-200 cursor-pointer font-semibold whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4 shrink-0 text-amber-300" />
                {!sidebarCollapsed && <span className="truncate">Try Free Dummy Site</span>}
              </a>

              <div
                onClick={onOpenReport}
                className="flex items-center gap-3 px-3.5 py-2 hover:bg-[#2c3338] hover:text-slate-100 cursor-pointer whitespace-nowrap"
              >
                <FileCode className="w-4 h-4 shrink-0 text-slate-400" />
                {!sidebarCollapsed && <span className="truncate">Client SEO Report</span>}
              </div>

              <div className="my-2 border-t border-slate-700/60" />

              {/* Compact WP Standard Items */}
              <div className="flex items-center gap-3 px-3.5 py-1.5 text-slate-500 whitespace-nowrap">
                <FolderTree className="w-3.5 h-3.5 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">Pages</span>}
              </div>
              <div className="flex items-center gap-3 px-3.5 py-1.5 text-slate-500 whitespace-nowrap">
                <Layout className="w-3.5 h-3.5 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">Appearance</span>}
              </div>
            </div>

            <div
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2.5 border-t border-black/40 text-slate-400 hover:text-white hover:bg-[#2c3338] cursor-pointer flex items-center justify-center transition-colors text-[11px]"
              title="Collapse Menu"
            >
              <span>{sidebarCollapsed ? '→' : '← Collapse menu'}</span>
            </div>
          </aside>
        )}

        {/* 3. MAIN WORKSPACE */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {fullScreenMode && (
            <div className="bg-[#1d2327] text-slate-300 px-4 py-1 flex items-center justify-between text-xs border-b border-slate-800 z-40">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">WordPress Fullscreen Mode</span>
                <span className="text-[10px] text-slate-400">(Distraction-Free Gutenberg Editing)</span>
              </div>
              <button
                onClick={() => setFullScreenMode(false)}
                className="flex items-center gap-1 text-[11px] text-indigo-300 hover:text-white font-medium cursor-pointer"
              >
                <Minimize2 className="w-3 h-3" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          )}

          <div className="flex-1 flex overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
