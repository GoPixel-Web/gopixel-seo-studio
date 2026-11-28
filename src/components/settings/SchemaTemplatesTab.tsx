import React, { useMemo, useState } from 'react';
import {
  FileCode,
  Copy,
  Check,
  Layers,
  Search,
  Code2,
  Sliders,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  SCHEMA_CATALOG,
  SCHEMA_CATEGORIES,
  SchemaCategory,
  SchemaTypeDefinition,
} from '../../utils/schemaCatalog';

interface SchemaTemplatesTabProps {
  onShowToast: (msg: string) => void;
}

export const SchemaTemplatesTab: React.FC<SchemaTemplatesTabProps> = ({ onShowToast }) => {
  const [selectedType, setSelectedType] = useState<string>(SCHEMA_CATALOG[0].type);
  const [categoryFilter, setCategoryFilter] = useState<'All' | SchemaCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [fieldValuesByType, setFieldValuesByType] = useState<Record<string, Record<string, string>>>({});
  const [editorMode, setEditorMode] = useState<'builder' | 'custom'>('builder');
  const [customJson, setCustomJson] = useState('');
  const [customJsonError, setCustomJsonError] = useState<string | null>(null);
  const [displayRule, setDisplayRule] = useState('All Single Posts (post)');
  const [copied, setCopied] = useState(false);

  const selectedTemplate: SchemaTypeDefinition = useMemo(
    () => SCHEMA_CATALOG.find((s) => s.type === selectedType) || SCHEMA_CATALOG[0],
    [selectedType]
  );

  const filteredTemplates = useMemo(() => {
    return SCHEMA_CATALOG.filter((tmpl) => {
      if (categoryFilter !== 'All' && tmpl.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tmpl.name.toLowerCase().includes(q) ||
          tmpl.type.toLowerCase().includes(q) ||
          tmpl.description.toLowerCase().includes(q) ||
          tmpl.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categoryFilter, searchQuery]);

  const currentValues = useMemo(() => {
    const defaults: Record<string, string> = {};
    for (const f of selectedTemplate.fields) {
      defaults[f.key] = f.defaultValue;
    }
    return { ...defaults, ...(fieldValuesByType[selectedTemplate.type] || {}) };
  }, [selectedTemplate, fieldValuesByType]);

  const generatedJsonString = useMemo(() => {
    return JSON.stringify(selectedTemplate.buildJsonLd(currentValues), null, 2);
  }, [selectedTemplate, currentValues]);

  const handleFieldUpdate = (key: string, value: string) => {
    setFieldValuesByType((prev) => ({
      ...prev,
      [selectedTemplate.type]: {
        ...(prev[selectedTemplate.type] || {}),
        [key]: value,
      },
    }));
  };

  const handleSwitchMode = (mode: 'builder' | 'custom') => {
    if (mode === 'custom') {
      setCustomJson(generatedJsonString);
      setCustomJsonError(null);
    }
    setEditorMode(mode);
  };

  const handleCustomJsonChange = (raw: string) => {
    setCustomJson(raw);
    try {
      JSON.parse(raw);
      setCustomJsonError(null);
    } catch (err: any) {
      setCustomJsonError(err.message || 'Invalid JSON syntax');
    }
  };

  const handleCopyJson = () => {
    const payload = editorMode === 'custom' ? customJson : generatedJsonString;
    navigator.clipboard.writeText(`<script type="application/ld+json">\n${payload}\n</script>`);
    setCopied(true);
    onShowToast(`Copied ${selectedTemplate.name} JSON-LD script.`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyDefault = () => {
    if (editorMode === 'custom' && customJsonError) {
      onShowToast('Fix JSON syntax errors before saving custom schema.');
      return;
    }
    onShowToast(`Applied ${selectedTemplate.name} Schema to "${displayRule}".`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Schema (Structured Data) Builder</h2>
            <span className="text-slate-600">·</span>
            <span className="text-xs font-mono tabular-nums text-indigo-300">{SCHEMA_CATALOG.length} Schema.org Types</span>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl">
            Configure interactive JSON-LD templates across Editorial, Commerce, Knowledge &amp; Q&amp;A, Local &amp; Identity, Media, and Verticals.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => handleSwitchMode('builder')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              editorMode === 'builder'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Visual Builder</span>
          </button>
          <button
            onClick={() => handleSwitchMode('custom')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              editorMode === 'custom'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Custom JSON-LD</span>
          </button>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...SCHEMA_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search schema types..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Catalog List */}
        <div className="lg:col-span-4 space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
          {filteredTemplates.map((tmpl) => {
            const active = tmpl.type === selectedTemplate.type;
            return (
              <button
                key={tmpl.type}
                type="button"
                onClick={() => {
                  setSelectedType(tmpl.type);
                  if (editorMode === 'custom') {
                    const vals = fieldValuesByType[tmpl.type] || {};
                    setCustomJson(JSON.stringify(tmpl.buildJsonLd(vals), null, 2));
                    setCustomJsonError(null);
                  }
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 border-indigo-500'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{tmpl.name}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{tmpl.category}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{tmpl.description}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Attribute Editor + Live JSON-LD */}
        <div className="lg:col-span-8 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">{selectedTemplate.name}</h3>
                <span className="text-slate-600">·</span>
                <span className="text-[11px] font-semibold text-emerald-400">
                  {selectedTemplate.richResultEligible ? 'Google Rich Result Eligible' : 'Schema.org Standard'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">{selectedTemplate.description}</p>
            </div>

            <button
              onClick={handleCopyJson}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Script' : 'Copy JSON-LD'}</span>
            </button>
          </div>

          {editorMode === 'builder' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {selectedTemplate.fields.map((field) => (
                <div
                  key={field.key}
                  className={field.type === 'textarea' ? 'sm:col-span-2 space-y-1' : 'space-y-1'}
                >
                  <label className="text-slate-300 font-semibold block">
                    {field.label}
                    {field.required && <span className="text-indigo-400 ml-0.5">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      value={currentValues[field.key] || ''}
                      onChange={(e) => handleFieldUpdate(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'text' : field.type || 'text'}
                      value={currentValues[field.key] || ''}
                      onChange={(e) => handleFieldUpdate(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">Raw Custom JSON-LD Editor</span>
                {customJsonError ? (
                  <span className="flex items-center gap-1 text-rose-400 font-mono text-[11px]">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{customJsonError}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-emerald-400 font-mono text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valid JSON</span>
                  </span>
                )}
              </div>
              <textarea
                rows={12}
                value={customJson}
                onChange={(e) => handleCustomJsonChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-emerald-300 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {editorMode === 'builder' && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Live JSON-LD Preview
              </div>
              <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed max-h-72">
                {generatedJsonString}
              </pre>
            </div>
          )}

          {/* Conditional Display Rule + Apply */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 whitespace-nowrap">Display Condition:</span>
              <select
                value={displayRule}
                onChange={(e) => setDisplayRule(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option>All Single Posts (post)</option>
                <option>All Pages (page)</option>
                <option>WooCommerce Products (product)</option>
                <option>Podcast Episodes (podcast)</option>
                <option>bbPress Topics (topic)</option>
                <option>Web Stories (web-story)</option>
              </select>
            </div>

            <button
              onClick={handleApplyDefault}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Save Schema Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
