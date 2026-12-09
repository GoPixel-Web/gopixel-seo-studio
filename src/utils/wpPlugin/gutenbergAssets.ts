export const GUTENBERG_JS = `/**
 * GoPixel SEO Studio - Complete WordPress Gutenberg Sidebar React Plugin
 */
(function(wp) {
    if (!wp || !wp.plugins || !wp.editPost) {
        return;
    }

    const { registerPlugin } = wp.plugins;
    // wp.editor.PluginSidebar is the slot since WordPress 6.6; wp.editPost still
    // holds it on older releases, so keep it as the fallback.
    const { PluginSidebar, PluginSidebarMoreMenuItem } = (wp.editor && wp.editor.PluginSidebar) ? wp.editor : wp.editPost;
    const { PanelBody, TextControl, TextareaControl, Button, SelectControl, CheckboxControl } = wp.components;
    const { useSelect, useDispatch } = wp.data;
    const { createElement: el, useState, useEffect } = wp.element;

    const GoPixelSidebarComponent = () => {
        const meta = useSelect(select => select('core/editor').getEditedPostAttribute('meta') || {});
        const postTitle = useSelect(select => select('core/editor').getEditedPostAttribute('title') || '');
        const postContent = useSelect(select => select('core/editor').getEditedPostContent() || '');
        const postSlug = useSelect(select => select('core/editor').getEditedPostAttribute('slug') || '');
        const { editPost } = useDispatch('core/editor');

        const [activeTab, setActiveTab] = useState('general');
        // The AI endpoints need manage_options, so Authors and Editors do not see
        // the buttons. They would only fail.
        const canUseAi = !!(window.gopixelSeoSettings && window.gopixelSeoSettings.canUseAi);
        const [focusKeyword, setFocusKeyword] = useState(meta._gopixel_focus_keyword || '');
        const [seoTitle, setSeoTitle] = useState(meta._gopixel_title || postTitle);
        const [seoDescription, setSeoDescription] = useState(meta._gopixel_description || '');
        const [canonicalUrl, setCanonicalUrl] = useState(meta._gopixel_canonical_url || '');
        const [robotsIndex, setRobotsIndex] = useState(meta._gopixel_robots_index || 'index');
        const [robotsFollow, setRobotsFollow] = useState(meta._gopixel_robots_follow || 'follow');
        const [schemaType, setSchemaType] = useState(meta._gopixel_schema_type || 'Article');
        const [schemaData, setSchemaData] = useState(meta._gopixel_schema_data || '');
        const [socialTitle, setSocialTitle] = useState(meta._gopixel_social_title || '');
        const [socialDesc, setSocialDesc] = useState(meta._gopixel_social_description || '');
        const [score, setScore] = useState(meta._gopixel_seo_score || 0);
        const [checks, setChecks] = useState([]);
        const [isAiLoading, setIsAiLoading] = useState(false);
        const [aiKeywords, setAiKeywords] = useState([]);
        const [aiError, setAiError] = useState('');

        // Sync helper to update post meta
        const updateMeta = (key, val) => {
            editPost({
                meta: {
                    ...meta,
                    ['_' + key]: val
                }
            });
        };

        // Real-time calculation using GoPixel SEO Studio rules
        useEffect(() => {
            let curScore = 15;
            const kw = (focusKeyword || '').toLowerCase().trim();
            const titleStr = (seoTitle || postTitle || '').toLowerCase();
            const descStr = (seoDescription || '').toLowerCase();
            const contentStr = (postContent || '').toLowerCase();
            const words = contentStr.replace(/<[^>]+>/g, ' ').trim().split(/\\s+/).filter(Boolean);
            const wordCount = words.length;

            const checkList = [];

            // 1. Keyword in Title
            const kwInTitle = kw && titleStr.includes(kw);
            if (kwInTitle) curScore += 20;
            checkList.push({
                name: 'Focus Keyword in SEO Title',
                pass: kwInTitle,
                advice: kwInTitle ? 'Keyword appears in SEO title.' : 'Add focus keyword to the title.'
            });

            // 2. Keyword in Description
            const kwInDesc = kw && descStr.includes(kw);
            if (kwInDesc) curScore += 15;
            checkList.push({
                name: 'Focus Keyword in Meta Description',
                pass: kwInDesc,
                advice: kwInDesc ? 'Keyword appears in description.' : 'Include keyword in meta description.'
            });

            // 3. Content Length
            const lengthPass = wordCount >= 600;
            if (wordCount >= 1000) curScore += 25;
            else if (wordCount >= 600) curScore += 15;
            else if (wordCount >= 300) curScore += 8;
            checkList.push({
                name: 'Content Length (' + wordCount + ' words)',
                pass: lengthPass,
                advice: lengthPass ? 'Good word count for ranking.' : 'Aim for at least 600-1000 words.'
            });

            // 4. Keyword in Content
            const kwInContent = kw && contentStr.includes(kw);
            if (kwInContent) curScore += 15;
            checkList.push({
                name: 'Focus Keyword in Content',
                pass: kwInContent,
                advice: kwInContent ? 'Keyword found inside content.' : 'Add your focus keyword into body text.'
            });

            // 5. Headings (H2/H3)
            const hasHeadings = /<h[2-4][^>]*>/i.test(postContent);
            if (hasHeadings) curScore += 10;
            checkList.push({
                name: 'Structured Subheadings (H2, H3)',
                pass: hasHeadings,
                advice: hasHeadings ? 'Content uses clear subheadings.' : 'Use H2/H3 tags to organize sections.'
            });

            const finalScore = Math.min(100, Math.max(0, curScore));
            setScore(finalScore);
            setChecks(checkList);
            // Display only: the stored score is recalculated by PHP on save.
        }, [focusKeyword, seoTitle, postTitle, seoDescription, postContent]);

        const handleAiKeywordResearch = () => {
            setIsAiLoading(true);
            setAiError('');
            const settings = window.gopixelSeoSettings || {};
            fetch((settings.restUrl || '/wp-json/gopixel/v1/') + 'ai/keywords', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': settings.nonce || ''
                },
                body: JSON.stringify({ keyword: focusKeyword })
            })
            .then(res => res.json().then(body => ({ ok: res.ok, body })))
            .then(result => {
                setIsAiLoading(false);
                const body = result.body || {};
                if (!result.ok || !Array.isArray(body.keywords) || body.keywords.length === 0) {
                    setAiKeywords([]);
                    setAiError(body.message || 'AI keyword research is unavailable right now.');
                    return;
                }
                setAiKeywords(body.keywords);
            })
            .catch(() => {
                setIsAiLoading(false);
                setAiKeywords([]);
                setAiError('Could not reach the AI service. Check your connection and try again.');
            });
        };

        const scoreColorClass = score >= 80 ? 'score-green' : (score >= 50 ? 'score-yellow' : 'score-red');

        return el(
            PluginSidebar,
            {
                name: 'gopixel-seo-sidebar',
                title: 'GoPixel SEO (' + score + '/100)',
                icon: 'chart-area',
            },
            el(
                'div',
                { className: 'gopixel-seo-gutenberg-panel' },
                // Score Gauge Banner
                el(
                    'div',
                    { className: 'gopixel-score-header ' + scoreColorClass },
                    el('div', { className: 'score-val' }, score),
                    el(
                        'div',
                        { className: 'score-info' },
                        el('div', { className: 'score-status' }, score >= 80 ? 'Great SEO! Ready to Rank' : (score >= 50 ? 'Good, can be optimized' : 'Needs SEO Improvements')),
                        el('div', { className: 'score-sub' }, checks.filter(c => c.pass).length + ' of ' + checks.length + ' tests passed')
                    )
                ),
                // Tabs Navigation
                el(
                    'div',
                    { className: 'gopixel-tab-nav' },
                    ['general', 'advanced', 'schema', 'social'].concat(canUseAi ? ['ai'] : []).map(t =>
                        el(
                            'button',
                            {
                                key: t,
                                className: 'gopixel-tab-btn ' + (activeTab === t ? 'active' : ''),
                                onClick: () => setActiveTab(t)
                            },
                            t.charAt(0).toUpperCase() + t.slice(1)
                        )
                    )
                ),
                // GENERAL TAB
                activeTab === 'general' && el(
                    'div',
                    { className: 'gopixel-tab-content' },
                    el(TextControl, {
                        label: 'Focus Keyword',
                        value: focusKeyword,
                        placeholder: 'e.g., WordPress SEO plugin',
                        onChange: (val) => {
                            setFocusKeyword(val);
                            updateMeta('gopixel_focus_keyword', val);
                        }
                    }),
                    // Live SERP Preview Box
                    el(
                        'div',
                        { className: 'gopixel-serp-preview' },
                        el('div', { className: 'gopixel-serp-url' }, (window.location.origin || 'https://example.com') + ' › ' + (postSlug || 'my-post')),
                        el('div', { className: 'gopixel-serp-title' }, seoTitle || postTitle || 'Add an SEO Title...'),
                        el('div', { className: 'gopixel-serp-desc' }, seoDescription || 'Add a meta description to explain what this post is about...')
                    ),
                    el(TextControl, {
                        label: 'SEO Title',
                        value: seoTitle,
                        placeholder: postTitle || 'Enter SEO title...',
                        onChange: (val) => {
                            setSeoTitle(val);
                            updateMeta('gopixel_title', val);
                        }
                    }),
                    el(TextareaControl, {
                        label: 'Meta Description (' + (seoDescription ? seoDescription.length : 0) + ' / 160 chars)',
                        value: seoDescription,
                        rows: 3,
                        placeholder: 'Enter 150-160 characters snippet...',
                        onChange: (val) => {
                            setSeoDescription(val);
                            updateMeta('gopixel_description', val);
                        }
                    }),
                    // SEO Checklist
                    el(
                        'div',
                        { className: 'gopixel-checklist' },
                        el('h4', null, 'Optimization Checklist'),
                        checks.map((chk, i) =>
                            el(
                                'div',
                                { key: i, className: 'gopixel-check-item ' + (chk.pass ? 'pass' : 'fail') },
                                el('span', { className: 'gopixel-check-icon' }, chk.pass ? '✓' : '✕'),
                                el(
                                    'div',
                                    null,
                                    el('strong', null, chk.name),
                                    el('div', { className: 'gopixel-check-advice' }, chk.advice)
                                )
                            )
                        )
                    )
                ),
                // ADVANCED TAB
                activeTab === 'advanced' && el(
                    'div',
                    { className: 'gopixel-tab-content' },
                    el(SelectControl, {
                        label: 'Robots Meta Index',
                        value: robotsIndex,
                        options: [
                            { label: 'Index (Show in Search Engines)', value: 'index' },
                            { label: 'Noindex (Hide from Search Engines)', value: 'noindex' }
                        ],
                        onChange: (val) => {
                            setRobotsIndex(val);
                            updateMeta('gopixel_robots_index', val);
                        }
                    }),
                    el(SelectControl, {
                        label: 'Robots Meta Follow',
                        value: robotsFollow,
                        options: [
                            { label: 'Follow Links', value: 'follow' },
                            { label: 'Nofollow Links', value: 'nofollow' }
                        ],
                        onChange: (val) => {
                            setRobotsFollow(val);
                            updateMeta('gopixel_robots_follow', val);
                        }
                    }),
                    el(TextControl, {
                        label: 'Canonical URL',
                        value: canonicalUrl,
                        placeholder: 'Leave blank to use default permalink',
                        onChange: (val) => {
                            setCanonicalUrl(val);
                            updateMeta('gopixel_canonical_url', val);
                        }
                    })
                ),
                // SCHEMA TAB
                activeTab === 'schema' && el(
                    'div',
                    { className: 'gopixel-tab-content' },
                    el(SelectControl, {
                        label: 'Schema Type',
                        value: schemaType,
                        options: (function () {
                            var available = (window.gopixelSeoSettings && window.gopixelSeoSettings.schemaTypes) ? window.gopixelSeoSettings.schemaTypes : ['Article', 'BlogPosting', 'NewsArticle', 'Product', 'FAQPage', 'HowTo'];
                            return available.map(function (type) {
                                return { label: type === 'Custom' ? 'Custom (raw JSON-LD)' : type, value: type };
                            });
                        })(),
                        onChange: (val) => {
                            setSchemaType(val);
                            updateMeta('gopixel_schema_type', val);
                        }
                    }),
                    el('p', { className: 'description' }, 'Generates valid Schema.org JSON-LD code into wp_head automatically.'),
                    schemaType === 'Custom' && el(TextareaControl, {
                        label: 'Custom Schema JSON-LD',
                        value: schemaData,
                        rows: 8,
                        placeholder: '{ "@context": "https://schema.org", "@type": "Thing" }',
                        help: 'Used only with the Custom schema type. Must be a JSON object; invalid JSON is discarded on save.',
                        onChange: (val) => {
                            setSchemaData(val);
                            updateMeta('gopixel_schema_data', val);
                        }
                    })
                ),
                // SOCIAL TAB
                activeTab === 'social' && el(
                    'div',
                    { className: 'gopixel-tab-content' },
                    el(TextControl, {
                        label: 'Social Title (Facebook / Twitter)',
                        value: socialTitle,
                        placeholder: seoTitle || postTitle,
                        onChange: (val) => {
                            setSocialTitle(val);
                            updateMeta('gopixel_social_title', val);
                        }
                    }),
                    el(TextareaControl, {
                        label: 'Social Description',
                        value: socialDesc,
                        placeholder: seoDescription,
                        onChange: (val) => {
                            setSocialDesc(val);
                            updateMeta('gopixel_social_description', val);
                        }
                    })
                ),
                // AI ASSISTANT TAB
                activeTab === 'ai' && el(
                    'div',
                    { className: 'gopixel-tab-content' },
                    el('p', { className: 'description' }, 'Research keywords and generate optimized meta tags powered by Gemini AI.'),
                    el(Button, {
                        isPrimary: true,
                        isBusy: isAiLoading,
                        onClick: handleAiKeywordResearch
                    }, 'Research Keywords with AI'),
                    aiError && el('p', { className: 'gopixel-ai-error' }, aiError),
                    aiKeywords.length > 0 && el(
                        'div',
                        { className: 'gopixel-ai-results' },
                        aiKeywords.map((k, idx) =>
                            el(
                                'div',
                                { key: idx, className: 'gopixel-ai-kw-card', onClick: () => { setFocusKeyword(k.keyword); updateMeta('gopixel_focus_keyword', k.keyword); } },
                                el('strong', null, k.keyword),
                                el('span', { className: 'gopixel-kw-vol' }, [k.intent, k.rationale].filter(Boolean).join(' • '))
                            )
                        )
                    )
                )
            )
        );
    };

    registerPlugin('gopixel-seo-studio', {
        render: GoPixelSidebarComponent,
        icon: 'chart-area',
    });
})(window.wp);
`;

