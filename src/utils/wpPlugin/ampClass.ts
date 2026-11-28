export const AMP_PHP = `<?php
/**
 * GoPixel SEO Studio - AMP & AMPforWP Compatibility Module
 *
 * Outputs clean canonical links, SEO meta tags, OpenGraph, Twitter Cards,
 * and Schema.org JSON-LD inside AMP endpoints without breaking AMP validation.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_AMP')) {

    class GoPixel_AMP {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            $opts = self::get_options();
            if (!empty($opts['enable_amp_meta'])) {
                add_action('amp_post_template_head', array($this, 'render_amp_head_meta'), 10);
                add_action('ampforwp_after_header', array($this, 'render_amp_head_meta'), 10);
            }
            if (!empty($opts['disable_default_amp_schema'])) {
                add_filter('amp_post_template_metadata', '__return_empty_array', 99);
            }
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_amp_options', array()),
                array(
                    'enable_amp_meta'            => true,
                    'inject_schema'              => true,
                    'inject_opengraph'           => true,
                    'disable_default_amp_schema' => true,
                    'canonical_enforcement'      => true,
                )
            );
        }

        public function render_amp_head_meta() {
            if (!is_singular()) {
                return;
            }
            global $post;
            if (!$post) {
                return;
            }

            $opts = self::get_options();
            $title = get_post_meta($post->ID, '_gopixel_title', true) ?: get_the_title($post->ID);
            $desc  = get_post_meta($post->ID, '_gopixel_description', true) ?: wp_trim_words(wp_strip_all_tags($post->post_content), 28);
            $canon = get_post_meta($post->ID, '_gopixel_canonical_url', true) ?: get_permalink($post->ID);

            echo "\\n<!-- GoPixel SEO Studio AMP Head -->\\n";
            if (!empty($desc)) {
                echo '<meta name="description" content="' . esc_attr($desc) . '" />' . "\\n";
            }
            if (!empty($opts['canonical_enforcement']) && !empty($canon)) {
                echo '<link rel="canonical" href="' . esc_url($canon) . '" />' . "\\n";
            }
            if (!empty($opts['inject_opengraph'])) {
                echo '<meta property="og:title" content="' . esc_attr($title) . '" />' . "\\n";
                echo '<meta property="og:description" content="' . esc_attr($desc) . '" />' . "\\n";
                echo '<meta property="og:url" content="' . esc_url($canon) . '" />' . "\\n";
                if (has_post_thumbnail($post->ID)) {
                    echo '<meta property="og:image" content="' . esc_url(get_the_post_thumbnail_url($post->ID, 'full')) . '" />' . "\\n";
                }
            }
            if (!empty($opts['inject_schema']) && class_exists('GoPixel_Schema')) {
                GoPixel_Schema::output_schema();
            }
        }
    }
}
`;
