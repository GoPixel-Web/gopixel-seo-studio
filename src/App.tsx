import React, { useState, useMemo, useEffect } from 'react';
import { WordPressAdminShell } from './components/WordPressAdminShell';
import { WordPressGutenbergEditor } from './components/WordPressGutenbergEditor';
import { WordPressRankMathSettings } from './components/WordPressRankMathSettings';
import { WordPressPluginDownloadModal } from './components/WordPressPluginDownloadModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { SnippetPreviewModal } from './components/SnippetPreviewModal';
import { ClientReportModal } from './components/ClientReportModal';
import { SAMPLE_PRESETS } from './utils/sampleData';
import { analyzeContent } from './utils/seoAnalyzer';
import { MODULE_REGISTRY, getDefaultActiveModules } from './utils/moduleRegistry';
import { SnippetData, SocialPreviewData, SchemaData, SeoCheckItem } from './types/seo';
import { Check } from 'lucide-react';

const ACTIVE_MODULES_STORAGE_KEY = 'gopixel_active_modules_v5';

export default function App() {
  // Preset selection
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SAMPLE_PRESETS[0].id);

  // Content state
  const initialPreset = SAMPLE_PRESETS[0];
  const [content, setContent] = useState<string>(initialPreset.content);
  const [focusKeywords, setFocusKeywords] = useState<string[]>([
    initialPreset.focusKeyword,
    ...initialPreset.secondaryKeywords,
  ]);
  const [primaryKeyword, setPrimaryKeyword] = useState<string>(initialPreset.focusKeyword);
  const [snippet, setSnippet] = useState<SnippetData>(initialPreset.snippet);
  const [social, setSocial] = useState<SocialPreviewData>(initialPreset.social);
  const [schema, setSchema] = useState<SchemaData>(initialPreset.schema);

  // Dynamic Toggleable Modules State (synced between WP Admin sidebar & Settings tabs)
  const [activeModules, setActiveModules] = useState<Record<string, boolean>>(() => {
    const defaults = getDefaultActiveModules();
    try {
      const saved = localStorage.getItem(ACTIVE_MODULES_STORAGE_KEY);
      if (saved) {
        return { ...defaults, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return defaults;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_MODULES_STORAGE_KEY, JSON.stringify(activeModules));
    } catch {
      // ignore storage errors
    }
  }, [activeModules]);

  // WordPress environment views: 'editor' (Gutenberg) | 'modules' (WP Admin Dashboard) | 'dashboard' (SEO Analytics)
  const [activeView, setActiveView] = useState<'editor' | 'modules' | 'dashboard'>('editor');
  const [settingsSubTab, setSettingsSubTab] = useState<string>('modules');
  const [isRankMathSidebarOpen, setIsRankMathSidebarOpen] = useState(true);
  const [isDownloadPluginOpen, setIsDownloadPluginOpen] = useState(false);
  const [isSnippetModalOpen, setIsSnippetModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [fixingCheckId, setFixingCheckId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasGeminiKey, setHasGeminiKey] = useState(false);

  // Check health on startup
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.hasGeminiKey) setHasGeminiKey(true);
      })
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleToggleModule = (id: string) => {
    const mod = MODULE_REGISTRY.find((m) => m.id === id);
    const nextState = !activeModules[id];
    setActiveModules((prev) => ({ ...prev, [id]: nextState }));
    if (mod) {
      if (!nextState && settingsSubTab === mod.subTab) {
        setSettingsSubTab('modules');
      }
      showToast(`${mod.title} ${nextState ? 'activated' : 'deactivated'}.`);
    }
  };

  const handleEnableAllModules = () => {
    const all: Record<string, boolean> = {};
    for (const m of MODULE_REGISTRY) all[m.id] = true;
    setActiveModules(all);
    showToast(`All ${MODULE_REGISTRY.length} modules activated.`);
  };

  const handleDisableAllModules = () => {
    const none: Record<string, boolean> = {};
    for (const m of MODULE_REGISTRY) none[m.id] = false;
    setActiveModules(none);
    setSettingsSubTab('modules');
    showToast('All modules deactivated.');
  };

  const handleResetRecommendedModules = () => {
    setActiveModules(getDefaultActiveModules());
    showToast('Restored recommended module configuration.');
  };

  // Load Preset
  const handleSelectPreset = (presetId: string) => {
    const preset = SAMPLE_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    setContent(preset.content);
    setPrimaryKeyword(preset.focusKeyword);
    setFocusKeywords([preset.focusKeyword, ...preset.secondaryKeywords]);
    setSnippet(preset.snippet);
    setSocial(preset.social);
    setSchema(preset.schema);
    showToast(`Loaded sample post: "${preset.name}"`);
  };

  // Real-time SEO Analysis engine
  const auditResult = useMemo(() => {
    return analyzeContent(content, primaryKeyword, snippet);
  }, [content, snippet, primaryKeyword]);

  // Focus Keyword handlers
  const handleAddKeyword = (kw: string) => {
    if (!kw || focusKeywords.map(k => k.toLowerCase()).includes(kw.toLowerCase())) return;
    setFocusKeywords(prev => [...prev, kw]);
    showToast(`Added focus keyword: "${kw}"`);
  };

  const handleRemoveKeyword = (kw: string) => {
    if (focusKeywords.length <= 1) {
      showToast('You must have at least one focus keyword.');
      return;
    }
    setFocusKeywords(prev => prev.filter(k => k !== kw));
    if (primaryKeyword.toLowerCase() === kw.toLowerCase()) {
      const remaining = focusKeywords.filter(k => k !== kw);
      if (remaining.length > 0) {
        setPrimaryKeyword(remaining[0]);
      }
    }
  };

  const handleSetPrimaryKeyword = (kw: string) => {
    setPrimaryKeyword(kw);
    showToast(`"${kw}" is now the primary focus keyword.`);
  };

  // Content Insertion Handlers
  const handleInsertLinkToContent = (anchor: string, url: string) => {
    const linkMarkdown = `[${anchor}](${url})`;
    const escapedAnchor = anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<!\\[)\\b${escapedAnchor}\\b(?!\\])`, 'i');

    if (regex.test(content)) {
      const updated = content.replace(regex, linkMarkdown);
      setContent(updated);
      showToast(`Linked "${anchor}" internally!`);
    } else {
      setContent(prev => `${prev}\n\nRelated reading: ${linkMarkdown}`);
      showToast(`Appended link to "${anchor}"!`);
    }
  };

  const handleApplyTitle = (newTitle: string) => {
    setSnippet(prev => ({ ...prev, title: newTitle }));
    setSocial(prev => ({ ...prev, ogTitle: newTitle, twitterTitle: newTitle }));
    setSchema(prev => ({ ...prev, headline: newTitle }));
    showToast('Updated title across SEO snippet, Social, and Schema!');
  };

  const handleApplyDescription = (newDesc: string) => {
    setSnippet(prev => ({ ...prev, description: newDesc }));
    setSocial(prev => ({ ...prev, ogDescription: newDesc, twitterDescription: newDesc }));
    setSchema(prev => ({ ...prev, description: newDesc }));
    showToast('Updated meta description!');
  };

  const handleAppendContent = (text: string) => {
    setContent(prev => prev + text);
    showToast('Content updated with AI generated section.');
  };

  // AI 1-Click Fix Trigger
  const handleFixCheckWithAi = async (check: SeoCheckItem) => {
    setFixingCheckId(check.id);
    try {
      if (check.id.startsWith('title_') || check.id === 'basic_kw_in_title') {
        const res = await fetch('/api/ai/optimize-metadata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            focusKeyword: primaryKeyword,
            currentTitle: snippet.title,
            content,
          }),
        });
        const data = await res.json();
        if (data.titles && data.titles.length > 0) {
          handleApplyTitle(data.titles[0]);
          showToast(`AI fixed: ${check.title}`);
        }
      } else if (check.id === 'basic_kw_in_meta') {
        const res = await fetch('/api/ai/optimize-metadata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            focusKeyword: primaryKeyword,
            currentTitle: snippet.title,
            content,
          }),
        });
        const data = await res.json();
        if (data.descriptions && data.descriptions.length > 0) {
          handleApplyDescription(data.descriptions[0]);
          showToast(`AI fixed: ${check.title}`);
        }
      } else if (check.id === 'basic_kw_in_intro') {
        const introAddition = `\n\nWhen exploring **${primaryKeyword}**, modern digital creators need reliable, high-speed strategies to maintain search engine visibility and user engagement.\n\n`;
        const firstHeadingIdx = content.indexOf('\n');
        if (firstHeadingIdx !== -1) {
          const updated = content.slice(0, firstHeadingIdx) + introAddition + content.slice(firstHeadingIdx);
          setContent(updated);
        } else {
          setContent(introAddition + content);
        }
        showToast(`AI injected "${primaryKeyword}" into introductory paragraph!`);
      } else if (check.id === 'additional_kw_in_subheadings') {
        const newHeading = `\n\n## Actionable Implementation for ${primaryKeyword}\nTo maximize results, ensure your technical architecture and structured data align seamlessly.\n`;
        setContent(prev => prev + newHeading);
        showToast(`AI added H2 subheading featuring "${primaryKeyword}"!`);
      } else if (check.id === 'additional_has_toc') {
        const toc = `\n\n## Table of Contents\n- [Executive Overview](#executive-overview)\n- [Core Principles](#core-principles)\n- [Practical Applications](#practical-applications)\n- [Summary Checklist](#summary-checklist)\n\n`;
        setContent(prev => toc + prev);
        showToast('Inserted Table of Contents!');
      } else {
        const res = await fetch('/api/ai/content-improvements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            focusKeyword: primaryKeyword,
            targetIssue: check.description,
            content,
          }),
        });
        const data = await res.json();
        if (data.revisedSnippet) {
          setContent(prev => prev + `\n\n${data.revisedSnippet}\n`);
          showToast(`AI addressed: ${check.title}`);
        }
      }
    } catch (err) {
      console.error('AI Fix error:', err);
      showToast('AI fix failed. Please try again.');
    } finally {
      setFixingCheckId(null);
    }
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-2xl animate-in slide-in-from-bottom-3 duration-200 border border-indigo-400/30">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* WordPress Admin Shell (Top WP Admin Bar & Collapsible WP Sidebar Menu) */}
      <WordPressAdminShell
        score={auditResult.overallScore}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenReport={() => setIsReportModalOpen(true)}
        onOpenDownloadPlugin={() => setIsDownloadPluginOpen(true)}
        selectedPresetId={selectedPresetId}
        onSelectPreset={handleSelectPreset}
        isRankMathSidebarOpen={isRankMathSidebarOpen}
        onToggleRankMathSidebar={() => setIsRankMathSidebarOpen(!isRankMathSidebarOpen)}
        onNavigateToSubTab={(subTab) => setSettingsSubTab(subTab)}
        activeModules={activeModules}
        activeSettingsSubTab={settingsSubTab}
      >
        {/* VIEW 1: WordPress Gutenberg Post Editor with Rank Math Plugin Integration */}
        {activeView === 'editor' && (
          <WordPressGutenbergEditor
            content={content}
            onChangeContent={setContent}
            snippet={snippet}
            onChangeSnippet={setSnippet}
            focusKeywords={focusKeywords}
            primaryKeyword={primaryKeyword}
            onAddKeyword={handleAddKeyword}
            onRemoveKeyword={handleRemoveKeyword}
            onSetPrimaryKeyword={handleSetPrimaryKeyword}
            auditResult={auditResult}
            onOpenSnippetModal={() => setIsSnippetModalOpen(true)}
            onInsertLinkToContent={handleInsertLinkToContent}
            onApplyTitle={handleApplyTitle}
            onApplyDescription={handleApplyDescription}
            onAppendContent={handleAppendContent}
            social={social}
            onUpdateSocial={setSocial}
            schema={schema}
            onUpdateSchema={setSchema}
            onUpdateCanonical={url => setSnippet(prev => ({ ...prev, canonicalUrl: url }))}
            onFixCheckWithAi={handleFixCheckWithAi}
            isFixingAiCheckId={fixingCheckId}
            isRankMathSidebarOpen={isRankMathSidebarOpen}
            onToggleRankMathSidebar={() => setIsRankMathSidebarOpen(!isRankMathSidebarOpen)}
            onShowToast={showToast}
          />
        )}

        {/* VIEW 2: WordPress GoPixel SEO Studio Plugin Dashboard & Module Settings */}
        {activeView === 'modules' && (
          <div className="flex-1 overflow-y-auto w-full bg-slate-950">
            <WordPressRankMathSettings
              onOpenDownloadModal={() => setIsDownloadPluginOpen(true)}
              onShowToast={showToast}
              hasGeminiKey={hasGeminiKey}
              initialSubTab={settingsSubTab}
              onSubTabChange={setSettingsSubTab}
              activeModules={activeModules}
              onToggleModule={handleToggleModule}
              onEnableAllModules={handleEnableAllModules}
              onDisableAllModules={handleDisableAllModules}
              onResetRecommendedModules={handleResetRecommendedModules}
            />
          </div>
        )}

        {/* VIEW 3: WordPress SEO Analytics Dashboard */}
        {activeView === 'dashboard' && (
          <div className="flex-1 overflow-y-auto w-full bg-slate-950">
            <AnalyticsDashboard
              auditResult={auditResult}
              snippet={snippet}
              focusKeywords={focusKeywords}
              primaryKeyword={primaryKeyword}
              onOpenReport={() => setIsReportModalOpen(true)}
              onSwitchToEditor={() => setActiveView('editor')}
              onFixCheckWithAi={handleFixCheckWithAi}
            />
          </div>
        )}
      </WordPressAdminShell>

      {/* WordPress Plugin Downloader & Code Packager Modal */}
      <WordPressPluginDownloadModal
        isOpen={isDownloadPluginOpen}
        onClose={() => setIsDownloadPluginOpen(false)}
        onShowToast={showToast}
      />

      {/* Snippet Preview Modal */}
      <SnippetPreviewModal
        isOpen={isSnippetModalOpen}
        onClose={() => setIsSnippetModalOpen(false)}
        snippet={snippet}
        onSave={updated => {
          setSnippet(updated);
          showToast('Updated SERP snippet settings.');
        }}
        focusKeyword={primaryKeyword}
        content={content}
      />

      {/* Client SEO Performance Report Modal */}
      <ClientReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        auditResult={auditResult}
        snippet={snippet}
        focusKeywords={focusKeywords}
        primaryKeyword={primaryKeyword}
      />
    </div>
  );
}
