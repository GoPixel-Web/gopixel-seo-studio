export const WEB_STORIES_PHP = `<?php
/**
 * GoPixel SEO Studio - Google Web Stories SEO Integration
 *
 * Ensures Google Web Stories (web-story CPT) receive valid publisher metadata,
 * OpenGraph tags, canonicals, and dedicated /web-story-sitemap.xml indexing
 * without conflicting with strict AMP Story validation rules.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Web_Stories')) {

    class GoPixel_Web_Stories {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('web_stories_story_head', array($this, 'output_web_story_meta'), 10);
            add_action('init', array($this, 'register_rewrite'));
            add_filter('query_vars', array($this, 'register_query_var'));
            add_action('template_redirect', array($this, 'maybe_render_sitemap'));
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_web_stories_options', array()),
                array(
                    'enable_sitemap'     => true,
                    'inject_opengraph'   => true,
                    'inject_schema'      => true,
                    'publisher_name'     => get_bloginfo('name'),
                    'publisher_logo'     => '',
                    'max_stories'        => 200,
                )
            );
        }

        public function output_web_story_meta() {
            if (!is_singular('web-story')) return;
            global $post;
            if (!$post) return;

            $opts = self::get_options();
            $title = get_post_meta($post->ID, '_gopixel_title', true) ?: get_the_title($post->ID);
            $desc  = get_post_meta($post->ID, '_gopixel_description', true) ?: wp_trim_words(wp_strip_all_tags($post->post_excerpt ?: $post->post_content), 25);
            $url   = get_permalink($post->ID);
            $img   = get_the_post_thumbnail_url($post->ID, 'full');

            echo "\\n<!-- GoPixel SEO Studio Web Stories Meta -->\\n";
            if (!empty($desc)) {
                echo '<meta name="description" content="' . esc_attr($desc) . '" />' . "\\n";
            }
            if (!empty($opts['inject_opengraph'])) {
                echo '<meta property="og:type" content="article" />' . "\\n";
                echo '<meta property="og:title" content="' . esc_attr($title) . '" />' . "\\n";
                echo '<meta property="og:description" content="' . esc_attr($desc) . '" />' . "\\n";
                echo '<meta property="og:url" content="' . esc_url($url) . '" />' . "\\n";
                if ($img) {
                    echo '<meta property="og:image" content="' . esc_url($img) . '" />' . "\\n";
                }
            }

            if (!empty($opts['inject_schema']) && !empty($opts['publisher_name'])) {
                $schema = array(
                    '@context'         => 'https://schema.org',
                    '@type'            => 'NewsArticle',
                    'mainEntityOfPage' => $url,
                    'headline'         => $title,
                    'datePublished'    => get_the_date('c', $post->ID),
                    'dateModified'     => get_the_modified_date('c', $post->ID),
                    'publisher'        => array(
                        '@type' => 'Organization',
                        'name'  => $opts['publisher_name'],
                    ),
                );

                if (!empty($opts['publisher_logo'])) {
                    $schema['publisher']['logo'] = array(
                        '@type' => 'ImageObject',
                        'url'   => $opts['publisher_logo'],
                    );
                }

                if (!empty($img)) {
                    $schema['image'] = $img;
                }

                // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
                echo '<script type="application/ld+json">' . gopixel_json_ld_encode($schema) . '</script>' . "\\n";
            }
        }

        public function register_rewrite() {
            add_rewrite_rule('^web-story-sitemap\\.xml$', 'index.php?gopixel_webstory_sitemap=1', 'top');
        }

        public function register_query_var($vars) {
            $vars[] = 'gopixel_webstory_sitemap';
            return $vars;
        }

        public function maybe_render_sitemap() {
            $flag = get_query_var('gopixel_webstory_sitemap');
            if (!$flag) {
                $req_uri = isset($_SERVER['REQUEST_URI']) ? wp_parse_url(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])), PHP_URL_PATH) : '';
                if ($req_uri === '/web-story-sitemap.xml') {
                    $flag = 1;
                }
            }
            if (!$flag) return;

            $opts = self::get_options();
            if (empty($opts['enable_sitemap'])) return;

            $stories = get_posts(array(
                'post_type'      => 'web-story',
                'post_status'    => 'publish',
                'posts_per_page' => max(10, intval($opts['max_stories'])),
            ));

            status_header(200);
            if (isset($GLOBALS['wp_query'])) {
                $GLOBALS['wp_query']->is_404 = false;
            }
            header('Content-Type: text/xml; charset=utf-8');
            header('X-Robots-Tag: noindex, follow');

            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\\n";
            foreach ($stories as $story) {
                echo "  <url>\\n";
                echo "    <loc>" . esc_url(get_permalink($story->ID)) . "</loc>\\n";
                echo "    <lastmod>" . esc_html(get_the_modified_date('c', $story->ID)) . "</lastmod>\\n";
                echo "  </url>\\n";
            }
            echo '</urlset>';
            exit;
        }
    }
}
`;
