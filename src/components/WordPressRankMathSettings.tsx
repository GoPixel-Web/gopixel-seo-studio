import React, { useState, useEffect } from 'react';
import {
  Flame,
  CheckCircle2,
  Sparkles,
  Search,
  FileCode2,
  Share2,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe,
  Database,
  BarChart2,
  Sliders,
  AlertCircle,
  Save,
  Download,
  MapPin,
  ListTree,
  UserCheck,
  Link2,
  Copy,
  Check,
  Plus,
  Trash2,
  Clock,
  Phone,
  Mail,
  Navigation,
  Eye,
  Code,
  ChevronDown,
  ChevronUp,
  Bot,
  Terminal,
  ShoppingBag,
  Rss,
  Server,
  Layers,
  Shield,
  RotateCcw,
  CheckSquare,
  Square,
  Filter,
  Activity,
  Newspaper,
  Video,
  Smartphone,
  Mic,
  Image as ImageIcon,
  MessageSquare,
  Users,
} from 'lucide-react';
import {
  MODULE_REGISTRY,
  MODULE_CATEGORY_LABELS,
  ModuleCategory,
} from '../utils/moduleRegistry';
import { WebmasterSettingsTab } from './settings/WebmasterSettingsTab';
import { LLMsTxtSettingsTab } from './settings/LLMsTxtSettingsTab';
import { FileEditorSettingsTab } from './settings/FileEditorSettingsTab';
import { AnalyticsSettingsTab } from './settings/AnalyticsSettingsTab';
import { SchemaTemplatesTab } from './settings/SchemaTemplatesTab';
import { Monitor404Tab } from './settings/Monitor404Tab';
import { AcfHeadlessTab } from './settings/AcfHeadlessTab';
import { WooCommerceTab } from './settings/WooCommerceTab';
import { RssFeedTab } from './settings/RssFeedTab';
import { RedirectionsSettingsTab } from './settings/RedirectionsSettingsTab';
import { SitemapSettingsTab } from './settings/SitemapSettingsTab';
import { CaptchaSecurityTab } from './settings/CaptchaSecurityTab';
import { AiVisibilityTab } from './settings/AiVisibilityTab';
import { SeoAnalyzerTab } from './settings/SeoAnalyzerTab';
import { LinkCounterTab } from './settings/LinkCounterTab';
import { NewsSitemapTab } from './settings/NewsSitemapTab';
import { PodcastTab } from './settings/PodcastTab';
import { ImageSeoTab } from './settings/ImageSeoTab';
import { InstantIndexingTab } from './settings/InstantIndexingTab';
import { VideoSitemapTab } from './settings/VideoSitemapTab';
import { WebStoriesTab } from './settings/WebStoriesTab';
import { AmpTab } from './settings/AmpTab';
import { BbPressTab } from './settings/BbPressTab';
import { BuddyPressTab } from './settings/BuddyPressTab';

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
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
  analytics: BarChart2,
  webmaster: ShieldCheck,
  file_editor: Terminal,
  security_captcha: Shield,
  rss_feed: Rss,
};

interface ModuleCardTheme {
  bar: string;
  icon: string;
  iconShadow: string;
  chip: string;
  tint: string;
  link: string;
  border: string;
  glow: string;
  toggle: string;
}

const MODULE_CARD_THEMES: Record<ModuleCategory, ModuleCardTheme> = {
  core: {
    bar: 'from-indigo-500 via-violet-500 to-fuchsia-500',
    icon: 'from-indigo-500 to-violet-600',
    iconShadow: 'shadow-indigo-500/30',
    chip: 'border-indigo-400/20 bg-indigo-500/10 text-indigo-300',
    tint: 'from-indigo-500/[0.09]',
    link: 'text-indigo-300 hover:text-indigo-200',
    border: 'border-indigo-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(99,102,241,0.65)]',
    toggle: 'from-indigo-500 to-violet-500',
  },
  ai: {
    bar: 'from-fuchsia-500 via-purple-500 to-indigo-500',
    icon: 'from-fuchsia-500 to-purple-600',
    iconShadow: 'shadow-fuchsia-500/30',
    chip: 'border-fuchsia-400/20 bg-fuchsia-500/10 text-fuchsia-300',
    tint: 'from-fuchsia-500/[0.09]',
    link: 'text-fuchsia-300 hover:text-fuchsia-200',
    border: 'border-fuchsia-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(217,70,239,0.6)]',
    toggle: 'from-fuchsia-500 to-purple-600',
  },
  sitemaps: {
    bar: 'from-cyan-400 via-sky-500 to-blue-500',
    icon: 'from-cyan-500 to-sky-600',
    iconShadow: 'shadow-cyan-500/30',
    chip: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-300',
    tint: 'from-cyan-500/[0.09]',
    link: 'text-cyan-300 hover:text-cyan-200',
    border: 'border-cyan-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(6,182,212,0.6)]',
    toggle: 'from-cyan-500 to-sky-600',
  },
  schema: {
    bar: 'from-amber-400 via-orange-500 to-rose-500',
    icon: 'from-amber-500 to-orange-600',
    iconShadow: 'shadow-amber-500/30',
    chip: 'border-amber-400/20 bg-amber-500/10 text-amber-300',
    tint: 'from-amber-500/[0.09]',
    link: 'text-amber-300 hover:text-amber-200',
    border: 'border-amber-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(245,158,11,0.55)]',
    toggle: 'from-amber-500 to-orange-600',
  },
  integrations: {
    bar: 'from-emerald-400 via-teal-500 to-cyan-500',
    icon: 'from-emerald-500 to-teal-600',
    iconShadow: 'shadow-emerald-500/30',
    chip: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
    tint: 'from-emerald-500/[0.09]',
    link: 'text-emerald-300 hover:text-emerald-200',
    border: 'border-emerald-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(16,185,129,0.55)]',
    toggle: 'from-emerald-500 to-teal-600',
  },
  technical: {
    bar: 'from-rose-500 via-pink-500 to-orange-400',
    icon: 'from-rose-500 to-pink-600',
    iconShadow: 'shadow-rose-500/30',
    chip: 'border-rose-400/20 bg-rose-500/10 text-rose-300',
    tint: 'from-rose-500/[0.09]',
    link: 'text-rose-300 hover:text-rose-200',
    border: 'border-rose-400/15',
    glow: 'hover:shadow-[0_22px_45px_-22px_rgba(244,63,94,0.55)]',
    toggle: 'from-rose-500 to-pink-600',
  },
};

