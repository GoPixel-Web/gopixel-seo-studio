export const VIDEO_SITEMAP_PHP = `<?php
/**
 * GoPixel SEO Studio - Video & Image Sitemaps Engine
 *
 * Implements Google Video Sitemap (/video-sitemap.xml) supporting YouTube, Vimeo,
 * Wistia, and HTML5 MP4 embeds, plus Google Image Sitemap (/image-sitemap.xml)
 * with ACF image hook integration.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Video_Image_Sitemap')) {

    class GoPixel_Video_Image_Sitemap {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('init', array($this, 'add_sitemap_rewrites'));
            add_filter('query_vars', array($this, 'register_query_vars'));
            add_action('template_redirect', array($this, 'render_sitemaps'));
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_video_sitemap_options', array()),
                array(
                    'post_types'        => array('post', 'page'),
                    'scan_youtube'      => true,
                    'scan_vimeo'        => true,
                    'scan_mp4'          => true,
                    'family_friendly'   => true,
                    'default_duration'  => 180,
                )
            );
        }

        public function add_sitemap_rewrites() {
            add_rewrite_rule('^video-sitemap\\.xml$', 'index.php?gopixel_sitemap=video', 'top');
            add_rewrite_rule('^image-sitemap\\.xml$', 'index.php?gopixel_sitemap=image', 'top');
        }

        public function register_query_vars($vars) {
            $vars[] = 'gopixel_sitemap';
            return $vars;
        }

        public function render_sitemaps() {
            $type = get_query_var('gopixel_sitemap');

            if (!$type) {
                $req_uri = isset($_SERVER['REQUEST_URI']) ? wp_parse_url(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])), PHP_URL_PATH) : '';
                if ($req_uri === '/video-sitemap.xml') {
                    $type = 'video';
                } elseif ($req_uri === '/image-sitemap.xml') {
                    $type = 'image';
                }
            }

            if (!$type) {
                return;
            }

            status_header(200);
            if (isset($GLOBALS['wp_query'])) {
                $GLOBALS['wp_query']->is_404 = false;
            }
            header('Content-Type: text/xml; charset=utf-8');
            header('X-Robots-Tag: noindex, follow');

            if ($type === 'video') {
                $this->render_video_sitemap();
            } elseif ($type === 'image') {
                $this->render_image_sitemap();
            }

            exit;
        }

        private function render_video_sitemap() {
            $opts = self::get_options();
            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">' . "\\n";

            $posts = get_posts(array(
                'numberposts' => 150,
                'post_status' => 'publish',
                'post_type'   => !empty($opts['post_types']) ? $opts['post_types'] : array('post', 'page'),
            ));

            foreach ($posts as $post) {
                $video_url = get_post_meta($post->ID, 'gopixel_video_url', true);
                if (empty($video_url) && preg_match('~(https?://(?:www\\.)?(?:youtube\\.com|youtu\\.be|vimeo\\.com|fast\\.wistia\\.net)[^"\\s<]+)~i', $post->post_content, $m)) {
                    $video_url = $m[1];
                }
                if (empty($video_url) && !empty($opts['scan_mp4']) && preg_match('~(https?://[^"\\s<]+\\.mp4)~i', $post->post_content, $m2)) {
                    $video_url = $m2[1];
                }

                if (!empty($video_url)) {
                    $thumb = get_the_post_thumbnail_url($post->ID, 'large');
                    if (!$thumb) {
                        $thumb = home_url('/wp-content/uploads/video-thumb.jpg');
                    }
                    $duration = intval(get_post_meta($post->ID, 'gopixel_video_duration', true));
                    if ($duration <= 0) {
                        $duration = intval($opts['default_duration']);
                    }

                    echo "  <url>\\n";
                    echo "    <loc>" . esc_url(get_permalink($post->ID)) . "</loc>\\n";
                    echo "    <video:video>\\n";
                    echo "      <video:thumbnail_loc>" . esc_url($thumb) . "</video:thumbnail_loc>\\n";
                    echo "      <video:title>" . esc_html(get_the_title($post->ID)) . "</video:title>\\n";
                    echo "      <video:description>" . esc_html(wp_strip_all_tags(get_the_excerpt($post->ID))) . "</video:description>\\n";
                    echo "      <video:player_loc>" . esc_url($video_url) . "</video:player_loc>\\n";
                    echo "      <video:duration>" . absint($duration) . "</video:duration>\\n";
                    echo "      <video:family_friendly>" . (!empty($opts['family_friendly']) ? 'yes' : 'no') . "</video:family_friendly>\\n";
                    echo "      <video:publication_date>" . esc_html(get_the_date('c', $post->ID)) . "</video:publication_date>\\n";
                    echo "    </video:video>\\n";
                    echo "  </url>\\n";
                }
            }

            echo '</urlset>';
        }

        private function render_image_sitemap() {
            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\\n";

            $posts = get_posts(array(
                'numberposts' => 150,
                'post_status' => 'publish',
                'post_type'   => array('post', 'page'),
            ));

            foreach ($posts as $post) {
                $images = array();
                $thumb = get_the_post_thumbnail_url($post->ID, 'full');
                if ($thumb) {
                    $images[] = $thumb;
                }
                // Allow ACF and other modules to append images
                $images = apply_filters('gopixel_sitemap_post_images', $images, $post->ID);
                $images = array_values(array_unique(array_filter($images)));

                if (!empty($images)) {
                    echo "  <url>\\n";
                    echo "    <loc>" . esc_url(get_permalink($post->ID)) . "</loc>\\n";
                    foreach ($images as $img_url) {
                        echo "    <image:image>\\n";
                        echo "      <image:loc>" . esc_url($img_url) . "</image:loc>\\n";
                        echo "      <image:title>" . esc_html(get_the_title($post->ID)) . "</image:title>\\n";
                        echo "    </image:image>\\n";
                    }
                    echo "  </url>\\n";
                }
            }

            echo '</urlset>';
        }
    }
}
`;
