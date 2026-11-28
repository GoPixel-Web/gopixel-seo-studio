import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Share2,
  Layers,
  Sliders,
  Flame,
  ChevronRight,
  HelpCircle,
  ListTree,
  UserCheck,
  MapPin,
  Link2,
} from 'lucide-react';
import {
  SeoAuditResult,
  SnippetData,
  SocialPreviewData,
  SchemaData,
  SeoCheckItem,
} from '../types/seo';
import { ScoreGauge } from './ScoreGauge';
import { GeneralTab } from './GeneralTab';
import { AiAssistantTab } from './AiAssistantTab';
import { SocialPreviewTab } from './SocialPreviewTab';
import { SchemaGeneratorTab } from './SchemaGeneratorTab';
import { AdvancedSettingsTab } from './AdvancedSettingsTab';

interface RankMathSidebarProps {
  auditResult: SeoAuditResult;
  focusKeywords: string[];
  primaryKeyword: string;
  onAddKeyword: (kw: string) => void;
  onRemoveKeyword: (kw: string) => void;
  onSetPrimaryKeyword: (kw: string) => void;
  snippet: SnippetData;
  onOpenSnippetModal: () => void;
  content: string;
  onInsertLinkToContent: (anchor: string, url: string) => void;
  onApplyTitle: (title: string) => void;
  onApplyDescription: (desc: string) => void;
  onAppendContent: (text: string) => void;
  social: SocialPreviewData;
  onUpdateSocial: (data: SocialPreviewData) => void;
  schema: SchemaData;
  onUpdateSchema: (data: SchemaData) => void;
  onUpdateCanonical: (url: string) => void;
  onFixCheckWithAi: (check: SeoCheckItem) => void;
  isFixingAiCheckId?: string | null;
}

export const RankMathSidebar: React.FC<RankMathSidebarProps> = ({
  auditResult,
  focusKeywords,
  primaryKeyword,
  onAddKeyword,
  onRemoveKeyword,
  onSetPrimaryKeyword,
  snippet,
  onOpenSnippetModal,
  content,
  onInsertLinkToContent,
  onApplyTitle,
  onApplyDescription,
  onAppendContent,
  social,
  onUpdateSocial,
  schema,
  onUpdateSchema,
  onUpdateCanonical,
  onFixCheckWithAi,
  isFixingAiCheckId,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'ai' | 'social' | 'schema' | 'advanced'>('general');

  return (
    <aside className="w-full lg:w-[460px] xl:w-[500px] shrink-0 flex flex-col bg-slate-950 border-l border-slate-800/80 h-full">
      {/* Sidebar Header with Score & Tab Bar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/60 sticky top-0 z-10 backdrop-blur">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs shadow-sm">
              GP
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                GoPixel SEO Studio
              </h2>
              <span className="text-[10px] text-slate-400">
                Gutenberg On-Page Auditor
              </span>
            </div>
          </div>

          {/* Prominent Score Gauge */}
          <ScoreGauge score={auditResult.overallScore} size="md" showLabel={true} />
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-semibold">
          <button
            onClick={() => setActiveTab('general')}
            className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeTab === 'general'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>General</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
              activeTab === 'ai'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="absolute -top-1 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>AI Assist</span>
          </button>

          <button
            onClick={() => setActiveTab('social')}
            className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeTab === 'social'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Social</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeTab === 'schema'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Schema</span>
          </button>

          <button
            onClick={() => setActiveTab('advanced')}
            className={`py-1.5 rounded-lg flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeTab === 'advanced'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Advanced</span>
          </button>
        </div>

        {/* Quick Shortcode Inserts for GoPixel Features */}
        <div className="mt-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-1.5 text-[10px] text-slate-400 font-semibold">
            <span>QUICK SHORTCODES</span>
            <span className="text-slate-500">1-click insert</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onAppendContent('\n\n[gopixel_toc]\n')}
              title="Insert Table of Contents Shortcode"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 text-[10px] text-indigo-300 font-mono transition-all text-left cursor-pointer"
            >
              <ListTree className="w-3 h-3 text-indigo-400 shrink-0" />
              <span className="truncate">[gopixel_toc]</span>
            </button>
            <button
              onClick={() => onAppendContent('\n\n[gopixel_author_box]\n')}
              title="Insert Author Box Shortcode"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 text-[10px] text-emerald-300 font-mono transition-all text-left cursor-pointer"
            >
              <UserCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">[gopixel_author_box]</span>
            </button>
            <button
              onClick={() => onAppendContent('\n\n[gopixel_local_seo show_map="true" show_hours="true"]\n')}
              title="Insert Local SEO Shortcode"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 text-[10px] text-amber-300 font-mono transition-all text-left cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">[gopixel_local_seo]</span>
            </button>
            <button
              onClick={() => onAppendContent('\n\n[gopixel_related_links count="3"]\n')}
              title="Insert Interlinking Shortcode"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-[10px] text-cyan-300 font-mono transition-all text-left cursor-pointer"
            >
              <Link2 className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">[gopixel_related_links]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Body Scrollable Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'general' && (
          <GeneralTab
            auditResult={auditResult}
            focusKeywords={focusKeywords}
            primaryKeyword={primaryKeyword}
            onAddKeyword={onAddKeyword}
            onRemoveKeyword={onRemoveKeyword}
            onSetPrimaryKeyword={onSetPrimaryKeyword}
            snippet={snippet}
            onOpenSnippetModal={onOpenSnippetModal}
            onFixCheckWithAi={onFixCheckWithAi}
            isFixingAiCheckId={isFixingAiCheckId}
          />
        )}

        {activeTab === 'ai' && (
          <AiAssistantTab
            content={content}
            focusKeyword={primaryKeyword}
            title={snippet.title}
            onAddKeyword={onAddKeyword}
            onInsertLinkToContent={onInsertLinkToContent}
            onApplyTitle={onApplyTitle}
            onApplyDescription={onApplyDescription}
            onAppendContent={onAppendContent}
          />
        )}

        {activeTab === 'social' && (
          <SocialPreviewTab
            social={social}
            onUpdateSocial={onUpdateSocial}
            postTitle={snippet.title}
            postDescription={snippet.description}
          />
        )}

        {activeTab === 'schema' && (
          <SchemaGeneratorTab
            schema={schema}
            onUpdateSchema={onUpdateSchema}
            postTitle={snippet.title}
            postDescription={snippet.description}
          />
        )}

        {activeTab === 'advanced' && (
          <AdvancedSettingsTab
            canonicalUrl={snippet.canonicalUrl}
            onUpdateCanonical={onUpdateCanonical}
            postTitle={snippet.title}
          />
        )}
      </div>
    </aside>
  );
};
