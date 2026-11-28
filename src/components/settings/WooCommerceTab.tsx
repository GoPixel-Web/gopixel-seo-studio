import React, { useState } from 'react';
import { ShoppingBag, Save, CheckCircle2, DollarSign, Tag, ExternalLink, ShieldCheck } from 'lucide-react';

interface WooCommerceTabProps {
  onShowToast: (msg: string) => void;
}

export const WooCommerceTab: React.FC<WooCommerceTabProps> = ({ onShowToast }) => {
  const [productSchema, setProductSchema] = useState(true);
  const [stripCategoryBase, setStripCategoryBase] = useState(true);
  const [removeProductSlug, setRemoveProductSlug] = useState(false);
  const [ogProductMeta, setOgProductMeta] = useState(true);
  const [autoSku, setAutoSku] = useState(true);

  const handleSave = () => {
    onShowToast('WooCommerce SEO settings and Product Schema saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">WooCommerce SEO &amp; eCommerce Rich Snippets</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Product Schema JSON-LD
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Boost WooCommerce store revenue with Google Shopping rich snippets: automatically display product prices, stock status,
            currency, star ratings, and review counts directly in Google search results.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Settings</span>
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Enable Product Schema JSON-LD</span>
            <input
              type="checkbox"
              checked={productSchema}
              onChange={(e) => setProductSchema(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Outputs schema.org/Product structured data with price, priceCurrency, availability (InStock/OutOfStock), SKU, and aggregate ratings.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Remove /product-category/ URL Base</span>
            <input
              type="checkbox"
              checked={stripCategoryBase}
              onChange={(e) => setStripCategoryBase(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Shortens product category URLs from <code className="text-indigo-300 font-mono">/product-category/shoes/</code> to clean <code className="text-emerald-300 font-mono">/shoes/</code>.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">OpenGraph Product Meta Tags</span>
            <input
              type="checkbox"
              checked={ogProductMeta}
              onChange={(e) => setOgProductMeta(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Adds <code className="text-indigo-300 font-mono">product:price:amount</code> and <code className="text-indigo-300 font-mono">product:price:currency</code> for rich social sharing cards.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Auto-Generate Missing SKU / GTIN</span>
            <input
              type="checkbox"
              checked={autoSku}
              onChange={(e) => setAutoSku(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Prevents Google Search Console warnings for products lacking an explicit SKU by auto-generating a unique identifier.
          </p>
        </div>
      </div>
    </div>
  );
};
