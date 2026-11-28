import React, { useState, useRef } from 'react';
import {
  Plus,
  Undo,
  Redo,
  HelpCircle,
  Eye,
  Check,
  Flame,
  Settings,
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Link as LinkIcon,
  Image as ImageIcon,
  List,
  ListOrdered,
  Quote,
  Code,
  Table,
  Sparkles,
  Layers,
  Layout,
  SlidersHorizontal,
  ChevronDown,
  Monitor,
  Tablet,
  Smartphone,
  Info,
} from 'lucide-react';
import {
  SnippetData,
  SocialPreviewData,
  SchemaData,
  SeoAuditResult,
  SeoCheckItem,
} from '../types/seo';
import { RankMathSidebar } from './RankMathSidebar';
import { RankMathMetabox } from './RankMathMetabox';

interface WordPressGutenbergEditorProps {
  content: string;
  onChangeContent: (content: string) => void;
  snippet: SnippetData;
  onChangeSnippet: (snippet: SnippetData) => void;
  focusKeywords: string[];
  primaryKeyword: string;
  onAddKeyword: (kw: string) => void;
  onRemoveKeyword: (kw: string) => void;
  onSetPrimaryKeyword: (kw: string) => void;
  auditResult: SeoAuditResult;
  onOpenSnippetModal: () => void;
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
  isRankMathSidebarOpen: boolean;
  onToggleRankMathSidebar: () => void;
  onShowToast: (msg: string) => void;
}

