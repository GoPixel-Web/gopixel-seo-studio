import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  CheckCircle2,
  FileCode2,
  Layers,
  Search,
} from 'lucide-react';
import { SchemaData } from '../types/seo';
import { SCHEMA_CATALOG, SCHEMA_CATEGORIES, SchemaCategory, getSchemaDef } from '../utils/schemaCatalog';

interface SchemaGeneratorTabProps {
  schema: SchemaData;
  onUpdateSchema: (schema: SchemaData) => void;
  postTitle: string;
  postDescription: string;
}

export const SchemaGeneratorTab: React.FC<SchemaGeneratorTabProps> = ({
  schema,
  onUpdateSchema,
  postTitle,
  postDescription,
}) => {
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SchemaCategory>('All');

  const activeDef = useMemo(() => getSchemaDef(schema.schemaType), [schema.schemaType]);

  const filteredCatalog = useMemo(() => {
    return SCHEMA_CATALOG.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, search]);

  const fieldValues = useMemo(() => {
    const base: Record<string, string> = {
      headline: schema.headline || postTitle,
      name: schema.headline || postTitle,
      title: schema.headline || postTitle,
      description: schema.description || postDescription,
      authorName: schema.authorName || 'Kiran Mishra',
      publisherName: schema.publisherName || 'GoPixel',
      imageUrl: schema.imageUrl || 'https://gopixel.in/assets/article-cover.jpg',
      datePublished: schema.datePublished || '2026-11-26',
      price: schema.price || '79.00',
      ratingValue: schema.rating || '4.9',
      ...(schema.extraFields || {}),
    };
    return base;
  }, [schema, postTitle, postDescription]);

  const jsonLdString = useMemo(() => {
    return JSON.stringify(activeDef.buildJsonLd(fieldValues), null, 2);
  }, [activeDef, fieldValues]);

  const handleFieldChange = (key: string, value: string) => {
    const nextExtra = { ...(schema.extraFields || {}), [key]: value };
    const patch: Partial<SchemaData> = { extraFields: nextExtra };
    if (key === 'headline') patch.headline = value;
    if (key === 'description') patch.description = value;
    if (key === 'authorName') patch.authorName = value;
    if (key === 'publisherName') patch.publisherName = value;
    if (key === 'imageUrl') patch.imageUrl = value;
    if (key === 'datePublished') patch.datePublished = value;
    onUpdateSchema({ ...schema, ...patch });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`<script type="application/ld+json">\n${jsonLdString}\n</script>`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 text-slate-200">
      {/* Schema Selector */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Schema Generator ({SCHEMA_CATALOG.length} Types)
            </span>
          </div>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{activeDef.richResultEligible ? 'Rich Result Eligible' : 'Valid JSON-LD'}</span>
          </span>
        </div>

        {/* Search & Category */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 30+ Schema.org types..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {(['All', ...SCHEMA_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-1 rounded text-[10px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Type Grid */}
        <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1 text-[11px]">
          {filteredCatalog.map((item) => {
            const selected = activeDef.type === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onUpdateSchema({ ...schema, schemaType: item.type })}
                className={`py-1.5 px-2 rounded-lg font-medium border text-left truncate transition-colors cursor-pointer ${
                  selected
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
                title={item.description}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Entity Attributes */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
            {activeDef.name} Attributes
          </h4>
          <span className="text-[11px] text-slate-500">{activeDef.category}</span>
        </div>
        <p className="text-[11px] text-slate-400">{activeDef.description}</p>

        <div className="space-y-2.5">
          {activeDef.fields.map((field) => {
            const val = schema.extraFields?.[field.key] ?? fieldValues[field.key] ?? field.defaultValue;
            return (
              <div key={field.key}>
                <label className="font-semibold text-slate-400 block mb-1 text-[11px]">
                  {field.label}
                  {field.required && <span className="text-indigo-400 ml-0.5">*</span>}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    rows={2}
                    value={val}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                ) : (
                  <input
                    type={field.type === 'number' ? 'text' : field.type || 'text'}
                    value={val}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* JSON-LD Code Viewer */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Generated JSON-LD</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy Script'}</span>
          </button>
        </div>

        <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-60">
          {`<script type="application/ld+json">\n${jsonLdString}\n</script>`}
        </pre>
      </div>
    </div>
  );
};
