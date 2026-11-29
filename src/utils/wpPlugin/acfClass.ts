export const ACF_PHP = `<?php
/**
 * GoPixel SEO Studio - Advanced Custom Fields (ACF) Support
 *
 * Scans ACF text, WYSIWYG, repeater, flexible content, image, and gallery fields
 * for SEO content analysis, resolves %acf(field_name)% dynamic meta variables,
 * and collects ACF images for Image Sitemaps.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_ACF')) {

    class GoPixel_ACF {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_filter('gopixel_seo_analyze_content', array($this, 'append_acf_content'), 10, 2);
            add_filter('gopixel_sitemap_post_images', array($this, 'collect_acf_images'), 10, 2);
            // Without this registration %acf(field)% is never resolved in titles/descriptions.
            add_filter('gopixel_seo_meta_variables', array($this, 'replace_acf_variables'), 10, 2);

            $opts = self::get_options();
            if (!empty($opts['expose_rest_meta'])) {
                add_filter('acf/settings/show_in_rest', '__return_true');
            }
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_acf_options', array()),
                array(
                    'scan_text_fields'   => true,
                    'scan_repeaters'     => true,
                    'index_acf_images'   => true,
                    'enable_variables'   => true,
                    'expose_rest_meta'   => true,
                    'excluded_fields'    => '',
                )
            );
        }

        public function append_acf_content($content, $post_id) {
            if (!function_exists('get_fields')) {
                return $content;
            }
            $opts = self::get_options();
            if (empty($opts['scan_text_fields'])) {
                return $content;
            }

            $fields = get_fields($post_id);
            if (!is_array($fields)) {
                return $content;
            }

            $excluded = array_filter(array_map('trim', explode(',', $opts['excluded_fields'])));
            $extracted = $this->flatten_acf_text($fields, $excluded, !empty($opts['scan_repeaters']));

            if (!empty($extracted)) {
                $content .= "\\n" . implode("\\n", $extracted);
            }
            return $content;
        }

        private function flatten_acf_text($data, $excluded, $include_nested) {
            $out = array();
            foreach ($data as $key => $value) {
                if (is_string($key) && in_array($key, $excluded, true)) {
                    continue;
                }
                if (is_string($value) && strlen(trim($value)) > 2) {
                    $out[] = wp_strip_all_tags($value);
                } elseif (is_array($value) && $include_nested) {
                    $out = array_merge($out, $this->flatten_acf_text($value, $excluded, true));
                }
            }
            return $out;
        }

        public function replace_acf_variables($text, $post_id) {
            if (!function_exists('get_field') || empty($text) || strpos($text, '%acf(') === false) {
                return $text;
            }
            $opts = self::get_options();
            if (empty($opts['enable_variables'])) {
                return $text;
            }

            return preg_replace_callback('/%acf\\(([a-zA-Z0-9_\\-]+)\\)%/', function($m) use ($post_id) {
                $val = get_field($m[1], $post_id);
                if (is_string($val) || is_numeric($val)) {
                    return wp_strip_all_tags((string) $val);
                }
                return '';
            }, $text);
        }

        public function collect_acf_images($images, $post_id) {
            if (!function_exists('get_fields')) {
                return $images;
            }
            $opts = self::get_options();
            if (empty($opts['index_acf_images'])) {
                return $images;
            }
            $fields = get_fields($post_id);
            if (!is_array($fields)) {
                return $images;
            }
            $found = $this->extract_image_urls($fields);
            return array_values(array_unique(array_merge($images, $found)));
        }

        private function extract_image_urls($data) {
            $urls = array();
            foreach ($data as $val) {
                if (is_array($val)) {
                    if (isset($val['url']) && isset($val['mime_type']) && strpos($val['mime_type'], 'image/') === 0) {
                        $urls[] = esc_url_raw($val['url']);
                    } else {
                        $urls = array_merge($urls, $this->extract_image_urls($val));
                    }
                }
            }
            return $urls;
        }
    }
}
`;