export const WordPressGutenbergEditor: React.FC<WordPressGutenbergEditorProps> = ({
  content,
  onChangeContent,
  snippet,
  onChangeSnippet,
  focusKeywords,
  primaryKeyword,
  onAddKeyword,
  onRemoveKeyword,
  onSetPrimaryKeyword,
  auditResult,
  onOpenSnippetModal,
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
  isRankMathSidebarOpen,
  onToggleRankMathSidebar,
  onShowToast,
}) => {
  // Gutenberg view states
  const [editorMode, setEditorMode] = useState<'edit' | 'preview' | 'split'>('edit');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('draft');
  const [showDocDetails, setShowDocDetails] = useState(false);
  const [showBlockInserter, setShowBlockInserter] = useState(false);
  const [highlightKeyword, setHighlightKeyword] = useState(true);
  const [displayMode, setDisplayMode] = useState<'sidebar' | 'metabox' | 'both'>('sidebar');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Formatting helper
  const insertFormatting = (before: string, after: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end) || defaultText;
    const replacement = `${before}${selectedText}${after}`;

    const newContent = content.substring(0, start) + replacement + content.substring(end);
    onChangeContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 10);
  };

  const handlePublish = () => {
    if (postStatus === 'draft') {
      setPostStatus('published');
      onShowToast('Post published successfully in WordPress!');
    } else {
      onShowToast('Post updated successfully!');
    }
  };

  const getScoreColorBadge = (s: number) => {
    if (s >= 80) return 'bg-emerald-500 text-slate-950 font-bold';
    if (s >= 50) return 'bg-amber-500 text-slate-950 font-bold';
    return 'bg-rose-500 text-white font-bold';
  };

  // Word & block statistics
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;
  const paragraphCount = content.split('\n\n').filter(p => p.trim()).length;
  const headingsCount = (content.match(/^#{1,6}\s+/gm) || []).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 min-w-0 overflow-hidden select-auto">
      {/* 1. AUTHENTIC WORDPRESS GUTENBERG TOP TOOLBAR */}
      <div className="h-14 bg-[#1e1e1e] border-b border-black/40 text-slate-200 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-20 select-none">
        {/* Left: Block Inserter [+] & Undo/Redo & Details */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Blue Gutenberg Block Inserter Button */}
          <div className="relative">
            <button
              onClick={() => setShowBlockInserter(!showBlockInserter)}
              className="w-8 h-8 rounded bg-[#2271b1] hover:bg-[#135e96] text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
              title="Add Block (Paragraph, Heading, Image, etc.)"
            >
              <Plus className="w-5 h-5" />
            </button>

            {/* Block Inserter Popup */}
            {showBlockInserter && (
              <div className="absolute left-0 top-10 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 text-xs space-y-2">
                <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">
                  Add Gutenberg Block
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      insertFormatting('\n\n', '', 'New paragraph text here...');
                      setShowBlockInserter(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <span className="text-xs font-serif font-bold">¶</span>
                    <span>Paragraph</span>
                  </button>
                  <button
                    onClick={() => {
                      insertFormatting('## ', '', 'New H2 Heading');
                      setShowBlockInserter(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <Heading2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Heading</span>
                  </button>
                  <button
                    onClick={() => {
                      insertFormatting('![Image Description](', ')', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800');
                      setShowBlockInserter(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Image</span>
                  </button>
                  <button
                    onClick={() => {
                      insertFormatting('> ', '', 'Inspiring blockquote text');
                      setShowBlockInserter(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <Quote className="w-3.5 h-3.5 text-amber-400" />
                    <span>Quote</span>
                  </button>
                  <button
                    onClick={() => {
                      insertFormatting('- ', '', 'List item one\n- List item two');
                      setShowBlockInserter(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <List className="w-3.5 h-3.5 text-blue-400" />
                    <span>List</span>
                  </button>
                  <button
                    onClick={() => {
                      const tocSnippet = `\n\n## Table of Contents\n- [Executive Overview](#executive-overview)\n- [Key Concepts](#key-concepts)\n- [Step-by-Step Implementation](#step-by-step-implementation)\n- [Summary and Checklist](#summary-and-checklist)\n\n`;
                      onChangeContent(content + tocSnippet);
                      setShowBlockInserter(false);
                      onShowToast('Added Table of Contents block!');
                    }}
                    className="flex items-center gap-2 p-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5 text-teal-400" />
                    <span>Table of Contents</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-0.5 text-slate-400">
            <button className="p-1.5 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Undo">
              <Undo className="w-4 h-4" />
            </button>
            <button className="p-1.5 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Redo">
              <Redo className="w-4 h-4" />
            </button>
          </div>

          {/* Document Outline & Details */}
          <div className="relative">
            <button
              onClick={() => setShowDocDetails(!showDocDetails)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors flex items-center gap-1"
              title="Details (Word count, characters, headings)"
            >
              <Info className="w-4 h-4" />
            </button>

            {showDocDetails && (
              <div className="absolute left-0 top-10 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 text-xs space-y-2">
                <span className="font-bold text-white block">Document Statistics</span>
                <div className="space-y-1.5 text-slate-300 text-[11px]">
                  <div className="flex justify-between">
                    <span>Words:</span>
                    <strong className="text-white font-mono">{wordCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Characters:</span>
                    <strong className="text-white font-mono">{charCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Headings:</span>
                    <strong className="text-white font-mono">{headingsCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Paragraphs:</span>
                    <strong className="text-white font-mono">{paragraphCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Est. Reading Time:</span>
                    <strong className="text-emerald-400 font-mono">~{readingTime} min</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Save draft status */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{postStatus === 'published' ? 'Published' : 'Saved'}</span>
        </div>

        {/* Right: Preview, Publish, and 🔥 RANK MATH GUTENBERG BUTTON */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Device Preview Switcher */}
          <div className="hidden lg:flex items-center bg-black/40 rounded-lg p-0.5 border border-slate-700/60">
            <button
              onClick={() => setPreviewDevice('desktop')}
              className={`p-1.5 rounded transition-colors ${previewDevice === 'desktop' ? 'bg-[#2271b1] text-white' : 'text-slate-400 hover:text-white'}`}
              title="Desktop Preview"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPreviewDevice('tablet')}
              className={`p-1.5 rounded transition-colors ${previewDevice === 'tablet' ? 'bg-[#2271b1] text-white' : 'text-slate-400 hover:text-white'}`}
              title="Tablet Preview"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPreviewDevice('mobile')}
              className={`p-1.5 rounded transition-colors ${previewDevice === 'mobile' ? 'bg-[#2271b1] text-white' : 'text-slate-400 hover:text-white'}`}
              title="Mobile Preview"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* WordPress Publish / Update Button */}
          <button
            onClick={handlePublish}
            className={`px-3 sm:px-4 py-1.5 rounded text-xs font-bold transition-all shadow-sm cursor-pointer ${
              postStatus === 'published'
                ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                : 'bg-[#2271b1] hover:bg-[#135e96] text-white'
            }`}
          >
            {postStatus === 'published' ? 'Update' : 'Publish...'}
          </button>

          {/* 🔥 OFFICIAL GOPIXEL SEO GUTENBERG HEADER BUTTON */}
          <button
            onClick={onToggleRankMathSidebar}
            title="Toggle GoPixel SEO Studio Sidebar"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              isRankMathSidebarOpen
                ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/90 border-slate-700 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Flame className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-xs tracking-tight hidden sm:inline">GoPixel SEO</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-black leading-tight ${getScoreColorBadge(auditResult.overallScore)}`}>
              {auditResult.overallScore}/100
            </span>
          </button>

          {/* View Mode Toggle: Sidebar vs Classic Metabox */}
          <div className="hidden xl:flex items-center bg-black/40 rounded-lg p-0.5 border border-slate-700/60 text-[10px] font-semibold text-slate-400">
            <button
              onClick={() => setDisplayMode('sidebar')}
              className={`px-2 py-1 rounded transition-colors ${displayMode === 'sidebar' ? 'bg-slate-800 text-white font-bold' : 'hover:text-white'}`}
              title="Gutenberg Sidebar mode"
            >
              Sidebar
            </button>
            <button
              onClick={() => setDisplayMode('metabox')}
              className={`px-2 py-1 rounded transition-colors ${displayMode === 'metabox' ? 'bg-slate-800 text-white font-bold' : 'hover:text-white'}`}
              title="Classic Meta Box mode"
            >
              Metabox
            </button>
            <button
              onClick={() => setDisplayMode('both')}
              className={`px-2 py-1 rounded transition-colors ${displayMode === 'both' ? 'bg-slate-800 text-white font-bold' : 'hover:text-white'}`}
              title="Both Sidebar and Metabox"
            >
              Both
            </button>
          </div>
        </div>
      </div>

      {/* 2. GUTENBERG CONTENT WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Post Document Canvas */}
        <div className={`flex-1 flex flex-col h-full overflow-y-auto bg-slate-950 transition-all ${
          previewDevice === 'tablet' ? 'max-w-2xl mx-auto border-x border-slate-800' :
          previewDevice === 'mobile' ? 'max-w-md mx-auto border-x border-slate-800' : ''
        }`}>
          {/* Post Title Area */}
          <div className="p-6 sm:p-8 border-b border-slate-800/60 bg-slate-900/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Post Title
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span className={`font-mono text-[11px] ${
                  snippet.title.length >= 40 && snippet.title.length <= 60 ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  {snippet.title.length} / 60 chars
                </span>
                <button
                  type="button"
                  onClick={onOpenSnippetModal}
                  className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold cursor-pointer underline underline-offset-2"
                >
                  Edit SERP Snippet
                </button>
              </div>
            </div>

            <input
              type="text"
              value={snippet.title}
              onChange={(e) => onChangeSnippet({ ...snippet, title: e.target.value })}
              placeholder="Add title..."
              className="w-full text-2xl sm:text-3xl font-extrabold text-white bg-transparent border-none outline-none placeholder-slate-600 focus:ring-0"
            />

            {/* WordPress Permalink */}
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
              <span className="text-slate-500">Permalink:</span>
              <span className="font-mono text-indigo-400/90 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 truncate max-w-md">
                https://mysite.com/{snippet.slug || 'post-slug'}
              </span>
            </div>
          </div>

          {/* Quick Block Toolbar */}
          <div className="p-2 sm:px-6 border-b border-slate-800/80 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center flex-wrap gap-1 text-slate-400">
              <button
                type="button"
                onClick={() => insertFormatting('# ', '', 'Main Heading')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Heading 1 (#)"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('## ', '', 'Subheading 2')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Heading 2 (##)"
              >
                <Heading2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('### ', '', 'Subheading 3')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Heading 3 (###)"
              >
                <Heading3 className="w-4 h-4" />
              </button>

              <div className="w-px h-4 bg-slate-800 mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting('**', '**', 'bold text')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('*', '*', 'italic text')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('[', '](https://example.com)', 'anchor text')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Insert Link"
              >
                <LinkIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('![alt text](', ')', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Insert Image"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <div className="w-px h-4 bg-slate-800 mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting('- ', '', 'List item')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('1. ', '', 'Numbered item')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('> ', '', 'Quoted thought')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('```\n', '\n```', '// code snippet')}
                className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
                title="Code Block"
              >
                <Code className="w-4 h-4" />
              </button>
            </div>

            {/* Highlight focus keyword checkbox & view mode */}
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-200 select-none">
                <input
                  type="checkbox"
                  checked={highlightKeyword}
                  onChange={(e) => setHighlightKeyword(e.target.checked)}
                  className="w-3.5 h-3.5 rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0 cursor-pointer"
                />
                <span className="text-[11px]">Highlight Keyword</span>
              </label>

              <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditorMode('edit')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    editorMode === 'edit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('split')}
                  className={`hidden sm:inline-block px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    editorMode === 'split' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Split
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    editorMode === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>
          </div>

          {/* Editor Body Text Area / Preview */}
          <div className="flex-1 p-6 sm:p-8 flex gap-6 min-h-[350px]">
            {(editorMode === 'edit' || editorMode === 'split') && (
              <div className="flex-1 flex flex-col min-h-0">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => onChangeContent(e.target.value)}
                  placeholder="Start writing your WordPress post in Gutenberg blocks or Markdown..."
                  className="w-full flex-1 bg-transparent border-none outline-none resize-none text-slate-200 font-mono text-sm leading-relaxed placeholder-slate-600 focus:ring-0 p-0"
                  style={{ minHeight: '380px' }}
                />
              </div>
            )}

            {(editorMode === 'preview' || editorMode === 'split') && (
              <div className="flex-1 overflow-y-auto pr-2 border-l border-slate-800/80 pl-6 prose prose-invert max-w-none text-sm leading-relaxed text-slate-300">
                {content.split('\n').map((line, idx) => {
                  if (line.startsWith('# ')) {
                    return <h1 key={idx} className="text-2xl font-bold text-white mt-4 mb-2">{line.replace('# ', '')}</h1>;
                  }
                  if (line.startsWith('## ')) {
                    return <h2 key={idx} className="text-xl font-bold text-indigo-300 mt-4 mb-1.5">{line.replace('## ', '')}</h2>;
                  }
                  if (line.startsWith('### ')) {
                    return <h3 key={idx} className="text-base font-bold text-teal-300 mt-3 mb-1">{line.replace('### ', '')}</h3>;
                  }
                  if (!line.trim()) return <div key={idx} className="h-2" />;

                  // Highlight keyword if requested
                  if (highlightKeyword && primaryKeyword) {
                    const regex = new RegExp(`(${primaryKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
                    const parts = line.split(regex);
                    return (
                      <p key={idx} className="my-1 text-slate-300 leading-relaxed">
                        {parts.map((p, i) =>
                          p.toLowerCase() === primaryKeyword.toLowerCase() ? (
                            <mark key={i} className="bg-amber-400/25 text-amber-300 px-1 py-0.5 rounded font-semibold border border-amber-500/30">
                              {p}
                            </mark>
                          ) : p
                        )}
                      </p>
                    );
                  }
                  return <p key={idx} className="my-1 text-slate-300 leading-relaxed">{line}</p>;
                })}
              </div>
            )}
          </div>

          {/* 3. OPTIONAL WORDPRESS CLASSIC META BOX BELOW THE POST */}
          {(displayMode === 'metabox' || displayMode === 'both') && (
            <div className="px-6 pb-8">
              <RankMathMetabox
                auditResult={auditResult}
                focusKeywords={focusKeywords}
                primaryKeyword={primaryKeyword}
                onAddKeyword={onAddKeyword}
                onRemoveKeyword={onRemoveKeyword}
                onSetPrimaryKeyword={onSetPrimaryKeyword}
                snippet={snippet}
                onOpenSnippetModal={onOpenSnippetModal}
                content={content}
                onInsertLinkToContent={onInsertLinkToContent}
                onApplyTitle={onApplyTitle}
                onApplyDescription={onApplyDescription}
                onAppendContent={onAppendContent}
                social={social}
                onUpdateSocial={onUpdateSocial}
                schema={schema}
                onUpdateSchema={onUpdateSchema}
                onUpdateCanonical={onUpdateCanonical}
                onFixCheckWithAi={onFixCheckWithAi}
                isFixingAiCheckId={isFixingAiCheckId}
              />
            </div>
          )}
        </div>

        {/* 4. OFFICIAL RANK MATH GUTENBERG SIDEBAR (RIGHT PANEL) */}
        {(displayMode === 'sidebar' || displayMode === 'both') && isRankMathSidebarOpen && (
          <div className="hidden lg:block h-full z-10">
            <RankMathSidebar
              auditResult={auditResult}
              focusKeywords={focusKeywords}
              primaryKeyword={primaryKeyword}
              onAddKeyword={onAddKeyword}
              onRemoveKeyword={onRemoveKeyword}
              onSetPrimaryKeyword={onSetPrimaryKeyword}
              snippet={snippet}
              onOpenSnippetModal={onOpenSnippetModal}
              content={content}
              onInsertLinkToContent={onInsertLinkToContent}
              onApplyTitle={onApplyTitle}
              onApplyDescription={onApplyDescription}
              onAppendContent={onAppendContent}
              social={social}
              onUpdateSocial={onUpdateSocial}
              schema={schema}
              onUpdateSchema={onUpdateSchema}
              onUpdateCanonical={onUpdateCanonical}
              onFixCheckWithAi={onFixCheckWithAi}
              isFixingAiCheckId={isFixingAiCheckId}
            />
          </div>
        )}
      </div>
    </div>
  );
};
