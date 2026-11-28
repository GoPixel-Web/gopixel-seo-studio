import React, { useState, useRef } from 'react';
import {
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Link,
  Image,
  List,
  ListOrdered,
  Quote,
  Code,
  Table,
  Eye,
  Edit3,
  Sparkles,
  BookOpen,
  Clock,
  Type,
  FileCheck2,
} from 'lucide-react';
import { SnippetData, SeoAuditResult } from '../types/seo';

interface ContentEditorProps {
  content: string;
  onChangeContent: (content: string) => void;
  snippet: SnippetData;
  onChangeSnippet: (snippet: SnippetData) => void;
  focusKeyword: string;
  auditResult: SeoAuditResult;
  onOpenSnippetModal: () => void;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  content,
  onChangeContent,
  snippet,
  onChangeSnippet,
  focusKeyword,
  auditResult,
  onOpenSnippetModal,
}) => {
  const [activeMode, setActiveMode] = useState<'edit' | 'preview' | 'split'>('edit');
  const [highlightKeyword, setHighlightKeyword] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Helper to insert markdown tags at cursor position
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

  const insertToc = () => {
    const tocSnippet = `\n\n## Table of Contents\n- [Introduction](#introduction)\n- [Key Concepts & Strategies](#key-concepts--strategies)\n- [Actionable Implementation](#actionable-implementation)\n- [Summary and Checklist](#summary-and-checklist)\n\n`;
    onChangeContent(content + tocSnippet);
  };

  // Render highlighted preview
  const renderHighlightedContent = () => {
    if (!content) {
      return <p className="text-slate-500 italic">No content written yet...</p>;
    }

    const lines = content.split('\n');
    return lines.map((line, lineIdx) => {
      // Headings
      if (line.startsWith('# ')) {
        return (
          <h1 key={lineIdx} className="text-2xl font-bold text-white mt-4 mb-2 pb-1 border-b border-slate-800">
            {line.replace('# ', '')}
          </h1>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={lineIdx} className="text-xl font-bold text-slate-100 mt-4 mb-1.5 text-indigo-300">
            {line.replace('## ', '')}
          </h2>
        );
      }
      if (line.startsWith('### ')) {
        return (
          <h3 key={lineIdx} className="text-base font-bold text-slate-200 mt-3 mb-1 text-teal-300">
            {line.replace('### ', '')}
          </h3>
        );
      }

      // Empty lines
      if (line.trim() === '') {
        return <div key={lineIdx} className="h-3" />;
      }

      // Highlight focus keyword if enabled
      if (highlightKeyword && focusKeyword && focusKeyword.trim()) {
        const regex = new RegExp(`(${focusKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const parts = line.split(regex);
        return (
          <p key={lineIdx} className="text-sm text-slate-300 leading-relaxed my-1">
            {parts.map((part, i) =>
              part.toLowerCase() === focusKeyword.toLowerCase() ? (
                <mark key={i} className="bg-amber-400/25 text-amber-300 px-1 py-0.5 rounded font-semibold border border-amber-500/30">
                  {part}
                </mark>
              ) : (
                part
              )
            )}
          </p>
        );
      }

      return (
        <p key={lineIdx} className="text-sm text-slate-300 leading-relaxed my-1">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 min-w-0 overflow-hidden">
      {/* Top Document Header */}
      <div className="p-4 sm:p-6 border-b border-slate-800/80 bg-slate-900/40">
        {/* Post SEO Title Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Post Title (H1)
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
            className="w-full text-xl sm:text-2xl font-bold text-white bg-transparent border-none outline-none placeholder-slate-600 focus:ring-0"
          />

          {/* Permalink Badge */}
          <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
            <span className="text-slate-500">Permalink:</span>
            <span className="font-mono text-indigo-400/90 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 truncate max-w-md">
              https://example.com/blog/{snippet.slug}
            </span>
          </div>
        </div>
      </div>

      {/* Editor Formatting Toolbar */}
      <div className="p-2 sm:px-4 border-b border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-2 text-xs">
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
            <Link className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('![alt text](', ')', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800')}
            className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
            title="Insert Image"
          >
            <Image className="w-4 h-4" />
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
            onClick={() => insertFormatting('> ', '', 'Quote block')}
            className="p-1.5 hover:bg-slate-800 rounded hover:text-slate-200 transition-colors"
            title="Quote"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={insertToc}
            className="flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium text-[11px] transition-colors cursor-pointer"
            title="Insert Table of Contents"
          >
            <Table className="w-3.5 h-3.5 text-indigo-400" />
            <span>+ Table of Contents</span>
          </button>
        </div>

        {/* View Mode Controls */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highlightKeyword}
              onChange={(e) => setHighlightKeyword(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <span>Highlight Keyword</span>
          </label>

          <div className="flex items-center p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px]">
            <button
              onClick={() => setActiveMode('edit')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                activeMode === 'edit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Write
            </button>
            <button
              onClick={() => setActiveMode('split')}
              className={`px-2.5 py-1 rounded-md font-medium hidden md:block transition-all ${
                activeMode === 'split' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Split
            </button>
            <button
              onClick={() => setActiveMode('preview')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                activeMode === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Preview
            </button>
          </div>
        </div>
      </div>

      {/* Editor Main Surface */}
      <div className="flex-1 flex overflow-hidden">
        {/* RAW TEXTAREA */}
        {(activeMode === 'edit' || activeMode === 'split') && (
          <div className={`flex-1 flex flex-col p-4 sm:p-6 overflow-y-auto ${activeMode === 'split' ? 'border-r border-slate-800' : ''}`}>
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onChangeContent(e.target.value)}
              placeholder="Start drafting your article here in Markdown or plain text... The Rank Math real-time engine scores your content instantly as you type."
              className="w-full h-full min-h-[420px] bg-transparent text-slate-100 placeholder-slate-600 resize-none font-sans text-sm sm:text-base leading-relaxed focus:outline-none"
            />
          </div>
        )}

        {/* PREVIEW CONTAINER */}
        {(activeMode === 'preview' || activeMode === 'split') && (
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto bg-slate-950 font-sans">
            <div className="max-w-2xl mx-auto space-y-2">
              <div className="pb-3 mb-3 border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-[11px] text-indigo-400">
                  Formatted Content Preview
                </span>
                {highlightKeyword && focusKeyword && (
                  <span className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                    Highlighting: "{focusKeyword}" ({auditResult.stats.keywordOccurrences}x)
                  </span>
                )}
              </div>
              {renderHighlightedContent()}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Live Metrics Status Ticker */}
      <div className="h-10 border-t border-slate-800 bg-slate-900/90 px-4 flex items-center justify-between text-[11px] text-slate-400 select-none overflow-x-auto">
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <div className="flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Words: <strong className="text-slate-200">{auditResult.stats.wordCount}</strong></span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span>Read: <strong className="text-slate-200">{auditResult.stats.readingTimeMin} min</strong></span>
          </div>

          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-teal-400" />
            <span>Readability: <strong className="text-slate-200">{auditResult.stats.fleschReadingScore}/100</strong> ({auditResult.stats.readabilityGrade.split(' ')[0]})</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Density: <strong className="text-slate-200">{auditResult.stats.keywordDensity}%</strong></span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-slate-500 text-[11px]">
          <span>H1: <strong className="text-slate-400">{auditResult.stats.headingCounts.h1}</strong></span>
          <span>H2: <strong className="text-slate-400">{auditResult.stats.headingCounts.h2}</strong></span>
          <span>H3: <strong className="text-slate-400">{auditResult.stats.headingCounts.h3}</strong></span>
          <span>Links: <strong className="text-slate-400">{auditResult.stats.internalLinksCount} int / {auditResult.stats.externalLinksCount} ext</strong></span>
          <span>Images: <strong className="text-slate-400">{auditResult.stats.imageCount}</strong></span>
        </div>
      </div>
    </div>
  );
};
