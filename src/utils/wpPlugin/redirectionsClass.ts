export const REDIRECTIONS_PHP = `<?php
/**
 * GoPixel SEO Studio Redirections Manager & 404 Monitor
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Redirections')) {

    class GoPixel_Redirections {

        public static function init() {
            add_action('template_redirect', array(__CLASS__, 'handle_redirects'), 1);
            add_action('template_redirect', array(__CLASS__, 'log_404'), 99);
            add_action('post_updated', array(__CLASS__, 'auto_redirect_on_slug_change'), 10, 3);
        }

        public static function get_redirects() {
            $redirects = get_option('gopixel_redirections', array());
            return is_array($redirects) ? $redirects : array();
        }

        /**
         * Only absolute http(s) URLs and site-relative paths may be redirected to.
         */
        private static function is_safe_target($url) {
            $url = trim((string) $url);
            if ('' === $url) {
                return false;
            }

            // Site-relative paths, but not protocol-relative '//host' URLs.
            if ('/' === $url[0] && (!isset($url[1]) || '/' !== $url[1])) {
                return true;
            }

            $scheme = wp_parse_url($url, PHP_URL_SCHEME);
            return in_array(strtolower((string) $scheme), array('http', 'https'), true);
        }

        public static function add_redirect($source, $target, $code = 301) {
            if (!self::is_safe_target($target)) {
                return false;
            }

            $redirects = self::get_redirects();
            $source = untrailingslashit(sanitize_text_field($source));
            $target = esc_url_raw($target);
            $code = intval($code);

            $id = md5($source);
            $redirects[$id] = array(
                'id' => $id,
                'source' => $source,
                'target' => $target,
                'code' => $code,
                'hits' => 0,
                'created' => current_time('mysql')
            );

            update_option('gopixel_redirections', $redirects);
            return $id;
        }

        public static function delete_redirect($id) {
            $redirects = self::get_redirects();
            if (isset($redirects[$id])) {
                unset($redirects[$id]);
                update_option('gopixel_redirections', $redirects);
                return true;
            }
            return false;
        }

        /**
         * Intercept template load and perform redirect
         */
        public static function handle_redirects() {
            if (is_admin()) {
                return;
            }

            $raw_uri = isset($_SERVER['REQUEST_URI']) ? wp_unslash($_SERVER['REQUEST_URI']) : '/';
            $current_uri = untrailingslashit($raw_uri);
            $redirects = self::get_redirects();

            foreach ($redirects as $key => $rule) {
                $source = untrailingslashit($rule['source']);
                
                // Exact match or relative path match
                if ($current_uri === $source || home_url($current_uri) === home_url($source)) {
                    // Increment hits
                    $redirects[$key]['hits'] = isset($rule['hits']) ? ($rule['hits'] + 1) : 1;
                    update_option('gopixel_redirections', $redirects);

                    $code = !empty($rule['code']) ? intval($rule['code']) : 301;
                    if ($code === 410) {
                        status_header(410);
                        nocache_headers();
                        exit('410 Gone - The requested resource has been permanently deleted.');
                    }

                    if (self::is_safe_target($rule['target'])) {
                        wp_redirect($rule['target'], $code);
                        exit;
                    }
                }
            }
        }

        /**
         * Automatically create 301 redirect when an author changes a post slug
         */
        public static function auto_redirect_on_slug_change($post_ID, $post_after, $post_before) {
            if ($post_after->post_status !== 'publish' || $post_before->post_status !== 'publish') {
                return;
            }

            if ($post_after->post_name !== $post_before->post_name) {
                $old_url = get_permalink($post_before->ID);
                $new_url = get_permalink($post_after->ID);

                if ($old_url && $new_url && $old_url !== $new_url) {
                    $old_path = parse_url($old_url, PHP_URL_PATH);
                    self::add_redirect($old_path, $new_url, 301);
                }
            }
        }

        /**
         * Log 404 broken links for the 404 Monitor dashboard
         */
        public static function log_404() {
            if (!is_404()) {
                return;
            }

            // Only record hits while the 404 Monitor module is switched on.
            if (!class_exists('GoPixel_SEO_Studio_Plugin') || !GoPixel_SEO_Studio_Plugin::is_module_active('monitor_404')) {
                return;
            }

            $uri = self::current_uri();
            if ('' === $uri) {
                return;
            }

            // Throttle: one option write per URL per minute, at most 50 remembered URLs.
            $throttle = get_transient('gopixel_404_throttle');
            if (!is_array($throttle)) {
                $throttle = array();
            }
            $id = md5($uri);
            $now = time();
            if (isset($throttle[$id]) && ($now - $throttle[$id]) < 60) {
                return;
            }
            $throttle[$id] = $now;
            if (count($throttle) > 50) {
                $throttle = array_slice($throttle, -50, null, true);
            }
            set_transient('gopixel_404_throttle', $throttle, 300);

            $logs = get_option('gopixel_404_logs', array());
            if (!is_array($logs)) {
                $logs = array();
            }

            if (isset($logs[$id])) {
                $logs[$id]['hits']++;
                $logs[$id]['last_accessed'] = current_time('mysql');
            } else {
                $referer = wp_get_referer();
                $logs[$id] = array(
                    'uri' => $uri,
                    'hits' => 1,
                    'referer' => $referer ? esc_url_raw($referer) : 'Direct',
                    'last_accessed' => current_time('mysql')
                );
            }

            // Keep maximum 100 logs to avoid database bloat
            if (count($logs) > 100) {
                $logs = array_slice($logs, -100, null, true);
            }

            update_option('gopixel_404_logs', $logs);
        }

        /**
         * Sanitised, size-limited request path used by the 404 monitor.
         */
        private static function current_uri() {
            $raw = isset($_SERVER['REQUEST_URI']) ? wp_unslash($_SERVER['REQUEST_URI']) : '';
            $path = strtok((string) $raw, '?');
            if (false === $path || '/' === $path || '' === $path) {
                return '';
            }

            // Skip missing static assets: bots probe these constantly.
            if (preg_match('~\\.(?:css|js|map|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|txt|xml)$~i', $path)) {
                return '';
            }

            $path = untrailingslashit(sanitize_text_field($path));

            return substr($path, 0, 255);
        }

        /**
         * Returns the logged 404 rows, most recently hit first.
         *
         * @return array
         */
        public static function get_404_logs() {
            $logs = get_option('gopixel_404_logs', array());
            if (!is_array($logs)) {
                return array();
            }

            $logs = array_values($logs);
            usort($logs, function($a, $b) {
                return strcmp($b['last_accessed'] ?? '', $a['last_accessed'] ?? '');
            });

            return $logs;
        }

        public static function clear_404_logs() {
            update_option('gopixel_404_logs', array());
            return true;
        }
    }
}
`;
