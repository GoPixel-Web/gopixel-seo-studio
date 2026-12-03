export const BUILDER_SEO_JS = `(function () {
    'use strict';

    var cfg = window.gopixelBuilderSeo;
    if (!cfg) return;

    var postId = parseInt(cfg.postId, 10) || 0;
    if (!postId) return;

    var loaded = false;
    var loading = false;
    var root, panel, toggle, statusEl, scoreEl, customWrap, schemaSelect;
    var fields = {};

    function post(action, payload) {
        var body = new URLSearchParams();
        body.set('action', action);
        body.set('nonce', cfg.nonce);
        body.set('post_id', String(postId));
        for (var key in payload) {
            if (Object.prototype.hasOwnProperty.call(payload, key) && payload[key] !== undefined && payload[key] !== null) {
                body.set(key, String(payload[key]));
            }
        }
        return fetch(cfg.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: body.toString()
        }).then(function (response) {
            return response.json();
        });
    }

    function toggleCustom() {
        if (!customWrap || !schemaSelect) return;
        customWrap.hidden = (schemaSelect.value !== 'Custom');
    }

    function apply(data) {
        if (!data) return;
        for (var key in fields) {
            if (!Object.prototype.hasOwnProperty.call(fields, key)) continue;
            var value = data[key];
            if (value === undefined || value === null) continue;
            fields[key].value = value;
        }
        toggleCustom();
        if (scoreEl) scoreEl.textContent = String(parseInt(data.score, 10) || 0);
    }

    function load() {
        if (loaded || loading) return;
        loading = true;
        statusEl.textContent = 'Loading...';
        post('gopixel_builder_seo_get', {}).then(function (response) {
            loading = false;
            if (response && response.success && response.data) {
                apply(response.data);
                loaded = true;
                statusEl.textContent = 'Ready';
            } else {
                statusEl.textContent = 'Could not load SEO data';
            }
        }).catch(function () {
            loading = false;
            statusEl.textContent = 'Could not load SEO data';
        });
    }

    function save() {
        var payload = {};
        for (var key in fields) {
            if (Object.prototype.hasOwnProperty.call(fields, key)) {
                payload[key] = fields[key].value;
            }
        }
        statusEl.textContent = 'Saving...';
        post('gopixel_builder_seo_save', payload).then(function (response) {
            if (response && response.success && response.data) {
                apply(response.data);
                loaded = true;
                statusEl.textContent = response.data.jsonEmpty || response.data.jsonValid
                    ? 'Saved'
                    : 'Saved, but the custom JSON was invalid and cleared';
            } else {
                statusEl.textContent = (response && response.data && response.data.message) ? response.data.message : 'Save failed';
            }
        }).catch(function () {
            statusEl.textContent = 'Save failed';
        });
    }

    function openPanel() {
        root.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        load();
        var first = panel.querySelector('[data-gpbs="focusKeyword"]');
        if (loaded && first) first.focus();
    }

    function closePanel() {
        root.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    }

    function bind() {
        toggle.addEventListener('click', function () {
            if (root.classList.contains('is-open')) {
                closePanel();
            } else {
                openPanel();
            }
        });
        panel.querySelector('.gpbs-close').addEventListener('click', closePanel);
        panel.querySelector('.gpbs-save').addEventListener('click', save);
        schemaSelect.addEventListener('change', toggleCustom);

        // Builders (Divi/Bricks) listen for shortcuts on the document; keep typing local.
        ['click', 'keydown', 'keyup', 'keypress', 'mousedown'].forEach(function (eventName) {
            panel.addEventListener(eventName, function (event) {
                event.stopPropagation();
            });
        });
    }

    // Values are interpolated into markup below, so escape them instead of trusting
    // the configuration to contain only safe text.
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[character];
        });
    }

    function build() {
        root = document.createElement('div');
        root.className = 'gpbs';

        var options = (cfg.schemaTypes || ['Article']).map(function (type) {
            var label = (type === 'Custom') ? 'Custom (raw JSON-LD)' : type;
            return '<option value="' + escapeHtml(type) + '">' + escapeHtml(label) + '</option>';
        }).join('');

        root.innerHTML =
            '<button type="button" class="gpbs-toggle" aria-expanded="false" aria-controls="gpbs-panel">' +
                '<span class="gpbs-dot" aria-hidden="true"></span>GoPixel SEO' +
                '<b class="gpbs-score">0</b>' +
            '</button>' +
            '<div class="gpbs-panel" id="gpbs-panel" role="dialog" aria-label="GoPixel SEO">' +
                '<div class="gpbs-head">' +
                    '<strong>GoPixel SEO</strong>' +
                    '<span class="gpbs-builder">' + escapeHtml(cfg.builder || '') + '</span>' +
                    '<button type="button" class="gpbs-close" aria-label="Close">&times;</button>' +
                '</div>' +
                '<div class="gpbs-body">' +
                    '<label class="gpbs-field">Focus Keyword<input type="text" data-gpbs="focusKeyword" autocomplete="off" /></label>' +
                    '<label class="gpbs-field">SEO Title<input type="text" data-gpbs="title" autocomplete="off" /></label>' +
                    '<label class="gpbs-field">Meta Description<textarea rows="3" data-gpbs="description"></textarea></label>' +
                    '<div class="gpbs-grid">' +
                        '<label class="gpbs-field">Robots<select data-gpbs="robotsIndex"><option value="index">index</option><option value="noindex">noindex</option></select></label>' +
                        '<label class="gpbs-field">Follow<select data-gpbs="robotsFollow"><option value="follow">follow</option><option value="nofollow">nofollow</option></select></label>' +
                    '</div>' +
                    '<label class="gpbs-field">Canonical URL<input type="url" data-gpbs="canonical" placeholder="https://..." /></label>' +
                    '<label class="gpbs-field">Schema Type<select data-gpbs="schemaType">' + options + '</select></label>' +
                    '<label class="gpbs-field gpbs-custom" hidden>Custom JSON-LD' +
                        '<textarea rows="6" data-gpbs="schemaData" spellcheck="false"></textarea>' +
                        '<span class="gpbs-hint">Used only with the Custom schema type. Invalid JSON is discarded on save.</span>' +
                    '</label>' +
                    '<div class="gpbs-actions">' +
                        '<button type="button" class="gpbs-save">Save SEO</button>' +
                        '<span class="gpbs-status" role="status">Ready</span>' +
                    '</div>' +
                '</div>' +
            '</div>';

        document.body.appendChild(root);

        panel = root.querySelector('.gpbs-panel');
        toggle = root.querySelector('.gpbs-toggle');
        statusEl = root.querySelector('.gpbs-status');
        scoreEl = root.querySelector('.gpbs-score');
        customWrap = root.querySelector('.gpbs-custom');
        schemaSelect = root.querySelector('[data-gpbs="schemaType"]');

        var nodes = panel.querySelectorAll('[data-gpbs]');
        for (var i = 0; i < nodes.length; i++) {
            fields[nodes[i].getAttribute('data-gpbs')] = nodes[i];
        }

        bind();
        toggleCustom();
    }

    function start() {
        if (document.body) {
            build();
        } else {
            document.addEventListener('DOMContentLoaded', build);
        }
    }

    start();
})();
`;

