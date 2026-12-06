export const BBPRESS_PHP = `<?php
/**
 * GoPixel SEO Studio - bbPress Forums SEO Support
 *
 * Optimizes bbPress Forums, Topics, and Replies with DiscussionForumPosting / QAPage
 * JSON-LD Schema, custom meta titles, and thin-archive noindex rules.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_bbPress')) {

    class GoPixel_bbPress {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('wp_head', array($this, 'output_bbpress_seo'), 3);
            add_filter('document_title_parts', array($this, 'filter_bbpress_title'), 20);
            add_filter('gopixel_seo_force_noindex', array($this, 'force_noindex'));
            add_filter('wp_sitemaps_post_types', array($this, 'filter_sitemap_post_types'));
        }

        /**
         * Keeps bbPress content out of core sitemaps when the module is told to.
         */
        public function filter_sitemap_post_types($post_types) {
            $opts = self::get_options();
            if (!empty($opts['include_in_sitemap'])) {
                return $post_types;
            }

            foreach (array('forum', 'topic', 'reply') as $type) {
                unset($post_types[$type]);
            }

            return $post_types;
        }

        /**
         * Feeds thin bbPress views into the single robots tag the frontend prints.
         */
        public function force_noindex($force) {
            if ($force || !function_exists('is_bbpress') || !is_bbpress()) {
                return $force;
            }

            $opts = self::get_options();

            if (!empty($opts['noindex_user_profiles']) && function_exists('bbp_is_single_user') && bbp_is_single_user()) {
                return true;
            }

            if (!empty($opts['noindex_replies']) && is_singular('reply')) {
                return true;
            }

            return $force;
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_bbpress_options', array()),
                array(
                    'forum_title_template' => '%title% - Community Forum | %sitename%',
                    'topic_title_template' => '%title% - Discussion | %sitename%',
                    'enable_forum_schema'  => true,
                    'schema_mode'          => 'DiscussionForumPosting',
                    'noindex_replies'      => true,
                    'noindex_user_profiles'=> true,
                    'include_in_sitemap'   => true,
                )
            );
        }

        public function filter_bbpress_title($title_parts) {
            if (!function_exists('is_bbpress') || !is_bbpress()) {
                return $title_parts;
            }
            $opts = self::get_options();
            if (function_exists('bbp_is_single_topic') && bbp_is_single_topic()) {
                $raw = str_replace(array('%title%', '%sitename%'), array(get_the_title(), get_bloginfo('name')), $opts['topic_title_template']);
                $title_parts['title'] = $raw;
            } elseif (function_exists('bbp_is_single_forum') && bbp_is_single_forum()) {
                $raw = str_replace(array('%title%', '%sitename%'), array(get_the_title(), get_bloginfo('name')), $opts['forum_title_template']);
                $title_parts['title'] = $raw;
            } else {
                return $title_parts;
            }
            // The template already contains the site name; core would append it again
            // ("Topic | Site - Site"), so drop its site and tagline parts.
            unset($title_parts['site'], $title_parts['tagline']);
            return $title_parts;
        }

        public function output_bbpress_seo() {
            if (!function_exists('is_bbpress') || !is_bbpress()) {
                return;
            }
            $opts = self::get_options();

            if (!empty($opts['enable_forum_schema']) && function_exists('bbp_is_single_topic') && bbp_is_single_topic()) {
                global $post;
                if (!$post) return;

                $schema_type = ($opts['schema_mode'] === 'QAPage') ? 'QAPage' : 'DiscussionForumPosting';
                if ($schema_type === 'QAPage') {
                    $payload = array(
                        '@context'   => 'https://schema.org',
                        '@type'      => 'QAPage',
                        'mainEntity' => array(
                            '@type'       => 'Question',
                            'name'        => get_the_title($post->ID),
                            'text'        => wp_trim_words(wp_strip_all_tags($post->post_content), 60),
                            'dateCreated' => get_the_date('c', $post->ID),
                            'author'      => array('@type' => 'Person', 'name' => get_the_author_meta('display_name', $post->post_author)),
                        ),
                    );
                } else {
                    $payload = array(
                        '@context'      => 'https://schema.org',
                        '@type'         => 'DiscussionForumPosting',
                        '@id'           => get_permalink($post->ID) . '#topic',
                        'headline'      => get_the_title($post->ID),
                        'text'          => wp_trim_words(wp_strip_all_tags($post->post_content), 60),
                        'datePublished' => get_the_date('c', $post->ID),
                        'url'           => get_permalink($post->ID),
                        'author'        => array(
                            '@type' => 'Person',
                            'name'  => get_the_author_meta('display_name', $post->post_author),
                        ),
                    );
                }

                echo "\\n<!-- GoPixel SEO Studio bbPress Schema -->\\n";
                // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
                echo '<script type="application/ld+json">' . gopixel_json_ld_encode($payload) . '</script>' . "\\n";
            }
        }
    }
}
`;
