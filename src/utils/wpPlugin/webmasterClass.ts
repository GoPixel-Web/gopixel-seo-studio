export const WEBMASTER_PHP = `<?php
/**
 * GoPixel SEO Studio - Webmaster Tools
 *
 * Injects verification codes for Google Search Console, Bing, Baidu, Yandex,
 * Pinterest, and Norton Safe Web.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_Webmaster_Tools {

    private static $instance = null;

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        // Output Webmaster Verification meta tags
        add_action('wp_head', array($this, 'output_verification_tags'), 1);
    }

    /**
     * Outputs Webmaster verification meta tags into <head>
     */
    public function output_verification_tags() {
        $options = get_option('gopixel_webmaster_options', array());
        if (!is_array($options)) {
            $options = array();
        }

        // Fall back to the codes entered on the General Settings screen.
        $general = get_option('gopixel_seo_options', array());
        if (is_array($general)) {
            if (empty($options['google_verify']) && !empty($general['google_site_verification'])) {
                $options['google_verify'] = $general['google_site_verification'];
            }
            if (empty($options['bing_verify']) && !empty($general['bing_site_verification'])) {
                $options['bing_verify'] = $general['bing_site_verification'];
            }
        }

        if (!empty($options['google_verify'])) {
            $code = esc_attr(trim($options['google_verify']));
            echo '<meta name="google-site-verification" content="' . esc_attr($code) . '" />' . "\\n";
        }

        if (!empty($options['bing_verify'])) {
            $code = esc_attr(trim($options['bing_verify']));
            echo '<meta name="msvalidate.01" content="' . esc_attr($code) . '" />' . "\\n";
        }

        if (!empty($options['baidu_verify'])) {
            $code = esc_attr(trim($options['baidu_verify']));
            echo '<meta name="baidu-site-verification" content="' . esc_attr($code) . '" />' . "\\n";
        }

        if (!empty($options['yandex_verify'])) {
            $code = esc_attr(trim($options['yandex_verify']));
            echo '<meta name="yandex-verification" content="' . esc_attr($code) . '" />' . "\\n";
        }

        if (!empty($options['pinterest_verify'])) {
            $code = esc_attr(trim($options['pinterest_verify']));
            echo '<meta name="p:domain_verify" content="' . esc_attr($code) . '" />' . "\\n";
        }

        if (!empty($options['norton_verify'])) {
            $code = esc_attr(trim($options['norton_verify']));
            echo '<meta name="norton-safeweb-site-verification" content="' . esc_attr($code) . '" />' . "\\n";
        }
    }
}
`;