interface WordPressRankMathSettingsProps {
  onOpenDownloadModal: () => void;
  onShowToast: (msg: string) => void;
  hasGeminiKey: boolean;
  initialSubTab?: string;
  onSubTabChange?: (tab: string) => void;
  activeModules: Record<string, boolean>;
  onToggleModule: (id: string) => void;
  onEnableAllModules: () => void;
  onDisableAllModules: () => void;
  onResetRecommendedModules: () => void;
}

export const WordPressRankMathSettings: React.FC<WordPressRankMathSettingsProps> = ({
  onOpenDownloadModal,
  onShowToast,
  hasGeminiKey,
  initialSubTab = 'modules',
  onSubTabChange,
  activeModules,
  onToggleModule,
  onEnableAllModules,
  onDisableAllModules,
  onResetRecommendedModules,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<string>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const switchSubTab = (tab: string) => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };

  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyShortcode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    onShowToast(`Copied shortcode "${code}" to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Modules Filter & Search State
  const [moduleCategoryFilter, setModuleCategoryFilter] = useState<string>('all');
  const [moduleSearchQuery, setModuleSearchQuery] = useState<string>('');

  const enabledRegistryModules = MODULE_REGISTRY.filter((m) => Boolean(activeModules[m.id]));

  // Local SEO State
  const [localSeo, setLocalSeo] = useState({
    businessType: 'LocalBusiness',
    businessName: 'GoPixel Technologies',
    alternateName: 'GoPixel SEO & Web Solutions',
    url: 'https://gopixel.in',
    streetAddress: '104 Silicon Valley Tech Park, Outer Ring Road',
    locality: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560103',
    country: 'IN',
    latitude: '12.9352',
    longitude: '77.6946',
    telephone: '+91 98765 43210',
    email: 'contact@gopixel.in',
    priceRange: '₹₹₹',
    socialProfiles: 'https://twitter.com/gopixel\nhttps://linkedin.com/company/gopixel\nhttps://facebook.com/gopixel',
    openingHours: [
      { day: 'Monday - Friday', opens: '09:00', closes: '18:00', closed: false },
      { day: 'Saturday', opens: '10:00', closes: '15:00', closed: false },
      { day: 'Sunday', opens: '00:00', closes: '00:00', closed: true },
    ],
  });

  // Table of Contents State
  const [tocSettings, setTocSettings] = useState({
    enabled: true,
    title: 'Table of Contents',
    depth: 3,
    collapsible: true,
    autoInsert: true,
  });
  const [tocCollapsedPreview, setTocCollapsedPreview] = useState(false);

  // Author Box State
  const [authorBox, setAuthorBox] = useState({
    enabled: true,
    authorName: 'Kiran Mishra',
    authorTitle: 'Founder & Lead Architect at GoPixel',
    bio: 'Kiran Mishra is a seasoned SEO architect and software engineer at GoPixel (https://gopixel.in) with 10+ years optimizing high-scale digital platforms, search rankings, and structured data.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    website: 'https://gopixel.in',
    twitter: 'https://twitter.com/kiranmishra',
    linkedin: 'https://linkedin.com/in/kiranmishra',
    github: 'https://github.com/gopixel',
    autoAppend: true,
    enableSchema: true,
  });

  // Interlinking State
  const [interlinking, setInterlinking] = useState({
    enabled: true,
    maxLinks: 5,
    linkOnce: true,
    rules: [
      { id: '1', keyword: 'Local SEO', targetUrl: 'https://gopixel.in/local-seo-services', newTab: true },
      { id: '2', keyword: 'Schema Markup', targetUrl: 'https://gopixel.in/schema-guide', newTab: false },
      { id: '3', keyword: 'WordPress SEO', targetUrl: 'https://gopixel.in/wordpress-seo-studio', newTab: false },
      { id: '4', keyword: 'Table of Contents', targetUrl: 'https://gopixel.in/toc-best-practices', newTab: false },
    ],
  });
  const [newKeyword, setNewKeyword] = useState('');
  const [newTargetUrl, setNewTargetUrl] = useState('');

  // General settings state
  const [defaultSchema, setDefaultSchema] = useState('Article');
  const [autoSlug, setAutoSlug] = useState(true);
  const [stripCategoryBase, setStripCategoryBase] = useState(true);
  const [noindexEmptyTaxonomies, setNoindexEmptyTaxonomies] = useState(true);

  const handleAddInterlinkingRule = () => {
    if (!newKeyword.trim() || !newTargetUrl.trim()) {
      onShowToast('Please enter both keyword and target URL.');
      return;
    }
    const newRule = {
      id: Date.now().toString(),
      keyword: newKeyword.trim(),
      targetUrl: newTargetUrl.trim(),
      newTab: false,
    };
    setInterlinking(prev => ({
      ...prev,
      rules: [...prev.rules, newRule],
    }));
    setNewKeyword('');
    setNewTargetUrl('');
    onShowToast(`Added interlinking rule for "${newRule.keyword}"!`);
  };

  const handleDeleteInterlinkingRule = (id: string) => {
    setInterlinking(prev => ({
      ...prev,
      rules: prev.rules.filter(r => r.id !== id),
    }));
    onShowToast('Interlinking rule removed.');
  };

  const handleSaveSettings = (sectionName: string) => {
    onShowToast(`${sectionName} saved successfully to WordPress database!`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* WordPress Plugin Header Banner */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-base shrink-0">
            GP
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-white tracking-tight">GoPixel SEO Studio</h1>
              <span className="text-slate-600">·</span>
              <span className="text-xs font-mono text-indigo-300">WordPress Plugin v4.0.8</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs font-mono tabular-nums text-emerald-400">
                {enabledRegistryModules.length}/{MODULE_REGISTRY.length} Modules Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Author: <strong className="text-slate-200">GoPixel</strong> · Developer: <strong className="text-slate-200">Kiran Mishra</strong> ·{' '}
              <a href="https://gopixel.in" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                https://gopixel.in
              </a>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenDownloadModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download Plugin (.zip)</span>
          </button>
        </div>
      </div>

      {/* Dynamic Horizontal Module Tabs (Mirrors Enabled WP Admin Submenus) */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2.5 text-xs font-semibold overflow-x-auto no-scrollbar">
        <button
          onClick={() => switchSubTab('modules')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'modules'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="tabular-nums">Modules ({enabledRegistryModules.length}/{MODULE_REGISTRY.length})</span>
        </button>

        {enabledRegistryModules.map((mod) => {
          const Icon = MODULE_ICONS[mod.id] || Sliders;
          const isCurrent = activeSubTab === mod.subTab;
          return (
            <button
              key={mod.id}
              onClick={() => switchSubTab(mod.subTab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                isCurrent
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-white' : 'text-slate-400'}`} />
              <span>{mod.shortTitle}</span>
            </button>
          );
        })}

        <button
          onClick={() => switchSubTab('general')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'general'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>General</span>
        </button>
      </div>

      {/* TAB 1: MODULES DASHBOARD - TOGGLEABLE MODULE CARDS */}
      {activeSubTab === 'modules' && (() => {
        const activeCount = enabledRegistryModules.length;
        const inactiveCount = MODULE_REGISTRY.length - activeCount;

        const filteredModules = MODULE_REGISTRY.filter((mod) => {
          const isEnabled = Boolean(activeModules[mod.id]);
          if (moduleCategoryFilter === 'active' && !isEnabled) return false;
          if (moduleCategoryFilter === 'inactive' && isEnabled) return false;
          if (
            moduleCategoryFilter !== 'all' &&
            moduleCategoryFilter !== 'active' &&
            moduleCategoryFilter !== 'inactive'
          ) {
            if (mod.category !== moduleCategoryFilter) return false;
          }

          if (moduleSearchQuery.trim()) {
            const q = moduleSearchQuery.toLowerCase();
            return (
              mod.title.toLowerCase().includes(q) ||
              mod.description.toLowerCase().includes(q) ||
              mod.subElements.some((el) => el.toLowerCase().includes(q))
            );
          }
          return true;
        });

        const filterCategories: Array<{ id: string; label: string }> = [
          { id: 'all', label: `All (${MODULE_REGISTRY.length})` },
          { id: 'active', label: `Active (${activeCount})` },
          { id: 'inactive', label: `Inactive (${inactiveCount})` },
          ...(Object.keys(MODULE_CATEGORY_LABELS) as ModuleCategory[]).map((cat) => ({
            id: cat,
            label: MODULE_CATEGORY_LABELS[cat],
          })),
        ];

        return (
          <div className="space-y-6">
            {/* Control Bar */}
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-400" />
                    <h2 className="text-sm font-bold text-white tracking-tight">
                      Modular Control Center &amp; Dynamic Admin Submenus
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Toggle any module on or off to dynamically load its hooks and show or hide its WordPress Admin submenu and settings tab.
                  </p>
                </div>

                {/* Bulk Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={onEnableAllModules}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Enable All ({MODULE_REGISTRY.length})</span>
                  </button>

                  <button
                    onClick={onDisableAllModules}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Disable All</span>
                  </button>

                  <button
                    onClick={onResetRecommendedModules}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Recommended</span>
                  </button>
                </div>
              </div>

              {/* Search and Category Filter Controls */}
              <div className="pt-3 border-t border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
                  {filterCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setModuleCategoryFilter(cat.id)}
                      className={`px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap transition-colors cursor-pointer text-xs ${
                        moduleCategoryFilter === cat.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="relative shrink-0 md:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={moduleSearchQuery}
                    onChange={(e) => setModuleSearchQuery(e.target.value)}
                    placeholder="Search 28 modules..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  {moduleSearchQuery && (
                    <button
                      onClick={() => setModuleSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Modules Grid */}
            {filteredModules.length === 0 ? (
              <div className="p-12 text-center rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <Filter className="w-7 h-7 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No modules match your current filter.</p>
                <button
                  onClick={() => {
                    setModuleCategoryFilter('all');
                    setModuleSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredModules.map((mod) => {
                  const Icon = MODULE_ICONS[mod.id] || Sliders;
                  const isEnabled = Boolean(activeModules[mod.id]);
                  const theme = MODULE_CARD_THEMES[mod.category];

                  return (
                    <div
                      key={mod.id}
                      className={`group relative overflow-hidden rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all duration-300 ease-out ${
                        isEnabled
                          ? `bg-slate-900 ${theme.border} ${theme.glow} hover:-translate-y-1`
                          : 'bg-slate-950/80 border-slate-800/70 opacity-75 hover:opacity-100 hover:-translate-y-0.5'
                      }`}
                    >
                      <span
                        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.bar} transition-opacity duration-300 ${
                          isEnabled ? 'opacity-90 group-hover:opacity-100' : 'opacity-30 group-hover:opacity-70'
                        }`}
                      />
                      <span
                        className={`pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-gradient-to-br ${theme.bar} blur-3xl transition-opacity duration-500 ${
                          isEnabled ? 'opacity-20 group-hover:opacity-35' : 'opacity-0 group-hover:opacity-15'
                        }`}
                      />
                      <span
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.tint} via-transparent to-transparent ${
                          isEnabled ? 'opacity-100' : 'opacity-40'
                        }`}
                      />

                      <div className="relative space-y-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                              isEnabled
                                ? `bg-gradient-to-br ${theme.icon} text-white shadow-lg ${theme.iconShadow} group-hover:scale-105`
                                : 'bg-slate-800/80 text-slate-500'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-sm font-bold text-white block truncate">{mod.title}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${theme.chip}`}
                              >
                                {MODULE_CATEGORY_LABELS[mod.category]}
                              </span>
                              <span className="text-[10px] text-slate-500">{mod.subElements.length} controls</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300/90 leading-relaxed">{mod.description}</p>

                        <p className="text-[11px] text-slate-500 leading-snug">
                          {mod.subElements.join(' · ')}
                        </p>
                      </div>

                      <div className="relative pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold ${isEnabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                          <span className="relative flex h-2 w-2">
                            {isEnabled && (
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                            )}
                            <span
                              className={`relative inline-flex h-2 w-2 rounded-full ${
                                isEnabled ? 'bg-emerald-400' : 'bg-slate-600'
                              }`}
                            />
                          </span>
                          {isEnabled ? 'Active' : 'Inactive'}
                        </span>

                        <div className="flex items-center gap-2.5">
                          {isEnabled && (
                            <button
                              onClick={() => switchSubTab(mod.subTab)}
                              className={`flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap hover:bg-white/10 ${theme.link}`}
                            >
                              <span>Settings</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}

                          <button
                            onClick={() => onToggleModule(mod.id)}
                            aria-label={`Toggle ${mod.title}`}
                            aria-pressed={isEnabled}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300 focus:outline-none ${
                              isEnabled
                                ? `bg-gradient-to-r ${theme.toggle}`
                                : 'bg-slate-700 hover:bg-slate-600'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-300 ${
                                isEnabled ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 2: LOCAL SEO & KNOWLEDGE GRAPH */}
      {activeSubTab === 'local-seo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-400" />
                  Local SEO &amp; Knowledge Graph Settings
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure business schema and map embeds to rank in local Google search packs.
                </p>
              </div>

              <button
                onClick={() => copyShortcode('[gopixel_local_seo show_map="true" show_hours="true"]')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors cursor-pointer"
              >
                {copiedCode === '[gopixel_local_seo show_map="true" show_hours="true"]' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy Shortcode</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Business Type (Schema.org)</label>
                  <select
                    value={localSeo.businessType}
                    onChange={(e) => setLocalSeo({ ...localSeo, businessType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  >
                    <option value="LocalBusiness">LocalBusiness (General)</option>
                    <option value="ProfessionalService">ProfessionalService (Agency / Tech)</option>
                    <option value="Store">Store / Retail</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="MedicalBusiness">MedicalBusiness</option>
                    <option value="FinancialService">FinancialService</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Business Name</label>
                  <input
                    type="text"
                    value={localSeo.businessName}
                    onChange={(e) => setLocalSeo({ ...localSeo, businessName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Website URL</label>
                  <input
                    type="url"
                    value={localSeo.url}
                    onChange={(e) => setLocalSeo({ ...localSeo, url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Price Range Indicator</label>
                  <input
                    type="text"
                    value={localSeo.priceRange}
                    onChange={(e) => setLocalSeo({ ...localSeo, priceRange: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    placeholder="₹₹₹ or $$$"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Street Address</label>
                <input
                  type="text"
                  value={localSeo.streetAddress}
                  onChange={(e) => setLocalSeo({ ...localSeo, streetAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">City / Locality</label>
                  <input
                    type="text"
                    value={localSeo.locality}
                    onChange={(e) => setLocalSeo({ ...localSeo, locality: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">State / Region</label>
                  <input
                    type="text"
                    value={localSeo.region}
                    onChange={(e) => setLocalSeo({ ...localSeo, region: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    value={localSeo.postalCode}
                    onChange={(e) => setLocalSeo({ ...localSeo, postalCode: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Country (ISO)</label>
                  <input
                    type="text"
                    value={localSeo.country}
                    onChange={(e) => setLocalSeo({ ...localSeo, country: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    placeholder="IN"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Telephone</label>
                  <input
                    type="text"
                    value={localSeo.telephone}
                    onChange={(e) => setLocalSeo({ ...localSeo, telephone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={localSeo.email}
                    onChange={(e) => setLocalSeo({ ...localSeo, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Latitude</label>
                  <input
                    type="text"
                    value={localSeo.latitude}
                    onChange={(e) => setLocalSeo({ ...localSeo, latitude: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    placeholder="12.9352"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Longitude</label>
                  <input
                    type="text"
                    value={localSeo.longitude}
                    onChange={(e) => setLocalSeo({ ...localSeo, longitude: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    placeholder="77.6946"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => handleSaveSettings('Local SEO')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Local SEO Settings</span>
              </button>
            </div>
          </div>

          {/* Right Live Preview & Schema (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Shortcode Output Card Preview */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-amber-400" />
                  Frontend Card Preview ([gopixel_local_seo])
                </span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                  Live
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-sm">{localSeo.businessName}</h4>
                  <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-950/60 px-2 py-0.5 rounded">
                    {localSeo.businessType}
                  </span>
                </div>
                <div className="text-xs text-slate-400 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      {localSeo.streetAddress}, {localSeo.locality}, {localSeo.region} - {localSeo.postalCode},{' '}
                      {localSeo.country}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{localSeo.telephone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{localSeo.email}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Price Range: <strong className="text-slate-200">{localSeo.priceRange}</strong></span>
                  <a
                    href={localSeo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <span>Visit Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Generated Schema JSON-LD Code Box */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Code className="w-4 h-4 text-emerald-400" />
                  Auto-Injected Schema.org JSON-LD
                </span>
              </div>
              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 max-h-56 overflow-y-auto leading-relaxed">
{JSON.stringify(
  {
    "@context": "https://schema.org",
    "@type": localSeo.businessType,
    "name": localSeo.businessName,
    "alternateName": localSeo.alternateName,
    "url": localSeo.url,
    "telephone": localSeo.telephone,
    "email": localSeo.email,
    "priceRange": localSeo.priceRange,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": localSeo.streetAddress,
      "addressLocality": localSeo.locality,
      "addressRegion": localSeo.region,
      "postalCode": localSeo.postalCode,
      "addressCountry": localSeo.country,
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": localSeo.latitude,
      "longitude": localSeo.longitude,
    },
  },
  null,
  2
)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TABLE OF CONTENTS (TOC) */}
      {activeSubTab === 'toc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Settings form (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ListTree className="w-5 h-5 text-indigo-400" />
                  Table of Contents (TOC) Settings
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Improve user experience and earn Google jump-sitelinks in search results with [gopixel_toc].
                </p>
              </div>

              <button
                onClick={() => copyShortcode('[gopixel_toc title="Table of Contents" depth="3"]')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors cursor-pointer"
              >
                {copiedCode === '[gopixel_toc title="Table of Contents" depth="3"]' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy Shortcode</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Enable Table of Contents Module</span>
                  <p className="text-[11px] text-slate-400">
                    Enables shortcode parsing, automatic anchor injection on headings, and scroll-to-view links.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={tocSettings.enabled}
                  onChange={(e) => setTocSettings({ ...tocSettings, enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Default TOC Title</label>
                <input
                  type="text"
                  value={tocSettings.title}
                  onChange={(e) => setTocSettings({ ...tocSettings, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Maximum Heading Depth</label>
                <select
                  value={tocSettings.depth}
                  onChange={(e) => setTocSettings({ ...tocSettings, depth: parseInt(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                >
                  <option value={2}>H2 Only</option>
                  <option value={3}>H2 and H3 (Recommended)</option>
                  <option value={4}>H2, H3, and H4</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Collapsible Box</span>
                  <p className="text-[11px] text-slate-400">
                    Allow readers on mobile and desktop to toggle the Table of Contents open and closed.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={tocSettings.collapsible}
                  onChange={(e) => setTocSettings({ ...tocSettings, collapsible: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Auto-Insert Before First Heading</span>
                  <p className="text-[11px] text-slate-400">
                    Automatically place the TOC before the first heading in single posts if shortcode is omitted.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={tocSettings.autoInsert}
                  onChange={(e) => setTocSettings({ ...tocSettings, autoInsert: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => handleSaveSettings('Table of Contents')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save TOC Settings</span>
              </button>
            </div>
          </div>

          {/* Right Live Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-indigo-400" />
                  Frontend TOC Preview ([gopixel_toc])
                </span>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 font-semibold">
                  Interactive
                </span>
              </div>

              {/* Styled Mock TOC Container */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div
                  className="flex items-center justify-between cursor-pointer select-none"
                  onClick={() => tocSettings.collapsible && setTocCollapsedPreview(!tocCollapsedPreview)}
                >
                  <div className="flex items-center gap-2 font-bold text-white text-sm">
                    <ListTree className="w-4 h-4 text-indigo-400" />
                    <span>{tocSettings.title}</span>
                  </div>
                  {tocSettings.collapsible && (
                    <button className="text-slate-400 hover:text-white p-1 rounded">
                      {tocCollapsedPreview ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                {!tocCollapsedPreview && (
                  <nav className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800/80">
                    <a
                      href="#heading-1"
                      onClick={(e) => { e.preventDefault(); onShowToast('Jump to: 1. Introduction to Modern SEO'); }}
                      className="block text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      1. Introduction to Modern SEO
                    </a>
                    <a
                      href="#heading-2"
                      onClick={(e) => { e.preventDefault(); onShowToast('Jump to: 2. Core Architecture and Schema'); }}
                      className="block text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      2. Core Architecture and Schema
                    </a>
                    {tocSettings.depth >= 3 && (
                      <a
                        href="#heading-2-1"
                        onClick={(e) => { e.preventDefault(); onShowToast('Jump to: 2.1 Implementing LocalBusiness JSON-LD'); }}
                        className="block pl-4 text-slate-400 hover:text-indigo-300 hover:underline"
                      >
                        2.1 Implementing LocalBusiness JSON-LD
                      </a>
                    )}
                    <a
                      href="#heading-3"
                      onClick={(e) => { e.preventDefault(); onShowToast('Jump to: 3. Smart Internal Linking Strategy'); }}
                      className="block text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      3. Smart Internal Linking Strategy
                    </a>
                  </nav>
                )}
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Notice: All headings in your post content will automatically receive URL slugs (e.g.{' '}
                <code className="text-indigo-300">#heading-1</code>) allowing Google to crawl and index deep section links directly in search results.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUTHOR BOX (E-E-A-T) */}
      {activeSubTab === 'author-box' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Settings form (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                  Author Box &amp; E-E-A-T Credentials
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Showcase verified authorship to establish Experience, Expertise, Authoritativeness, and Trustworthiness.
                </p>
              </div>

              <button
                onClick={() => copyShortcode('[gopixel_author_box]')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors cursor-pointer"
              >
                {copiedCode === '[gopixel_author_box]' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy Shortcode</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Enable Author Box Module</span>
                  <p className="text-[11px] text-slate-400">
                    Activates the <code className="text-slate-300">[gopixel_author_box]</code> shortcode and automatic post footer rendering.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={authorBox.enabled}
                  onChange={(e) => setAuthorBox({ ...authorBox, enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Author Name</label>
                  <input
                    type="text"
                    value={authorBox.authorName}
                    onChange={(e) => setAuthorBox({ ...authorBox, authorName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Professional Title / Role</label>
                  <input
                    type="text"
                    value={authorBox.authorTitle}
                    onChange={(e) => setAuthorBox({ ...authorBox, authorTitle: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Biography &amp; E-E-A-T Credentials</label>
                <textarea
                  rows={3}
                  value={authorBox.bio}
                  onChange={(e) => setAuthorBox({ ...authorBox, bio: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Avatar Image URL</label>
                  <input
                    type="url"
                    value={authorBox.avatarUrl}
                    onChange={(e) => setAuthorBox({ ...authorBox, avatarUrl: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Website URL</label>
                  <input
                    type="url"
                    value={authorBox.website}
                    onChange={(e) => setAuthorBox({ ...authorBox, website: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Twitter / X URL</label>
                  <input
                    type="url"
                    value={authorBox.twitter}
                    onChange={(e) => setAuthorBox({ ...authorBox, twitter: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">LinkedIn URL</label>
                  <input
                    type="url"
                    value={authorBox.linkedin}
                    onChange={(e) => setAuthorBox({ ...authorBox, linkedin: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">GitHub URL</label>
                  <input
                    type="url"
                    value={authorBox.github}
                    onChange={(e) => setAuthorBox({ ...authorBox, github: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Auto-Append to Single Posts</span>
                  <p className="text-[11px] text-slate-400">
                    Automatically display this author box at the end of every blog post.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={authorBox.autoAppend}
                  onChange={(e) => setAuthorBox({ ...authorBox, autoAppend: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Output Person Schema JSON-LD</span>
                  <p className="text-[11px] text-slate-400">
                    Injects Schema.org Person markup with author credentials, sameAs links, and job title into head.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={authorBox.enableSchema}
                  onChange={(e) => setAuthorBox({ ...authorBox, enableSchema: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => handleSaveSettings('Author Box')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Author Box Settings</span>
              </button>
            </div>
          </div>

          {/* Right Live Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  Frontend Author Card Preview
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-semibold">
                  E-E-A-T Verified
                </span>
              </div>

              {/* Styled Mock Author Box */}
              <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-start gap-3.5">
                  <img
                    src={authorBox.avatarUrl}
                    alt={authorBox.authorName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500 shadow-md shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-bold text-white text-sm">{authorBox.authorName}</h4>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                        Verified Author
                      </span>
                    </div>
                    <p className="text-[11px] text-indigo-300 font-medium">{authorBox.authorTitle}</p>
                    <p className="text-xs text-slate-400 leading-relaxed pt-1">{authorBox.bio}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <a
                    href={authorBox.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:underline font-semibold"
                  >
                    {authorBox.website.replace(/^https?:\/\//, '')}
                  </a>

                  <div className="flex items-center gap-2">
                    {authorBox.twitter && (
                      <a
                        href={authorBox.twitter}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-semibold transition-colors"
                      >
                        Twitter / X
                      </a>
                    )}
                    {authorBox.linkedin && (
                      <a
                        href={authorBox.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-semibold transition-colors"
                      >
                        LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {authorBox.enableSchema && (
                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>
                    Injects Schema.org <code className="font-mono text-emerald-200">Person</code> JSON-LD with verified author credentials into Google Rich Results.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SMART INTERLINKING ENGINE */}
      {activeSubTab === 'interlinking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Rules & config (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Link2 className="w-5 h-5 text-cyan-400" />
                  Smart Interlinking Engine Rules
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automatically link target keywords to relevant URLs and render related reading recommendations.
                </p>
              </div>

              <button
                onClick={() => copyShortcode('[gopixel_related_links count="3"]')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors cursor-pointer"
              >
                {copiedCode === '[gopixel_related_links count="3"]' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy Shortcode</span>
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Enable Automatic Keyword Interlinking</span>
                  <p className="text-[11px] text-slate-400">
                    Scans post content on output and converts matched keyword phrases into internal hyperlinks.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={interlinking.enabled}
                  onChange={(e) => setInterlinking({ ...interlinking, enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Max Auto-Links Per Post</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={interlinking.maxLinks}
                    onChange={(e) => setInterlinking({ ...interlinking, maxLinks: parseInt(e.target.value) || 5 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div>
                    <span className="font-semibold text-white block">Link Once Per Keyword</span>
                    <span className="text-[10px] text-slate-400">Only link first occurrence</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={interlinking.linkOnce}
                    onChange={(e) => setInterlinking({ ...interlinking, linkOnce: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Add Rule Form */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <span className="font-semibold text-white block">Add New Keyword Linking Rule</span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      placeholder="Keyword (e.g. SEO Audit)"
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="url"
                      placeholder="Target URL (e.g. https://gopixel.in/...)"
                      value={newTargetUrl}
                      onChange={(e) => setNewTargetUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      onClick={handleAddInterlinkingRule}
                      className="w-full h-full flex items-center justify-center gap-1 px-3 py-2 rounded-lg font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Rules List Table */}
              <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="p-3">Keyword</th>
                      <th className="p-3">Target URL</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {interlinking.rules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="p-3 font-semibold text-white">{rule.keyword}</td>
                        <td className="p-3 font-mono text-[11px] text-indigo-300 truncate max-w-[200px]">
                          {rule.targetUrl}
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteInterlinkingRule(rule.id)}
                            className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 transition-colors cursor-pointer"
                            title="Delete Rule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => handleSaveSettings('Smart Interlinking')}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Interlinking Rules</span>
              </button>
            </div>
          </div>

          {/* Right Live Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-cyan-400" />
                  Related Links Widget Preview ([gopixel_related_links])
                </span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30 font-semibold">
                  Live
                </span>
              </div>

              {/* Styled Mock Related Links Widget */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-cyan-400" />
                  <span>Related Guides &amp; Resources</span>
                </h4>
                <div className="space-y-2 text-xs">
                  {interlinking.rules.slice(0, 3).map((rule) => (
                    <a
                      key={rule.id}
                      href={rule.targetUrl}
                      onClick={(e) => {
                        e.preventDefault();
                        onShowToast(`Simulated navigation to: ${rule.targetUrl}`);
                      }}
                      className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between transition-all group"
                    >
                      <span className="font-medium text-slate-200 group-hover:text-cyan-300">
                        {rule.keyword} Guide
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-xs text-cyan-200 space-y-1">
                <span className="font-bold block">Internal Link Equity Distribution</span>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Smart Interlinking passes PageRank to deeper cluster articles, reducing bounce rates and dramatically improving Google indexing depth.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: GENERAL SETTINGS */}
      {activeSubTab === 'general' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">General Plugin Configuration</h3>
            <p className="text-xs text-slate-400">
              Configure how GoPixel SEO Studio interacts with WordPress URLs, permalinks, and metadata.
            </p>
          </div>

          <div className="space-y-5 text-xs text-slate-300">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <label className="font-semibold text-white block">Default Schema Type for Posts</label>
              <select
                value={defaultSchema}
                onChange={(e) => setDefaultSchema(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none"
              >
                <option value="Article">Article (Standard Blog Posts)</option>
                <option value="BlogPosting">BlogPosting (Microblogs &amp; Updates)</option>
                <option value="NewsArticle">NewsArticle (Time-sensitive Journalism)</option>
                <option value="Product">Product (WooCommerce / eCommerce)</option>
                <option value="FAQ">FAQPage (Question &amp; Answer)</option>
              </select>
              <p className="text-[11px] text-slate-400">
                Applied automatically in Gutenberg unless overridden per-post.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white block">Strip /category/ Base from Permalinks</span>
                <p className="text-[11px] text-slate-400">
                  Clean URLs by removing unnecessary /category/ prefixes (e.g., example.com/category/seo becomes example.com/seo).
                </p>
              </div>
              <input
                type="checkbox"
                checked={stripCategoryBase}
                onChange={(e) => setStripCategoryBase(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white block">Auto-generate SEO Friendly Slugs</span>
                <p className="text-[11px] text-slate-400">
                  Automatically sanitize titles into hyphenated, lowercase URL permalinks.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoSlug}
                onChange={(e) => setAutoSlug(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-white block">Noindex Empty Category and Tag Archives</span>
                <p className="text-[11px] text-slate-400">
                  Prevent search engine crawl budget waste on taxonomies with zero published posts.
                </p>
              </div>
              <input
                type="checkbox"
                checked={noindexEmptyTaxonomies}
                onChange={(e) => setNoindexEmptyTaxonomies(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              onClick={() => handleSaveSettings('General Settings')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB: AI VISIBILITY */}
      {activeSubTab === 'ai-visibility' && (
        <AiVisibilityTab
          activeModules={activeModules}
          onShowToast={onShowToast}
          onNavigateToSubTab={switchSubTab}
        />
      )}

      {/* TAB: SITE-WIDE SEO ANALYZER */}
      {activeSubTab === 'seo-analyzer' && (
        <SeoAnalyzerTab
          activeModules={activeModules}
          onShowToast={onShowToast}
          onNavigateToSubTab={switchSubTab}
        />
      )}

      {/* TAB: LINK COUNTER */}
      {activeSubTab === 'link-counter' && (
        <LinkCounterTab onShowToast={onShowToast} onNavigateToSubTab={switchSubTab} />
      )}

      {/* TAB: IMAGE SEO */}
      {activeSubTab === 'image-seo' && <ImageSeoTab onShowToast={onShowToast} />}

      {/* TAB: INSTANT INDEXING */}
      {activeSubTab === 'instant-indexing' && <InstantIndexingTab onShowToast={onShowToast} />}

      {/* TAB: NEWS SITEMAP */}
      {activeSubTab === 'news-sitemap' && <NewsSitemapTab onShowToast={onShowToast} />}

      {/* TAB: VIDEO SITEMAP */}
      {activeSubTab === 'video-sitemap' && <VideoSitemapTab onShowToast={onShowToast} />}

      {/* TAB: GOOGLE WEB STORIES */}
      {activeSubTab === 'web-stories' && <WebStoriesTab onShowToast={onShowToast} />}

      {/* TAB: PODCAST */}
      {activeSubTab === 'podcast' && <PodcastTab onShowToast={onShowToast} />}

      {/* TAB: AMP */}
      {activeSubTab === 'amp' && <AmpTab onShowToast={onShowToast} />}

      {/* TAB: BBPRESS */}
      {activeSubTab === 'bbpress' && <BbPressTab onShowToast={onShowToast} />}

      {/* TAB: BUDDYPRESS */}
      {activeSubTab === 'buddypress' && <BuddyPressTab onShowToast={onShowToast} />}

      {/* TAB: XML SITEMAP (IMAGE & VIDEO) */}
      {activeSubTab === 'sitemap' && <SitemapSettingsTab onShowToast={onShowToast} />}

      {/* TAB: 301/302 REDIRECTIONS */}
      {activeSubTab === 'redirections' && (
        <RedirectionsSettingsTab onShowToast={onShowToast} defaultSubView="redirects" />
      )}

      {/* TAB: 404 MONITOR */}
      {activeSubTab === 'monitor-404' && <Monitor404Tab onShowToast={onShowToast} />}

      {/* TAB: ANTI-SPAM SECURITY & CAPTCHA */}
      {activeSubTab === 'captcha' && <CaptchaSecurityTab onShowToast={onShowToast} />}

      {/* TAB: WEBMASTER TOOLS */}
      {activeSubTab === 'webmaster' && <WebmasterSettingsTab onShowToast={onShowToast} />}

      {/* TAB: LLMS.TXT */}
      {activeSubTab === 'llms-txt' && <LLMsTxtSettingsTab onShowToast={onShowToast} />}

      {/* TAB: FILE EDITOR (ROBOTS & HTACCESS) */}
      {activeSubTab === 'file-editor' && <FileEditorSettingsTab onShowToast={onShowToast} />}

      {/* TAB: GOOGLE ANALYTICS & SEARCH CONSOLE */}
      {activeSubTab === 'analytics' && <AnalyticsSettingsTab onShowToast={onShowToast} />}

      {/* TAB: SCHEMA TEMPLATES */}
      {activeSubTab === 'schema-templates' && <SchemaTemplatesTab onShowToast={onShowToast} />}

      {/* TAB: ACF & HEADLESS CMS */}
      {activeSubTab === 'acf-headless' && <AcfHeadlessTab onShowToast={onShowToast} />}

      {/* TAB: WOOCOMMERCE */}
      {activeSubTab === 'woocommerce' && <WooCommerceTab onShowToast={onShowToast} />}

      {/* TAB: RSS FEED OPTIMIZER */}
      {activeSubTab === 'rss-feed' && <RssFeedTab onShowToast={onShowToast} />}
    </div>
  );
};

