export const FRONTEND_PHP = `<?php
/**
 * GoPixel SEO Studio Frontend Meta Tags & Head Outputs
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Frontend')) {

    class GoPixel_Frontend {

        public static function init() {
            add_filter('pre_get_document_title', array(__CLASS__, 'filter_document_title'), 15);
            add_filter('wp_title', array(__CLASS__, 'filter_wp_title'), 15, 2);
            add_action('wp_head', array(__CLASS__, 'output_head_meta'), 1);
        }

        /**
         * Filter document title
         */
        public static function filter_document_title($title) {
            if (is_singular()) {
                global $post;
                if ($post) {
                    $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                    if (!empty($custom_title)) {
                        return self::replace_vars($custom_title, $post);
                    }
                }
            }
            return $title;
        }

        public static function filter_wp_title($title, $sep) {
            if (is_singular()) {
                global $post;
                if ($post) {
                    $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                    if (!empty($custom_title)) {
                        return self::replace_vars($custom_title, $post);
                    }
                }
            }
            return $title;
        }

        /**
         * Output all SEO meta tags in wp_head
         */
        public static function output_head_meta() {
            global $post;

            $is_singular = is_singular() && $post;

            // 1. Meta Description (single views only)
            $meta_desc = '';
            if ($is_singular) {
                $meta_desc = get_post_meta($post->ID, '_gopixel_description', true);
                if (!empty($meta_desc)) {
                    $meta_desc = self::replace_vars($meta_desc, $post);
                    echo '<meta name="description" content="' . esc_attr($meta_desc) . '">' . "\\n";
                }
            }

            // 2. Canonical URL (single views only; archives are left to core)
            $canonical = '';
            if ($is_singular) {
                $canonical = get_post_meta($post->ID, '_gopixel_canonical_url', true);
                if (empty($canonical)) {
                    $canonical = get_permalink($post->ID);
                }
                if (!empty($canonical)) {
                    echo '<link rel="canonical" href="' . esc_url($canonical) . '">' . "\\n";
                }
            }

            // 3. Robots Meta Tag (single tag per page, also fed by bbPress/BuddyPress)
            $robots_parts = self::get_robots_parts($is_singular ? $post : null);
            if (!empty($robots_parts)) {
                echo '<meta name="robots" content="' . esc_attr(implode(', ', $robots_parts)) . '">' . "\\n";
            }

            // 4. OpenGraph Tags (Facebook, LinkedIn, Pinterest)
            $site_name = get_bloginfo('name');
            $locale = get_locale();

            if ($is_singular) {
                $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                $og_title = get_post_meta($post->ID, '_gopixel_social_title', true) ?: ($custom_title ?: get_the_title($post->ID));
                $og_desc = get_post_meta($post->ID, '_gopixel_social_description', true) ?: ($meta_desc ?: wp_trim_words(strip_shortcodes($post->post_content), 30));
                $og_url = $canonical;
                $og_type = ('post' === get_post_type($post)) ? 'article' : 'website';
                $og_img = get_post_meta($post->ID, '_gopixel_social_image', true);
                if (empty($og_img) && has_post_thumbnail($post->ID)) {
                    $og_img = get_the_post_thumbnail_url($post->ID, 'large');
                }
            } else {
                $og_title = wp_get_document_title();
                $og_desc = get_bloginfo('description');
                $og_url = $canonical;
                if (empty($og_url)) {
                    $path = isset($_SERVER['REQUEST_URI']) ? strtok(wp_unslash($_SERVER['REQUEST_URI']), '?') : '/';
                    $og_url = home_url($path);
                }
                $og_type = 'website';
                $og_img = get_site_icon_url(512);
            }

            echo '<meta property="og:locale" content="' . esc_attr($locale) . '">' . "\\n";
            echo '<meta property="og:type" content="' . esc_attr($og_type) . '">' . "\\n";
            echo '<meta property="og:title" content="' . esc_attr($og_title) . '">' . "\\n";
            echo '<meta property="og:description" content="' . esc_attr($og_desc) . '">' . "\\n";
            echo '<meta property="og:url" content="' . esc_url($og_url) . '">' . "\\n";
            echo '<meta property="og:site_name" content="' . esc_attr($site_name) . '">' . "\\n";
            if ('article' === $og_type) {
                echo '<meta property="article:published_time" content="' . esc_attr(get_the_date('c', $post->ID)) . '">' . "\\n";
                echo '<meta property="article:modified_time" content="' . esc_attr(get_the_modified_date('c', $post->ID)) . '">' . "\\n";
            }

            if (!empty($og_img)) {
                echo '<meta property="og:image" content="' . esc_url($og_img) . '">' . "\\n";
                echo '<meta property="og:image:alt" content="' . esc_attr($og_title) . '">' . "\\n";
            }

            // 5. Twitter Card Tags
            echo '<meta name="twitter:card" content="' . (empty($og_img) ? 'summary' : 'summary_large_image') . '">' . "\\n";
            echo '<meta name="twitter:title" content="' . esc_attr($og_title) . '">' . "\\n";
            echo '<meta name="twitter:description" content="' . esc_attr($og_desc) . '">' . "\\n";
            if (!empty($og_img)) {
                echo '<meta name="twitter:image" content="' . esc_url($og_img) . '">' . "\\n";
            }
        }

        /**
         * Builds the robots directive list for the current request.
         *
         * Modules that need to force noindex (bbPress replies and profiles,
         * BuddyPress activity) filter 'gopixel_seo_force_noindex' instead of
         * printing a second robots tag.
         */
        public static function get_robots_parts($post = null) {
            if (apply_filters('gopixel_seo_force_noindex', false, $post)) {
                return array('noindex', 'follow');
            }

            if (!$post) {
                return array();
            }

            $robots_index = get_post_meta($post->ID, '_gopixel_robots_index', true) ?: 'index';
            $robots_follow = get_post_meta($post->ID, '_gopixel_robots_follow', true) ?: 'follow';
            $robots_parts = array($robots_index, $robots_follow);

            if ($robots_index === 'index') {
                $robots_parts[] = 'max-snippet:-1';
                $robots_parts[] = 'max-image-preview:large';
                $robots_parts[] = 'max-video-preview:-1';
            }

            $noarchive = get_post_meta($post->ID, '_gopixel_robots_noarchive', true);
            if ($noarchive === '1' || $noarchive === 'true') {
                $robots_parts[] = 'noarchive';
            }

            $nosnippet = get_post_meta($post->ID, '_gopixel_robots_nosnippet', true);
            if ($nosnippet === '1' || $nosnippet === 'true') {
                $robots_parts[] = 'nosnippet';
            }

            return $robots_parts;
        }

        /**
         * Replaces dynamic variables in titles & descriptions (%title%, %sitename%, %sep%, etc.)
         */
        public static function replace_vars($str, $post) {
            $options = get_option('gopixel_seo_options');
            $sep = (is_array($options) && !empty($options['title_separator'])) ? $options['title_separator'] : '-';

            $replacements = array(
                '%title%' => get_the_title($post->ID),
                '%sitename%' => get_bloginfo('name'),
                '%sep%' => $sep,
                '%date%' => get_the_date('', $post->ID),
                '%modified%' => get_the_modified_date('', $post->ID),
                '%author%' => get_the_author_meta('display_name', $post->post_author),
                '%page%' => get_query_var('paged') ? 'Page ' . get_query_var('paged') : '',
            );

            $output = str_replace(array_keys($replacements), array_values($replacements), $str);

            // Lets modules (ACF) resolve their own %acf(field)% variables.
            return apply_filters('gopixel_seo_meta_variables', $output, $post->ID);
        }
    }
}
`;
