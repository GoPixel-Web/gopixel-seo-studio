export const FILE_EDITOR_PHP = `<?php
/**
 * GoPixel SEO Studio - robots.txt Manager
 *
 * Manages the virtual robots.txt through the 'robots_txt' filter. Core owns the
 * .htaccess file, so this plugin never reads or writes it.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_File_Editor {

    private static $instance = null;

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        add_filter('robots_txt', array($this, 'filter_robots_txt'), 10, 2);
    }

    /**
     * The rules this plugin serves when no custom robots.txt is saved.
     */
    public static function get_default_robots() {
        $sitemap_url = home_url('/sitemap_index.xml');
        $default_robots  = "User-agent: *\\n";
        $default_robots .= "Disallow: /wp-admin/\\n";
        $default_robots .= "Allow: /wp-admin/admin-ajax.php\\n\\n";
        $default_robots .= "Sitemap: " . esc_url($sitemap_url) . "\\n";

        return $default_robots;
    }

    /**
     * Filters virtual robots.txt output
     */
    public function filter_robots_txt($output, $public) {
        // Courtesy of core: when "Discourage search engines from indexing this site"
        // is on, core returns "Disallow: /" and that must win over our defaults.
        if (!$public) {
            return $output;
        }

        $custom_robots = get_option('gopixel_robots_txt', '');
        if (!empty($custom_robots)) {
            return $custom_robots;
        }

        return self::get_default_robots();
    }

    /**
     * Saves custom robots.txt
     */
    public static function save_robots_txt($content) {
        // robots.txt is plain text; it is only ever rendered into the <textarea>.
        update_option('gopixel_robots_txt', sanitize_textarea_field($content));
        return true;
    }
}
`;
