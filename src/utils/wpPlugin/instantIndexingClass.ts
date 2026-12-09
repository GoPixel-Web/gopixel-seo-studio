export const INSTANT_INDEXING_PHP = `<?php
/**
 * GoPixel SEO Studio - Instant Indexing (IndexNow)
 *
 * Submits new and updated URLs to IndexNow (Bing, Yandex, Naver, Seznam) and logs
 * the response the endpoint actually returned. Google's Indexing API only accepts
 * JobPosting and BroadcastEvent URLs, so it is not used here.
 *
 * @package GoPixel_SEO_Studio
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Instant_Indexing')) {

    class GoPixel_Instant_Indexing {

        public static function init() {
            // The publish hooks register on 'init' because a custom post type and a
            // WooCommerce product are not registered yet when this method runs.
            add_action('init', array(__CLASS__, 'register_publish_hooks'), 99);
            add_action('init', array(__CLASS__, 'serve_api_key_file'));
            // The publish request queues the submission, so saving a post never
            // waits for IndexNow. WP-Cron runs the queued event a minute later.
            add_action('gopixel_indexnow_submit', array(__CLASS__, 'submit_urls'), 10, 1);
        }

        /**
         * Hooks every public post type. This runs on 'init' at priority 99, after
         * plugins and themes have registered their own post types.
         */
        public static function register_publish_hooks() {
            foreach (self::indexable_post_types() as $type) {
                add_action('publish_' . $type, array(__CLASS__, 'auto_submit_on_publish'), 20, 2);
            }
        }

        /**
         * The public post types that carry a front-end URL. Attachments are left
         * out because their permalink is the file, not a page.
         */
        private static function indexable_post_types() {
            $types = get_post_types(array('public' => true), 'names');
            if (!is_array($types) || empty($types)) {
                return array('post', 'page');
            }
            unset($types['attachment']);
            return array_values($types);
        }

        /**
         * The IndexNow key lives in the non-autoloaded credentials option and is
         * created on activation. It is cached per request so the option is read once.
         */
        public static function get_api_key() {
            static $key = null;
            if (null !== $key) {
                return $key;
            }

            $stored = function_exists('gopixel_seo_get_credential') ? gopixel_seo_get_credential('indexnow_api_key') : '';
            if ('' === $stored) {
                $stored = wp_generate_password(32, false);
                if (function_exists('gopixel_seo_set_credential')) {
                    gopixel_seo_set_credential('indexnow_api_key', $stored);
                }
            }

            $key = (string) $stored;
            return $key;
        }

        public static function serve_api_key_file() {
            $request_uri  = isset($_SERVER['REQUEST_URI']) ? sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])) : '';
            $request_path = trim((string) wp_parse_url($request_uri, PHP_URL_PATH), '/');

            // Only a .txt request can match, so an ordinary page view never reads or
            // generates the key (the previous code did that on every 'init').
            if ('.txt' !== substr($request_path, -4)) {
                return;
            }

            $key = self::get_api_key();
            if ('' === $key) {
                return;
            }

            // On a subdirectory install the request path is 'blog/<key>.txt', so
            // compare against the site path instead of the bare file name.
            $home_path = trim((string) wp_parse_url(home_url('/'), PHP_URL_PATH), '/');
            $expected  = ($home_path !== '' ? $home_path . '/' : '') . $key . '.txt';

            if ($request_path !== $expected) {
                return;
            }

            status_header(200);
            header('Content-Type: text/plain; charset=utf-8');
            header('X-Robots-Tag: noindex');

            // Plain text key file: intentionally not HTML-escaped or wrapped.
            echo esc_html($key);
            exit;
        }

        public static function auto_submit_on_publish($post_id, $post) {
            if (!$post || 'publish' !== $post->post_status) {
                return;
            }

            // "Discourage search engines" is on, so this is a staging or private
            // site. A submission would publish a URL that must not be indexed.
            if (!get_option('blog_public')) {
                return;
            }

            // A noindex page is not in the index, so submitting it wastes the call.
            $robots = get_post_meta($post_id, '_gopixel_robots_index', true);
            if ('noindex' === $robots) {
                return;
            }

            $url = get_permalink($post_id);
            if (!$url) {
                return;
            }

            $args    = array(array($url));
            $pending = wp_next_scheduled('gopixel_indexnow_submit', $args);
            if (!$pending) {
                wp_schedule_single_event(time() + 60, 'gopixel_indexnow_submit', $args);
            }
        }

        public static function submit_urls($urls) {
            if (empty($urls)) {
                return false;
            }

            // IndexNow rejects the whole batch when any URL belongs to another host
            // (or uses a non-HTTP scheme), so validate before sending.
            $host  = strtolower((string) wp_parse_url(home_url(), PHP_URL_HOST));
            $valid = array();
            foreach ((array) $urls as $url) {
                $url = esc_url_raw(trim((string) $url));
                if ('' === $url) {
                    continue;
                }
                $scheme = strtolower((string) wp_parse_url($url, PHP_URL_SCHEME));
                $url_host = strtolower((string) wp_parse_url($url, PHP_URL_HOST));
                if (!in_array($scheme, array('http', 'https'), true) || $url_host !== $host) {
                    continue;
                }
                $valid[] = $url;
            }

            $valid = array_values(array_unique($valid));
            if (empty($valid)) {
                return false;
            }

            $key = self::get_api_key();
            $key_location = home_url('/' . $key . '.txt');

            $payload = array(
                'host'        => $host,
                'key'         => $key,
                'keyLocation' => $key_location,
                'urlList'     => $valid,
            );

            $endpoint = 'https://api.indexnow.org/indexnow';

            $response = wp_remote_post($endpoint, array(
                'headers' => array('Content-Type' => 'application/json; charset=utf-8'),
                'body'    => wp_json_encode($payload),
                // The endpoint answers quickly. A short limit keeps a slow
                // network from holding a manual submission open.
                'timeout' => 5,
            ));

            $code = 0;
            if (is_wp_error($response)) {
                $success = false;
                $status  = 'Request failed: ' . $response->get_error_message();
            } else {
                $code    = (int) wp_remote_retrieve_response_code($response);
                $success = ($code >= 200 && $code < 300);
                $status  = $success
                    ? 'Accepted by IndexNow (HTTP ' . $code . ')'
                    : 'Rejected by IndexNow (HTTP ' . $code . ')';
            }

            $logs = get_option('gopixel_index_logs', array());
            if (!is_array($logs)) {
                $logs = array();
            }

            array_unshift($logs, array(
                'urls'      => $valid,
                'time'      => current_time('mysql'),
                'status'    => $status,
                'http_code' => $code,
            ));

            if (count($logs) > 50) {
                $logs = array_slice($logs, 0, 50);
            }

            update_option('gopixel_index_logs', $logs, false);
            return $success;
        }
    }
}
`;
