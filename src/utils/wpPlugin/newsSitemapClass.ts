export const NEWS_SITEMAP_PHP = `<?php
/**
 * GoPixel SEO Studio - Google News XML Sitemap
 *
 * Generates Google News compliant /news-sitemap.xml covering articles published
 * in the last 48 hours with publication name, ISO language, genres, and stock tickers.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_News_Sitemap')) {

    class GoPixel_News_Sitemap {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('init', array($this, 'add_rewrite_rules'));
            add_filter('query_vars', array($this, 'register_query_vars'));
            add_action('template_redirect', array($this, 'render_news_sitemap'));
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_news_sitemap_options', array()),
                array(
                    'publication_name'   => get_bloginfo('name'),
                    'language'           => 'en',
                    'post_types'         => array('post'),
                    'exclude_categories' => '',
                    'default_genres'     => '',
                    'hours_window'       => 48,
                )
            );
        }

        public function add_rewrite_rules() {
            add_rewrite_rule('^news-sitemap\\.xml$', 'index.php?gopixel_news_sitemap=1', 'top');
        }

        public function register_query_vars($vars) {
            $vars[] = 'gopixel_news_sitemap';
            return $vars;
        }

        public function render_news_sitemap() {
            $is_news = get_query_var('gopixel_news_sitemap');
            if (!$is_news) {
                $req_uri = isset($_SERVER['REQUEST_URI']) ? wp_parse_url(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])), PHP_URL_PATH) : '';
                if ($req_uri === '/news-sitemap.xml') {
                    $is_news = 1;
                }
            }
            if (!$is_news) {
                return;
            }

            $opts = self::get_options();
            $hours = max(1, intval($opts['hours_window']));
            $after_date = gmdate('Y-m-d H:i:s', time() - ($hours * 3600));

            $query_args = array(
                'post_type'      => !empty($opts['post_types']) ? $opts['post_types'] : array('post'),
                'post_status'    => 'publish',
                'posts_per_page' => 1000,
                'date_query'     => array(
                    array(
                        'after'     => $after_date,
                        'inclusive' => true,
                        'column'    => 'post_date_gmt',
                    ),
                ),
            );

            if (!empty($opts['exclude_categories'])) {
                $excluded = array_filter(array_map('intval', explode(',', $opts['exclude_categories'])));
                if (!empty($excluded)) {
                    $query_args['category__not_in'] = $excluded;
                }
            }

            $posts = get_posts($query_args);

            status_header(200);
            if (isset($GLOBALS['wp_query'])) {
                $GLOBALS['wp_query']->is_404 = false;
            }
            header('Content-Type: text/xml; charset=utf-8');
            header('X-Robots-Tag: noindex, follow');

            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' . "\\n";

            foreach ($posts as $post) {
                $tickers = get_post_meta($post->ID, '_gopixel_news_stock_tickers', true);
                echo "  <url>\\n";
                echo "    <loc>" . esc_url(get_permalink($post->ID)) . "</loc>\\n";
                echo "    <news:news>\\n";
                echo "      <news:publication>\\n";
                echo "        <news:name>" . esc_html($opts['publication_name']) . "</news:name>\\n";
                echo "        <news:language>" . esc_html($opts['language']) . "</news:language>\\n";
                echo "      </news:publication>\\n";
                echo "      <news:publication_date>" . esc_html(get_the_date('c', $post->ID)) . "</news:publication_date>\\n";
                echo "      <news:title>" . esc_html(get_the_title($post->ID)) . "</news:title>\\n";
                if (!empty($opts['default_genres'])) {
                    echo "      <news:genres>" . esc_html($opts['default_genres']) . "</news:genres>\\n";
                }
                if (!empty($tickers)) {
                    echo "      <news:stock_tickers>" . esc_html($tickers) . "</news:stock_tickers>\\n";
                }
                echo "    </news:news>\\n";
                echo "  </url>\\n";
            }

            echo '</urlset>';
            exit;
        }
    }
}
`;
