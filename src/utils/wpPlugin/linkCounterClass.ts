export const LINK_COUNTER_PHP = `<?php
/**
 * GoPixel SEO Studio - Link Counter & Orphan Page Detector
 *
 * Counts Internal Outbound, External Outbound, and Incoming Internal Links per post,
 * adds a sortable Links column in WP Admin list tables, and supports full-site recalculation.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Link_Counter')) {

    class GoPixel_Link_Counter {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('save_post', array($this, 'analyze_post_links'), 20, 2);

            $post_types = array('post', 'page');
            foreach ($post_types as $pt) {
                add_filter("manage_{$pt}_posts_columns", array($this, 'add_links_column'));
                add_action("manage_{$pt}_posts_custom_column", array($this, 'render_links_column'), 10, 2);
            }
        }

        public function analyze_post_links($post_id, $post) {
            if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
            if (wp_is_post_revision($post_id)) return;
            if (!in_array($post->post_type, array('post', 'page', 'product'), true)) return;

            $counts = self::count_links_in_html($post->post_content);
            update_post_meta($post_id, '_gopixel_internal_links', $counts['internal']);
            update_post_meta($post_id, '_gopixel_external_links', $counts['external']);
        }

        public static function count_links_in_html($html) {
            $internal = 0;
            $external = 0;
            $targets = array();

            if (empty($html)) {
                return array('internal' => 0, 'external' => 0, 'targets' => array());
            }

            $site_host = wp_parse_url(home_url(), PHP_URL_HOST);

            if (preg_match_all('/<a\\s[^>]*href=["\\x27]([^"\\x27]+)["\\x27]/i', $html, $matches)) {
                foreach ($matches[1] as $href) {
                    $href = trim($href);
                    if (empty($href) || strpos($href, '#') === 0 || stripos($href, 'mailto:') === 0 || stripos($href, 'tel:') === 0) {
                        continue;
                    }
                    if (strpos($href, '/') === 0) {
                        $internal++;
                        $targets[] = home_url($href);
                    } else {
                        $host = wp_parse_url($href, PHP_URL_HOST);
                        if ($host && $site_host && strcasecmp($host, $site_host) === 0) {
                            $internal++;
                            $targets[] = $href;
                        } elseif ($host) {
                            $external++;
                        }
                    }
                }
            }

            return array(
                'internal' => $internal,
                'external' => $external,
                'targets'  => $targets,
            );
        }

        /**
         * Recalculate outbound and incoming internal links across published posts & pages.
         */
        public static function recalculate_all() {
            $posts = get_posts(array(
                'post_type'   => array('post', 'page'),
                'post_status' => 'publish',
                'numberposts' => 300,
            ));

            $incoming_map = array();
            $url_to_id = array();

            foreach ($posts as $p) {
                $norm = untrailingslashit(get_permalink($p->ID));
                $url_to_id[$norm] = $p->ID;
                $incoming_map[$p->ID] = 0;
            }

            foreach ($posts as $p) {
                $counts = self::count_links_in_html($p->post_content);
                update_post_meta($p->ID, '_gopixel_internal_links', $counts['internal']);
                update_post_meta($p->ID, '_gopixel_external_links', $counts['external']);

                foreach ($counts['targets'] as $target_url) {
                    $clean = untrailingslashit(strtok($target_url, '?#'));
                    if (isset($url_to_id[$clean]) && $url_to_id[$clean] !== $p->ID) {
                        $incoming_map[$url_to_id[$clean]]++;
                    }
                }
            }

            foreach ($incoming_map as $pid => $inc_count) {
                update_post_meta($pid, '_gopixel_incoming_links', $inc_count);
            }

            return count($posts);
        }

        public function add_links_column($columns) {
            $columns['gopixel_links'] = __('Links', 'gopixel-seo-studio');
            return $columns;
        }

        public function render_links_column($column, $post_id) {
            if ($column !== 'gopixel_links') return;
            $int = intval(get_post_meta($post_id, '_gopixel_internal_links', true));
            $ext = intval(get_post_meta($post_id, '_gopixel_external_links', true));
            $inc = intval(get_post_meta($post_id, '_gopixel_incoming_links', true));
            echo '<span title="Internal Outbound" style="margin-right:6px;">&#8599; ' . esc_html($int) . '</span>';
            echo '<span title="External Outbound" style="margin-right:6px;color:#64748b;">&#8663; ' . esc_html($ext) . '</span>';
            echo '<span title="Incoming Internal" style="font-weight:600;color:' . ($inc > 0 ? '#10b981' : '#ef4444') . ';">&#8601; ' . esc_html($inc) . '</span>';
        }
    }
}
`;