export const GUTENBERG_CSS = `/* GoPixel SEO Studio Gutenberg Sidebar Styles */
.gopixel-seo-gutenberg-panel .gopixel-ai-error {
    color: #b32d2e;
    font-size: 12px;
    margin: 8px 0 0;
}

.gopixel-seo-gutenberg-panel {
    padding: 12px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
}
.gopixel-score-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    margin-bottom: 12px;
    background: #1e293b;
    color: #fff;
    border-left: 4px solid #64748b;
}
.gopixel-score-header.score-green { border-left-color: #10b981; }
.gopixel-score-header.score-yellow { border-left-color: #f59e0b; }
.gopixel-score-header.score-red { border-left-color: #ef4444; }
.gopixel-score-header .score-val {
    font-size: 26px;
    font-weight: 800;
    line-height: 1;
}
.gopixel-score-header .score-status {
    font-size: 13px;
    font-weight: 700;
}
.gopixel-score-header .score-sub {
    font-size: 11px;
    color: #94a3b8;
}
.gopixel-tab-nav {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid #e2e8f0;
    margin-bottom: 14px;
    padding-bottom: 4px;
}
.gopixel-tab-btn {
    background: none;
    border: none;
    padding: 6px 10px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    color: #64748b;
    border-radius: 4px;
}
.gopixel-tab-btn.active {
    background: #2563eb;
    color: #fff;
}
.gopixel-serp-preview {
    background: #fff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 12px;
    margin: 12px 0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
.gopixel-serp-url {
    font-size: 11px;
    color: #202124;
    margin-bottom: 2px;
}
.gopixel-serp-title {
    font-size: 15px;
    font-weight: 600;
    color: #1a0dab;
    line-height: 1.3;
    cursor: pointer;
}
.gopixel-serp-desc {
    font-size: 12px;
    color: #4d5156;
    margin-top: 4px;
    line-height: 1.4;
}
.gopixel-checklist {
    margin-top: 16px;
    border-top: 1px solid #e2e8f0;
    padding-top: 12px;
}
.gopixel-check-item {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 6px 0;
    font-size: 12px;
    border-bottom: 1px solid #f1f5f9;
}
.gopixel-check-icon {
    font-weight: bold;
    width: 16px;
    text-align: center;
}
.gopixel-check-item.pass .gopixel-check-icon { color: #10b981; }
.gopixel-check-item.fail .gopixel-check-icon { color: #ef4444; }
.gopixel-check-advice {
    font-size: 11px;
    color: #64748b;
}
.gopixel-ai-results {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.gopixel-ai-kw-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 8px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    display: flex;
    justify-content: space-between;
}
.gopixel-ai-kw-card:hover {
    background: #eff6ff;
    border-color: #3b82f6;
}
.gopixel-kw-vol {
    font-size: 11px;
    color: #64748b;
}
`;

