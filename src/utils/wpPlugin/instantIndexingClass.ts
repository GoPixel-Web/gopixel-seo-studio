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
            add_action('publish_post', array(__CLASS__, 'auto_submit_on_publish'), 20, 2);
            add_action('publish_page', array(__CLASS__, 'auto_submit_on_publish'), 20, 2);
            add_action('init', array(__CLASS__, 'serve_api_key_file'));
        }

        public static function get_api_key() {
            $options = get_option('gopixel_seo_options', array());
            if (is_array($options) && !empty($options['indexnow_api_key'])) {
                return $options['indexnow_api_key'];
            }
            $new_key = wp_generate_password(32, false);
            if (!is_array($options)) {
                $options = array();
            }
            $options['indexnow_api_key'] = $new_key;
            update_option('gopixel_seo_options', $options);
            return $new_key;
        }

        public static function serve_api_key_file() {
            $key = self::get_api_key();
            $req = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '';
            $request_uri = trim((string) parse_url($req, PHP_URL_PATH), '/');

            if ($request_uri === $key . '.txt') {
                header('Content-Type: text/plain; charset=utf-8');
                echo esc_html($key);
                exit;
            }
        }

        public static function auto_submit_on_publish($post_id, $post) {
            $url = get_permalink($post_id);
            if ($url) {
                self::submit_urls(array($url));
            }
        }

        public static function submit_urls($urls) {
            if (empty($urls)) {
                return false;
            }

            // IndexNow rejects the whole batch when any URL belongs to another host
            // (or uses a non-HTTP scheme), so validate before sending.
            $host  = strtolower((string) parse_url(home_url(), PHP_URL_HOST));
            $valid = array();
            foreach ((array) $urls as $url) {
                $url = esc_url_raw(trim((string) $url));
                if ('' === $url) {
                    continue;
                }
                $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
                $url_host = strtolower((string) parse_url($url, PHP_URL_HOST));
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
                'timeout' => 10,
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
