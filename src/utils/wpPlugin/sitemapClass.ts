export const SITEMAP_PHP = `<?php
/**
 * GoPixel SEO Studio XML Sitemap Generator
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Sitemap')) {

    class GoPixel_Sitemap {

        public static function init() {
            add_action('init', array(__CLASS__, 'add_rewrite_rules'));
            add_filter('query_vars', array(__CLASS__, 'register_query_vars'));
            add_action('template_redirect', array(__CLASS__, 'render_sitemap'));
            // One sitemap on the site. Without this, /wp-sitemap.xml stays live next to
            // /sitemap_index.xml and the two can disagree.
            add_filter('wp_sitemaps_enabled', '__return_false');
            // The ID lists are cached for an hour, so a save or delete clears them.
            add_action('save_post', array(__CLASS__, 'clear_ids_cache'), 99);
            add_action('deleted_post', array(__CLASS__, 'clear_ids_cache'));
        }

        public static function clear_ids_cache() {
            foreach (self::get_sitemap_post_types() as $type) {
                delete_transient('gopixel_sitemap_ids_' . $type);
            }
        }

        public static function add_rewrite_rules() {
            add_rewrite_rule('^sitemap_index\\.xml$', 'index.php?gopixel_sitemap=index', 'top');
            // Legacy /sitemap.xml: serve this module's index instead of letting core
            // redirect it to wp-sitemap.xml, so robots.txt and the sitemap agree.
            add_rewrite_rule('^sitemap\\.xml$', 'index.php?gopixel_sitemap=index', 'top');
            // Only the sitemaps this module generates. A catch-all here would shadow the
            // video, image, news and web story sitemaps and serve the post sitemap instead.
            // Each map is split into post-sitemap.xml, post-sitemap2.xml, ... so a
            // large site keeps every URL in the sitemap instead of the first 100.
            $types = array_merge(self::get_sitemap_post_types(), array('category'));
            add_rewrite_rule(
                '^(' . implode('|', array_map('preg_quote', $types)) . ')-sitemap([0-9]*)\\.xml$',
                'index.php?gopixel_sitemap=$matches[1]&gopixel_sitemap_page=$matches[2]',
                'top'
            );

            // A module toggle (bbPress forums) changes the type list, and stored rules
            // only change after a flush. Flush once each time the list changes, and do
            // it on wp_loaded so every rule from init is in the compiled set.
            $hash = md5(implode('|', $types));
            if (get_option('gopixel_sitemap_types_hash') !== $hash) {
                update_option('gopixel_sitemap_types_hash', $hash);
                add_action('wp_loaded', array(__CLASS__, 'flush_rules'));
            }
        }

        public static function flush_rules() {
            flush_rewrite_rules(false);
        }

        /**
         * Saved sitemap settings. Only these keys are read, and every one of them
         * changes the output.
         */
        private static function get_options() {
            $opts = get_option('gopixel_sitemap_options', array());
            if (!is_array($opts)) {
                $opts = array();
            }
            $per_page = isset($opts['items_per_page']) ? intval($opts['items_per_page']) : 0;
            if ($per_page < 1) {
                $per_page = 1000;
            }
            return array(
                'items_per_page'      => min(50000, $per_page),
                'exclude_empty_terms' => isset($opts['exclude_empty_terms']) ? (bool) $opts['exclude_empty_terms'] : true,
            );
        }

        /**
         * Post types that get their own sitemap. WooCommerce products are public
         * posts but were missing from every map, so they get one when Woo is active.
         */
        private static function get_sitemap_post_types() {
            $types = array('post', 'page');
            if (post_type_exists('product')) {
                $types[] = 'product';
            }

            // Modules add their own public types here (bbPress forums and topics).
            $types = apply_filters('gopixel_seo_sitemap_post_types', $types);
            $types = array_map('sanitize_key', (array) $types);
            return array_values(array_unique(array_filter($types)));
        }

        public static function register_query_vars($vars) {
            $vars[] = 'gopixel_sitemap';
            $vars[] = 'gopixel_sitemap_page';
            return $vars;
        }

        public static function render_sitemap() {
            $sitemap = get_query_var('gopixel_sitemap');
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only sitemap query flags; nothing is saved here.
            $gopixel_query = array_map('sanitize_text_field', (array) wp_unslash($_GET));
            if (empty($sitemap) && isset($gopixel_query['sitemap']) && '1' === $gopixel_query['sitemap']) {
                $sitemap = isset($gopixel_query['type']) ? sanitize_key($gopixel_query['type']) : 'index';
            }

            if (empty($sitemap)) {
                return;
            }

            if (!in_array($sitemap, array_merge(array('index', 'category'), self::get_sitemap_post_types()), true)) {
                // Not ours: let the module that owns this URL render it.
                return;
            }

            header('Content-Type: text/xml; charset=utf-8');
            header('X-Robots-Tag: noindex, follow', true);

            if ($sitemap === 'index') {
                self::render_sitemap_index();
            } else {
                $page = max(1, (int) get_query_var('gopixel_sitemap_page'));
                self::render_sub_sitemap($sitemap, $page);
            }
            exit;
        }

        private static function render_sitemap_index() {
            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\\n";

            $opts     = self::get_options();
            $per_page = $opts['items_per_page'];
            $types    = array_merge(self::get_sitemap_post_types(), array('category'));

            foreach ($types as $type) {
                $ids = ('category' === $type) ? array() : self::get_sitemap_ids($type);
                $total = ('category' === $type) ? count(self::get_sitemap_terms()) : count($ids);

                $pages = max(1, (int) ceil($total / $per_page));
                for ($page = 1; $page <= $pages; $page++) {
                    // The list is ordered by modified date, so the first entry of each
                    // part is that part's real lastmod.
                    $lastmod = '';
                    if (!empty($ids)) {
                        $first = array_slice($ids, ($page - 1) * $per_page, 1);
                        if (!empty($first)) {
                            $lastmod = get_post_modified_time('c', true, $first[0]);
                        }
                    }

                    echo '  <sitemap>' . "\\n";
                    echo '    <loc>' . esc_url(home_url('/' . $type . '-sitemap' . ($page > 1 ? $page : '') . '.xml')) . '</loc>' . "\\n";
                    if ('' !== $lastmod) {
                        echo '    <lastmod>' . esc_html($lastmod) . '</lastmod>' . "\\n";
                    }
                    echo '  </sitemap>' . "\\n";
                }
            }

            /**
             * Add-on sitemaps (video, news) join the index here. Each item is a
             * URL, or an array with 'loc' and an optional 'lastmod'.
             */
            $extra = apply_filters('gopixel_seo_sitemap_extra_files', array());
            if (is_array($extra)) {
                foreach ($extra as $file) {
                    $loc     = is_array($file) ? (isset($file['loc']) ? (string) $file['loc'] : '') : (string) $file;
                    $lastmod = (is_array($file) && !empty($file['lastmod'])) ? (string) $file['lastmod'] : '';

                    if ('' === $loc) {
                        continue;
                    }

                    echo '  <sitemap>' . "\\n";
                    echo '    <loc>' . esc_url($loc) . '</loc>' . "\\n";
                    if ('' !== $lastmod) {
                        echo '    <lastmod>' . esc_html($lastmod) . '</lastmod>' . "\\n";
                    }
                    echo '  </sitemap>' . "\\n";
                }
            }

            echo '</sitemapindex>';
        }

        private static function render_sub_sitemap($type, $page = 1) {
            if (!in_array($type, array_merge(array('category'), self::get_sitemap_post_types()), true)) {
                return;
            }

            $opts     = self::get_options();
            $per_page = $opts['items_per_page'];
            $offset   = ($page - 1) * $per_page;

            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\\n";

            if ('category' === $type) {
                $terms = array_slice(self::get_sitemap_terms(), $offset, $per_page);
                foreach ($terms as $term) {
                    $link = get_term_link($term);
                    if (is_wp_error($link)) {
                        continue;
                    }
                    echo '  <url>' . "\\n";
                    echo '    <loc>' . esc_url($link) . '</loc>' . "\\n";
                    echo '    <changefreq>weekly</changefreq>' . "\\n";
                    echo '    <priority>0.6</priority>' . "\\n";
                    echo '  </url>' . "\\n";
                }
            } else {
                $ids = array_slice(self::get_sitemap_ids($type), $offset, $per_page);
                foreach ($ids as $post_id) {
                    $loc = get_permalink($post_id);
                    if (!$loc) {
                        continue;
                    }
                    // GMT in ISO 8601 form, so the timezone suffix is true.
                    $lastmod = get_post_modified_time('c', true, $post_id);

                    echo '  <url>' . "\\n";
                    echo '    <loc>' . esc_url($loc) . '</loc>' . "\\n";
                    echo '    <lastmod>' . esc_html($lastmod) . '</lastmod>' . "\\n";
                    echo '    <changefreq>' . ('page' === $type ? 'monthly' : 'weekly') . '</changefreq>' . "\\n";
                    echo '    <priority>' . ('page' === $type || 'product' === $type ? '0.8' : '0.7') . '</priority>' . "\\n";
                    echo '  </url>' . "\\n";
                }
            }

            echo '</urlset>';
        }

        /**
         * Categories in the taxonomy map. Respects the saved "exclude empty"
         * setting instead of always hiding empty terms.
         */
        private static function get_sitemap_terms() {
            $opts  = self::get_options();
            $terms = get_terms(array(
                'taxonomy'   => 'category',
                'hide_empty' => $opts['exclude_empty_terms'],
            ));
            return is_array($terms) ? $terms : array();
        }

        /**
         * Published IDs that belong in a map, newest first: noindex posts and out-of-
         * stock products are left out, exactly as the old inline filter did. The index
         * and the sub-sitemaps share this list, so the page counts always agree.
         */
        private static function get_sitemap_ids($type) {
            static $cache = array();
            if (isset($cache[$type])) {
                return $cache[$type];
            }

            // The meta_query below is the slow part of every sitemap request, so
            // the result is cached for an hour and cleared on any post save.
            $transient = 'gopixel_sitemap_ids_' . $type;
            $stored    = get_transient($transient);
            if (is_array($stored)) {
                $cache[$type] = $stored;
                return $stored;
            }

            $ids = get_posts(array(
                'post_type'              => $type,
                'post_status'            => 'publish',
                'posts_per_page'         => -1,
                'orderby'                => 'modified',
                'order'                  => 'DESC',
                'fields'                 => 'ids',
                'no_found_rows'          => true,
                'ignore_sticky_posts'    => true,
                'update_post_term_cache' => false,
                // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- Required: noindex posts must stay out of the sitemap, and the meta key is indexed.
                'meta_query'             => array(
                    array(
                        'relation' => 'OR',
                        array('key' => '_gopixel_robots_index', 'compare' => 'NOT EXISTS'),
                        array('key' => '_gopixel_robots_index', 'value' => 'noindex', 'compare' => '!='),
                    ),
                ),
            ));
            if (!is_array($ids)) {
                $ids = array();
            }

            // Out-of-stock products are noindexed by the WooCommerce module.
            if ('product' === $type && function_exists('wc_get_product')) {
                $woo_opts = get_option('gopixel_woocommerce_options', array());
                if (is_array($woo_opts) && !empty($woo_opts['noindex_out_of_stock'])) {
                    $kept = array();
                    foreach ($ids as $post_id) {
                        $product = wc_get_product($post_id);
                        if (!$product || $product->is_in_stock()) {
                            $kept[] = $post_id;
                        }
                    }
                    $ids = $kept;
                }
            }

            $cache[$type] = array_values($ids);
            set_transient($transient, $cache[$type], HOUR_IN_SECONDS);
            return $cache[$type];
        }

    }
}
`;