export const ADMIN_CSS = `/* GoPixel SEO Studio WordPress Admin Styles */
.gopixel-wrap {
    max-width: 1200px;
    margin: 20px 20px 20px 0;
}
.gopixel-header {
    background: #1e293b;
    color: #fff;
    padding: 24px;
    border-radius: 12px;
    margin-bottom: 24px;
}
.gopixel-header h1 {
    color: #fff;
    margin: 0 0 6px 0;
    font-size: 24px;
    display: flex;
    align-items: center;
    gap: 10px;
}
.gopixel-version {
    background: #3b82f6;
    color: #fff;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 12px;
    font-weight: 700;
}
.gopixel-tagline {
    margin: 0;
    color: #94a3b8;
    font-size: 13px;
}
.gopixel-modules-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
}
.gopixel-module-card {
    --gp-a: #6366f1;
    --gp-b: #8b5cf6;
    --gp-ink: #4f46e5;
    --gp-tint: rgba(99,102,241,0.12);
    --gp-soft: rgba(99,102,241,0.35);
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 18px;
    padding: 18px;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    background: linear-gradient(160deg, #ffffff 0%, #f8faff 100%);
    box-shadow: 0 1px 2px rgba(15,23,42,0.04), 0 10px 28px -22px rgba(15,23,42,0.45);
    overflow: hidden;
    transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s ease, border-color 0.3s ease, opacity 0.3s ease;
}
.gopixel-module-card::before {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 4px;
    background: linear-gradient(90deg, var(--gp-a), var(--gp-b));
    opacity: 0.55;
    transition: opacity 0.3s ease;
}
.gopixel-card-glow {
    position: absolute;
    top: -70px;
    right: -60px;
    width: 190px;
    height: 190px;
    border-radius: 50%;
    background: radial-gradient(circle, var(--gp-tint) 0%, transparent 70%);
    opacity: 0.75;
    transition: opacity 0.35s ease, transform 0.35s ease;
    pointer-events: none;
}
.gopixel-module-card:hover {
    transform: translateY(-4px);
    border-color: var(--gp-soft);
    box-shadow: 0 20px 42px -24px var(--gp-soft), 0 6px 18px rgba(15,23,42,0.07);
}
.gopixel-module-card:hover::before,
.gopixel-module-card.is-active::before {
    opacity: 1;
}
.gopixel-module-card:hover .gopixel-card-glow {
    opacity: 1;
    transform: scale(1.08);
}
.gopixel-module-card.is-inactive {
    opacity: 0.72;
    border-style: dashed;
    background: linear-gradient(160deg, #ffffff 0%, #f1f5f9 100%);
}
.gopixel-module-card.is-inactive .gopixel-card-glow {
    opacity: 0.25;
}
.gopixel-module-card.is-inactive:hover {
    opacity: 1;
}
.gopixel-module-card.is-locked {
    opacity: 0.8;
    border-style: dashed;
    background: linear-gradient(160deg, #ffffff 0%, #f5f3ff 100%);
}
.gopixel-module-card.is-locked:hover {
    opacity: 1;
}
.gopixel-module-card.is-locked .gopixel-state-text {
    color: #6d28d9;
    background: #ede9fe;
}
.gopixel-module-body,
.gopixel-module-footer {
    position: relative;
    z-index: 1;
}
.gopixel-module-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
}
.gopixel-module-card .gopixel-module-icon {
    width: 36px;
    height: 36px;
    font-size: 19px;
    line-height: 36px;
    text-align: center;
    border-radius: 11px;
    color: #fff;
    background: linear-gradient(135deg, var(--gp-a), var(--gp-b));
    box-shadow: 0 8px 16px -8px var(--gp-soft);
    transition: transform 0.3s ease;
}
.gopixel-module-card:hover .gopixel-module-icon {
    transform: scale(1.06) rotate(-3deg);
}
.gopixel-module-card.is-inactive .gopixel-module-icon {
    background: #e8edf5;
    color: #94a3b8;
    box-shadow: none;
}
.gopixel-module-tags {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}
.gopixel-cat-chip {
    font-size: 10px;
    font-weight: 700;
    line-height: 1.6;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--gp-ink);
    background: var(--gp-tint);
    border: 1px solid rgba(15,23,42,0.06);
    padding: 1px 8px;
    border-radius: 999px;
}
.gopixel-state-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #cbd5e1;
}
.gopixel-state-dot.is-on {
    background: #10b981;
    box-shadow: 0 0 0 3px rgba(16,185,129,0.16);
}
.gopixel-state-text {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
    background: #e2e8f0;
    padding: 1px 7px;
    border-radius: 999px;
}
.gopixel-module-card.is-active .gopixel-state-text {
    color: #047857;
    background: rgba(16,185,129,0.14);
}
.gopixel-module-card h3 {
    margin: 0 0 6px 0;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.3;
}
.gopixel-module-card p {
    margin: 0;
    font-size: 12.5px;
    color: #5b6b82;
    line-height: 1.55;
}
.gopixel-module-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid rgba(148,163,184,0.18);
}
.gopixel-card-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 700;
    color: var(--gp-ink);
    text-decoration: none;
    transition: gap 0.2s ease, color 0.2s ease;
}
.gopixel-card-link:hover {
    color: var(--gp-a);
    gap: 8px;
}
.gopixel-card-muted {
    font-size: 11px;
    color: #94a3b8;
}
.gopixel-card-form {
    margin: 0;
}
.gopixel-card-btn {
    appearance: none;
    border: 0;
    cursor: pointer;
    border-radius: 9px;
    padding: 7px 14px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.3;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.gopixel-card-btn.is-primary {
    color: #fff;
    background: linear-gradient(135deg, var(--gp-a), var(--gp-b));
    box-shadow: 0 8px 18px -9px var(--gp-soft);
}
.gopixel-card-btn.is-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 22px -10px var(--gp-soft);
}
.gopixel-card-btn.is-secondary {
    color: var(--gp-ink);
    background: var(--gp-tint);
    box-shadow: inset 0 0 0 1px var(--gp-soft);
}
.gopixel-card-btn.is-secondary:hover {
    background: rgba(255,255,255,0.9);
}
.gopixel-card-btn:focus-visible,
.gopixel-card-link:focus-visible {
    outline: 2px solid var(--gp-a);
    outline-offset: 2px;
}
.gopixel-cat-ai { --gp-a: #d946ef; --gp-b: #8b5cf6; --gp-ink: #a21caf; --gp-tint: rgba(217,70,239,0.12); --gp-soft: rgba(217,70,239,0.35); }
.gopixel-cat-core { --gp-a: #6366f1; --gp-b: #8b5cf6; --gp-ink: #4f46e5; --gp-tint: rgba(99,102,241,0.12); --gp-soft: rgba(99,102,241,0.35); }
.gopixel-cat-sitemaps { --gp-a: #06b6d4; --gp-b: #3b82f6; --gp-ink: #0e7490; --gp-tint: rgba(6,182,212,0.12); --gp-soft: rgba(6,182,212,0.35); }
.gopixel-cat-schema { --gp-a: #f59e0b; --gp-b: #f43f5e; --gp-ink: #b45309; --gp-tint: rgba(245,158,11,0.14); --gp-soft: rgba(245,158,11,0.4); }
.gopixel-cat-integrations { --gp-a: #10b981; --gp-b: #14b8a6; --gp-ink: #047857; --gp-tint: rgba(16,185,129,0.12); --gp-soft: rgba(16,185,129,0.35); }
.gopixel-cat-technical { --gp-a: #f43f5e; --gp-b: #f97316; --gp-ink: #be123c; --gp-tint: rgba(244,63,94,0.12); --gp-soft: rgba(244,63,94,0.35); }
@media (prefers-reduced-motion: reduce) {
    .gopixel-module-card,
    .gopixel-module-card *,
    .gopixel-card-btn,
    .gopixel-card-link {
        transition: none !important;
    }
    .gopixel-module-card:hover,
    .gopixel-module-card:hover .gopixel-module-icon {
        transform: none;
    }
}
/* Posts List Table Columns */
.gopixel-score-pill {
    display: inline-flex;
    align-items: center;
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    color: #fff;
}
.gopixel-badge-green { background: #10b981; }
.gopixel-badge-yellow { background: #f59e0b; }
.gopixel-badge-red { background: #ef4444; }
.gopixel-noindex-tag {
    display: inline-block;
    background: #ef4444;
    color: #fff;
    font-size: 9px;
    font-weight: 800;
    padding: 1px 4px;
    border-radius: 3px;
    margin-left: 6px;
}
.gopixel-keyword-pill {
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 11px;
    color: #334155;
}
.gopixel-na {
    color: #94a3b8;
}
.gopixel-sitemap-box {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    padding: 16px;
    border-radius: 8px;
}
.gopixel-sitemap-link {
    font-weight: 700;
    font-size: 14px;
    color: #2563eb;
    text-decoration: none;
}
`;