export const BUILDER_SEO_CSS = `
.gpbs {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 2147483000;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    line-height: 1.4;
    color: #0f172a;
}
.gpbs *,
.gpbs *::before,
.gpbs *::after {
    box-sizing: border-box;
}
.gpbs-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(135deg, #4f46e5, #7c3aed);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 10px 25px rgba(79, 70, 229, 0.35);
}
.gpbs-toggle:hover {
    filter: brightness(1.08);
}
.gpbs-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.25);
}
.gpbs-score {
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.22);
    font-size: 11px;
}
.gpbs-panel {
    display: none;
    width: 340px;
    max-height: min(78vh, 640px);
    margin-bottom: 12px;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
    overflow: hidden;
}
.gpbs.is-open .gpbs-panel {
    display: block;
}
.gpbs-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 14px;
    background: #0f172a;
    color: #fff;
}
.gpbs-head strong {
    font-size: 13px;
}
.gpbs-builder {
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.15);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}
.gpbs-close {
    margin-left: auto;
    border: 0;
    background: transparent;
    color: #cbd5f5;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
}
.gpbs-close:hover {
    color: #fff;
}
.gpbs-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
    max-height: calc(min(78vh, 640px) - 46px);
    overflow-y: auto;
}
.gpbs-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 11px;
    font-weight: 600;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}
.gpbs-field input,
.gpbs-field textarea,
.gpbs-field select {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    color: #0f172a;
    font-family: inherit;
    font-size: 13px;
    font-weight: 400;
    text-transform: none;
    letter-spacing: normal;
}
.gpbs-field textarea {
    resize: vertical;
    min-height: 60px;
}
.gpbs-field input:focus,
.gpbs-field textarea:focus,
.gpbs-field select:focus {
    outline: none;
    border-color: #4f46e5;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.15);
}
.gpbs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}
.gpbs-custom textarea {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11px;
}
.gpbs-hint {
    font-size: 10px;
    font-weight: 400;
    color: #64748b;
    text-transform: none;
    letter-spacing: normal;
}
.gpbs-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-top: 4px;
}
.gpbs-save {
    padding: 9px 16px;
    border: 0;
    border-radius: 8px;
    background: #4f46e5;
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
}
.gpbs-save:hover {
    background: #4338ca;
}
.gpbs-status {
    font-size: 11px;
    color: #64748b;
}
`;
