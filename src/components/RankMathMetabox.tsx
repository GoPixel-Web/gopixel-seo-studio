import React, { useState } from 'react';
import {
  Flame,
  FileText,
  Sparkles,
  Share2,
  Layers,
  Sliders,
  ChevronDown,
  ChevronUp,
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

interface RankMathMetaboxProps {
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

export const RankMathMetabox: React.FC<RankMathMetaboxProps> = ({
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
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'ai' | 'social' | 'schema' | 'advanced'>('general');

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-600 text-white';
    if (score >= 50) return 'bg-amber-600 text-white';
    return 'bg-rose-600 text-white';
  };

  return (
    <div className="mt-8 rounded-xl border border-slate-700/80 bg-slate-900 shadow-xl overflow-hidden text-slate-100">
      {/* WordPress Classic Meta Box Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-extrabold text-[11px]">
              GP
            </div>
            <span className="font-bold text-sm text-white">GoPixel SEO Studio</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Classic Meta Box
            </span>
          </div>

          {/* Quick Score Badge */}
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${getScoreColor(auditResult.overallScore)}`}>
            <span>{auditResult.overallScore}/100</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 hidden sm:inline">
            Focus: <strong className="text-white font-mono">{primaryKeyword}</strong>
          </span>
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand Meta Box' : 'Collapse Meta Box'}
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="flex flex-col">
          {/* Metabox Tabs Header */}
          <div className="flex items-center gap-1 px-4 pt-3 pb-2 border-b border-slate-800 bg-slate-900/60 overflow-x-auto text-xs">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>General ({auditResult.overallScore})</span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer relative ${
                activeTab === 'ai'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>Content AI</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            <button
              onClick={() => setActiveTab('social')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'social'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Social</span>
            </button>

            <button
              onClick={() => setActiveTab('schema')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'schema'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Schema</span>
            </button>

            <button
              onClick={() => setActiveTab('advanced')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === 'advanced'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Advanced</span>
            </button>
          </div>

          {/* Metabox Content Body */}
          <div className="p-4 sm:p-6 max-h-[600px] overflow-y-auto">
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
                focusKeyword={primaryKeyword}
                content={content}
                onAddKeyword={onAddKeyword}
                onInsertLink={onInsertLinkToContent}
                onApplyTitle={onApplyTitle}
                onApplyDescription={onApplyDescription}
                onAppendContent={onAppendContent}
              />
            )}

            {activeTab === 'social' && (
              <SocialPreviewTab
                social={social}
                onUpdateSocial={onUpdateSocial}
                snippet={snippet}
              />
            )}

            {activeTab === 'schema' && (
              <SchemaGeneratorTab
                schema={schema}
                onUpdateSchema={onUpdateSchema}
                snippet={snippet}
              />
            )}

            {activeTab === 'advanced' && (
              <AdvancedSettingsTab
                snippet={snippet}
                onUpdateCanonical={onUpdateCanonical}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
