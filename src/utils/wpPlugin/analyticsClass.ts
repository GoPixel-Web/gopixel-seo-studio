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
                'gsc_api_key'          => '',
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

            $ga4_id = esc_attr(trim($opts['ga4_id']));
            ?>
<!-- Google Analytics 4 (GA4) injected by GoPixel SEO Studio -->
<script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo $ga4_id; ?>"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '<?php echo esc_js($ga4_id); ?>', {
    <?php if (!empty($opts['anonymize_ip'])): ?>'anonymize_ip': true,<?php endif; ?>
    'send_page_view': true
  });
</script>
<!-- End Google Analytics 4 -->
            <?php
        }

        /**
         * Pings Google and Bing with the current XML sitemap URL
         */
        public static function ping_sitemaps() {
            $sitemap_url = home_url('/sitemap_index.xml');
            $results = array();

            // Google Ping
            $google_ping = 'https://www.google.com/ping?sitemap=' . urlencode($sitemap_url);
            $resp_g = wp_remote_get($google_ping, array('timeout' => 8, 'sslverify' => false));
            $results['google'] = !is_wp_error($resp_g) ? wp_remote_retrieve_response_code($resp_g) : 'Timeout/Error';

            // Bing Ping
            $bing_ping = 'https://www.bing.com/ping?sitemap=' . urlencode($sitemap_url);
            $resp_b = wp_remote_get($bing_ping, array('timeout' => 8, 'sslverify' => false));
            $results['bing'] = !is_wp_error($resp_b) ? wp_remote_retrieve_response_code($resp_b) : 'Timeout/Error';

            // Update option with ping time
            $opts = self::get_options();
            $opts['last_ping_time'] = current_time('mysql');
            $opts['last_ping_status'] = 'Google: ' . $results['google'] . ' | Bing: ' . $results['bing'];
            update_option('gopixel_analytics_options', $opts);

            return $results;
        }
    }
}
`;
