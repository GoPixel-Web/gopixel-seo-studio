export const LLMS_TXT_PHP = `<?php
/**
 * GoPixel SEO Studio - LLMs.txt AI Crawler Engine
 *
 * Implements the official /llms.txt standard (https://llmstxt.org)
 * to provide a clean, curated markdown index for AI models, LLMs,
 * and search agents (ChatGPT, Claude, Gemini, Perplexity).
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_LLMs_Txt {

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
        add_action('template_redirect', array($this, 'serve_llms_txt'));
    }

    /**
     * Add rewrite rules for /llms.txt and /llms-full.txt
     */
    public function add_rewrite_rules() {
        add_rewrite_rule('^llms\\.txt$', 'index.php?gopixel_llms_txt=1', 'top');
        add_rewrite_rule('^llms-full\\.txt$', 'index.php?gopixel_llms_full_txt=1', 'top');
    }

    /**
     * Register query variables
     */
    public function register_query_vars($vars) {
        $vars[] = 'gopixel_llms_txt';
        $vars[] = 'gopixel_llms_full_txt';
        return $vars;
    }

    /**
     * Serves the llms.txt content
     */
    public function serve_llms_txt() {
        $is_llms = get_query_var('gopixel_llms_txt');
        $is_full = get_query_var('gopixel_llms_full_txt');

        if (!$is_llms && !$is_full) {
            // Also check request URI directly in case rewrites are pending flush
            $req_uri = isset($_SERVER['REQUEST_URI']) ? wp_parse_url(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])), PHP_URL_PATH) : '';
            if ($req_uri === '/llms.txt') {
                $is_llms = true;
            } elseif ($req_uri === '/llms-full.txt') {
                $is_full = true;
            }
        }

        if (!$is_llms && !$is_full) {
            return;
        }

        $options = wp_parse_args(get_option('gopixel_llms_txt_options', array()), array(
            'enabled'      => true,
            'custom_intro' => '',
            'max_posts'    => 50,
        ));

        if (empty($options['enabled'])) {
            return;
        }

        header('Content-Type: text/plain; charset=utf-8');
        header('X-Robots-Tag: noindex, follow');

        $site_name = get_bloginfo('name');
        $summary   = !empty($options['custom_intro']) ? $options['custom_intro'] : get_bloginfo('description');
        $site_url  = home_url('/');

        echo "# " . esc_html($site_name) . "\\n\\n";
        echo "> " . esc_html($summary) . "\\n\\n";
        echo "Website: " . esc_url($site_url) . "\\n\\n";

        echo "## Core Sections & Documentation\\n\\n";

        // Query published pages and posts
        $query = new WP_Query(array(
            'post_type'      => array('page', 'post'),
            'post_status'    => 'publish',
            'posts_per_page' => max(10, intval($options['max_posts'])),
            // Newest first, and never a password-protected post: llms-full.txt
            // prints the full text, which a password hides on the site itself.
            'orderby'        => 'date',
            'order'          => 'DESC',
            'has_password'   => false,
        ));

        if ($query->have_posts()) {
            while ($query->have_posts()) {
                $query->the_post();
                $title = get_the_title();
                $link  = get_permalink();
                $desc  = get_post_meta(get_the_ID(), '_gopixel_description', true);
                if (empty($desc)) {
                    $desc = wp_trim_words(get_the_excerpt(), 25, '...');
                }

                echo "- [" . esc_html($title) . "](" . esc_url($link) . "): " . esc_html(wp_strip_all_tags($desc)) . "\\n";

                if ($is_full) {
                    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- llms.txt is served as plain text; tags are stripped and the surrounding markdown is intentional.
                    echo "\\n" . wp_strip_all_tags(get_the_content()) . "\\n\\n---\\n\\n";
                }
            }
            wp_reset_postdata();
        }

        echo "\\n## AI Crawling Policy\\n\\n";
        echo "This website provides high-quality knowledge and welcomes indexing by modern LLMs and semantic retrieval systems.\\n";

        exit;
    }
}
`;
