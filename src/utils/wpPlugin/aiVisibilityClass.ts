export const AI_VISIBILITY_PHP = `<?php
/**
 * GoPixel SEO Studio - AI Visibility (GEO / Answer Engine Optimization)
 *
 * Audits citation readiness for ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews.
 * Controls AI crawler directives in robots.txt and provides deterministic + optional Gemini audits.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_AI_Visibility')) {

    class GoPixel_AI_Visibility {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_filter('robots_txt', array($this, 'append_ai_crawler_rules'), 30, 2);
            add_action('wp_head', array($this, 'output_ai_discovery_links'), 4);
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_ai_visibility_options', array()),
                array(
                    'brand_name'           => get_bloginfo('name'),
                    'primary_topic'        => get_bloginfo('description'),
                    'allow_gptbot'         => true,
                    'allow_perplexitybot'  => true,
                    'allow_claudebot'      => true,
                    'allow_google_ext'     => true,
                    'allow_oai_searchbot'  => true,
                    'expose_llms_link'     => true,
                )
            );
        }

        public function output_ai_discovery_links() {
            $opts = self::get_options();
            // The file only exists while the LLMs Txt module is on.
            if (!empty($opts['expose_llms_link']) && class_exists('GoPixel_SEO_Studio_Plugin') && GoPixel_SEO_Studio_Plugin::is_module_active('llms_txt')) {
                echo '<link rel="alternate" type="text/markdown" title="LLMs Index" href="' . esc_url(home_url('/llms.txt')) . '" />' . "\\n";
            }
        }

        public function append_ai_crawler_rules($output, $public) {
            if ('0' == $public) {
                return $output;
            }
            $opts = self::get_options();
            $bots = array(
                'GPTBot'          => !empty($opts['allow_gptbot']),
                'OAI-SearchBot'   => !empty($opts['allow_oai_searchbot']),
                'PerplexityBot'   => !empty($opts['allow_perplexitybot']),
                'ClaudeBot'       => !empty($opts['allow_claudebot']),
                'Google-Extended' => !empty($opts['allow_google_ext']),
            );

            // Only blocked bots get a group. An 'Allow: /' group makes that bot skip
            // the 'User-agent: *' rules, so it would lose every Disallow above. Allowed
            // bots simply inherit the general rules.
            $rules = "";
            foreach ($bots as $agent => $allowed) {
                if ($allowed) {
                    continue;
                }
                $rules .= "User-agent: " . $agent . "\\n";
                $rules .= "Disallow: /\\n";
            }
            if ('' === $rules) {
                return $output;
            }
            return $output . "\\n# GoPixel SEO Studio - AI Visibility Crawler Directives\\n" . $rules;
        }

        /**
         * Run deterministic local AI Visibility audit across key GEO signals.
         */
        public static function run_local_audit() {
            $opts = self::get_options();
            $checks = array();
            $score = 0;

            $llms_active = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('llms_txt') : true;
            $checks[] = array(
                'id'     => 'llms_txt',
                'title'  => 'LLMs.txt Markdown Index',
                'status' => $llms_active ? 'passed' : 'failed',
                'detail' => $llms_active ? 'Serving /llms.txt and /llms-full.txt for AI retrieval.' : 'Enable LLMs Txt module to expose structured context to AI crawlers.',
                'weight' => 20,
            );
            if ($llms_active) $score += 20;

            $schema_active = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('schema') : true;
            $checks[] = array(
                'id'     => 'schema_graph',
                'title'  => 'Entity Knowledge Graph (JSON-LD)',
                'status' => $schema_active ? 'passed' : 'failed',
                'detail' => $schema_active ? 'WebSite, Organization, and Article JSON-LD graph active.' : 'Enable Schema module to ground brand entities.',
                'weight' => 20,
            );
            if ($schema_active) $score += 20;

            $allowed_count = 0;
            foreach (array('allow_gptbot', 'allow_perplexitybot', 'allow_claudebot', 'allow_google_ext', 'allow_oai_searchbot') as $k) {
                if (!empty($opts[$k])) $allowed_count++;
            }
            $checks[] = array(
                'id'     => 'ai_crawlers',
                'title'  => 'AI Search Crawler Access',
                'status' => $allowed_count >= 4 ? 'passed' : ($allowed_count >= 2 ? 'warning' : 'failed'),
                'detail' => $allowed_count . ' of 5 major AI search bots allowed in robots.txt.',
                'weight' => 20,
            );
            $score += intval(round(($allowed_count / 5) * 20));

            $author_active = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('author_box') : true;
            $checks[] = array(
                'id'     => 'eeat_author',
                'title'  => 'Author E-E-A-T & Person Schema',
                'status' => $author_active ? 'passed' : 'warning',
                'detail' => $author_active ? 'Author credentials and Person schema improve AI citation trust.' : 'Activate Author Box module for stronger E-E-A-T attribution.',
                'weight' => 15,
            );
            if ($author_active) $score += 15;

            $is_https = is_ssl();
            $checks[] = array(
                'id'     => 'https_trust',
                'title'  => 'HTTPS Verification & Canonical Integrity',
                'status' => $is_https ? 'passed' : 'warning',
                'detail' => $is_https ? 'Site served over HTTPS with canonical URLs.' : 'Use HTTPS to maximize AI source trust.',
                'weight' => 10,
            );
            if ($is_https) $score += 10;

            $published = wp_count_posts('post');
            $pub_count = isset($published->publish) ? intval($published->publish) : 0;
            $checks[] = array(
                'id'     => 'content_depth',
                'title'  => 'Published Citation Corpus',
                'status' => $pub_count >= 10 ? 'passed' : ($pub_count >= 3 ? 'warning' : 'failed'),
                'detail' => $pub_count . ' published posts available for answer-engine retrieval.',
                'weight' => 15,
            );
            $score += ($pub_count >= 10 ? 15 : ($pub_count >= 3 ? 8 : 2));

            $report = array(
                'score'     => min(100, $score),
                'timestamp' => current_time('mysql'),
                'checks'    => $checks,
            );
            update_option('gopixel_ai_visibility_report', $report);
            return $report;
        }
    }
}
`;
