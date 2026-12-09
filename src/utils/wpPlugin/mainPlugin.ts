export const MAIN_PLUGIN_PHP = `<?php
/**
 * Plugin Name:       GoPixel SEO Studio
 * Plugin URI:        https://gopixel.in
 * Description:       Modular enterprise WordPress SEO suite by GoPixel featuring 27 toggleable modules: AI Visibility, SEO Analyzer, 404 Monitor, Redirections, 48+ Schema Types, ACF, AMP, bbPress, BuddyPress, Image SEO, Instant Indexing, Link Counter, LLMs.txt, News Sitemap, Podcast, Google Web Stories, Video Sitemap, WooCommerce, Local SEO, TOC, Author Box, and Smart Interlinking.
 * Version:           4.2.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            GoPixel (Developer: Kiran Mishra)
 * Author URI:        https://gopixel.in
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       gopixel-seo-studio
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!defined('GOPIXEL_SEO_VERSION')) {
    define('GOPIXEL_SEO_VERSION', '4.2.0');
}
if (!defined('GOPIXEL_SEO_FILE')) {
    define('GOPIXEL_SEO_FILE', __FILE__);
}
if (!defined('GOPIXEL_SEO_PATH')) {
    define('GOPIXEL_SEO_PATH', plugin_dir_path(__FILE__));
}
if (!defined('GOPIXEL_SEO_URL')) {
    define('GOPIXEL_SEO_URL', plugin_dir_url(__FILE__));
}

/**
 * Encodes data for output inside a <script type="application/ld+json"> element.
 *
 * JSON_HEX_TAG keeps "<" and ">" escaped, so a value containing "</script>"
 * cannot close the script element and have the rest of the payload parsed as HTML.
 *
 * @param mixed $data   Data to encode.
 * @param bool  $pretty Pretty-print the output.
 * @return string
 */
if (!function_exists('gopixel_json_ld_encode')) {
    function gopixel_json_ld_encode($data, $pretty = true) {
        $flags = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES;
        if ($pretty) {
            $flags |= JSON_PRETTY_PRINT;
        }
        return wp_json_encode($data, $flags);
    }
}

// Autoload all GoPixel SEO Studio modules
$gopixel_includes = array(
    'includes/class-gopixel-analyzer.php',
    'includes/class-gopixel-frontend.php',
    'includes/class-gopixel-schema.php',
    'includes/class-gopixel-sitemap.php',
    'includes/class-gopixel-breadcrumbs.php',
    'includes/class-gopixel-redirections.php',
    'includes/class-gopixel-image-seo.php',
    'includes/class-gopixel-instant-indexing.php',
    'includes/class-gopixel-admin.php',
    'includes/class-gopixel-admin-pages.php',
    'includes/class-gopixel-migrator.php',
    'includes/class-gopixel-rest-api.php',
    // Feature Modules
    'includes/class-gopixel-local-seo.php',
    'includes/class-gopixel-toc.php',
    'includes/class-gopixel-author-box.php',
    'includes/class-gopixel-interlinking.php',
    'includes/class-gopixel-elementor.php',
    'includes/class-gopixel-builder-seo.php',
    'includes/class-gopixel-llms-txt.php',
    'includes/class-gopixel-webmaster.php',
    'includes/class-gopixel-file-editor.php',
    'includes/class-gopixel-rss-feed.php',
    'includes/class-gopixel-video-sitemap.php',
    'includes/class-gopixel-woocommerce.php',
    'includes/class-gopixel-analytics.php',
    // v4.0 Enterprise Modules
    'includes/class-gopixel-ai-visibility.php',
    'includes/class-gopixel-seo-analyzer.php',
    'includes/class-gopixel-link-counter.php',
    'includes/class-gopixel-news-sitemap.php',
    'includes/class-gopixel-podcast.php',
    'includes/class-gopixel-acf.php',
    'includes/class-gopixel-amp.php',
    'includes/class-gopixel-bbpress.php',
    'includes/class-gopixel-buddypress.php',
    'includes/class-gopixel-web-stories.php',
);

foreach ($gopixel_includes as $gopixel_inc) {
    $gopixel_inc_path = GOPIXEL_SEO_PATH . $gopixel_inc;
    if (file_exists($gopixel_inc_path)) {
        require_once $gopixel_inc_path;
    }
}

/**
 * API keys are kept in their own option, created with autoload disabled, so they
 * are not shipped on every front-end request together with the settings option.
 * Readers must always go through gopixel_seo_get_credential().
 */
if (!function_exists('gopixel_seo_get_credentials')) {
    function gopixel_seo_get_credentials() {
        $credentials = get_option('gopixel_credentials', array());
        return is_array($credentials) ? $credentials : array();
    }
}
if (!function_exists('gopixel_seo_get_credential')) {
    function gopixel_seo_get_credential($name) {
        $credentials = gopixel_seo_get_credentials();
        if (!empty($credentials[$name])) {
            return (string) $credentials[$name];
        }

        // Fallback for sites where the migration has not run yet.
        $legacy_options = array(
            'gemini_api_key'   => 'gopixel_seo_options',
            'indexnow_api_key' => 'gopixel_seo_options',
            'gsc_api_key'      => 'gopixel_analytics_options',
        );
        if (isset($legacy_options[$name])) {
            $options = get_option($legacy_options[$name], array());
            if (is_array($options) && !empty($options[$name])) {
                return (string) $options[$name];
            }
        }

        return '';
    }
}
if (!function_exists('gopixel_seo_set_credential')) {
    function gopixel_seo_set_credential($name, $value) {
        $credentials = gopixel_seo_get_credentials();
        $value = trim((string) $value);
        if ('' === $value) {
            unset($credentials[$name]);
        } else {
            $credentials[$name] = $value;
        }
        // The third argument is $autoload: never autoload credentials.
        return update_option('gopixel_credentials', $credentials, false);
    }
}
if (!function_exists('gopixel_seo_studio_migrate_credentials')) {
    /**
     * Moves keys out of the autoloaded settings options into gopixel_credentials.
     */
    function gopixel_seo_studio_migrate_credentials() {
        if (get_option('gopixel_credentials_migrated')) {
            return;
        }

        $credentials = gopixel_seo_get_credentials();

        $main_options = get_option('gopixel_seo_options', array());
        if (is_array($main_options)) {
            $changed = false;
            foreach (array('gemini_api_key', 'indexnow_api_key') as $name) {
                if (!empty($main_options[$name]) && empty($credentials[$name])) {
                    $credentials[$name] = (string) $main_options[$name];
                }
                if (array_key_exists($name, $main_options)) {
                    unset($main_options[$name]);
                    $changed = true;
                }
            }
            if ($changed) {
                update_option('gopixel_seo_options', $main_options);
            }
        }

        $analytics_options = get_option('gopixel_analytics_options', array());
        if (is_array($analytics_options) && array_key_exists('gsc_api_key', $analytics_options)) {
            if (!empty($analytics_options['gsc_api_key']) && empty($credentials['gsc_api_key'])) {
                $credentials['gsc_api_key'] = (string) $analytics_options['gsc_api_key'];
            }
            unset($analytics_options['gsc_api_key']);
            update_option('gopixel_analytics_options', $analytics_options);
        }

        update_option('gopixel_credentials', $credentials, false);
        update_option('gopixel_credentials_migrated', 1);
    }
}
add_action('admin_init', 'gopixel_seo_studio_migrate_credentials');

// Activation hook
register_activation_hook(__FILE__, 'gopixel_seo_studio_activation');
function gopixel_seo_studio_activation() {
    $existing = get_option('gopixel_seo_options');
    if (!is_array($existing)) {
        update_option('gopixel_seo_options', array(
            'enable_content_ai'         => true,
            'default_schema_type'       => 'Article',

            'noindex_empty_taxonomies'  => true,
            'auto_image_alt'            => true,
            'auto_image_title'          => true,
            'title_separator'           => '-',
            'google_site_verification'  => '',
            'bing_site_verification'    => '',
        ));
    }

    // Keys live in their own non-autoloaded option; the IndexNow key is created
    // once, here, instead of lazily during a public request.
    gopixel_seo_studio_migrate_credentials();
    if ('' === gopixel_seo_get_credential('indexnow_api_key')) {
        gopixel_seo_set_credential('indexnow_api_key', wp_generate_password(32, false));
    }

    if (!is_array(get_option('gopixel_active_modules'))) {
        update_option('gopixel_active_modules', GoPixel_SEO_Studio_Plugin::get_default_modules());
    }

    // Migrate and retire the legacy option name written by early 4.0 builds.
    $legacy_options = get_option('rank_math_pro_ai_options');
    if (is_array($legacy_options)) {
        $current_options = get_option('gopixel_seo_options');
        if (!is_array($current_options) || empty($current_options)) {
            update_option('gopixel_seo_options', $legacy_options);
        }
        // Left in place on purpose: the option name is not GoPixel's to delete.
    }

    gopixel_seo_studio_migrate_stored_data();

    // Modules have not been booted yet in the activation request, so flush would
    // write rules without their endpoints. Rebuild lazily on the next request.
    delete_option('rewrite_rules');
}

/**
 * One-time migration for sites that stored SEO data under the plugin's earlier
 * meta and option names. Runs from the activation hook and on the first admin
 * request after an in-place update.
 */
if (!function_exists('gopixel_seo_studio_migrate_stored_data')) {
    function gopixel_seo_studio_migrate_stored_data() {
        global $wpdb;

        // The copy walks postmeta/termmeta in 500-row batches, so it is limited to
        // administrators and serialised with a lock: two concurrent admin requests
        // would otherwise run the same import twice.
        if (!did_action('activate_') && function_exists('current_user_can') && !current_user_can('manage_options')) {
            return;
        }
        if (get_transient('gopixel_seo_migration_lock')) {
            return;
        }
        set_transient('gopixel_seo_migration_lock', 1, 5 * MINUTE_IN_SECONDS);

        if (!get_option('gopixel_meta_keys_migrated')) {
            // Copy, never rename: Rank Math keeps every row it wrote.
            gopixel_seo_studio_copy_rank_math_meta($wpdb->postmeta, 'post_id', 'post');
            gopixel_seo_studio_copy_rank_math_meta($wpdb->termmeta, 'term_id', 'term');
            update_option('gopixel_meta_keys_migrated', 1);
        }

        if (!get_option('gopixel_legacy_options_migrated')) {
            $legacy_renamed_options = array(
                'rank_math_pro_404_logs'       => 'gopixel_404_logs',
                'rank_math_404_logs'           => 'gopixel_404_logs',
                'rank_math_pro_redirections'   => 'gopixel_redirections',
                'rank_math_instant_index_logs' => 'gopixel_index_logs',
                'gopixel_llms_options'         => 'gopixel_llms_txt_options',
            );
            foreach ($legacy_renamed_options as $old_option => $new_option) {
                $legacy_value = get_option($old_option);
                if (false !== $legacy_value) {
                    if (false === get_option($new_option)) {
                        update_option($new_option, $legacy_value);
                    }
                    // Only retire GoPixel's own early option names. Options owned by
                    // another plugin (Rank Math) are read and left in place.
                    if (0 === strpos($old_option, 'gopixel_')) {
                        delete_option($old_option);
                    }
                }
            }
            update_option('gopixel_legacy_options_migrated', 1);
        }

        delete_transient('gopixel_seo_migration_lock');
    }
}
if (!function_exists('gopixel_seo_studio_copy_rank_math_meta')) {
    /**
     * Copies Rank Math meta rows into matching GoPixel keys without touching the
     * source rows, so Rank Math keeps functioning. Existing GoPixel values win.
     */
    function gopixel_seo_studio_copy_rank_math_meta($table, $object_id_column, $object_type) {
        global $wpdb;

        // Table and column names cannot be bound by prepare(), so accept only the two
        // meta tables this importer writes to, each with its own id column.
        $allowed = array(
            $wpdb->postmeta => array('column' => 'post_id', 'cache_group' => 'post'),
            $wpdb->termmeta => array('column' => 'term_id', 'cache_group' => 'term'),
        );
        if (!isset($allowed[$table])) {
            return 0;
        }
        if ($allowed[$table]['column'] !== $object_id_column || $allowed[$table]['cache_group'] !== $object_type) {
            return 0;
        }

        $batch_size = 500;
        $last_meta_id = 0;

        do {
            // phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- $table and $object_id_column are matched against the allow-list above; every value is bound in prepare().
            $rows = $wpdb->get_results($wpdb->prepare(
                // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table and column names cannot be bound as placeholders; both come from the allow-list above.
                "SELECT meta_id, {$object_id_column} AS object_id, meta_key, meta_value FROM {$table} WHERE meta_key LIKE %s AND meta_id > %d ORDER BY meta_id ASC LIMIT %d",
                $wpdb->esc_like('_rank_math_') . '%',
                $last_meta_id,
                $batch_size
            ));

            foreach ((array) $rows as $row) {
                $last_meta_id = (int) $row->meta_id;
                $new_key = str_replace('_rank_math_', '_gopixel_', $row->meta_key);

                // Check the table directly: the meta cache may predate this import and
                // would make every re-run look like the copy is still missing.
                // phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- $table and $object_id_column are matched against the allow-list above; every value is bound in prepare().
                $existing = $wpdb->get_var($wpdb->prepare(
                    // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table and column names cannot be bound as placeholders; both come from the allow-list above.
                    "SELECT meta_id FROM {$table} WHERE {$object_id_column} = %d AND meta_key = %s LIMIT 1",
                    (int) $row->object_id,
                    $new_key
                ));
                if ($existing) {
                    continue;
                }

                // Core metadata API: it targets the same table, skips the unslash of an
                // already-stored value and flushes the matching meta cache for us.
                add_metadata($object_type, (int) $row->object_id, $new_key, $row->meta_value);
            }
        } while (count((array) $rows) === $batch_size);
    }
}

add_action('admin_init', 'gopixel_seo_studio_migrate_stored_data');

/**
 * Earlier 4.0 builds enabled almost every module on activation. Move sites
 * that still have that untouched set to the focused recommended defaults;
 * sites with custom toggles are left exactly as they are.
 */
if (!function_exists('gopixel_seo_studio_migrate_module_defaults')) {
    function gopixel_seo_studio_migrate_module_defaults() {
        if (get_option('gopixel_module_defaults_migrated')) {
            return;
        }

        $saved = get_option('gopixel_active_modules');
        $legacy_defaults = array(
            'ai_visibility'    => true,
            'seo_analyzer'     => true,
            'monitor_404'      => true,
            'redirections'     => true,
            'schema'           => true,
            'llms_txt'         => true,
            'link_counter'     => true,
            'image_seo'        => true,
            'instant_indexing' => false,
            'sitemap'          => true,
            'news_sitemap'     => true,
            'video_sitemap'    => true,
            'web_stories'      => true,
            'podcast'          => true,
            'acf'              => true,
            'amp'              => true,
            'bbpress'          => false,
            'buddypress'       => false,
            'woocommerce'      => true,
            'local_seo'        => true,
            'toc'              => true,
            'author_box'       => true,
            'interlinking'     => true,
            'analytics'        => true,
            'webmaster'        => true,
            'file_editor'      => true,
            'rss_feed'         => false,
        );

        if (
            is_array($saved)
            && !empty($saved)
            && wp_parse_args($saved, $legacy_defaults) == $legacy_defaults
        ) {
            update_option('gopixel_active_modules', GoPixel_SEO_Studio_Plugin::get_default_modules());
        }

        update_option('gopixel_module_defaults_migrated', 1);
    }
}
add_action('admin_init', 'gopixel_seo_studio_migrate_module_defaults');

register_deactivation_hook(__FILE__, 'gopixel_seo_studio_deactivation');
function gopixel_seo_studio_deactivation() {
    delete_option('rewrite_rules');
    // Remove queued IndexNow events, so no submission runs while the plugin is off.
    wp_unschedule_hook('gopixel_indexnow_submit');
}

if (!class_exists('GoPixel_SEO_Studio_Plugin')) {

    class GoPixel_SEO_Studio_Plugin {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        /**
         * Recommended starting set: core SEO only. Site-specific and
         * integration modules stay off until the site owner enables them.
         */
        public static function get_default_modules() {
            $defaults = array(
                'ai_visibility'    => false,
                'seo_analyzer'     => true,
                'monitor_404'      => true,
                'redirections'     => true,
                'schema'           => true,
                'llms_txt'         => true,
                'link_counter'     => false,
                'image_seo'        => true,
                'instant_indexing' => false,
                'sitemap'          => true,
                'news_sitemap'     => false,
                'video_sitemap'    => false,
                'web_stories'      => false,
                'podcast'          => false,
                'acf'              => false,
                'amp'              => false,
                'bbpress'          => false,
                'buddypress'       => false,
                'woocommerce'      => false,
                'local_seo'        => false,
                'toc'              => false,
                'author_box'       => false,
                'interlinking'     => false,
                'analytics'        => false,
                'webmaster'        => true,
                'file_editor'      => true,
                'rss_feed'         => false,
            );

            /**
             * Filter the default module set. The Pro add-on adds its own module
             * slugs here, so the toggle handler and "Enable All" know them.
             */
            return apply_filters('gopixel_seo_module_defaults', $defaults);
        }

        public static function get_active_modules() {
            $saved = get_option('gopixel_active_modules', array());
            if (!is_array($saved)) {
                $saved = array();
            }
            return wp_parse_args($saved, self::get_default_modules());
        }

        public static function is_module_active($slug) {
            $modules = self::get_active_modules();
            return !empty($modules[$slug]);
        }

        /**
         * True when the Pro add-on is installed and licensed. The Pro plugin
         * defines GoPixel_SEO_Pro_License; this plugin never ships that class.
         */
        public static function is_pro() {
            return (bool) apply_filters('gopixel_seo_is_pro', class_exists('GoPixel_SEO_Pro_License'));
        }

        /**
         * True when another SEO plugin owns titles, descriptions, schema and
         * sitemaps on this site. Two plugins printing the same tags duplicate
         * every entry in <head>, so GoPixel's frontend output steps aside.
         */
        public static function other_seo_plugin_active() {
            $flags = array('RANK_MATH_VERSION', 'WPSEO_VERSION', 'AIOSEO_VERSION', 'SEOPRESS_VERSION', 'SLIM_SEO_VERSION');
            foreach ($flags as $flag) {
                if (defined($flag)) {
                    return true;
                }
            }
            return false;
        }

        /**
         * GoPixel serves sitemaps and llms.txt from virtual routes. WordPress'
         * canonical redirect treats them as 404s and appends a trailing slash,
         * which made every sitemap URL answer 301 before serving the XML. Skip
         * canonicalisation while one of those query vars is present.
         */
        public function skip_canonical_for_virtual_routes($redirect_url) {
            $virtual_routes = array(
                'gopixel_sitemap',
                'gopixel_news_sitemap',
                'gopixel_webstory_sitemap',
                'gopixel_llms_txt',
                'gopixel_llms_full_txt',
            );

            foreach ($virtual_routes as $query_var) {
                if (get_query_var($query_var)) {
                    return false;
                }
            }

            return $redirect_url;
        }

        private function __construct() {
            // Core always-on hooks
            add_action('init', array($this, 'init_plugin'));
            add_action('enqueue_block_editor_assets', array($this, 'enqueue_gutenberg_assets'));
            add_action('add_meta_boxes', array($this, 'register_classic_metabox'));
            add_action('save_post', array($this, 'save_metabox_data'), 10, 2);
            add_action('wp_after_insert_post', array($this, 'store_seo_score'), 10, 2);
            add_action('admin_bar_menu', array($this, 'add_admin_bar_node'), 99);
            add_filter('redirect_canonical', array($this, 'skip_canonical_for_virtual_routes'));

            // Titles, meta, schema and sitemaps boot on init so the check for a
            // competing SEO plugin sees every other plugin already loaded.
            add_action('init', array($this, 'boot_head_output'), 1);
            if (class_exists('GoPixel_Breadcrumbs')) {
                GoPixel_Breadcrumbs::init();
            }
            if (class_exists('GoPixel_Admin')) {
                GoPixel_Admin::init();
            }
            if (class_exists('GoPixel_Rest_Api')) {
                GoPixel_Rest_Api::init();
            }
            if (class_exists('GoPixel_Elementor')) {
                GoPixel_Elementor::get_instance();
            }
            if (class_exists('GoPixel_Builder_SEO')) {
                GoPixel_Builder_SEO::get_instance();
            }

            // Conditionally boot toggleable modules
            if ((self::is_module_active('redirections') || self::is_module_active('monitor_404')) && class_exists('GoPixel_Redirections')) {
                GoPixel_Redirections::init();
            }
            if (self::is_module_active('image_seo') && class_exists('GoPixel_Image_Seo')) {
                GoPixel_Image_Seo::init();
            }
            if (self::is_module_active('instant_indexing') && class_exists('GoPixel_Instant_Indexing')) {
                GoPixel_Instant_Indexing::init();
            }
            if (self::is_module_active('local_seo') && class_exists('GoPixel_Local_Seo')) {
                GoPixel_Local_Seo::init();
            }
            if (self::is_module_active('toc') && class_exists('GoPixel_TOC')) {
                GoPixel_TOC::init();
            }
            if (self::is_module_active('author_box') && class_exists('GoPixel_Author_Box')) {
                GoPixel_Author_Box::init();
            }
            if (self::is_module_active('interlinking') && class_exists('GoPixel_Interlinking')) {
                GoPixel_Interlinking::init();
            }
            if (self::is_module_active('llms_txt') && class_exists('GoPixel_LLMs_Txt')) {
                GoPixel_LLMs_Txt::get_instance();
            }
            if (self::is_module_active('webmaster') && class_exists('GoPixel_Webmaster_Tools')) {
                GoPixel_Webmaster_Tools::get_instance();
            }
            if (self::is_module_active('file_editor') && class_exists('GoPixel_File_Editor')) {
                GoPixel_File_Editor::get_instance();
            }
            if (self::is_module_active('rss_feed') && class_exists('GoPixel_RSS_Feed')) {
                GoPixel_RSS_Feed::init();
            }
            if (self::is_module_active('video_sitemap') && class_exists('GoPixel_Video_Image_Sitemap')) {
                GoPixel_Video_Image_Sitemap::get_instance();
            }
            if (self::is_module_active('woocommerce') && class_exists('GoPixel_WooCommerce')) {
                GoPixel_WooCommerce::get_instance();
            }
            if (self::is_module_active('analytics') && class_exists('GoPixel_Analytics')) {
                GoPixel_Analytics::get_instance();
            }
            if (self::is_module_active('ai_visibility') && class_exists('GoPixel_AI_Visibility')) {
                GoPixel_AI_Visibility::get_instance();
            }
            if (self::is_module_active('seo_analyzer') && class_exists('GoPixel_SEO_Analyzer')) {
                GoPixel_SEO_Analyzer::get_instance();
            }
            if (self::is_module_active('link_counter') && class_exists('GoPixel_Link_Counter')) {
                GoPixel_Link_Counter::get_instance();
            }
            if (self::is_module_active('news_sitemap') && class_exists('GoPixel_News_Sitemap')) {
                GoPixel_News_Sitemap::get_instance();
            }
            if (self::is_module_active('podcast') && class_exists('GoPixel_Podcast')) {
                GoPixel_Podcast::get_instance();
            }
            if (self::is_module_active('acf') && class_exists('GoPixel_ACF')) {
                GoPixel_ACF::get_instance();
            }
            if (self::is_module_active('amp') && class_exists('GoPixel_AMP')) {
                GoPixel_AMP::get_instance();
            }
            if (self::is_module_active('bbpress') && class_exists('GoPixel_bbPress')) {
                GoPixel_bbPress::get_instance();
            }
            if (self::is_module_active('buddypress') && class_exists('GoPixel_BuddyPress')) {
                GoPixel_BuddyPress::get_instance();
            }
            if (self::is_module_active('web_stories') && class_exists('GoPixel_Web_Stories')) {
                GoPixel_Web_Stories::get_instance();
            }

            if (class_exists('GoPixel_Migrator')) {
                GoPixel_Migrator::init();
            }
        }

        /**
         * Boots everything that prints into <head> or serves /sitemap*.xml.
         * Another SEO plugin already doing that would duplicate every tag, so
         * GoPixel leaves the head alone until that plugin is deactivated.
         */
        public function boot_head_output() {
            // Activating or deactivating a competing plugin changes which sitemap
            // routes exist, so flush once when that ownership flips. Otherwise the
            // stored rules keep the old owner until Permalinks is saved by hand.
            $owner = self::other_seo_plugin_active() ? 'other' : 'self';
            if (get_option('gopixel_head_owner') !== $owner) {
                update_option('gopixel_head_owner', $owner, false);
                add_action('init', array($this, 'flush_head_owner_rules'), 20);
            }

            if ('other' === $owner) {
                return;
            }

            if (class_exists('GoPixel_Frontend')) {
                GoPixel_Frontend::init();
            }
            if (self::is_module_active('schema') && class_exists('GoPixel_Schema')) {
                GoPixel_Schema::init();
            }
            if (self::is_module_active('sitemap') && class_exists('GoPixel_Sitemap')) {
                GoPixel_Sitemap::init();
            }
        }

        /**
         * Flushes stored rewrite rules after boot_head_output() registered the
         * routes for the new head owner.
         */
        public function flush_head_owner_rules() {
            flush_rewrite_rules(false);
        }

        public function init_plugin() {
            $this->register_post_meta_fields();

            // Sitemap and feed routes change between versions. Flush once after an
            // update so /sitemap.xml and friends resolve without a manual Permalinks save.
            // Late on init, because the modules add their routes at init priority 10.
            add_action('init', array($this, 'maybe_flush_rewrite_rules'), 99);

            // Block-editor saves finish after wp_after_insert_post, so hook the REST
            // completion action for every public type to store the score then.
            foreach (get_post_types(array('public' => true)) as $type) {
                add_action('rest_after_insert_' . $type, array($this, 'store_seo_score_from_rest'), 10, 2);
            }
        }

        public function store_seo_score_from_rest($post, $request) {
            if ($post instanceof WP_Post) {
                $this->store_seo_score($post->ID, $post);
            }
        }

        /**
         * Soft-flushes rewrite rules once per plugin version. add_rewrite_rule()
         * only affects the stored rules after a flush, so without this an installed
         * site keeps the previous sitemap and feed routes until Permalinks is saved.
         */
        public function maybe_flush_rewrite_rules() {
            if (get_option('gopixel_rewrite_rules_version') === GOPIXEL_SEO_VERSION) {
                return;
            }
            flush_rewrite_rules(false);
            update_option('gopixel_rewrite_rules_version', GOPIXEL_SEO_VERSION);
        }

        /**
         * The robots meta tag only understands two states per directive, so the
         * stored value is normalised instead of keeping whatever was posted.
         */
        public static function sanitize_robots_index($value) {
            return ('noindex' === strtolower(trim((string) $value))) ? 'noindex' : 'index';
        }

        public static function sanitize_robots_follow($value) {
            return ('nofollow' === strtolower(trim((string) $value))) ? 'nofollow' : 'follow';
        }

        /**
         * noarchive/nosnippet are stored as '1' or '' (absent).
         */
        public static function sanitize_robots_flag($value) {
            $value = strtolower(trim((string) $value));
            return in_array($value, array('1', 'yes', 'true', 'on'), true) ? '1' : '';
        }

        /**
         * Unknown schema types were stored verbatim and then silently dropped the
         * JSON-LD graph on the frontend, so only advertised types are accepted.
         */
        public static function sanitize_schema_type($value) {
            $value = trim((string) $value);
            $types = class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article', 'BlogPosting', 'NewsArticle', 'Product', 'FAQPage', 'HowTo', 'Custom');
            return in_array($value, $types, true) ? $value : 'Article';
        }

        /**
         * sanitize_text_field() removes every percent-encoded byte sequence, which
         * silently ate the leading %ac of %acf(field)% and %title% dynamic variables.
         * Shield the tokens while sanitising, then restore them untouched.
         */
        public static function sanitize_dynamic_meta($value) {
            $value = (string) $value;

            $tokens = array();
            $shielded = preg_replace_callback('/%[a-zA-Z0-9_\\-]+(?:\\([a-zA-Z0-9_\\-]*\\))?%/', function($m) use (&$tokens) {
                $placeholder = '__GOPIXEL_TOKEN_' . count($tokens) . '__';
                $tokens[$placeholder] = $m[0];
                return $placeholder;
            }, $value);

            $clean = sanitize_text_field((string) $shielded);

            if (!empty($tokens)) {
                $clean = str_replace(array_keys($tokens), array_values($tokens), $clean);
            }

            return $clean;
        }

        public function register_post_meta_fields() {
            $meta_keys = array(
                'gopixel_focus_keyword'      => 'string',
                'gopixel_secondary_keywords' => 'string',
                'gopixel_title'              => 'string',
                'gopixel_description'        => 'string',
                'gopixel_canonical_url'      => 'string',
                'gopixel_robots_index'       => 'string',
                'gopixel_robots_follow'      => 'string',
                'gopixel_robots_noarchive'   => 'string',
                'gopixel_robots_nosnippet'   => 'string',
                'gopixel_schema_type'        => 'string',
                'gopixel_schema_data'        => 'string',
                'gopixel_social_title'       => 'string',
                'gopixel_social_description' => 'string',
                'gopixel_social_image'       => 'string',
                'gopixel_seo_score'          => 'integer',
            );

            $url_keys = array('gopixel_canonical_url', 'gopixel_social_image');

            $post_types = get_post_types(array('public' => true));
            foreach ($post_types as $pt) {
                foreach ($meta_keys as $key => $type) {
                    register_post_meta($pt, '_' . $key, array(
                        'show_in_rest'      => true,
                        'single'            => true,
                        'type'              => $type,
                        'auth_callback'     => function($allowed, $meta_key, $object_id) {
                            return current_user_can('edit_post', $object_id);
                        },
                        'sanitize_callback' => function($value) use ($key, $type, $url_keys) {
                            if ('gopixel_robots_index' === $key) {
                                return self::sanitize_robots_index($value);
                            }
                            if ('gopixel_robots_follow' === $key) {
                                return self::sanitize_robots_follow($value);
                            }
                            if ('gopixel_robots_noarchive' === $key || 'gopixel_robots_nosnippet' === $key) {
                                return self::sanitize_robots_flag($value);
                            }
                            if ('gopixel_schema_type' === $key) {
                                return self::sanitize_schema_type($value);
                            }
                            if ('integer' === $type) {
                                return absint($value);
                            }
                            if ('gopixel_schema_data' === $key) {
                                $decoded = json_decode((string) $value, true);
                                return (is_array($decoded) && !empty($decoded)) ? wp_json_encode($decoded) : '';
                            }
                            if (in_array($key, $url_keys, true)) {
                                return esc_url_raw((string) $value);
                            }
                            return self::sanitize_dynamic_meta((string) $value);
                        },
                    ));
                }
            }
        }

        public function enqueue_gutenberg_assets() {
            $js_file  = 'assets/js/gopixel-seo-gutenberg.js';
            $css_file = 'assets/css/gopixel-seo-gutenberg.css';

            wp_enqueue_script(
                'gopixel-seo-gutenberg',
                GOPIXEL_SEO_URL . $js_file,
                array('wp-plugins', 'wp-edit-post', 'wp-element', 'wp-components', 'wp-data', 'wp-compose', 'wp-api-fetch'),
                GOPIXEL_SEO_VERSION,
                true
            );

            wp_enqueue_style(
                'gopixel-seo-style',
                GOPIXEL_SEO_URL . $css_file,
                array('wp-components'),
                GOPIXEL_SEO_VERSION
            );

            $options = get_option('gopixel_seo_options', array());
            $has_gemini = '' !== gopixel_seo_get_credential('gemini_api_key');

            wp_localize_script('gopixel-seo-gutenberg', 'gopixelSeoSettings', array(
                'restUrl'        => esc_url_raw(rest_url('gopixel/v1/')),
                'nonce'          => wp_create_nonce('wp_rest'),
                'hasGeminiKey'   => $has_gemini,
                // The AI endpoints require manage_options, so the sidebar shows the
                // AI tab to those users only.
                'canUseAi'       => $has_gemini && current_user_can('manage_options'),
                'pluginUrl'      => GOPIXEL_SEO_URL,
                'defaultSchema'  => is_array($options) && !empty($options['default_schema_type']) ? self::sanitize_schema_type($options['default_schema_type']) : 'Article',
                'siteName'       => get_bloginfo('name'),
                'siteUrl'        => home_url(),
                'titleSeparator' => is_array($options) && !empty($options['title_separator']) ? $options['title_separator'] : '-',
                'pluginTitle'    => 'GoPixel SEO Studio',
                'authorName'     => get_bloginfo('name'),
                'authorUrl'      => home_url(),
                'schemaTypes'    => class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article', 'BlogPosting', 'NewsArticle', 'Product', 'FAQPage', 'HowTo'),
            ));
        }

        public function register_classic_metabox() {
            $post_types = get_post_types(array('public' => true));
            foreach ($post_types as $pt) {
                // The block editor saves these fields through the REST API and the
                // sidebar; its bundled meta box form would post page-load values
                // back on every save and overwrite them.
                if (function_exists('use_block_editor_for_post_type') && use_block_editor_for_post_type($pt)) {
                    continue;
                }
                add_meta_box(
                    'gopixel_seo_metabox',
                    __('GoPixel SEO Studio', 'gopixel-seo-studio'),
                    array($this, 'render_classic_metabox'),
                    $pt,
                    'normal',
                    'high'
                );
            }
        }

        public function render_classic_metabox($post) {
            wp_nonce_field('gopixel_save_metabox', 'gopixel_metabox_nonce');
            $focus_kw     = get_post_meta($post->ID, '_gopixel_focus_keyword', true);
            $title        = get_post_meta($post->ID, '_gopixel_title', true);
            $description  = get_post_meta($post->ID, '_gopixel_description', true);
            $canonical    = get_post_meta($post->ID, '_gopixel_canonical_url', true);
            $schema_type  = get_post_meta($post->ID, '_gopixel_schema_type', true) ?: 'Article';
            $schema_data  = get_post_meta($post->ID, '_gopixel_schema_data', true);
            $robots_index = get_post_meta($post->ID, '_gopixel_robots_index', true) ?: 'index';
            $robots_follow = get_post_meta($post->ID, '_gopixel_robots_follow', true) ?: 'follow';
            $noarchive    = get_post_meta($post->ID, '_gopixel_robots_noarchive', true);
            $nosnippet    = get_post_meta($post->ID, '_gopixel_robots_nosnippet', true);
            $social_title = get_post_meta($post->ID, '_gopixel_social_title', true);
            $social_desc  = get_post_meta($post->ID, '_gopixel_social_description', true);
            $social_image = get_post_meta($post->ID, '_gopixel_social_image', true);
            $score        = get_post_meta($post->ID, '_gopixel_seo_score', true);
            $score        = ($score !== '') ? intval($score) : 0;
            $score_color  = $score >= 80 ? '#10b981' : ($score >= 50 ? '#f59e0b' : '#ef4444');
            $schema_types = class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article', 'BlogPosting', 'Product', 'FAQPage');
            ?>
            <div id="gopixel-metabox-wrapper" class="gopixel-box" style="padding:16px;background:#f8fafc;border-radius:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <span style="font-weight:bold;font-size:15px;color:#0f172a;">GoPixel SEO Score:</span>
                        <span style="padding:3px 10px;border-radius:6px;background:<?php echo esc_attr($score_color); ?>;color:#fff;font-weight:bold;font-size:12px;">
                            <?php echo esc_html($score); ?> / 100
                        </span>
                    </div>
                    <div style="font-size:12px;color:#64748b;">
                        Shortcodes: <code>[gopixel_toc]</code> | <code>[gopixel_author_box]</code> | <code>[gopixel_local_seo]</code>
                    </div>
                </div>
                <div class="gopixel-metabox-fields" style="display:flex;flex-direction:column;gap:12px;">
                    <p style="margin:0;">
                        <label><strong><?php esc_html_e('Focus Keyword:', 'gopixel-seo-studio'); ?></strong></label><br/>
                        <input type="text" name="gopixel_focus_keyword" value="<?php echo esc_attr($focus_kw); ?>" class="large-text" placeholder="e.g., WordPress SEO optimization" />
                    </p>
                    <p style="margin:0;">
                        <label><strong><?php esc_html_e('SEO Title:', 'gopixel-seo-studio'); ?></strong></label><br/>
                        <input type="text" name="gopixel_title" value="<?php echo esc_attr($title); ?>" class="large-text" placeholder="Custom SERP title (supports %acf(field)%)" />
                    </p>
                    <p style="margin:0;">
                        <label><strong><?php esc_html_e('Meta Description:', 'gopixel-seo-studio'); ?></strong></label><br/>
                        <textarea name="gopixel_description" rows="3" class="large-text" placeholder="Compelling 155-character snippet..."><?php echo esc_textarea($description); ?></textarea>
                    </p>
                    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Schema Type:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <select name="gopixel_schema_type" style="width:100%;">
                                <?php foreach ($schema_types as $st): ?>
                                    <option value="<?php echo esc_attr($st); ?>" <?php selected($schema_type, $st); ?>><?php echo esc_html($st); ?></option>
                                <?php endforeach; ?>
                            </select>
                        </p>
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Robots Index:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <select name="gopixel_robots_index" style="width:100%;">
                                <option value="index" <?php selected($robots_index, 'index'); ?>>Index (Default)</option>
                                <option value="noindex" <?php selected($robots_index, 'noindex'); ?>>Noindex</option>
                            </select>
                        </p>
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Robots Follow:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <select name="gopixel_robots_follow" style="width:100%;">
                                <option value="follow" <?php selected($robots_follow, 'follow'); ?>>Follow (Default)</option>
                                <option value="nofollow" <?php selected($robots_follow, 'nofollow'); ?>>Nofollow</option>
                            </select>
                        </p>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Canonical URL:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <input type="url" name="gopixel_canonical_url" value="<?php echo esc_attr($canonical); ?>" style="width:100%;" placeholder="https://..." />
                        </p>
                        <p style="margin:0;display:flex;gap:18px;align-items:flex-end;">
                            <label><input type="checkbox" name="gopixel_robots_noarchive" value="1" <?php checked($noarchive, '1'); ?> /> <?php esc_html_e('No Archive', 'gopixel-seo-studio'); ?></label>
                            <label><input type="checkbox" name="gopixel_robots_nosnippet" value="1" <?php checked($nosnippet, '1'); ?> /> <?php esc_html_e('No Snippet', 'gopixel-seo-studio'); ?></label>
                        </p>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Social Title:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <input type="text" name="gopixel_social_title" value="<?php echo esc_attr($social_title); ?>" class="large-text" placeholder="Open Graph / Twitter title" />
                        </p>
                        <p style="margin:0;">
                            <label><strong><?php esc_html_e('Social Image URL:', 'gopixel-seo-studio'); ?></strong></label><br/>
                            <input type="url" name="gopixel_social_image" value="<?php echo esc_attr($social_image); ?>" class="large-text" placeholder="https://..." />
                        </p>
                    </div>
                    <p style="margin:0;">
                        <label><strong><?php esc_html_e('Social Description:', 'gopixel-seo-studio'); ?></strong></label><br/>
                        <textarea name="gopixel_social_description" rows="2" class="large-text" placeholder="Open Graph / Twitter description"><?php echo esc_textarea($social_desc); ?></textarea>
                    </p>
                    <p style="margin:0;">
                        <label><strong><?php esc_html_e('Custom Schema JSON-LD:', 'gopixel-seo-studio'); ?></strong></label><br/>
                        <textarea name="gopixel_schema_data" rows="5" class="large-text code" style="font-family:monospace;" placeholder='{ "@context": "https://schema.org", "@type": "Thing" }'><?php echo esc_textarea($schema_data); ?></textarea>
                        <span class="description"><?php esc_html_e('Used only when Schema Type is set to Custom. Enter a valid JSON-LD object; invalid JSON is discarded on save.', 'gopixel-seo-studio'); ?></span>
                    </p>
                </div>
            </div>
            <?php
        }

        public function save_metabox_data($post_id, $post) {
            if (!isset($_POST['gopixel_metabox_nonce'])) {
                return;
            }
            $nonce = sanitize_text_field(wp_unslash($_POST['gopixel_metabox_nonce']));
            if (!wp_verify_nonce($nonce, 'gopixel_save_metabox')) {
                return;
            }
            if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
            if (!current_user_can('edit_post', $post_id)) return;
            // Post types on the block editor are saved by the sidebar over REST;
            // a classic meta box submission there carries stale values.
            if (function_exists('use_block_editor_for_post_type') && !empty($post->post_type) && use_block_editor_for_post_type($post->post_type)) {
                return;
            }

            $fields = array(
                'gopixel_focus_keyword',
                'gopixel_title',
                'gopixel_description',
                'gopixel_canonical_url',
                'gopixel_robots_index',
                'gopixel_robots_follow',
                'gopixel_schema_type',
                'gopixel_schema_data',
                'gopixel_social_title',
                'gopixel_social_description',
                'gopixel_social_image',
            );

            foreach ($fields as $f) {
                if (!isset($_POST[$f])) {
                    continue;
                }

                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- every branch of the switch below sanitizes the value before it is stored.
                $raw = wp_unslash((string) $_POST[$f]);

                switch ($f) {
                    case 'gopixel_schema_data':
                        // Raw JSON-LD: only array/object payloads are kept.
                        $decoded = json_decode($raw, true);
                        $value   = (is_array($decoded) && !empty($decoded)) ? wp_json_encode($decoded) : '';
                        break;
                    case 'gopixel_canonical_url':
                    case 'gopixel_social_image':
                        $value = esc_url_raw($raw);
                        break;
                    case 'gopixel_robots_index':
                        $value = self::sanitize_robots_index($raw);
                        break;
                    case 'gopixel_robots_follow':
                        $value = self::sanitize_robots_follow($raw);
                        break;
                    case 'gopixel_schema_type':
                        $value = self::sanitize_schema_type($raw);
                        break;
                    case 'gopixel_title':
                    case 'gopixel_description':
                    case 'gopixel_social_title':
                    case 'gopixel_social_description':
                        // Keep %acf(...)% and %title% tokens intact for the frontend.
                        $value = self::sanitize_dynamic_meta($raw);
                        break;
                    default:
                        $value = sanitize_text_field($raw);
                        break;
                }

                update_post_meta($post_id, '_' . $f, $value);
            }

            // Unchecked checkboxes post nothing, so an absent field means off.
            foreach (array('gopixel_robots_noarchive', 'gopixel_robots_nosnippet') as $flag) {
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- passed straight into this class's own allow-list sanitizer.
                $on = isset($_POST[$flag]) ? self::sanitize_robots_flag(wp_unslash($_POST[$flag])) : '';
                if ('' === $on) {
                    delete_post_meta($post_id, '_' . $flag);
                } else {
                    update_post_meta($post_id, '_' . $flag, $on);
                }
            }

            if (class_exists('GoPixel_Analyzer') && isset($_POST['gopixel_focus_keyword'])) {
                $kw      = sanitize_text_field(wp_unslash($_POST['gopixel_focus_keyword']));
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_dynamic_meta(), which keeps the %token% placeholders.
                $title   = !empty($_POST['gopixel_title']) ? self::sanitize_dynamic_meta(wp_unslash($_POST['gopixel_title'])) : get_the_title($post_id);
                // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized by this class's sanitize_dynamic_meta(), which keeps the %token% placeholders.
                $desc    = !empty($_POST['gopixel_description']) ? self::sanitize_dynamic_meta(wp_unslash($_POST['gopixel_description'])) : '';
                $slug    = $post->post_name;
                $content = apply_filters('gopixel_seo_analyze_content', $post->post_content, $post_id);

                $analysis = GoPixel_Analyzer::analyze($content, $kw, $title, $desc, $slug);
                update_post_meta($post_id, '_gopixel_seo_score', absint($analysis['score']));
            }
        }

        /**
         * Recalculate and store the SEO score on every save, including REST saves
         * from the block editor. The editor shows a live estimate for guidance only;
         * the stored value is always produced here from the saved post and meta.
         */
        public function store_seo_score($post_id, $post) {
            if (wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) {
                return;
            }
            if (empty($post) || empty($post->post_type) || !is_post_type_viewable($post->post_type)) {
                return;
            }
            if (!class_exists('GoPixel_Analyzer')) {
                return;
            }

            $kw = (string) get_post_meta($post_id, '_gopixel_focus_keyword', true);
            if ('' === trim($kw)) {
                return;
            }

            $title = (string) get_post_meta($post_id, '_gopixel_title', true);
            $desc  = (string) get_post_meta($post_id, '_gopixel_description', true);
            $content = apply_filters('gopixel_seo_analyze_content', $post->post_content, $post_id);

            $analysis = GoPixel_Analyzer::analyze(
                $content,
                $kw,
                '' !== trim($title) ? $title : get_the_title($post_id),
                $desc,
                $post->post_name
            );

            if (isset($analysis['score'])) {
                update_post_meta($post_id, '_gopixel_seo_score', absint($analysis['score']));
            }
        }

        public function add_admin_bar_node($wp_admin_bar) {
            if (!is_admin() && is_singular()) {
                global $post;
                // The score links to the editor, so only a user who can edit this
                // post sees it.
                if ($post && current_user_can('edit_post', $post->ID)) {
                    $score = get_post_meta($post->ID, '_gopixel_seo_score', true);
                    $score = ($score !== '') ? intval($score) : 0;
                    $score_color = $score >= 80 ? '#10b981' : ($score >= 50 ? '#f59e0b' : '#ef4444');

                    $wp_admin_bar->add_node(array(
                        'id'    => 'gopixel-bar-score',
                        'title' => '<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:' . esc_attr($score_color) . ';color:#fff;font-weight:bold;font-size:11px;">GoPixel SEO: ' . $score . '/100</span>',
                        'href'  => get_edit_post_link($post->ID),
                    ));
                }
            }
        }
    }

    GoPixel_SEO_Studio_Plugin::get_instance();
}

if (!function_exists('gopixel_the_breadcrumbs')) {
    function gopixel_the_breadcrumbs() {
        if (class_exists('GoPixel_Breadcrumbs')) {
            echo wp_kses_post(GoPixel_Breadcrumbs::get_html());
        }
    }
}
if (!function_exists('gopixel_get_breadcrumbs')) {
    function gopixel_get_breadcrumbs() {
        if (class_exists('GoPixel_Breadcrumbs')) {
            return GoPixel_Breadcrumbs::get_html();
        }
        return '';
    }
}
`;
