export const ADMIN_PHP = `<?php
/**
 * GoPixel SEO Studio - WordPress Admin UI & Menu Management
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Admin')) {

    class GoPixel_Admin {

        /**
         * Verification tokens are printed inside a meta tag, so only characters
         * that belong in one are kept.
         */
        private static function sanitize_verification_code($value) {
            $value = trim((string) $value);
            $value = preg_replace('/[^A-Za-z0-9._:\-]/', '', $value);
            return substr((string) $value, 0, 100);
        }

        /**
         * GA4/GTM/Universal Analytics measurement IDs only; anything else would
         * break the injected gtag snippet.
         */
        private static function sanitize_ga4_id($value) {
            $value = trim((string) $value);
            if ('' === $value) {
                return '';
            }
            return preg_match('/^(?:G|UA|GTM|AW)-[A-Za-z0-9\-]{4,24}$/', $value) ? $value : '';
        }

        public static function init() {
            add_action('admin_menu', array(__CLASS__, 'register_admin_menus'));
            add_action('admin_enqueue_scripts', array(__CLASS__, 'enqueue_admin_assets'));
            add_action('admin_init', array(__CLASS__, 'handle_admin_actions'));
            add_action('admin_notices', array(__CLASS__, 'render_seo_plugin_conflict_notice'));

            // Add SEO Score column to Posts and Pages list table
            $post_types = array('post', 'page');
            foreach ($post_types as $pt) {
                add_filter("manage_{$pt}_posts_columns", array(__CLASS__, 'add_seo_columns'));
                add_action("manage_{$pt}_posts_custom_column", array(__CLASS__, 'render_seo_column_content'), 10, 2);
                add_filter("manage_edit-{$pt}_sortable_columns", array(__CLASS__, 'sortable_seo_columns'));
            }
        }

        /**
         * Warns on GoPixel screens when another SEO plugin owns the frontend tags.
         * Silently skipping the head output would look like a broken plugin.
         */
        public static function render_seo_plugin_conflict_notice() {
            if (!class_exists('GoPixel_SEO_Studio_Plugin') || !GoPixel_SEO_Studio_Plugin::other_seo_plugin_active()) {
                return;
            }

            $screen = get_current_screen();
            if (!$screen || strpos((string) $screen->id, 'gopixel') === false) {
                return;
            }

            echo '<div class="notice notice-warning is-dismissible"><p><strong>';
            echo esc_html__('Another SEO plugin is active.', 'gopixel-seo-studio');
            echo '</strong> ';
            echo esc_html__('GoPixel SEO Studio has paused its own titles, meta descriptions, Open Graph tags, schema and XML sitemap so the two plugins cannot print duplicate tags. Your GoPixel settings and redirects keep working, and disabling the other SEO plugin hands the frontend tags back to GoPixel.', 'gopixel-seo-studio');
            echo '</p><button type="button" class="notice-dismiss"><span class="screen-reader-text">';
            echo esc_html__('Dismiss this notice.', 'gopixel-seo-studio');
            echo '</span></button></div>';
        }

        public static function enqueue_admin_assets($hook) {
            if (strpos($hook, 'gopixel') !== false || $hook === 'edit.php') {
                wp_enqueue_style(
                    'gopixel-admin-css',
                    GOPIXEL_SEO_URL . 'assets/css/gopixel-admin.css',
                    array(),
                    GOPIXEL_SEO_VERSION
                );
            }
        }

        public static function register_admin_menus() {
            add_menu_page(
                __('GoPixel SEO Studio', 'gopixel-seo-studio'),
                __('GoPixel SEO', 'gopixel-seo-studio'),
                'manage_options',
                'gopixel-seo',
                array(__CLASS__, 'render_dashboard_page'),
                'dashicons-chart-area',
                80
            );

            add_submenu_page('gopixel-seo', __('Dashboard & Modules', 'gopixel-seo-studio'), __('Dashboard', 'gopixel-seo-studio'), 'manage_options', 'gopixel-seo', array(__CLASS__, 'render_dashboard_page'));

            $active = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::get_active_modules() : array();
            $is_on = function($slug) use ($active) {
                return !empty($active[$slug]);
            };

            if ($is_on('ai_visibility') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('AI Visibility', 'gopixel-seo-studio'), __('AI Visibility', 'gopixel-seo-studio'), 'manage_options', 'gopixel-ai-visibility', array('GoPixel_Admin_Pages', 'render_ai_visibility_page'));
            }
            if ($is_on('seo_analyzer') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('SEO Analyzer', 'gopixel-seo-studio'), __('SEO Analyzer', 'gopixel-seo-studio'), 'manage_options', 'gopixel-seo-analyzer', array('GoPixel_Admin_Pages', 'render_seo_analyzer_page'));
            }
            if ($is_on('schema') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Schema (Structured Data)', 'gopixel-seo-studio'), __('Schema Builder', 'gopixel-seo-studio'), 'manage_options', 'gopixel-schema', array('GoPixel_Admin_Pages', 'render_schema_page'));
            }
            if ($is_on('monitor_404') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('404 Monitor', 'gopixel-seo-studio'), __('404 Monitor', 'gopixel-seo-studio'), 'manage_options', 'gopixel-404-monitor', array('GoPixel_Admin_Pages', 'render_404_monitor_page'));
            }
            if ($is_on('redirections')) {
                add_submenu_page('gopixel-seo', __('Redirections', 'gopixel-seo-studio'), __('Redirections', 'gopixel-seo-studio'), 'manage_options', 'gopixel-redirections', array(__CLASS__, 'render_redirections_page'));
            }
            if ($is_on('link_counter') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Link Counter', 'gopixel-seo-studio'), __('Link Counter', 'gopixel-seo-studio'), 'manage_options', 'gopixel-link-counter', array('GoPixel_Admin_Pages', 'render_link_counter_page'));
            }
            if ($is_on('image_seo') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Image SEO', 'gopixel-seo-studio'), __('Image SEO', 'gopixel-seo-studio'), 'manage_options', 'gopixel-image-seo', array('GoPixel_Admin_Pages', 'render_image_seo_page'));
            }
            if ($is_on('instant_indexing')) {
                add_submenu_page('gopixel-seo', __('Instant Indexing', 'gopixel-seo-studio'), __('Instant Indexing', 'gopixel-seo-studio'), 'manage_options', 'gopixel-indexing', array(__CLASS__, 'render_indexing_page'));
            }
            if ($is_on('llms_txt') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('LLMs.txt', 'gopixel-seo-studio'), __('LLMs.txt', 'gopixel-seo-studio'), 'manage_options', 'gopixel-llms-txt', array('GoPixel_Admin_Pages', 'render_llms_txt_page'));
            }
            if ($is_on('sitemap')) {
                add_submenu_page('gopixel-seo', __('XML Sitemap', 'gopixel-seo-studio'), __('XML Sitemap', 'gopixel-seo-studio'), 'manage_options', 'gopixel-sitemap', array(__CLASS__, 'render_sitemap_page'));
            }
            if ($is_on('news_sitemap') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('News Sitemap', 'gopixel-seo-studio'), __('News Sitemap', 'gopixel-seo-studio'), 'manage_options', 'gopixel-news-sitemap', array('GoPixel_Admin_Pages', 'render_news_sitemap_page'));
            }
            if ($is_on('video_sitemap') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Video Sitemap', 'gopixel-seo-studio'), __('Video Sitemap', 'gopixel-seo-studio'), 'manage_options', 'gopixel-video-sitemap', array('GoPixel_Admin_Pages', 'render_video_sitemap_page'));
            }
            if ($is_on('web_stories') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Google Web Stories', 'gopixel-seo-studio'), __('Web Stories', 'gopixel-seo-studio'), 'manage_options', 'gopixel-web-stories', array('GoPixel_Admin_Pages', 'render_web_stories_page'));
            }
            if ($is_on('podcast') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('Podcast', 'gopixel-seo-studio'), __('Podcast', 'gopixel-seo-studio'), 'manage_options', 'gopixel-podcast', array('GoPixel_Admin_Pages', 'render_podcast_page'));
            }
            if ($is_on('acf') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('ACF Support', 'gopixel-seo-studio'), __('ACF Support', 'gopixel-seo-studio'), 'manage_options', 'gopixel-acf', array('GoPixel_Admin_Pages', 'render_acf_page'));
            }
            if ($is_on('amp') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('AMP Support', 'gopixel-seo-studio'), __('AMP', 'gopixel-seo-studio'), 'manage_options', 'gopixel-amp', array('GoPixel_Admin_Pages', 'render_amp_page'));
            }
            if ($is_on('bbpress') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('bbPress Support', 'gopixel-seo-studio'), __('bbPress', 'gopixel-seo-studio'), 'manage_options', 'gopixel-bbpress', array('GoPixel_Admin_Pages', 'render_bbpress_page'));
            }
            if ($is_on('buddypress') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('BuddyPress Support', 'gopixel-seo-studio'), __('BuddyPress', 'gopixel-seo-studio'), 'manage_options', 'gopixel-buddypress', array('GoPixel_Admin_Pages', 'render_buddypress_page'));
            }
            if ($is_on('woocommerce') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('WooCommerce SEO', 'gopixel-seo-studio'), __('WooCommerce', 'gopixel-seo-studio'), 'manage_options', 'gopixel-woocommerce', array('GoPixel_Admin_Pages', 'render_woocommerce_page'));
            }
            if ($is_on('local_seo')) {
                add_submenu_page('gopixel-seo', __('Local SEO & Knowledge Graph', 'gopixel-seo-studio'), __('Local SEO', 'gopixel-seo-studio'), 'manage_options', 'gopixel-local-seo', array(__CLASS__, 'render_local_seo_page'));
            }
            if ($is_on('toc')) {
                add_submenu_page('gopixel-seo', __('Table of Contents (TOC)', 'gopixel-seo-studio'), __('Table of Contents', 'gopixel-seo-studio'), 'manage_options', 'gopixel-toc', array(__CLASS__, 'render_toc_page'));
            }
            if ($is_on('author_box')) {
                add_submenu_page('gopixel-seo', __('Author Box & E-E-A-T', 'gopixel-seo-studio'), __('Author Box', 'gopixel-seo-studio'), 'manage_options', 'gopixel-author-box', array(__CLASS__, 'render_author_box_page'));
            }
            if ($is_on('interlinking')) {
                add_submenu_page('gopixel-seo', __('Smart Interlinking', 'gopixel-seo-studio'), __('Interlinking', 'gopixel-seo-studio'), 'manage_options', 'gopixel-interlinking', array(__CLASS__, 'render_interlinking_page'));
            }
            if ($is_on('webmaster')) {
                add_submenu_page('gopixel-seo', __('Webmaster Tools', 'gopixel-seo-studio'), __('Webmaster Tools', 'gopixel-seo-studio'), 'manage_options', 'gopixel-webmaster', array(__CLASS__, 'render_webmaster_page'));
            }
            if ($is_on('file_editor') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('robots.txt Manager', 'gopixel-seo-studio'), __('robots.txt', 'gopixel-seo-studio'), 'manage_options', 'gopixel-file-editor', array('GoPixel_Admin_Pages', 'render_file_editor_page'));
            }
            if ($is_on('rss_feed') && class_exists('GoPixel_Admin_Pages')) {
                add_submenu_page('gopixel-seo', __('RSS Feed Optimizer', 'gopixel-seo-studio'), __('RSS Feed', 'gopixel-seo-studio'), 'manage_options', 'gopixel-rss', array('GoPixel_Admin_Pages', 'render_rss_feed_page'));
            }
            if ($is_on('analytics')) {
                add_submenu_page('gopixel-seo', __('Google Analytics & Console', 'gopixel-seo-studio'), __('Analytics & Console', 'gopixel-seo-studio'), 'manage_options', 'gopixel-analytics', array(__CLASS__, 'render_analytics_page'));
            }

            add_submenu_page('gopixel-seo', __('General Settings', 'gopixel-seo-studio'), __('General Settings', 'gopixel-seo-studio'), 'manage_options', 'gopixel-general', array(__CLASS__, 'render_general_page'));
            if (class_exists('GoPixel_Migrator')) {
                add_submenu_page('gopixel-seo', __('Migration & Import', 'gopixel-seo-studio'), __('Migration', 'gopixel-seo-studio'), 'manage_options', 'gopixel-migration', array('GoPixel_Migrator', 'render_page'));
            }
            add_submenu_page('gopixel-seo', __('Content AI', 'gopixel-seo-studio'), __('Content AI (Gemini)', 'gopixel-seo-studio'), 'manage_options', 'gopixel-content-ai', array(__CLASS__, 'render_content_ai_page'));

        }

        public static function handle_admin_actions() {
            if (!current_user_can('manage_options')) return;

            self::restore_pending_notices();

            if (class_exists('GoPixel_Admin_Pages')) {
                GoPixel_Admin_Pages::handle_module_saves();
            }

            // Smart Interlinking rules
            if (class_exists('GoPixel_Interlinking')) {
                self::handle_interlinking_rules();
            }

            // Save General / AI Settings
            if (isset($_POST['gopixel_save_options']) && check_admin_referer('gopixel_options_nonce')) {
                $opts = get_option('gopixel_seo_options', array());
                // The field renders masked and empty, so a blank submit means "keep the
                // stored key" instead of wiping it; removal is an explicit checkbox.
                // Credentials live in their own non-autoloaded option, never here.
                unset($opts['gemini_api_key'], $opts['indexnow_api_key']);
                $submitted_key = isset($_POST['gemini_api_key']) ? trim(sanitize_text_field(wp_unslash($_POST['gemini_api_key']))) : '';
                if (isset($_POST['clear_gemini_api_key'])) {
                    gopixel_seo_set_credential('gemini_api_key', '');
                } elseif ('' !== $submitted_key) {
                    gopixel_seo_set_credential('gemini_api_key', $submitted_key);
                }
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this plugin's sanitize_schema_type() allow-list.
                $opts['default_schema_type'] = (isset($_POST['default_schema_type']) ? GoPixel_SEO_Studio_Plugin::sanitize_schema_type(wp_unslash($_POST['default_schema_type'])) : 'Article');
                $opts['title_separator'] = (isset($_POST['title_separator']) ? sanitize_text_field(wp_unslash($_POST['title_separator'])) : '');
                $opts['auto_generate_slug'] = isset($_POST['auto_generate_slug']);
                $opts['noindex_empty_taxonomies'] = isset($_POST['noindex_empty_taxonomies']);
                $opts['auto_image_alt'] = isset($_POST['auto_image_alt']);
                $opts['auto_image_title'] = isset($_POST['auto_image_title']);
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                $opts['google_site_verification'] = self::sanitize_verification_code(isset($_POST['google_site_verification']) ? wp_unslash($_POST['google_site_verification']) : '');
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                $opts['bing_site_verification'] = self::sanitize_verification_code(isset($_POST['bing_site_verification']) ? wp_unslash($_POST['bing_site_verification']) : '');
                update_option('gopixel_seo_options', $opts);
                update_option('gopixel_delete_data_on_uninstall', isset($_POST['delete_data_on_uninstall']) ? 1 : 0);

                add_settings_error('gopixel_messages', 'gopixel_saved', __('Settings saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Local SEO Settings
            if (isset($_POST['gopixel_save_local_seo']) && check_admin_referer('gopixel_local_seo_nonce')) {
                $local_opts = array(
                    'business_type'   => (isset($_POST['business_type']) ? sanitize_text_field(wp_unslash($_POST['business_type'])) : ''),
                    'business_name'   => (isset($_POST['business_name']) ? sanitize_text_field(wp_unslash($_POST['business_name'])) : ''),
                    'alternate_name'  => (isset($_POST['alternate_name']) ? sanitize_text_field(wp_unslash($_POST['alternate_name'])) : ''),
                    'url'             => (isset($_POST['url']) ? esc_url_raw(wp_unslash($_POST['url'])) : ''),
                    'street_address'  => (isset($_POST['street_address']) ? sanitize_text_field(wp_unslash($_POST['street_address'])) : ''),
                    'locality'        => (isset($_POST['locality']) ? sanitize_text_field(wp_unslash($_POST['locality'])) : ''),
                    'region'          => (isset($_POST['region']) ? sanitize_text_field(wp_unslash($_POST['region'])) : ''),
                    'postal_code'     => (isset($_POST['postal_code']) ? sanitize_text_field(wp_unslash($_POST['postal_code'])) : ''),
                    'country'         => (isset($_POST['country']) ? sanitize_text_field(wp_unslash($_POST['country'])) : ''),
                    'latitude'        => (isset($_POST['latitude']) ? sanitize_text_field(wp_unslash($_POST['latitude'])) : ''),
                    'longitude'       => (isset($_POST['longitude']) ? sanitize_text_field(wp_unslash($_POST['longitude'])) : ''),
                    'telephone'       => (isset($_POST['telephone']) ? sanitize_text_field(wp_unslash($_POST['telephone'])) : ''),
                    'email'           => (isset($_POST['email']) ? sanitize_email(wp_unslash($_POST['email'])) : ''),
                    'price_range'     => (isset($_POST['price_range']) ? sanitize_text_field(wp_unslash($_POST['price_range'])) : ''),
                    'social_profiles' => (isset($_POST['social_profiles']) ? sanitize_textarea_field(wp_unslash($_POST['social_profiles'])) : ''),
                );
                update_option('gopixel_local_seo_options', $local_opts);
                add_settings_error('gopixel_messages', 'local_seo_saved', __('Local SEO settings saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            // Save TOC Settings
            if (isset($_POST['gopixel_save_toc']) && check_admin_referer('gopixel_toc_nonce')) {
                $toc_opts = array(
                    'enabled'     => isset($_POST['toc_enabled']),
                    'title'       => (isset($_POST['toc_title']) ? sanitize_text_field(wp_unslash($_POST['toc_title'])) : ''),
                    'depth'       => (isset($_POST['toc_depth']) ? intval(wp_unslash($_POST['toc_depth'])) : 0),
                    'collapsible' => isset($_POST['toc_collapsible']),
                    'auto_insert' => isset($_POST['toc_auto_insert']),
                );
                update_option('gopixel_toc_options', $toc_opts);
                add_settings_error('gopixel_messages', 'toc_saved', __('Table of Contents settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Author Box Settings
            if (isset($_POST['gopixel_save_author_box']) && check_admin_referer('gopixel_author_nonce')) {
                $author_opts = array(
                    'enabled'       => isset($_POST['author_enabled']),
                    'author_name'   => (isset($_POST['author_name']) ? sanitize_text_field(wp_unslash($_POST['author_name'])) : ''),
                    'author_title'  => (isset($_POST['author_title']) ? sanitize_text_field(wp_unslash($_POST['author_title'])) : ''),
                    'bio'           => (isset($_POST['bio']) ? sanitize_textarea_field(wp_unslash($_POST['bio'])) : ''),
                    'avatar_url'    => (isset($_POST['avatar_url']) ? esc_url_raw(wp_unslash($_POST['avatar_url'])) : ''),
                    'website'       => (isset($_POST['website']) ? esc_url_raw(wp_unslash($_POST['website'])) : ''),
                    'twitter'       => (isset($_POST['twitter']) ? esc_url_raw(wp_unslash($_POST['twitter'])) : ''),
                    'linkedin'      => (isset($_POST['linkedin']) ? esc_url_raw(wp_unslash($_POST['linkedin'])) : ''),
                    'github'        => (isset($_POST['github']) ? esc_url_raw(wp_unslash($_POST['github'])) : ''),
                    'auto_append'   => isset($_POST['auto_append']),
                    'enable_schema' => isset($_POST['enable_schema']),
                );
                update_option('gopixel_author_box_options', $author_opts);
                add_settings_error('gopixel_messages', 'author_saved', __('Author Box settings saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            // Submit Instant Indexing
            if (isset($_POST['gopixel_submit_urls']) && check_admin_referer('gopixel_index_nonce')) {
                $urls_raw = (isset($_POST['indexnow_urls']) ? sanitize_textarea_field(wp_unslash($_POST['indexnow_urls'])) : '');
                $urls = array_filter(array_map('trim', explode("\\n", $urls_raw)));
                if (!empty($urls) && class_exists('GoPixel_Instant_Indexing')) {
                    GoPixel_Instant_Indexing::submit_urls($urls);
                    add_settings_error('gopixel_messages', 'index_submitted', __('URLs submitted successfully via IndexNow API.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Save Webmaster Tools
            if (isset($_POST['gopixel_save_webmaster']) && check_admin_referer('gopixel_webmaster_nonce')) {
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- the pasted value is parsed for its content="" attribute by $extract_code below, which sanitizes the result.
                $google_raw = isset($_POST['google_verify']) ? trim(wp_unslash($_POST['google_verify'])) : '';
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- the pasted value is parsed for its content="" attribute by $extract_code below, which sanitizes the result.
                $bing_raw   = isset($_POST['bing_verify']) ? trim(wp_unslash($_POST['bing_verify'])) : '';

                // Helper to extract content="value" if user pasted a full <meta> tag
                $extract_code = function($input) {
                    if (preg_match('/content[[:space:]]*=[[:space:]]*("([^"]*)"|\\x27([^\\x27]*)\\x27)/i', $input, $m)) {
                        return self::sanitize_verification_code((isset($m[2]) && '' !== $m[2]) ? $m[2] : (isset($m[3]) ? $m[3] : ''));
                    }
                    return self::sanitize_verification_code($input);
                };

                $google_v = $extract_code($google_raw);
                $bing_v   = $extract_code($bing_raw);

                $webmaster_opts = array(
                    'google_verify'    => $google_v,
                    'bing_verify'      => $bing_v,
                    // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                    'baidu_verify'     => self::sanitize_verification_code(isset($_POST['baidu_verify']) ? wp_unslash($_POST['baidu_verify']) : ''),
                    // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                    'yandex_verify'    => self::sanitize_verification_code(isset($_POST['yandex_verify']) ? wp_unslash($_POST['yandex_verify']) : ''),
                    // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                    'pinterest_verify' => self::sanitize_verification_code(isset($_POST['pinterest_verify']) ? wp_unslash($_POST['pinterest_verify']) : ''),
                    // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_verification_code() allow-list.
                    'norton_verify'    => self::sanitize_verification_code(isset($_POST['norton_verify']) ? wp_unslash($_POST['norton_verify']) : ''),
                );
                update_option('gopixel_webmaster_options', $webmaster_opts);

                $main_opts = get_option('gopixel_seo_options', array());
                $main_opts['google_site_verification'] = $google_v;
                $main_opts['bing_site_verification'] = $bing_v;
                update_option('gopixel_seo_options', $main_opts);

                add_settings_error('gopixel_messages', 'gopixel_webmaster_saved', __('Webmaster verification codes saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Analytics & Search Console Settings
            if (isset($_POST['gopixel_save_analytics']) && check_admin_referer('gopixel_analytics_nonce')) {
                $current = get_option('gopixel_analytics_options', array());
                // Same rule as the Gemini key: the field renders empty, so a blank
                // submit keeps the stored credential and removal is explicit.
                $submitted_gsc_key = isset($_POST['gsc_api_key']) ? trim(sanitize_text_field(wp_unslash($_POST['gsc_api_key']))) : '';
                if (isset($_POST['clear_gsc_api_key'])) {
                    gopixel_seo_set_credential('gsc_api_key', '');
                } elseif ('' !== $submitted_gsc_key) {
                    gopixel_seo_set_credential('gsc_api_key', $submitted_gsc_key);
                }

                $ga4_raw   = isset($_POST['ga4_id']) ? trim(sanitize_text_field(wp_unslash($_POST['ga4_id']))) : '';
                $ga4_id    = self::sanitize_ga4_id($ga4_raw);
                if ('' !== $ga4_raw && '' === $ga4_id) {
                    add_settings_error('gopixel_messages', 'gopixel_ga4_invalid', __('The GA4 measurement ID must look like G-XXXXXXXXXX. The previous ID was kept.', 'gopixel-seo-studio'), 'error');
                }
                $analytics_opts = array(
                    'ga4_id'           => ('' !== $ga4_raw && '' === $ga4_id) ? (isset($current['ga4_id']) ? (string) $current['ga4_id'] : '') : $ga4_id,
                    'enable_gtag'      => isset($_POST['enable_gtag']),
                    'exclude_admins'   => isset($_POST['exclude_admins']),
                    'anonymize_ip'     => isset($_POST['anonymize_ip']),
                    'gsc_property'     => (isset($_POST['gsc_property']) ? sanitize_text_field(wp_unslash($_POST['gsc_property'])) : ''),
                    'last_ping_time'   => isset($current['last_ping_time']) ? $current['last_ping_time'] : '',
                    'last_ping_status' => isset($current['last_ping_status']) ? $current['last_ping_status'] : '',
                );
                update_option('gopixel_analytics_options', $analytics_opts);
                add_settings_error('gopixel_messages', 'gopixel_analytics_saved', __('Google Analytics & Search Console settings saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            // Ping sitemaps (Bing)
            if (isset($_POST['gopixel_ping_sitemaps']) && check_admin_referer('gopixel_ping_nonce')) {
                if (class_exists('GoPixel_Analytics')) {
                    $results = GoPixel_Analytics::ping_sitemaps();
                    add_settings_error('gopixel_messages', 'gopixel_ping_sent', sprintf(/* translators: %s: response from the Bing sitemap ping. */ __('XML sitemap pinged. Bing: %s', 'gopixel-seo-studio'), esc_html($results['bing'])), 'updated');
                }
            }

            // Add Redirection Rule
            if (isset($_POST['gopixel_add_redirect']) && check_admin_referer('gopixel_redirect_nonce')) {
                $source = (isset($_POST['redirect_source']) ? sanitize_text_field(wp_unslash($_POST['redirect_source'])) : '');
                $target = (isset($_POST['redirect_target']) ? sanitize_text_field(wp_unslash($_POST['redirect_target'])) : '');
                $code = (isset($_POST['redirect_code']) ? intval(wp_unslash($_POST['redirect_code'])) : 0);

                // 410/451 rules answer with a status only, so they need no destination.
                $status_only = in_array($code, array(410, 451), true);

                if (class_exists('GoPixel_Redirections')) {
                    if ('' === $source) {
                        add_settings_error('gopixel_messages', 'gopixel_redirect_err', __('A source URL is required.', 'gopixel-seo-studio'), 'error');
                    } elseif (!$status_only && '' === $target) {
                        add_settings_error('gopixel_messages', 'gopixel_redirect_target_missing', __('A destination URL is required for 301/302/307/308 redirects.', 'gopixel-seo-studio'), 'error');
                    } elseif (GoPixel_Redirections::add_redirect($source, $target, $code)) {
                        add_settings_error('gopixel_messages', 'gopixel_redirect_added', __('Redirection rule added successfully!', 'gopixel-seo-studio'), 'updated');
                    } elseif ('limit' === GoPixel_Redirections::$last_error) {
                        add_settings_error('gopixel_messages', 'gopixel_redirect_limit', __('The redirection list is full (500 rules). Delete a rule before adding another.', 'gopixel-seo-studio'), 'error');
                    } else {
                        add_settings_error('gopixel_messages', 'gopixel_redirect_bad_target', __('The destination must be an absolute http(s) URL or a site-relative path.', 'gopixel-seo-studio'), 'error');
                    }
                }
            }

            // Delete Redirection Rule
            $gopixel_delete_id = isset($_GET['id']) ? sanitize_text_field(wp_unslash($_GET['id'])) : '';
            if (isset($_GET['action']) && 'delete_redirect' === sanitize_key(wp_unslash($_GET['action'])) && '' !== $gopixel_delete_id && check_admin_referer('delete_redirect_' . $gopixel_delete_id)) {
                if (class_exists('GoPixel_Redirections')) {
                    GoPixel_Redirections::delete_redirect($gopixel_delete_id);
                    add_settings_error('gopixel_messages', 'gopixel_redirect_del', __('Redirection rule deleted.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Clear 404 Logs
            if (isset($_POST['gopixel_clear_404']) && check_admin_referer('gopixel_clear_404_nonce')) {
                if (class_exists('GoPixel_Redirections')) {
                    GoPixel_Redirections::clear_404_logs();
                    add_settings_error('gopixel_messages', 'gopixel_404_cleared', __('All 404 error logs have been cleared.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Save Sitemap Settings
            if (isset($_POST['gopixel_save_sitemap']) && check_admin_referer('gopixel_sitemap_nonce')) {
                $sitemap_opts = array(
                    'enable_images'       => isset($_POST['enable_images']),
                    'enable_videos'       => isset($_POST['enable_videos']),
                    'enable_webstories'   => isset($_POST['enable_webstories']),
                    'items_per_page'      => (isset($_POST['items_per_page']) ? intval(wp_unslash($_POST['items_per_page'])) : 0),
                    'exclude_empty_terms' => isset($_POST['exclude_empty_terms']),
                );
                update_option('gopixel_sitemap_options', $sitemap_opts);
                add_settings_error('gopixel_messages', 'gopixel_sitemap_saved', __('Sitemap settings saved successfully.', 'gopixel-seo-studio'), 'updated');
            }

            self::maybe_redirect_after_save();
        }

        /**
         * Post/Redirect/Get for every GoPixel admin POST, so a refresh does not
         * resubmit the last action. Notices are stashed as a transient and put
         * back by restore_pending_notices() on the redirect target.
         */
        private static function maybe_redirect_after_save() {
            // phpcs:ignore WordPress.Security.NonceVerification.Missing -- this helper only builds the Post/Redirect/Get target; every handler verifies its own nonce before it saves anything.
            if (empty($_POST['_wpnonce']) || empty($_POST['_wp_http_referer'])) {
                return;
            }

            // phpcs:ignore WordPress.Security.NonceVerification.Missing -- the handler that processed the request already verified its nonce; this only reads the referer.
            $referer = esc_url_raw(wp_unslash($_POST['_wp_http_referer']));
            if (false === strpos($referer, 'page=gopixel')) {
                return;
            }

            // settings_errors() does not run on this request, so stash the
            // notices for the redirect target to print.
            $notices = get_settings_errors('gopixel_messages');
            if (!empty($notices)) {
                set_transient('gopixel_admin_notices_' . get_current_user_id(), $notices, 60);
            }

            wp_safe_redirect(add_query_arg('gopixel_saved', '1', $referer));
            exit;
        }

        /**
         * Prints the notices stashed by maybe_redirect_after_save().
         */
        private static function restore_pending_notices() {
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only flag that restores notices; nothing is saved here.
            if (empty($_GET['gopixel_saved'])) {
                return;
            }

            $key     = 'gopixel_admin_notices_' . get_current_user_id();
            $pending = get_transient($key);
            if (!is_array($pending)) {
                return;
            }

            delete_transient($key);
            global $wp_settings_errors;
            $wp_settings_errors = array_merge((array) $wp_settings_errors, $pending);
        }

        // ----------------------------------------------------
        // Posts Table Custom Columns
        // ----------------------------------------------------
        public static function add_seo_columns($columns) {
            $new_columns = array();
            foreach ($columns as $key => $title) {
                $new_columns[$key] = $title;
                if ($key === 'title') {
                    $new_columns['gopixel_seo_score'] = __('SEO Score', 'gopixel-seo-studio');
                    $new_columns['gopixel_focus_kw'] = __('Focus Keyword', 'gopixel-seo-studio');
                    $new_columns['gopixel_links'] = __('Links', 'gopixel-seo-studio');
                }
            }
            return $new_columns;
        }

        public static function render_seo_column_content($column_name, $post_id) {
            if ($column_name === 'gopixel_seo_score') {
                $score = get_post_meta($post_id, '_gopixel_seo_score', true);
                $score = ($score !== '') ? intval($score) : 0;
                $color_class = $score >= 80 ? 'gopixel-badge-green' : ($score >= 50 ? 'gopixel-badge-yellow' : 'gopixel-badge-red');
                $robots = get_post_meta($post_id, '_gopixel_robots_index', true);

                echo '<div class="gopixel-score-pill ' . esc_attr($color_class) . '">';
                echo '<strong>' . esc_html($score) . '</strong> / 100';
                echo '</div>';
                if ($robots === 'noindex') {
                    echo '<span class="gopixel-noindex-tag">NOINDEX</span>';
                }
            }

            if ($column_name === 'gopixel_focus_kw') {
                $kw = get_post_meta($post_id, '_gopixel_focus_keyword', true);
                if (!empty($kw)) {
                    echo '<span class="gopixel-keyword-pill">' . esc_html($kw) . '</span>';
                } else {
                    echo '<span class="gopixel-na">—</span>';
                }
            }

            if ($column_name === 'gopixel_links') {
                $post = get_post($post_id);
                $content = $post ? $post->post_content : '';
                preg_match_all('/<a\\s+/i', $content, $matches);
                $count = !empty($matches[0]) ? count($matches[0]) : 0;
                echo '<span title="Total links in content">🔗 ' . (int) $count . '</span>';
            }
        }

        public static function sortable_seo_columns($columns) {
            $columns['gopixel_seo_score'] = 'gopixel_seo_score';
            return $columns;
        }

        // ----------------------------------------------------
        // Render Admin Pages
        // ----------------------------------------------------
        public static function render_dashboard_page() {
            settings_errors('gopixel_messages');
            $active = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::get_active_modules() : array();
            $modules = array(
                array('id' => 'ai_visibility', 'name' => 'AI Visibility', 'cat' => 'AI & Audits', 'page' => 'gopixel-ai-visibility', 'desc' => 'Audit citation readiness for ChatGPT, Perplexity, Gemini, Claude, and AI crawler directives.'),
                array('id' => 'seo_analyzer', 'name' => 'SEO Analyzer', 'cat' => 'AI & Audits', 'page' => 'gopixel-seo-analyzer', 'desc' => 'Run site-wide technical, performance, security, and AI readiness audits.'),
                array('id' => 'monitor_404', 'name' => '404 Monitor', 'cat' => 'Technical', 'page' => 'gopixel-404-monitor', 'desc' => 'Capture 404 hits with referers and convert broken URLs into 301 redirects.'),
                array('id' => 'redirections', 'name' => 'Redirections', 'cat' => 'Technical', 'page' => 'gopixel-redirections', 'desc' => 'Manage 301, 302, 307, 410, and 451 redirect rules with hit counters.'),
                array('id' => 'schema', 'name' => 'Schema (Structured Data)', 'cat' => 'Schema', 'page' => 'gopixel-schema', 'desc' => '48+ Schema.org JSON-LD types including Article, Product, FAQ, Recipe, Event, Podcast, Job, plus custom raw JSON-LD.'),
                array('id' => 'llms_txt', 'name' => 'LLMs Txt', 'cat' => 'AI & Audits', 'page' => 'gopixel-llms-txt', 'desc' => 'Serve curated Markdown /llms.txt and /llms-full.txt indexes for AI models.'),
                array('id' => 'link_counter', 'name' => 'Link Counter', 'cat' => 'Core SEO', 'page' => 'gopixel-link-counter', 'desc' => 'Count internal outbound, external outbound, and incoming links with orphan page alerts.'),
                array('id' => 'image_seo', 'name' => 'Image SEO', 'cat' => 'Core SEO', 'page' => 'gopixel-image-seo', 'desc' => 'Automatically inject missing ALT, Title, and lazy-loading attributes via templates.'),
                array('id' => 'instant_indexing', 'name' => 'Instant Indexing', 'cat' => 'Technical', 'page' => 'gopixel-indexing', 'desc' => 'Submit published URLs instantly to IndexNow (Bing, Yandex, Naver, Seznam).'),
                array('id' => 'sitemap', 'name' => 'XML Sitemap', 'cat' => 'Sitemaps', 'page' => 'gopixel-sitemap', 'desc' => 'Fast XML sitemap index with post, page, taxonomy, and image sitemaps.'),
                array('id' => 'news_sitemap', 'name' => 'News Sitemap', 'cat' => 'Sitemaps', 'page' => 'gopixel-news-sitemap', 'desc' => 'Google News compliant /news-sitemap.xml with 48-hour publishing window.'),
                array('id' => 'video_sitemap', 'name' => 'Video Sitemap', 'cat' => 'Sitemaps', 'page' => 'gopixel-video-sitemap', 'desc' => 'Auto-detect YouTube, Vimeo, Wistia, and MP4 embeds for /video-sitemap.xml.'),
                array('id' => 'web_stories', 'name' => 'Google Web Stories', 'cat' => 'Sitemaps', 'page' => 'gopixel-web-stories', 'desc' => 'Publisher metadata, AMP-safe OpenGraph, and /web-story-sitemap.xml.'),
                array('id' => 'podcast', 'name' => 'Podcast', 'cat' => 'Sitemaps', 'page' => 'gopixel-podcast', 'desc' => 'Apple Podcasts & Spotify RSS feed (/feed/podcast) plus PodcastEpisode JSON-LD.'),
                array('id' => 'acf', 'name' => 'ACF Support', 'cat' => 'Integrations', 'page' => 'gopixel-acf', 'desc' => 'Scan Advanced Custom Fields in SEO analysis, sitemaps, and %acf(field)% variables.'),
                array('id' => 'amp', 'name' => 'AMP Support', 'cat' => 'Integrations', 'page' => 'gopixel-amp', 'desc' => 'Inject canonicals, OpenGraph, and Schema cleanly in AMP and AMPforWP.'),
                array('id' => 'bbpress', 'name' => 'bbPress Support', 'cat' => 'Integrations', 'page' => 'gopixel-bbpress', 'desc' => 'Forum/Topic SEO templates and DiscussionForumPosting / QAPage Schema.'),
                array('id' => 'buddypress', 'name' => 'BuddyPress Support', 'cat' => 'Integrations', 'page' => 'gopixel-buddypress', 'desc' => 'Member Profile & Group SEO with ProfilePage / Person Schema.'),
                array('id' => 'woocommerce', 'name' => 'WooCommerce', 'cat' => 'Integrations', 'page' => 'gopixel-woocommerce', 'desc' => 'Product & Offer Schema, GTIN/SKU metadata, and clean store URL slugs.'),
                array('id' => 'local_seo', 'name' => 'Local SEO', 'cat' => 'Schema', 'page' => 'gopixel-local-seo', 'desc' => 'LocalBusiness Knowledge Graph JSON-LD, hours, and [gopixel_local_seo] shortcode.'),
                array('id' => 'toc', 'name' => 'Table of Contents', 'cat' => 'Core SEO', 'page' => 'gopixel-toc', 'desc' => 'Automatic H2-H4 jump links and [gopixel_toc] shortcode.'),
                array('id' => 'author_box', 'name' => 'Author Box & E-E-A-T', 'cat' => 'Core SEO', 'page' => 'gopixel-author-box', 'desc' => 'Author bio card and Person Schema via [gopixel_author_box].'),
                array('id' => 'interlinking', 'name' => 'Smart Interlinking', 'cat' => 'Core SEO', 'page' => 'gopixel-interlinking', 'desc' => 'Automated keyword-to-URL linking and [gopixel_related_links] widget.'),
                array('id' => 'analytics', 'name' => 'Analytics & GSC', 'cat' => 'Technical', 'page' => 'gopixel-analytics', 'desc' => 'Lightweight GA4 gtag.js tracking and instant search engine sitemap ping.'),
                array('id' => 'webmaster', 'name' => 'Webmaster Tools', 'cat' => 'Technical', 'page' => 'gopixel-webmaster', 'desc' => 'Site verification tags for Google, Bing, Baidu, Yandex, and Pinterest.'),
                array('id' => 'file_editor', 'name' => 'robots.txt Manager', 'cat' => 'Technical', 'page' => 'gopixel-file-editor', 'desc' => 'Edit the virtual robots.txt served by WordPress: crawler directives, AI bot rules, and the sitemap pointer.'),
                array('id' => 'rss_feed', 'name' => 'RSS Feed Optimizer', 'cat' => 'Core SEO', 'page' => 'gopixel-rss', 'desc' => 'Append source attribution before and after feed entries and strip embedded media from RSS.'),
            );
            $cat_styles = array(
                'AI & Audits'  => 'ai',
                'Core SEO'     => 'core',
                'Sitemaps'     => 'sitemaps',
                'Schema'       => 'schema',
                'Integrations' => 'integrations',
                'Technical'    => 'technical',
            );
            $cat_icons = array(
                'ai'           => 'dashicons-lightbulb',
                'core'         => 'dashicons-search',
                'sitemaps'     => 'dashicons-networking',
                'schema'       => 'dashicons-database',
                'integrations' => 'dashicons-admin-plugins',
                'technical'    => 'dashicons-admin-tools',
            );
            $enabled_count = 0;
            foreach ($modules as $m) {
                if (!empty($active[$m['id']])) $enabled_count++;
            }
            ?>
            <div class="wrap gopixel-wrap">
                <div class="gopixel-header" style="background:#0f172a;color:#fff;padding:24px;border-radius:10px;margin-bottom:20px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
                        <div>
                            <h1 style="color:#fff;margin:0 0 6px 0;font-size:22px;">GoPixel SEO Studio &mdash; v<?php echo esc_html(GOPIXEL_SEO_VERSION); ?></h1>
                            <p style="margin:0;color:#94a3b8;font-size:13px;">Toggle modules below to dynamically load hooks and show/hide submenus in your WordPress sidebar &middot; <?php echo (int) $enabled_count; ?> of <?php echo (int) count($modules); ?> active</p>
                            <p style="margin:8px 0 0 0;font-size:13px;"><a href="https://tastewp.com" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;font-weight:700;text-decoration:underline;">Try it out on a free dummy site &rarr;</a></p>
                        </div>
                        <form method="post" style="display:flex;gap:8px;">
                            <?php wp_nonce_field('gopixel_modules_nonce'); ?>
                            <button type="submit" name="gopixel_bulk_modules" value="enable_all" class="button button-primary">Enable All</button>
                            <button type="submit" name="gopixel_bulk_modules" value="recommended" class="button">Reset Recommended</button>
                        </form>
                    </div>
                </div>

                <div class="gopixel-modules-grid">
                    <?php foreach ($modules as $mod):
                        $is_active = !empty($active[$mod['id']]);
                        $cat_key   = isset($cat_styles[$mod['cat']]) ? $cat_styles[$mod['cat']] : 'core';
                    ?>
                    <div class="gopixel-module-card gopixel-cat-<?php echo esc_attr($cat_key); ?> <?php echo $is_active ? 'is-active' : 'is-inactive'; ?>">
                        <span class="gopixel-card-glow" aria-hidden="true"></span>
                        <div class="gopixel-module-body">
                            <div class="gopixel-module-head">
                                <span class="dashicons <?php echo esc_attr($cat_icons[$cat_key]); ?> gopixel-module-icon" aria-hidden="true"></span>
                                <div class="gopixel-module-tags">
                                    <span class="gopixel-cat-chip"><?php echo esc_html($mod['cat']); ?></span>
                                    <span class="gopixel-state-dot <?php echo $is_active ? 'is-on' : 'is-off'; ?>" aria-hidden="true"></span>
                                    <span class="gopixel-state-text"><?php echo $is_active ? 'Active' : 'Inactive'; ?></span>
                                </div>
                            </div>
                            <h3><?php echo esc_html($mod['name']); ?></h3>
                            <p><?php echo esc_html($mod['desc']); ?></p>
                        </div>
                        <div class="gopixel-module-footer">
                            <?php if ($is_active): ?>
                                <a href="<?php echo esc_url(admin_url('admin.php?page=' . $mod['page'])); ?>" class="gopixel-card-link">Open Settings <span aria-hidden="true">&rarr;</span></a>
                            <?php else: ?>
                                <span class="gopixel-card-muted">Module disabled</span>
                            <?php endif; ?>
                            <form method="post" class="gopixel-card-form">
                                <?php wp_nonce_field('gopixel_modules_nonce'); ?>
                                <button type="submit" name="gopixel_toggle_module" value="<?php echo esc_attr($mod['id']); ?>" class="gopixel-card-btn <?php echo $is_active ? 'is-secondary' : 'is-primary'; ?>">
                                    <?php echo $is_active ? 'Disable' : 'Enable'; ?>
                                </button>
                            </form>
                        </div>
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
            <?php
        }

        public static function render_local_seo_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Local_Seo') ? GoPixel_Local_Seo::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Local SEO & Knowledge Graph', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Configure your business details to power rich Google Local Knowledge Graph cards and the [gopixel_local_seo] shortcode.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#e0e7ff;border-left:4px solid #4f46e5;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
                    <strong>Shortcode Available:</strong> <code>[gopixel_local_seo show_map="true" show_hours="true"]</code>
                </div>

                <form method="post" action="">
                    <?php wp_nonce_field('gopixel_local_seo_nonce'); ?>
                    <table class="form-table">
                        <tr>
                            <th><label><?php esc_html_e('Business Type (Schema.org)', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <select name="business_type">
                                    <option value="LocalBusiness" <?php selected($opts['business_type'], 'LocalBusiness'); ?>>LocalBusiness (General)</option>
                                    <option value="ProfessionalService" <?php selected($opts['business_type'], 'ProfessionalService'); ?>>ProfessionalService (Agency / Tech)</option>
                                    <option value="Store" <?php selected($opts['business_type'], 'Store'); ?>>Store / Retail</option>
                                    <option value="Restaurant" <?php selected($opts['business_type'], 'Restaurant'); ?>>Restaurant</option>
                                    <option value="MedicalBusiness" <?php selected($opts['business_type'], 'MedicalBusiness'); ?>>MedicalBusiness</option>
                                </select>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Business Name', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="business_name" value="<?php echo esc_attr($opts['business_name']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Website URL', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="url" name="url" value="<?php echo esc_attr($opts['url']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Street Address', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="street_address" value="<?php echo esc_attr($opts['street_address']); ?>" class="large-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('City / Locality', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="locality" value="<?php echo esc_attr($opts['locality']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('State / Region', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="region" value="<?php echo esc_attr($opts['region']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Postal Code', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="postal_code" value="<?php echo esc_attr($opts['postal_code']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Country Code', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="country" value="<?php echo esc_attr($opts['country']); ?>" class="small-text" placeholder="IN" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Telephone', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="telephone" value="<?php echo esc_attr($opts['telephone']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Email Address', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="email" name="email" value="<?php echo esc_attr($opts['email']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Coordinates (Lat / Long)', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <input type="text" name="latitude" value="<?php echo esc_attr($opts['latitude']); ?>" placeholder="12.9716" style="width:120px;" />
                                <input type="text" name="longitude" value="<?php echo esc_attr($opts['longitude']); ?>" placeholder="77.5946" style="width:120px;" />
                            </td>
                        </tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_local_seo" class="button button-primary" value="<?php esc_attr_e('Save Local SEO Settings', 'gopixel-seo-studio'); ?>" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_toc_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_TOC') ? GoPixel_TOC::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Table of Contents (TOC) Settings', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Improve content readability and get Google jump-sitelinks in search results with Table of Contents.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#e0e7ff;border-left:4px solid #4f46e5;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
                    <strong>Shortcode Available:</strong> <code>[gopixel_toc title="Table of Contents" depth="3"]</code>
                </div>

                <form method="post" action="">
                    <?php wp_nonce_field('gopixel_toc_nonce'); ?>
                    <table class="form-table">
                        <tr>
                            <th><label><?php esc_html_e('Enable TOC', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="toc_enabled" value="1" <?php checked(!empty($opts['enabled'])); ?> /> <?php esc_html_e('Enable Table of Contents shortcodes & anchors', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Default Title', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="toc_title" value="<?php echo esc_attr($opts['title']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Max Heading Depth', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <select name="toc_depth">
                                    <option value="2" <?php selected($opts['depth'], 2); ?>>H2 Only</option>
                                    <option value="3" <?php selected($opts['depth'], 3); ?>>H2 and H3 (Recommended)</option>
                                    <option value="4" <?php selected($opts['depth'], 4); ?>>H2, H3, and H4</option>
                                </select>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Collapsible Toggle', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="toc_collapsible" value="1" <?php checked(!empty($opts['collapsible'])); ?> /> <?php esc_html_e('Allow visitors to collapse/expand TOC', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Auto-Insert', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="toc_auto_insert" value="1" <?php checked(!empty($opts['auto_insert'])); ?> /> <?php esc_html_e('Automatically insert TOC before first heading if shortcode is omitted', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_toc" class="button button-primary" value="<?php esc_attr_e('Save TOC Settings', 'gopixel-seo-studio'); ?>" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_author_box_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Author_Box') ? GoPixel_Author_Box::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Author Box & E-E-A-T Settings', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Showcase author credibility to establish Google Experience, Expertise, Authoritativeness, and Trustworthiness.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#e0e7ff;border-left:4px solid #4f46e5;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
                    <strong>Shortcode Available:</strong> <code>[gopixel_author_box]</code>
                </div>

                <form method="post" action="">
                    <?php wp_nonce_field('gopixel_author_nonce'); ?>
                    <table class="form-table">
                        <tr>
                            <th><label><?php esc_html_e('Enable Author Box', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="author_enabled" value="1" <?php checked(!empty($opts['enabled'])); ?> /> <?php esc_html_e('Enable Author Box rendering', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Author Name', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="author_name" value="<?php echo esc_attr($opts['author_name']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Author Title / Designation', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="text" name="author_title" value="<?php echo esc_attr($opts['author_title']); ?>" class="regular-text" placeholder="Founder & SEO Architect" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Biography / E-E-A-T Credentials', 'gopixel-seo-studio'); ?></label></th>
                            <td><textarea name="bio" rows="4" class="large-text"><?php echo esc_textarea($opts['bio']); ?></textarea></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Avatar URL', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="url" name="avatar_url" value="<?php echo esc_attr($opts['avatar_url']); ?>" class="large-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Website', 'gopixel-seo-studio'); ?></label></th>
                            <td><input type="url" name="website" value="<?php echo esc_attr($opts['website']); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Auto-Append to Single Posts', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="auto_append" value="1" <?php checked(!empty($opts['auto_append'])); ?> /> <?php esc_html_e('Automatically place author box below article content', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Person Schema Output', 'gopixel-seo-studio'); ?></label></th>
                            <td><label><input type="checkbox" name="enable_schema" value="1" <?php checked(!empty($opts['enable_schema'])); ?> /> <?php esc_html_e('Inject Schema.org Person JSON-LD for rich snippets', 'gopixel-seo-studio'); ?></label></td>
                        </tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_author_box" class="button button-primary" value="<?php esc_attr_e('Save Author Box Settings', 'gopixel-seo-studio'); ?>" /></p>
                </form>
            </div>
            <?php
        }

        /**
         * Adds and removes Smart Interlinking keyword rules.
         */
        public static function handle_interlinking_rules() {
            if (isset($_POST['gopixel_add_interlink']) && check_admin_referer('gopixel_interlink_nonce')) {
                $keyword = (isset($_POST['interlink_keyword']) ? sanitize_text_field(wp_unslash($_POST['interlink_keyword'])) : '');
                $target  = (isset($_POST['interlink_target']) ? esc_url_raw(wp_unslash($_POST['interlink_target'])) : '');

                if ('' === $keyword || '' === $target) {
                    add_settings_error('gopixel_messages', 'gopixel_interlink_invalid', __('A keyword and a target URL are required.', 'gopixel-seo-studio'), 'error');
                    return;
                }

                $opts  = GoPixel_Interlinking::get_options();
                $rules = isset($opts['rules']) && is_array($opts['rules']) ? $opts['rules'] : array();

                $rules[] = array(
                    'keyword'    => $keyword,
                    'target_url' => $target,
                    'new_tab'    => !empty($_POST['interlink_new_tab']),
                );

                $opts['rules'] = array_slice($rules, 0, 100);
                update_option('gopixel_interlinking_options', $opts);
                add_settings_error('gopixel_messages', 'gopixel_interlink_added', __('Interlinking rule added.', 'gopixel-seo-studio'), 'updated');
            }

            if (isset($_POST['gopixel_delete_interlink'], $_POST['interlink_index']) && check_admin_referer('gopixel_interlink_nonce')) {
                $index = absint(wp_unslash($_POST['interlink_index']));
                $opts  = GoPixel_Interlinking::get_options();
                $rules = isset($opts['rules']) && is_array($opts['rules']) ? $opts['rules'] : array();

                if (isset($rules[$index])) {
                    unset($rules[$index]);
                    $opts['rules'] = array_values($rules);
                    update_option('gopixel_interlinking_options', $opts);
                    add_settings_error('gopixel_messages', 'gopixel_interlink_deleted', __('Interlinking rule removed.', 'gopixel-seo-studio'), 'updated');
                }
            }
        }

        public static function render_interlinking_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Interlinking') ? GoPixel_Interlinking::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Smart Interlinking Engine', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Automatically link target keywords to relevant URLs to distribute link juice and improve crawl depth.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#e0e7ff;border-left:4px solid #4f46e5;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
                    <strong>Shortcode Available:</strong> <code>[gopixel_related_links title="Related Guides" count="3"]</code>
                </div>

                <div style="background:#fff;padding:20px;border-radius:10px;border:1px solid #e2e8f0;margin-top:16px;">
                    <h3 style="margin-top:0;">Add a Rule</h3>
                    <form method="post">
                        <?php wp_nonce_field('gopixel_interlink_nonce'); ?>
                        <table class="form-table">
                            <tr>
                                <th><label for="interlink_keyword">Keyword</label></th>
                                <td><input type="text" id="interlink_keyword" name="interlink_keyword" class="regular-text" placeholder="e.g. technical SEO" required /></td>
                            </tr>
                            <tr>
                                <th><label for="interlink_target">Target URL</label></th>
                                <td><input type="url" id="interlink_target" name="interlink_target" class="regular-text" placeholder="https://example.com/guide" required /></td>
                            </tr>
                            <tr>
                                <th>Options</th>
                                <td><label><input type="checkbox" name="interlink_new_tab" value="1" /> Open links in a new tab</label></td>
                            </tr>
                        </table>
                        <p class="submit"><input type="submit" name="gopixel_add_interlink" class="button button-primary" value="<?php esc_attr_e('Add Rule', 'gopixel-seo-studio'); ?>" /></p>
                    </form>
                </div>

                <div style="background:#fff;padding:20px;border-radius:10px;border:1px solid #e2e8f0;margin-top:16px;">
                    <h3 style="margin-top:0;">Configured Interlinking Rules</h3>
                    <table class="widefat fixed striped">
                        <thead>
                            <tr>
                                <th>Keyword</th>
                                <th>Target URL</th>
                                <th>New Tab</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php if (!empty($opts['rules'])): foreach ($opts['rules'] as $index => $rule): ?>
                                <tr>
                                    <td><strong><?php echo esc_html($rule['keyword']); ?></strong></td>
                                    <td><code><?php echo esc_html($rule['target_url']); ?></code></td>
                                    <td><?php echo !empty($rule['new_tab']) ? 'Yes' : 'No'; ?></td>
                                    <td>
                                        <form method="post" style="margin:0;">
                                            <?php wp_nonce_field('gopixel_interlink_nonce'); ?>
                                            <input type="hidden" name="interlink_index" value="<?php echo esc_attr($index); ?>" />
                                            <button type="submit" name="gopixel_delete_interlink" class="button button-small" value="1"><?php esc_html_e('Delete', 'gopixel-seo-studio'); ?></button>
                                        </form>
                                    </td>
                                </tr>
                            <?php endforeach; else: ?>
                                <tr><td colspan="4">No interlinking rules defined yet.</td></tr>
                            <?php endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>
            <?php
        }

        public static function render_general_page() {
            settings_errors('gopixel_messages');
            $opts = get_option('gopixel_seo_options', array());
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('General Settings', 'gopixel-seo-studio'); ?></h1>
                <form method="post" action="">
                    <?php wp_nonce_field('gopixel_options_nonce'); ?>
                    <table class="form-table">
                        <tr>
                            <th><label><?php esc_html_e('Google Gemini API Key', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <?php
                                // Never print the stored key into the page source: show only its
                                // last four characters and keep it unless a new value is typed.
                                $saved_key = function_exists('gopixel_seo_get_credential') ? gopixel_seo_get_credential('gemini_api_key') : '';
                                $key_hint  = $saved_key ? sprintf(/* translators: %s: last four characters of the saved API key. */ __('A key ending in %s is saved. Leave this field blank to keep it.', 'gopixel-seo-studio'), substr($saved_key, -4)) : __('AIzaSy...', 'gopixel-seo-studio');
                                ?>
                                <input type="password" name="gemini_api_key" value="" autocomplete="new-password" class="large-text" placeholder="<?php echo esc_attr($key_hint); ?>" />
                                <?php if ($saved_key) : ?>
                                    <p class="description">
                                        <code>&bull;&bull;&bull;&bull;&bull;&bull;<?php echo esc_html(substr($saved_key, -4)); ?></code> &nbsp;
                                        <label><input type="checkbox" name="clear_gemini_api_key" value="1" /> <?php esc_html_e('Remove stored key', 'gopixel-seo-studio'); ?></label>
                                    </p>
                                <?php endif; ?>
                                <p class="description"><?php esc_html_e('Used for Content AI in Gutenberg. Leave blank to use server environment key.', 'gopixel-seo-studio'); ?></p>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Default Schema Type', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <select name="default_schema_type">
                                    <option value="Article" <?php selected(!empty($opts['default_schema_type']) ? $opts['default_schema_type'] : 'Article', 'Article'); ?>>Article (General Posts)</option>
                                    <option value="BlogPosting" <?php selected(!empty($opts['default_schema_type']) ? $opts['default_schema_type'] : '', 'BlogPosting'); ?>>BlogPosting</option>
                                    <option value="NewsArticle" <?php selected(!empty($opts['default_schema_type']) ? $opts['default_schema_type'] : '', 'NewsArticle'); ?>>NewsArticle</option>
                                    <option value="Product" <?php selected(!empty($opts['default_schema_type']) ? $opts['default_schema_type'] : '', 'Product'); ?>>Product (WooCommerce)</option>
                                    <option value="FAQPage" <?php selected(!empty($opts['default_schema_type']) ? $opts['default_schema_type'] : '', 'FAQPage'); ?>>FAQPage</option>
                                </select>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Title Separator', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <input type="text" name="title_separator" value="<?php echo esc_attr(!empty($opts['title_separator']) ? $opts['title_separator'] : '-'); ?>" class="small-text" />
                            </td>
                        </tr>
                        <tr>
                            <th><label for="delete_data_on_uninstall"><?php esc_html_e('Delete Data on Uninstall', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <label>
                                    <input type="checkbox" id="delete_data_on_uninstall" name="delete_data_on_uninstall" value="1" <?php checked(get_option('gopixel_delete_data_on_uninstall')); ?> />
                                    <?php esc_html_e('Delete all GoPixel SEO Studio data when the plugin is uninstalled', 'gopixel-seo-studio'); ?>
                                </label>
                                <p class="description"><?php esc_html_e('Off by default. When enabled, uninstalling removes all GoPixel settings, SEO metadata, redirects, logs and reports. This cannot be undone. Data from other SEO plugins is never touched.', 'gopixel-seo-studio'); ?></p>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Strip Category Base', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Auto-Generate Slugs', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <label><input type="checkbox" name="auto_generate_slug" value="1" <?php checked(!empty($opts['auto_generate_slug'])); ?> /> <?php esc_html_e('Automatically sanitize and hyphenate post slugs', 'gopixel-seo-studio'); ?></label>
                            </td>
                        </tr>
                        <tr>
                            <th><label><?php esc_html_e('Noindex Empty Taxonomies', 'gopixel-seo-studio'); ?></label></th>
                            <td>
                                <label><input type="checkbox" name="noindex_empty_taxonomies" value="1" <?php checked(!empty($opts['noindex_empty_taxonomies'])); ?> /> <?php esc_html_e('Prevent search crawl budget waste on empty archives', 'gopixel-seo-studio'); ?></label>
                            </td>
                        </tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_options" class="button button-primary" value="<?php esc_attr_e('Save Changes', 'gopixel-seo-studio'); ?>" /></p>
                </form>
                <?php if (class_exists('GoPixel_Migrator')) : ?>
                    <p class="description"><?php printf(wp_kses(/* translators: %s: URL of the plugin's Migration & Import screen. */ __('Moving from Rank Math, Yoast SEO or All in One SEO? Use the <a href="%s">Migration &amp; Import</a> screen for one-click migration.', 'gopixel-seo-studio'), array('a' => array('href' => array()))), esc_url(admin_url('admin.php?page=gopixel-migration'))); ?></p>
                <?php endif; ?>
            </div>
            <?php
        }

        public static function render_sitemap_page() {
            settings_errors('gopixel_messages');
            $opts = get_option('gopixel_sitemap_options', array(
                'enable_images'       => true,
                'enable_videos'       => true,
                'enable_webstories'   => true,
                'items_per_page'      => 100,
                'exclude_empty_terms' => true,
            ));
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('XML Sitemap Engine (Standard, Images & Video)', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Automatic Google & Bing compliant XML sitemaps with dedicated media schemas.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#fff;padding:20px;border-radius:12px;border:1px solid #e2e8f0;margin-top:20px;max-width:960px;">
                    <h3 style="margin-top:0;"><?php esc_html_e('Active XML Sitemaps', 'gopixel-seo-studio'); ?></h3>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:12px;margin-bottom:24px;">
                        <div style="background:#f8fafc;padding:12px 16px;border-radius:8px;border:1px solid #e2e8f0;">
                            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Primary Index</div>
                            <a href="<?php echo esc_url(home_url('/sitemap_index.xml')); ?>" target="_blank" style="font-weight:600;font-size:14px;color:#2563eb;text-decoration:none;">
                                /sitemap_index.xml &rarr;
                            </a>
                        </div>
                        <div style="background:#f8fafc;padding:12px 16px;border-radius:8px;border:1px solid #e2e8f0;">
                            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Image Sitemap</div>
                            <a href="<?php echo esc_url(home_url('/image-sitemap.xml')); ?>" target="_blank" style="font-weight:600;font-size:14px;color:#2563eb;text-decoration:none;">
                                /image-sitemap.xml &rarr;
                            </a>
                        </div>
                        <div style="background:#f8fafc;padding:12px 16px;border-radius:8px;border:1px solid #e2e8f0;">
                            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Video Sitemap</div>
                            <a href="<?php echo esc_url(home_url('/video-sitemap.xml')); ?>" target="_blank" style="font-weight:600;font-size:14px;color:#2563eb;text-decoration:none;">
                                /video-sitemap.xml &rarr;
                            </a>
                        </div>
                        <div style="background:#f8fafc;padding:12px 16px;border-radius:8px;border:1px solid #e2e8f0;">
                            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;">Web Stories</div>
                            <a href="<?php echo esc_url(home_url('/web-story-sitemap.xml')); ?>" target="_blank" style="font-weight:600;font-size:14px;color:#2563eb;text-decoration:none;">
                                /web-story-sitemap.xml &rarr;
                            </a>
                        </div>
                    </div>

                    <form method="post" action="">
                        <?php wp_nonce_field('gopixel_sitemap_nonce'); ?>
                        <h3><?php esc_html_e('Sitemap Configuration', 'gopixel-seo-studio'); ?></h3>
                        <table class="form-table">
                            <tr>
                                <th><label><?php esc_html_e('Image Sitemap', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="enable_images" value="1" <?php checked(!empty($opts['enable_images'])); ?> />
                                        <strong><?php esc_html_e('Generate Google Image Sitemap with captions, titles, and alt attributes', 'gopixel-seo-studio'); ?></strong>
                                    </label>
                                    <p class="description"><?php esc_html_e('Enables /image-sitemap.xml and includes image:image schema markup.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('Video Sitemap', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="enable_videos" value="1" <?php checked(!empty($opts['enable_videos'])); ?> />
                                        <strong><?php esc_html_e('Generate Google Video Sitemap for embedded YouTube, Vimeo, and MP4 videos', 'gopixel-seo-studio'); ?></strong>
                                    </label>
                                    <p class="description"><?php esc_html_e('Enables /video-sitemap.xml with video:video, video:player_loc, and thumbnail tags.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('Web Stories Sitemap', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="enable_webstories" value="1" <?php checked(!empty($opts['enable_webstories'])); ?> />
                                        <?php esc_html_e('Include AMP and Google Web Stories in dedicated sitemap index', 'gopixel-seo-studio'); ?>
                                    </label>
                                </td>
                            </tr>
                            <tr>
                                <th><label for="items_per_page"><?php esc_html_e('Max Items Per Sitemap', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <input type="number" id="items_per_page" name="items_per_page" value="<?php echo esc_attr(!empty($opts['items_per_page']) ? $opts['items_per_page'] : 100); ?>" min="10" max="50000" class="small-text" />
                                    <p class="description"><?php esc_html_e('Default is 100. Google supports up to 50,000 URLs per individual sitemap file.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('Exclude Empty Categories', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="exclude_empty_terms" value="1" <?php checked(!empty($opts['exclude_empty_terms'])); ?> />
                                        <?php esc_html_e('Do not include empty categories or tags with 0 posts in the taxonomy sitemap', 'gopixel-seo-studio'); ?>
                                    </label>
                                </td>
                            </tr>
                        </table>
                        <p class="submit">
                            <input type="submit" name="gopixel_save_sitemap" class="button button-primary button-large" value="<?php esc_attr_e('Save Sitemap Settings', 'gopixel-seo-studio'); ?>" />
                        </p>
                    </form>
                </div>
            </div>
            <?php
        }

        public static function render_webmaster_page() {
            settings_errors('gopixel_messages');
            $opts = get_option('gopixel_webmaster_options', array());
            $main_opts = get_option('gopixel_seo_options', array());
            $google_val = !empty($opts['google_verify']) ? $opts['google_verify'] : (!empty($main_opts['google_site_verification']) ? $main_opts['google_site_verification'] : '');
            $bing_val = !empty($opts['bing_verify']) ? $opts['bing_verify'] : (!empty($main_opts['bing_site_verification']) ? $main_opts['bing_site_verification'] : '');
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Webmaster Tools Verification', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Verify ownership of your website with Google Search Console, Bing, Baidu, Yandex, Pinterest, and Norton.', 'gopixel-seo-studio'); ?></p>

                <div style="background:#fff;padding:24px;border-radius:12px;border:1px solid #e2e8f0;margin-top:20px;max-width:960px;">
                    <form method="post" action="">
                        <?php wp_nonce_field('gopixel_webmaster_nonce'); ?>
                        <table class="form-table">
                            <tr>
                                <th>
                                    <label for="google_verify"><strong><?php esc_html_e('Google Search Console', 'gopixel-seo-studio'); ?></strong></label>
                                </th>
                                <td>
                                    <input type="text" id="google_verify" name="google_verify" value="<?php echo esc_attr($google_val); ?>" class="large-text" placeholder="e.g. 4v9hQk9_example_code or full <meta> tag" />
                                    <p class="description">
                                        <?php esc_html_e('Paste your Google site verification HTML tag or code to connect your site to Google Search Console.', 'gopixel-seo-studio'); ?>
                                        <a href="https://search.google.com/search-console" target="_blank" style="margin-left:4px;font-weight:600;">
                                            <?php esc_html_e('Open Google Search Console \u2192', 'gopixel-seo-studio'); ?>
                                        </a>
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <th>
                                    <label for="bing_verify"><strong><?php esc_html_e('Bing Webmaster Tools', 'gopixel-seo-studio'); ?></strong></label>
                                </th>
                                <td>
                                    <input type="text" id="bing_verify" name="bing_verify" value="<?php echo esc_attr($bing_val); ?>" class="large-text" placeholder="e.g. 9B8E32D2140A7650..." />
                                    <p class="description">
                                        <?php esc_html_e('Get your Bing verification code from Bing Webmaster Tools.', 'gopixel-seo-studio'); ?>
                                        <a href="https://www.bing.com/webmasters" target="_blank" style="margin-left:4px;font-weight:600;">
                                            <?php esc_html_e('Open Bing Webmaster Tools \u2192', 'gopixel-seo-studio'); ?>
                                        </a>
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <th>
                                    <label for="baidu_verify"><?php esc_html_e('Baidu Webmaster', 'gopixel-seo-studio'); ?></label>
                                </th>
                                <td>
                                    <input type="text" id="baidu_verify" name="baidu_verify" value="<?php echo esc_attr(!empty($opts['baidu_verify']) ? $opts['baidu_verify'] : ''); ?>" class="large-text" />
                                    <p class="description"><?php esc_html_e('Verification code for Baidu search engine crawlers.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th>
                                    <label for="yandex_verify"><?php esc_html_e('Yandex Webmaster', 'gopixel-seo-studio'); ?></label>
                                </th>
                                <td>
                                    <input type="text" id="yandex_verify" name="yandex_verify" value="<?php echo esc_attr(!empty($opts['yandex_verify']) ? $opts['yandex_verify'] : ''); ?>" class="large-text" />
                                    <p class="description"><?php esc_html_e('Verification code for Yandex Search.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th>
                                    <label for="pinterest_verify"><?php esc_html_e('Pinterest Domain Verification', 'gopixel-seo-studio'); ?></label>
                                </th>
                                <td>
                                    <input type="text" id="pinterest_verify" name="pinterest_verify" value="<?php echo esc_attr(!empty($opts['pinterest_verify']) ? $opts['pinterest_verify'] : ''); ?>" class="large-text" />
                                    <p class="description"><?php esc_html_e('Claim your website domain on Pinterest to activate rich pins and analytics.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th>
                                    <label for="norton_verify"><?php esc_html_e('Norton Safe Web', 'gopixel-seo-studio'); ?></label>
                                </th>
                                <td>
                                    <input type="text" id="norton_verify" name="norton_verify" value="<?php echo esc_attr(!empty($opts['norton_verify']) ? $opts['norton_verify'] : ''); ?>" class="large-text" />
                                    <p class="description"><?php esc_html_e('Norton security site ownership rating verification token.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                        </table>
                        <p class="submit">
                            <input type="submit" name="gopixel_save_webmaster" class="button button-primary button-large" value="<?php esc_attr_e('Save Webmaster Verification', 'gopixel-seo-studio'); ?>" />
                        </p>
                    </form>
                </div>
            </div>
            <?php
        }

        public static function render_analytics_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Analytics') ? GoPixel_Analytics::get_options() : get_option('gopixel_analytics_options', array());
            $sitemap_url = home_url('/sitemap_index.xml');
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Google Analytics 4 & Search Console Integration', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Connect Google Search Console and embed Google Analytics 4 (GA4) with zero code or external plugins.', 'gopixel-seo-studio'); ?></p>

                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px;margin:20px 0;">
                    <div style="background:#fff;padding:18px;border-radius:10px;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                        <div style="font-size:12px;text-transform:uppercase;color:#64748b;font-weight:700;">GA4 Measurement</div>
                        <div style="font-size:20px;font-weight:700;color:#0f172a;margin-top:6px;">
                            <?php echo !empty($opts['ga4_id']) ? esc_html($opts['ga4_id']) : '<span style="color:#94a3b8;font-size:16px;">Not Configured</span>'; ?>
                        </div>
                        <div style="font-size:12px;margin-top:4px;color:<?php echo !empty($opts['enable_gtag']) ? '#16a34a' : '#ea580c'; ?>;font-weight:600;">
                            <?php echo !empty($opts['enable_gtag']) ? '&#9679; gtag.js script active' : '&#9675; Tracking paused'; ?>
                        </div>
                    </div>

                    <div style="background:#fff;padding:18px;border-radius:10px;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                        <div style="font-size:12px;text-transform:uppercase;color:#64748b;font-weight:700;">Google Search Console</div>
                        <div style="font-size:18px;font-weight:700;color:#0f172a;margin-top:6px;">
                            <?php echo !empty($opts['gsc_property']) ? esc_html($opts['gsc_property']) : esc_html(home_url('/')); ?>
                        </div>
                        <div style="font-size:12px;margin-top:4px;color:#2563eb;font-weight:600;">
                            <a href="https://search.google.com/search-console" target="_blank" style="text-decoration:none;">Open Console Dashboard &rarr;</a>
                        </div>
                    </div>

                    <div style="background:#fff;padding:18px;border-radius:10px;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                        <div style="font-size:12px;text-transform:uppercase;color:#64748b;font-weight:700;">Sitemap Auto-Ping</div>
                        <div style="font-size:14px;font-weight:600;color:#0f172a;margin-top:6px;">
                            <?php echo !empty($opts['last_ping_status']) ? esc_html($opts['last_ping_status']) : 'Pending first ping'; ?>
                        </div>
                        <div style="font-size:11px;color:#64748b;margin-top:4px;">
                            Last: <?php echo !empty($opts['last_ping_time']) ? esc_html($opts['last_ping_time']) : 'Never'; ?>
                        </div>
                    </div>
                </div>

                <div style="background:#fff;padding:24px;border-radius:12px;border:1px solid #e2e8f0;max-width:960px;">
                    <form method="post" action="">
                        <?php wp_nonce_field('gopixel_analytics_nonce'); ?>
                        <h2 style="margin-top:0;"><?php esc_html_e('Google Analytics 4 (GA4) Configuration', 'gopixel-seo-studio'); ?></h2>
                        <table class="form-table">
                            <tr>
                                <th><label for="ga4_id"><?php esc_html_e('GA4 Measurement ID', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <input type="text" id="ga4_id" name="ga4_id" value="<?php echo esc_attr(!empty($opts['ga4_id']) ? $opts['ga4_id'] : ''); ?>" class="regular-text" placeholder="G-XXXXXXXXXX" />
                                    <p class="description"><?php esc_html_e('Enter your Google Analytics 4 Measurement ID starting with G-.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('Embed Tracking Script', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="enable_gtag" value="1" <?php checked(!empty($opts['enable_gtag'])); ?> />
                                        <strong><?php esc_html_e('Automatically inject gtag.js tracking script into the site header', 'gopixel-seo-studio'); ?></strong>
                                    </label>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('Exclude Administrators', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="exclude_admins" value="1" <?php checked(!empty($opts['exclude_admins'])); ?> />
                                        <?php esc_html_e('Do not track visits from logged-in administrators and site editors (keeps metrics clean)', 'gopixel-seo-studio'); ?>
                                    </label>
                                </td>
                            </tr>
                            <tr>
                                <th><label><?php esc_html_e('IP Anonymization', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <label>
                                        <input type="checkbox" name="anonymize_ip" value="1" <?php checked(!empty($opts['anonymize_ip'])); ?> />
                                        <?php esc_html_e('Anonymize visitor IP addresses for GDPR and global privacy compliance', 'gopixel-seo-studio'); ?>
                                    </label>
                                </td>
                            </tr>
                        </table>

                        <h2 style="margin-top:30px;"><?php esc_html_e('Google Search Console Integration', 'gopixel-seo-studio'); ?></h2>
                        <table class="form-table">
                            <tr>
                                <th><label for="gsc_property"><?php esc_html_e('Search Console Property', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <input type="text" id="gsc_property" name="gsc_property" value="<?php echo esc_attr(!empty($opts['gsc_property']) ? $opts['gsc_property'] : home_url('/')); ?>" class="large-text" />
                                    <p class="description"><?php esc_html_e('Your Search Console URL or domain property identifier.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                            <tr>
                                <th><label for="gsc_api_key"><?php esc_html_e('Google Service Account / API Key (Optional)', 'gopixel-seo-studio'); ?></label></th>
                                <td>
                                    <?php
                                    // Never print the stored credential into the page source.
                                    $saved_gsc_key = function_exists('gopixel_seo_get_credential') ? gopixel_seo_get_credential('gsc_api_key') : '';
                                    $gsc_key_hint  = $saved_gsc_key ? sprintf(/* translators: %s: last four characters of the saved API key. */ __('A key ending in %s is saved. Leave this field blank to keep it.', 'gopixel-seo-studio'), substr($saved_gsc_key, -4)) : __('Optional: service account JSON or API key', 'gopixel-seo-studio');
                                    ?>
                                    <input type="password" id="gsc_api_key" name="gsc_api_key" value="" autocomplete="new-password" class="large-text" placeholder="<?php echo esc_attr($gsc_key_hint); ?>" />
                                    <?php if ($saved_gsc_key) : ?>
                                        <p class="description">
                                            <code>&bull;&bull;&bull;&bull;&bull;&bull;<?php echo esc_html(substr($saved_gsc_key, -4)); ?></code> &nbsp;
                                            <label><input type="checkbox" name="clear_gsc_api_key" value="1" /> <?php esc_html_e('Remove stored key', 'gopixel-seo-studio'); ?></label>
                                        </p>
                                    <?php endif; ?>
                                    <p class="description"><?php esc_html_e('Optional: service account JSON or API key, used for direct ranking telemetry.', 'gopixel-seo-studio'); ?></p>
                                </td>
                            </tr>
                        </table>

                        <p class="submit">
                            <input type="submit" name="gopixel_save_analytics" class="button button-primary button-large" value="<?php esc_attr_e('Save Analytics & Console Settings', 'gopixel-seo-studio'); ?>" />
                        </p>
                    </form>

                    <hr style="margin:30px 0;border:0;border-top:1px solid #e2e8f0;" />

                    <h2><?php esc_html_e('Instant Sitemap Search Engine Ping', 'gopixel-seo-studio'); ?></h2>
                    <p><?php esc_html_e('Directly notify Bing that your XML sitemap has updated. Google retired its sitemap ping endpoint in 2023, so submit the sitemap in Google Search Console instead:', 'gopixel-seo-studio'); ?></p>
                    <div style="background:#f8fafc;padding:12px 16px;border-radius:6px;border:1px solid #e2e8f0;margin-bottom:16px;">
                        <strong>Sitemap URL:</strong> <code><?php echo esc_html($sitemap_url); ?></code>
                    </div>
                    <form method="post" action="">
                        <?php wp_nonce_field('gopixel_ping_nonce'); ?>
                        <input type="submit" name="gopixel_ping_sitemaps" class="button button-secondary" value="<?php esc_attr_e('Ping Bing Now', 'gopixel-seo-studio'); ?>" />
                    </form>
                </div>
            </div>
            <?php
        }

        public static function render_redirections_page() {
            settings_errors('gopixel_messages');
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only tab switch; nothing is saved here.
            $active_tab = isset($_GET['tab']) ? sanitize_text_field(wp_unslash($_GET['tab'])) : 'redirects';
            $redirects = class_exists('GoPixel_Redirections') ? GoPixel_Redirections::get_redirects() : array();
            $logs_404 = get_option('gopixel_404_logs', array());
            if (!is_array($logs_404)) {
                $logs_404 = array();
            }
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only prefill value; nothing is saved here.
            $prefill = isset($_GET['prefill_source']) ? sanitize_text_field(wp_unslash($_GET['prefill_source'])) : '';
            ?>
            <div class="wrap gopixel-wrap">
                <h1 style="display:flex;align-items:center;gap:12px;">
                    <span><?php esc_html_e('301/302 Redirections & 404 Monitor', 'gopixel-seo-studio'); ?></span>
                    <span style="font-size:12px;background:#e0e7ff;color:#4338ca;padding:4px 8px;border-radius:6px;font-weight:600;">GoPixel Engine</span>
                </h1>
                <p><?php esc_html_e('Manage URL redirects to preserve link equity, eliminate 404 dead ends, and fix broken incoming links.', 'gopixel-seo-studio'); ?></p>

                <!-- Navigation Tabs -->
                <h2 class="nav-tab-wrapper" style="margin-bottom:20px;">
                    <a href="?page=gopixel-redirections&tab=redirects" class="nav-tab <?php echo $active_tab === 'redirects' ? 'nav-tab-active' : ''; ?>">
                        <?php esc_html_e('Redirection Rules', 'gopixel-seo-studio'); ?> (<?php echo count($redirects); ?>)
                    </a>
                    <a href="?page=gopixel-redirections&tab=404-monitor" class="nav-tab <?php echo $active_tab === '404-monitor' ? 'nav-tab-active' : ''; ?>">
                        <?php esc_html_e('404 Error Monitor', 'gopixel-seo-studio'); ?> (<?php echo count($logs_404); ?>)
                    </a>
                </h2>

                <?php if ($active_tab === 'redirects'): ?>
                    <!-- Add Redirection Card -->
                    <div style="background:#fff;padding:24px;border-radius:12px;border:1px solid #e2e8f0;box-shadow:0 1px 3px rgba(0,0,0,0.05);margin-bottom:24px;max-width:960px;">
                        <h2 style="margin-top:0;font-size:16px;border-bottom:1px solid #f1f5f9;padding-bottom:10px;">
                            <?php echo esc_html(!empty($prefill) ? __('Fix Broken 404 with New Redirect', 'gopixel-seo-studio') : __('Add New Redirection Rule', 'gopixel-seo-studio')); ?>
                        </h2>
                        <form method="post" action="?page=gopixel-redirections&tab=redirects">
                            <?php wp_nonce_field('gopixel_redirect_nonce'); ?>
                            <table class="form-table">
                                <tr>
                                    <th style="width:200px;"><label for="redirect_source"><strong><?php esc_html_e('Source URL (From)', 'gopixel-seo-studio'); ?></strong></label></th>
                                    <td>
                                        <input type="text" id="redirect_source" name="redirect_source" value="<?php echo esc_attr($prefill); ?>" class="large-text" placeholder="/old-slug or /broken-url" required />
                                        <p class="description"><?php esc_html_e('The path or URL you want to redirect from (e.g. /old-blog-post or /category/news).', 'gopixel-seo-studio'); ?></p>
                                    </td>
                                </tr>
                                <tr>
                                    <th><label for="redirect_target"><strong><?php esc_html_e('Destination URL (To)', 'gopixel-seo-studio'); ?></strong></label></th>
                                    <td>
                                        <input type="text" id="redirect_target" name="redirect_target" value="" class="large-text" placeholder="<?php echo esc_attr(home_url('/new-slug/')); ?>" />
                                        <p class="description"><?php esc_html_e('Where visitors and search engine bots should be sent. Not needed for 410/451 rules, which only answer with a status.', 'gopixel-seo-studio'); ?></p>
                                    </td>
                                </tr>
                                <tr>
                                    <th><label for="redirect_code"><?php esc_html_e('Redirection Type', 'gopixel-seo-studio'); ?></label></th>
                                    <td>
                                        <select id="redirect_code" name="redirect_code" style="min-width:340px;">
                                            <option value="301" selected>301 Moved Permanently (SEO Recommended - transfers link equity)</option>
                                            <option value="302">302 Found / Temporary (Temporary move)</option>
                                            <option value="307">307 Temporary Redirect (Strict HTTP/1.1)</option>
                                            <option value="410">410 Content Deleted / Gone (De-index immediately)</option>
                                            <option value="451">451 Unavailable for Legal Reasons</option>
                                        </select>
                                    </td>
                                </tr>
                            </table>
                            <p class="submit" style="margin-bottom:0;padding-bottom:0;">
                                <input type="submit" name="gopixel_add_redirect" class="button button-primary button-large" value="<?php esc_attr_e('Add Redirection Rule', 'gopixel-seo-studio'); ?>" />
                            </p>
                        </form>
                    </div>

                    <!-- Active Redirects Table -->
                    <div style="background:#fff;padding:20px;border-radius:12px;border:1px solid #e2e8f0;">
                        <h3 style="margin-top:0;display:flex;justify-content:space-between;align-items:center;">
                            <span><?php esc_html_e('Active Redirection Rules', 'gopixel-seo-studio'); ?> (<?php echo count($redirects); ?>)</span>
                        </h3>
                        <table class="widefat fixed striped" style="border:1px solid #f1f5f9;">
                            <thead>
                                <tr>
                                    <th style="width:30%;"><?php esc_html_e('Source URL', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:30%;"><?php esc_html_e('Destination URL', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:90px;"><?php esc_html_e('Type', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:80px;text-align:center;"><?php esc_html_e('Hits', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:140px;"><?php esc_html_e('Created', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:130px;text-align:right;"><?php esc_html_e('Actions', 'gopixel-seo-studio'); ?></th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php if (!empty($redirects)): foreach ($redirects as $rule): ?>
                                    <tr>
                                        <td>
                                            <code><strong><?php echo esc_html($rule['source']); ?></strong></code>
                                        </td>
                                        <td>
                                            <a href="<?php echo esc_url($rule['target']); ?>" target="_blank" style="text-decoration:none;">
                                                <?php echo esc_html($rule['target']); ?> &rarr;
                                            </a>
                                        </td>
                                        <td>
                                            <?php
                                            $c = isset($rule['code']) ? intval($rule['code']) : 301;
                                            $bg = ($c === 301) ? '#dcfce7;color:#15803d;' : (($c === 302) ? '#e0f2fe;color:#0369a1;' : '#fee2e2;color:#b91c1c;');
                                            ?>
                                            <span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:12px;font-weight:700;background:<?php echo esc_attr($bg); ?>">
                                                <?php echo (int) $c; ?>
                                            </span>
                                        </td>
                                        <td style="text-align:center;">
                                            <span style="background:#f1f5f9;padding:2px 8px;border-radius:10px;font-weight:600;font-size:12px;">
                                                <?php echo isset($rule['hits']) ? intval($rule['hits']) : 0; ?>
                                            </span>
                                        </td>
                                        <td><small style="color:#64748b;"><?php echo isset($rule['created']) ? esc_html($rule['created']) : '&mdash;'; ?></small></td>
                                        <td style="text-align:right;">
                                            <a href="<?php echo esc_url(home_url($rule['source'])); ?>" target="_blank" class="button button-small" style="margin-right:4px;">
                                                <?php esc_html_e('Test', 'gopixel-seo-studio'); ?>
                                            </a>
                                            <a href="<?php echo esc_url(wp_nonce_url('?page=gopixel-redirections&action=delete_redirect&id=' . urlencode($rule['id']), 'delete_redirect_' . $rule['id'])); ?>" class="button button-small button-link-delete" onclick="return confirm('Delete this redirection rule?');">
                                                <?php esc_html_e('Delete', 'gopixel-seo-studio'); ?>
                                            </a>
                                        </td>
                                    </tr>
                                <?php endforeach; else: ?>
                                    <tr>
                                        <td colspan="6" style="text-align:center;padding:32px 16px;color:#64748b;">
                                            <div style="font-size:15px;font-weight:600;color:#0f172a;margin-bottom:6px;"><?php esc_html_e('No Redirection Rules Created Yet', 'gopixel-seo-studio'); ?></div>
                                            <div><?php esc_html_e('Use the form above to add your first 301 or 302 URL redirect.', 'gopixel-seo-studio'); ?></div>
                                        </td>
                                    </tr>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>

                <?php elseif ($active_tab === '404-monitor'): ?>
                    <!-- 404 Monitor Table -->
                    <div style="background:#fff;padding:20px;border-radius:12px;border:1px solid #e2e8f0;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                            <div>
                                <h3 style="margin:0;"><?php esc_html_e('404 Error Log Monitor', 'gopixel-seo-studio'); ?></h3>
                                <p style="margin:4px 0 0 0;color:#64748b;font-size:13px;"><?php esc_html_e('Tracks real-time broken links requested by visitors and search engine spiders.', 'gopixel-seo-studio'); ?></p>
                            </div>
                            <?php if (!empty($logs_404)): ?>
                                <form method="post" action="?page=gopixel-redirections&tab=404-monitor" onsubmit="return confirm('Clear all recorded 404 errors?');">
                                    <?php wp_nonce_field('gopixel_clear_404_nonce'); ?>
                                    <input type="submit" name="gopixel_clear_404" class="button button-secondary" value="<?php esc_attr_e('Clear 404 Logs', 'gopixel-seo-studio'); ?>" />
                                </form>
                            <?php endif; ?>
                        </div>

                        <table class="widefat fixed striped" style="border:1px solid #f1f5f9;">
                            <thead>
                                <tr>
                                    <th style="width:40%;"><?php esc_html_e('Broken URI', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:80px;text-align:center;"><?php esc_html_e('Hits', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:25%;"><?php esc_html_e('Referrer', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:140px;"><?php esc_html_e('Last Accessed', 'gopixel-seo-studio'); ?></th>
                                    <th style="width:140px;text-align:right;"><?php esc_html_e('Action', 'gopixel-seo-studio'); ?></th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php if (!empty($logs_404)): foreach ($logs_404 as $log): ?>
                                    <tr>
                                        <td>
                                            <code style="color:#e11d48;font-weight:700;"><?php echo esc_html($log['uri']); ?></code>
                                        </td>
                                        <td style="text-align:center;">
                                            <span style="background:#fee2e2;color:#991b1b;padding:2px 8px;border-radius:10px;font-weight:700;font-size:12px;">
                                                <?php echo esc_html($log['hits']); ?>
                                            </span>
                                        </td>
                                        <td>
                                            <small style="color:#64748b;word-break:break-all;">
                                                <?php echo esc_html(!empty($log['referer']) ? $log['referer'] : 'Direct Request'); ?>
                                            </small>
                                        </td>
                                        <td>
                                            <small style="color:#64748b;"><?php echo esc_html(!empty($log['last_accessed']) ? $log['last_accessed'] : '&mdash;'); ?></small>
                                        </td>
                                        <td style="text-align:right;">
                                            <a href="?page=gopixel-redirections&tab=redirects&prefill_source=<?php echo urlencode($log['uri']); ?>" class="button button-primary button-small">
                                                <?php esc_html_e('Redirect 301', 'gopixel-seo-studio'); ?> &rarr;
                                            </a>
                                        </td>
                                    </tr>
                                <?php endforeach; else: ?>
                                    <tr>
                                        <td colspan="5" style="text-align:center;padding:32px 16px;color:#64748b;">
                                            <div style="font-size:15px;font-weight:600;color:#16a34a;margin-bottom:6px;">&#10003; <?php esc_html_e('Zero 404 Errors Logged', 'gopixel-seo-studio'); ?></div>
                                            <div><?php esc_html_e('Any dead links hit by visitors or Googlebot will automatically appear here with 1-click 301 redirection fixes.', 'gopixel-seo-studio'); ?></div>
                                        </td>
                                    </tr>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                <?php endif; ?>
            </div>
            <?php
        }

        public static function render_indexing_page() {
            settings_errors('gopixel_messages');
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Instant Indexing (IndexNow)', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Instantly notify Bing, Yandex, and Naver whenever you publish or update content.', 'gopixel-seo-studio'); ?></p>
                <form method="post" action="">
                    <?php wp_nonce_field('gopixel_index_nonce'); ?>
                    <p><label><strong><?php esc_html_e('URLs to Submit (one per line):', 'gopixel-seo-studio'); ?></strong></label></p>
                    <textarea name="indexnow_urls" rows="6" class="large-text" placeholder="<?php echo esc_attr(home_url('/my-new-post')); ?>"></textarea>
                    <p class="submit"><input type="submit" name="gopixel_submit_urls" class="button button-primary" value="<?php esc_attr_e('Submit URLs to Search Engines', 'gopixel-seo-studio'); ?>" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_content_ai_page() {
            self::render_general_page();
        }
    }
}
`;
