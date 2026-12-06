export const IMAGE_SEO_PHP = `<?php
/**
 * GoPixel SEO Studio - Image SEO Automation
 *
 * Injects missing ALT, Title, and lazy-loading attributes using dynamic templates
 * (%title%, %filename%, %sitename%, %focuskw%) with optional casing transforms.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Image_Seo')) {

    class GoPixel_Image_Seo {

        public static function init() {
            add_filter('the_content', array(__CLASS__, 'optimize_images'), 20);
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_image_seo_options', array()),
                array(
                    'auto_alt'       => true,
                    'alt_format'     => '%title% - %filename%',
                    'auto_title'     => true,
                    'title_format'   => '%title%',
                    'casing'         => 'titlecase',
                    'add_lazy_load'  => true,
                )
            );
        }

        private static function apply_casing($text, $casing) {
            $text = trim(preg_replace('/[-_]+/', ' ', $text));
            if ($casing === 'titlecase') {
                return ucwords(strtolower($text));
            } elseif ($casing === 'sentence') {
                return ucfirst(strtolower($text));
            } elseif ($casing === 'lowercase') {
                return strtolower($text);
            }
            return $text;
        }

        public static function optimize_images($content) {
            if (!is_singular()) {
                return $content;
            }

            global $post;
            if (!$post) {
                return $content;
            }

            $opts = self::get_options();
            if (empty($opts['auto_alt']) && empty($opts['auto_title']) && empty($opts['add_lazy_load'])) {
                return $content;
            }

            $post_title = get_the_title($post->ID);
            $site_name  = get_bloginfo('name');
            $focus_kw   = get_post_meta($post->ID, '_gopixel_focus_keyword', true);
            if (empty($focus_kw)) {
                $focus_kw = $post_title;
            }

            return preg_replace_callback('/<img\\s+([^>]+)>/i', function($matches) use ($opts, $post_title, $site_name, $focus_kw) {
                $attributes = $matches[1];

                $filename = '';
                if (preg_match('/src=["\\x27]([^"\\x27]+)["\\x27]/i', $attributes, $src_m)) {
                    $path = wp_parse_url($src_m[1], PHP_URL_PATH);
                    $filename = pathinfo((string) $path, PATHINFO_FILENAME);
                }

                $replace_vars = function($template) use ($post_title, $filename, $site_name, $focus_kw, $opts) {
                    $val = str_replace(
                        array('%title%', '%filename%', '%sitename%', '%focuskw%'),
                        array($post_title, $filename ?: $post_title, $site_name, $focus_kw),
                        $template
                    );
                    return self::apply_casing($val, $opts['casing']);
                };

                if (!empty($opts['auto_alt']) && !preg_match('~\\balt\\s*=~i', $attributes)) {
                    $alt_text = $replace_vars($opts['alt_format']);
                    $attributes .= ' alt="' . esc_attr($alt_text) . '"';
                }

                if (!empty($opts['auto_title']) && !preg_match('~\\btitle\\s*=~i', $attributes)) {
                    $title_text = $replace_vars($opts['title_format']);
                    $attributes .= ' title="' . esc_attr($title_text) . '"';
                }

                if (!empty($opts['add_lazy_load']) && !preg_match('~\\bloading\\s*=~i', $attributes)) {
                    $attributes .= ' loading="lazy"';
                }

                return '<img ' . $attributes . '>';
            }, $content);
        }
    }
}
`;
