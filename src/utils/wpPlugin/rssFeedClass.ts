export const RSS_FEED_PHP = `<?php
/**
 * GoPixel SEO Studio - RSS Feed Optimizer
 *
 * Adds source attribution before/after feed entries and can strip media from
 * the feed so automated scrapers cannot republish complete posts from it.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_RSS_Feed')) {

    class GoPixel_RSS_Feed {

        const OPTION = 'gopixel_rss_options';

        public static function get_defaults() {
            return array(
                'enable_attribution' => true,
                'before_text'        => '',
                'after_text'         => 'Source: %site% - %title% (%link%)',
                'strip_media'        => false,
            );
        }

        public static function get_options() {
            $saved = get_option(self::OPTION, array());
            if (!is_array($saved)) {
                $saved = array();
            }
            return wp_parse_args($saved, self::get_defaults());
        }

        public static function init() {
            add_filter('the_content_feed', array(__CLASS__, 'filter_feed_content'), 20);
            add_filter('the_excerpt_rss', array(__CLASS__, 'filter_feed_excerpt'), 20);
        }

        /**
         * Replaces the attribution tokens with values from the current entry.
         */
        public static function render_attribution($template) {
            $tokens = array(
                '%site%'   => get_bloginfo('name'),
                '%url%'    => home_url('/'),
                '%link%'   => get_permalink(),
                '%title%'  => get_the_title(),
                '%author%' => get_the_author(),
                '%year%'   => date_i18n('Y'),
            );

            return str_replace(array_keys($tokens), array_values($tokens), (string) $template);
        }

        /**
         * Removes embedded media, figures and iframes from feed markup.
         */
        private static function strip_media($content) {
            $content = (string) $content;
            $content = preg_replace('/<figure\\b[^>]*>.*?<\\/figure>/is', '', $content);
            $content = preg_replace('/<(img|picture|video|audio|iframe|embed|object)\\b[^>]*>/is', '', $content);
            $content = preg_replace('/<\\/(picture|video|audio|iframe|embed|object)>/is', '', $content);
            return trim((string) $content);
        }

        private static function add_attribution($content, $opts) {
            $before = trim(self::render_attribution($opts['before_text']));
            $after  = trim(self::render_attribution($opts['after_text']));

            if ('' !== $before) {
                $content = '<p class="gopixel-rss-attribution">' . esc_html($before) . '</p>' . $content;
            }
            if ('' !== $after) {
                $content .= '<p class="gopixel-rss-attribution">' . esc_html($after) . '</p>';
            }

            return $content;
        }

        public static function filter_feed_content($content) {
            $opts = self::get_options();

            if (!empty($opts['strip_media'])) {
                $content = self::strip_media($content);
            }
            if (empty($opts['enable_attribution'])) {
                return $content;
            }

            return self::add_attribution($content, $opts);
        }

        public static function filter_feed_excerpt($content) {
            $opts = self::get_options();
            if (empty($opts['enable_attribution'])) {
                return $content;
            }

            return self::add_attribution($content, $opts);
        }
    }
}
`;
