export const ANALYTICS_PHP = `<?php
/**
 * GoPixel SEO Studio - Google Analytics 4 (GA4) & Search Console Integration
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Analytics')) {

    class GoPixel_Analytics {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('wp_head', array($this, 'inject_gtag_script'), 2);
        }

        public static function get_options() {
            $defaults = array(
                'ga4_id'               => '',
                'enable_gtag'          => false,
                'exclude_admins'       => true,
                'anonymize_ip'         => true,
                'enhanced_conversions' => false,
                'gsc_property'         => '',
                'last_ping_time'       => '',
                'last_ping_status'     => '',
            );
            $opts = get_option('gopixel_analytics_options', array());
            return wp_parse_args($opts, $defaults);
        }

        /**
         * Inject Google Analytics 4 tracking snippet into <head>
         */
        public function inject_gtag_script() {
            $opts = self::get_options();
            if (empty($opts['enable_gtag']) || empty($opts['ga4_id'])) {
                return;
            }

            // Exclude logged-in admins from tracking
            if (!empty($opts['exclude_admins']) && current_user_can('manage_options')) {
                echo "<!-- GoPixel SEO Studio: GA4 tracking skipped for logged-in Administrator -->\\n";
                return;
            }

            $ga4_id = trim((string) $opts['ga4_id']);
            if (!preg_match('/^[A-Z]{1,3}-[A-Z0-9-]{4,20}$/i', $ga4_id)) {
                return;
            }

            // gtag.js is enqueued instead of echoed: the tag then prints together with
            // the other head scripts, and a consent manager can dequeue the handle.
            wp_enqueue_script(
                'gopixel-ga4',
                'https://www.googletagmanager.com/gtag/js?id=' . rawurlencode($ga4_id),
                array(),
                GOPIXEL_SEO_VERSION,
                false
            );

            $config = array('send_page_view' => true);
            if (!empty($opts['anonymize_ip'])) {
                $config['anonymize_ip'] = true;
            }

            $gtag = '<!-- Google Analytics 4 (GA4) injected by GoPixel SEO Studio -->' . "\\n"
                . 'window.dataLayer = window.dataLayer || [];' . "\\n"
                . 'function gtag(){dataLayer.push(arguments);}' . "\\n"
                . "gtag('js', new Date());" . "\\n"
                . 'gtag("config", ' . wp_json_encode($ga4_id) . ', ' . wp_json_encode($config) . ');';

            wp_add_inline_script('gopixel-ga4', $gtag);
        }

        /**
         * Notifies Bing that the XML sitemap changed. Google retired its sitemap
         * ping endpoint in 2023, so calling it would only produce a timeout.
         */
        public static function ping_sitemaps() {
            $sitemap_url = home_url('/sitemap_index.xml');
            $results = array();

            $bing_ping = 'https://www.bing.com/ping?sitemap=' . urlencode($sitemap_url);
            $resp_b = wp_remote_get($bing_ping, array('timeout' => 8));
            $results['bing'] = !is_wp_error($resp_b) ? wp_remote_retrieve_response_code($resp_b) : 'Timeout/Error';

            // Update option with ping time
            $opts = self::get_options();
            $opts['last_ping_time'] = current_time('mysql');
            $opts['last_ping_status'] = 'Bing: ' . $results['bing'];
            update_option('gopixel_analytics_options', $opts);

            return $results;
        }
    }
}
`;
