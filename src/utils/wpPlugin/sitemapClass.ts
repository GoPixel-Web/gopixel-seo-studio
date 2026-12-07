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
        }

        public static function add_rewrite_rules() {
            add_rewrite_rule('^sitemap_index\\.xml$', 'index.php?gopixel_sitemap=index', 'top');
            // Legacy /sitemap.xml: serve this module's index instead of letting core
            // redirect it to wp-sitemap.xml, so robots.txt and the sitemap agree.
            add_rewrite_rule('^sitemap\\.xml$', 'index.php?gopixel_sitemap=index', 'top');
            // Only the sitemaps this module generates. A catch-all here would shadow the
            // video, image, news and web story sitemaps and serve the post sitemap instead.
            add_rewrite_rule('^(post|page|product|category)-sitemap\\.xml$', 'index.php?gopixel_sitemap=$matches[1]', 'top');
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
            return $types;
        }

        public static function register_query_vars($vars) {
            $vars[] = 'gopixel_sitemap';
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
                self::render_sub_sitemap($sitemap);
            }
            exit;
        }

        private static function render_sitemap_index() {
            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\\n";

            $types = array_merge(self::get_sitemap_post_types(), array('category'));
            foreach ($types as $type) {
                echo '  <sitemap>' . "\\n";
                echo '    <loc>' . esc_url(home_url('/' . $type . '-sitemap.xml')) . '</loc>' . "\\n";
                echo '    <lastmod>' . esc_html(gmdate('Y-m-d\\TH:i:s+00:00')) . '</lastmod>' . "\\n";
                echo '  </sitemap>' . "\\n";
            }

            echo '</sitemapindex>';
        }

        private static function render_sub_sitemap($type) {
            if (!in_array($type, array_merge(array('category'), self::get_sitemap_post_types()), true)) {
                return;
            }

            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\\n";

            if ($type === 'category') {
                $categories = get_categories(array('hide_empty' => true));
                foreach ($categories as $cat) {
                    echo '  <url>' . "\\n";
                    echo '    <loc>' . esc_url(get_category_link($cat->term_id)) . '</loc>' . "\\n";
                    echo '    <changefreq>weekly</changefreq>' . "\\n";
                    echo '    <priority>0.6</priority>' . "\\n";
                    echo '  </url>' . "\\n";
                }
            } else {
                $post_type = $type;
                $query = new WP_Query(array(
                    'post_type' => $post_type,
                    'post_status' => 'publish',
                    'posts_per_page' => 100,
                    'orderby' => 'modified',
                    'order' => 'DESC',
                ));

                while ($query->have_posts()) {
                    $query->the_post();
                    $post_id = get_the_ID();

                    // Check if post is marked noindex
                    $robots = get_post_meta($post_id, '_gopixel_robots_index', true);
                    if ($robots === 'noindex') {
                        continue;
                    }

                    // Out-of-stock products are noindexed by the WooCommerce module.
                    if ('product' === $type && function_exists('wc_get_product')) {
                        $woo_opts = get_option('gopixel_woocommerce_options', array());
                        if (is_array($woo_opts) && !empty($woo_opts['noindex_out_of_stock'])) {
                            $product = wc_get_product($post_id);
                            if ($product && !$product->is_in_stock()) {
                                continue;
                            }
                        }
                    }

                    $loc = get_permalink($post_id);
                    $lastmod = get_the_modified_date('Y-m-d\\TH:i:s+00:00', $post_id);

                    echo '  <url>' . "\\n";
                    echo '    <loc>' . esc_url($loc) . '</loc>' . "\\n";
                    echo '    <lastmod>' . esc_html($lastmod) . '</lastmod>' . "\\n";
                    echo '    <changefreq>' . ($post_type === 'page' ? 'monthly' : 'weekly') . '</changefreq>' . "\\n";
                    echo '    <priority>' . ($post_type === 'page' || $post_type === 'product' ? '0.8' : '0.7') . '</priority>' . "\\n";
                    echo '  </url>' . "\\n";
                }
                wp_reset_postdata();
            }

            echo '</urlset>';
        }

    }
}
`;
