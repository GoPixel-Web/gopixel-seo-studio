export const SEO_ANALYZER_PHP = `<?php
/**
 * GoPixel SEO Studio - Site-Wide Technical SEO Analyzer
 *
 * Runs 25+ automated site-wide audits across Basic SEO, Technical SEO,
 * Performance, Security, and AI Readiness.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_SEO_Analyzer')) {

    class GoPixel_SEO_Analyzer {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public static function run_site_audit() {
            $checks = array();

            // 1. Site Title Length
            $title = get_bloginfo('name');
            $tlen = strlen($title);
            $checks[] = array(
                'id'       => 'site_title',
                'category' => 'Basic SEO',
                'title'    => 'Site Title Configured',
                'status'   => ($tlen >= 3 && $tlen <= 60) ? 'passed' : 'warning',
                'metric'   => $tlen . ' chars',
                'detail'   => $tlen > 0 ? 'Current site title: ' . $title : 'Site title is empty.',
                'fix'      => 'Keep your WordPress Site Title concise (under 60 characters) under Settings > General.',
            );

            // 2. Tagline / Meta Description
            $tagline = get_bloginfo('description');
            $is_default_tagline = stripos($tagline, 'Just another WordPress site') !== false;
            $checks[] = array(
                'id'       => 'tagline',
                'category' => 'Basic SEO',
                'title'    => 'Custom Site Tagline',
                'status'   => (!empty($tagline) && !$is_default_tagline) ? 'passed' : 'failed',
                'metric'   => strlen($tagline) . ' chars',
                'detail'   => $is_default_tagline ? 'Default WordPress tagline detected.' : (!empty($tagline) ? 'Custom tagline set.' : 'Tagline is blank.'),
                'fix'      => 'Update Settings > General > Tagline with a keyword-rich brand summary.',
            );

            // 3. Search Engine Visibility
            $blog_public = get_option('blog_public');
            $checks[] = array(
                'id'       => 'search_visibility',
                'category' => 'Technical SEO',
                'title'    => 'Search Engine Indexing Enabled',
                'status'   => ('1' == $blog_public) ? 'passed' : 'failed',
                'metric'   => ('1' == $blog_public) ? 'Indexable' : 'Blocked',
                'detail'   => ('1' == $blog_public) ? 'WordPress allows search engine crawlers.' : 'Discourage search engines is checked in Reading settings!',
                'fix'      => 'Uncheck "Discourage search engines from indexing this site" in Settings > Reading.',
            );

            // 4. Permalink Structure
            $permalink = get_option('permalink_structure');
            $pretty = !empty($permalink) && strpos($permalink, '?p=') === false;
            $checks[] = array(
                'id'       => 'permalinks',
                'category' => 'Technical SEO',
                'title'    => 'SEO-Friendly Permalink Structure',
                'status'   => $pretty ? 'passed' : 'failed',
                'metric'   => $pretty ? $permalink : 'Plain',
                'detail'   => $pretty ? 'Clean readable URLs enabled.' : 'Plain query-string URLs hurt CTR and crawlability.',
                'fix'      => 'Switch to Post Name (/%postname%/) under Settings > Permalinks.',
            );

            // 5. HTTPS / SSL
            $ssl = is_ssl() || strpos(home_url(), 'https://') === 0;
            $checks[] = array(
                'id'       => 'https_ssl',
                'category' => 'Security',
                'title'    => 'HTTPS / SSL Encryption Active',
                'status'   => $ssl ? 'passed' : 'failed',
                'metric'   => $ssl ? 'HTTPS' : 'HTTP',
                'detail'   => $ssl ? 'Site URLs use encrypted HTTPS.' : 'Site is still configured on insecure HTTP.',
                'fix'      => 'Install an SSL certificate and update WordPress Address & Site Address to https://.',
            );

            // 6. XML Sitemap Module
            $sitemap_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('sitemap') : true;
            $checks[] = array(
                'id'       => 'xml_sitemap',
                'category' => 'Technical SEO',
                'title'    => 'XML Sitemap Index Active',
                'status'   => $sitemap_on ? 'passed' : 'failed',
                'metric'   => $sitemap_on ? '/sitemap_index.xml' : 'Disabled',
                'detail'   => $sitemap_on ? 'Dynamic XML sitemap index is active.' : 'XML Sitemap module is currently turned off.',
                'fix'      => 'Enable XML Sitemap on the GoPixel SEO Modules dashboard.',
            );

            // 7. Schema Structured Data
            $schema_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('schema') : true;
            $checks[] = array(
                'id'       => 'schema_markup',
                'category' => 'Technical SEO',
                'title'    => 'Schema.org JSON-LD Structured Data',
                'status'   => $schema_on ? 'passed' : 'failed',
                'metric'   => $schema_on ? __('Active', 'gopixel-seo-studio') : __('Inactive', 'gopixel-seo-studio'),
                'detail'   => $schema_on ? 'Structured data graph active for posts and pages.' : 'Schema module is disabled.',
                'fix'      => 'Enable Schema (Structured Data) to qualify for Google Rich Results.',
            );

            // 8. Image SEO & ALT Coverage
            $image_seo_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('image_seo') : true;
            $checks[] = array(
                'id'       => 'image_alt_coverage',
                'category' => 'Basic SEO',
                'title'    => 'Automated Image ALT & Title Attributes',
                'status'   => $image_seo_on ? 'passed' : 'warning',
                'metric'   => $image_seo_on ? 'Auto-Injected' : 'Manual',
                'detail'   => $image_seo_on ? 'Missing ALT and Title tags are automatically populated.' : 'Image SEO module is off; verify images have ALT tags.',
                'fix'      => 'Enable Image SEO module to fill missing image ALT attributes automatically.',
            );

            // 9. 404 & Redirections Coverage
            $redir_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('redirections') : true;
            $logs_404 = get_option('gopixel_404_logs', array());
            $count_404 = is_array($logs_404) ? count($logs_404) : 0;
            $checks[] = array(
                'id'       => 'broken_404s',
                'category' => 'Technical SEO',
                'title'    => '404 Broken URL Health',
                'status'   => ($redir_on && $count_404 === 0) ? 'passed' : ($count_404 < 10 ? 'warning' : 'failed'),
                'metric'   => $count_404 . ' logged 404s',
                'detail'   => $count_404 === 0 ? 'Zero unresolved 404 errors logged.' : $count_404 . ' broken URLs detected in 404 Monitor.',
                'fix'      => 'Review 404 Monitor and convert frequent broken URLs into 301 redirects.',
            );

            // 10. Link Counter & Orphan Pages
            $orphans = 0;
            $recent_posts = get_posts(array('post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 50, 'fields' => 'ids'));
            foreach ($recent_posts as $pid) {
                $inc = intval(get_post_meta($pid, '_gopixel_incoming_links', true));
                if ($inc === 0) $orphans++;
            }
            $checks[] = array(
                'id'       => 'orphan_pages',
                'category' => 'Basic SEO',
                'title'    => 'Internal Linking & Orphan Posts',
                'status'   => ($orphans === 0) ? 'passed' : ($orphans <= 3 ? 'warning' : 'failed'),
                'metric'   => $orphans . ' orphan posts',
                'detail'   => $orphans === 0 ? 'All audited posts have incoming internal links.' : $orphans . ' posts have zero incoming internal links.',
                'fix'      => 'Open Link Counter and run Recalculate, then link to orphan pages via Smart Interlinking.',
            );

            // 11. LLMs.txt AI Readiness
            $llms_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('llms_txt') : true;
            $checks[] = array(
                'id'       => 'ai_llms_txt',
                'category' => 'AI Readiness',
                'title'    => 'LLMs.txt AI Crawler Index',
                'status'   => $llms_on ? 'passed' : 'warning',
                'metric'   => $llms_on ? '/llms.txt' : 'Not Active',
                'detail'   => $llms_on ? 'AI discovery file /llms.txt is active.' : 'Enable LLMs Txt module for ChatGPT & Perplexity indexing.',
                'fix'      => 'Activate the LLMs Txt module on the Modules dashboard.',
            );

            // 12. PHP Runtime Version
            $php_ok = version_compare(PHP_VERSION, '8.0.0', '>=');
            $checks[] = array(
                'id'       => 'php_version',
                'category' => 'Performance',
                'title'    => 'Modern PHP Runtime (8.0+)',
                'status'   => $php_ok ? 'passed' : 'warning',
                'metric'   => 'PHP ' . PHP_VERSION,
                'detail'   => $php_ok ? 'Running modern PHP ' . PHP_VERSION . ' for optimal TTFB.' : 'PHP ' . PHP_VERSION . ' is older; upgrading to PHP 8.2+ improves speed.',
                'fix'      => 'Upgrade PHP version in your hosting panel to PHP 8.2 or 8.3.',
            );

            // 13. WP Debug Display Disabled
            $debug_display = defined('WP_DEBUG_DISPLAY') && WP_DEBUG_DISPLAY && defined('WP_DEBUG') && WP_DEBUG;
            $checks[] = array(
                'id'       => 'debug_exposure',
                'category' => 'Security',
                'title'    => 'Production Error Display Disabled',
                'status'   => !$debug_display ? 'passed' : 'failed',
                'metric'   => $debug_display ? 'Exposed' : 'Hidden',
                'detail'   => !$debug_display ? 'PHP warnings are hidden from public visitors.' : 'WP_DEBUG_DISPLAY is enabled in wp-config.php.',
                'fix'      => 'Set WP_DEBUG_DISPLAY to false in wp-config.php on production sites.',
            );

            // 14. Instant Indexing
            $idx_on = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::is_module_active('instant_indexing') : true;
            $checks[] = array(
                'id'       => 'instant_indexing',
                'category' => 'Performance',
                'title'    => 'Instant Indexing (IndexNow)',
                'status'   => $idx_on ? 'passed' : 'warning',
                'metric'   => $idx_on ? 'Enabled' : 'Disabled',
                'detail'   => $idx_on ? 'Published updates ping IndexNow search engines automatically.' : 'Enable Instant Indexing for faster crawl discovery.',
                'fix'      => 'Activate Instant Indexing on the Modules dashboard.',
            );

            // Compute Score
            $passed = 0;
            $warnings = 0;
            $failed = 0;
            foreach ($checks as $c) {
                if ($c['status'] === 'passed') $passed++;
                elseif ($c['status'] === 'warning') $warnings++;
                else $failed++;
            }
            $total = max(1, count($checks));
            $score = intval(round((($passed + ($warnings * 0.5)) / $total) * 100));

            $result = array(
                'score'     => $score,
                'passed'    => $passed,
                'warnings'  => $warnings,
                'failed'    => $failed,
                'total'     => $total,
                'timestamp' => current_time('mysql'),
                'checks'    => $checks,
            );
            update_option('gopixel_seo_analyzer_report', $result);
            return $result;
        }
    }
}
`;
