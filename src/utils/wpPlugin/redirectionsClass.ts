export const REDIRECTIONS_PHP = `<?php
/**
 * GoPixel SEO Studio Redirections Manager & 404 Monitor
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Redirections')) {

    class GoPixel_Redirections {

        /**
         * Every front-end request is matched against the full rule list, so the
         * number of stored rules is capped.
         */
        const MAX_REDIRECTS = 500;

        /**
         * Why the last add_redirect() call failed ('target', 'source', 'self',
         * 'limit'), so the admin screen can show the right notice.
         */
        public static $last_error = '';

        /**
         * Hits collected during this request, written in one option update on
         * shutdown instead of one update per matched redirect.
         */
        private static $hit_buffer = array();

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
         * Redirect statuses a rule may use. Anything else would print a Location
         * header with a nonsense status (200, 500) instead of redirecting.
         */
        private static function sanitize_code($code) {
            $code = intval($code);
            return in_array($code, array(301, 302, 307, 308, 410, 451), true) ? $code : 301;
        }

        /**
         * Request path without query string or trailing slash, so a rule for
         * '/old-page' also matches '/old-page?utm_source=newsletter'.
         */
        private static function request_path($uri) {
            $uri = (string) $uri;
            $path = wp_parse_url($uri, PHP_URL_PATH);
            if (empty($path)) {
                $path = '/';
            }
            // Decoded, so a UTF-8 slug (/à¤¹à¤¿à¤‚à¤¦à¥€) matches whether the rule or the
            // request carries the percent-encoded form.
            return untrailingslashit(rawurldecode($path));
        }

        /**
         * Turn a pasted or generated source into a site path.
         *
         * A full URL becomes its path, and a bare slug gains the leading slash.
         * Percent-encoded bytes are kept, so a non-English slug stays intact.
         */
        public static function normalize_source($source) {
            $source = trim(wp_unslash((string) $source));
            if ('' === $source) {
                return '';
            }

            // Accept 'https://example.com/old-page' and '//example.com/old-page'.
            if (preg_match('#^(https?:)?//#i', $source)) {
                $path = wp_parse_url($source, PHP_URL_PATH);
                $source = is_string($path) ? $path : '';
            }

            // Keep %xx: sanitize_text_field() drops it, and esc_url_raw() must not
            // see a bare slug (it would prepend http://, so 'old-page' became a
            // rule for /http://old-page). Strip whitespace and quotes only.
            $source = str_replace(array("\\n", "\\r", "\\t", ' ', '"', "'", '<', '>'), '', $source);
            if ('' === $source) {
                return '';
            }
            if ('/' !== substr($source, 0, 1)) {
                $source = '/' . $source;
            }

            return untrailingslashit($source);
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

        /**
         * True when the target stays on this site.
         */
        private static function is_local_target($url) {
            $url = trim((string) $url);
            if ('' === $url) {
                return false;
            }
            if ('/' === $url[0] && (!isset($url[1]) || '/' !== $url[1])) {
                return true;
            }

            $home = home_url('/');
            $home_host = wp_parse_url($home, PHP_URL_HOST);
            $target_host = wp_parse_url($url, PHP_URL_HOST);

            return !empty($home_host) && !empty($target_host) && strtolower($home_host) === strtolower($target_host);
        }

        public static function add_redirect($source, $target, $code = 301) {
            self::$last_error = '';

            $code = self::sanitize_code($code);

            // 410/451 rules only answer with a status; they have no destination.
            $is_status_only = in_array($code, array(410, 451), true);
            $target = trim((string) $target);

            if (!$is_status_only && !self::is_safe_target($target)) {
                self::$last_error = 'target';
                return false;
            }

            $redirects = self::get_redirects();
            $source = self::normalize_source($source);
            if ('' === $source) {
                self::$last_error = 'source';
                return false;
            }

            // A rule from /a to /a sends the visitor to the same URL again, so the
            // browser loops until it stops. Such a rule is refused.
            if (!$is_status_only && self::is_local_target($target) && self::request_path($source) === self::request_path($target)) {
                self::$last_error = 'self';
                return false;
            }

            // Changing a slug A->B and later back to A leaves rules A->B and B->A,
            // which redirect each other forever. Drop the rule that now points at A.
            // Only a target on this site can close such a loop: an external target
            // must not delete an unrelated local rule that shares its path.
            if (!$is_status_only && self::is_local_target($target)) {
                $target_path = self::request_path($target);
                if ('' !== $target_path && '/' !== $target_path) {
                    foreach ($redirects as $key => $rule) {
                        if (!isset($rule['code']) || in_array((int) $rule['code'], array(410, 451), true)) {
                            continue;
                        }
                        if (self::request_path(isset($rule['source']) ? $rule['source'] : '') === $target_path) {
                            unset($redirects[$key]);
                        }
                    }
                }
            }

            $id = md5($source);
            if (!isset($redirects[$id]) && count($redirects) >= self::MAX_REDIRECTS) {
                self::$last_error = 'limit';
                return false;
            }

            $redirects[$id] = array(
                'id' => $id,
                'source' => $source,
                'target' => $is_status_only ? '' : esc_url_raw($target),
                'code' => $code,
                // Keep the counter when an existing rule is replaced.
                'hits' => isset($redirects[$id]['hits']) ? (int) $redirects[$id]['hits'] : 0,
                'created' => current_time('mysql')
            );

            update_option('gopixel_redirections', $redirects, false);
            return $id;
        }

        public static function delete_redirect($id) {
            $redirects = self::get_redirects();
            if (isset($redirects[$id])) {
                unset($redirects[$id]);
                update_option('gopixel_redirections', $redirects, false);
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

            $redirects = self::get_redirects();
            if (empty($redirects)) {
                return;
            }

            $raw_uri = isset($_SERVER['REQUEST_URI']) ? esc_url_raw(wp_unslash($_SERVER['REQUEST_URI'])) : '/';
            $current_uri = self::request_path($raw_uri);

            foreach ($redirects as $key => $rule) {
                $source = self::request_path(isset($rule['source']) ? $rule['source'] : '');

                // Exact path match, ignoring query strings and trailing slashes.
                if ($current_uri === $source) {
                    // Queue the hit; the option is written once, on shutdown.
                    $rule_id = isset($rule['id']) ? (string) $rule['id'] : (string) $key;
                    if (!isset(self::$hit_buffer[$rule_id])) {
                        self::$hit_buffer[$rule_id] = 0;
                        add_action('shutdown', array(__CLASS__, 'flush_hit_counts'));
                    }
                    self::$hit_buffer[$rule_id]++;

                    $code = self::sanitize_code(isset($rule['code']) ? $rule['code'] : 301);
                    if ($code === 410 || $code === 451) {
                        status_header($code);
                        nocache_headers();
                        if ($code === 451) {
                            exit('451 Unavailable For Legal Reasons - This content has been removed for legal reasons.');
                        }
                        exit('410 Gone - The requested resource has been permanently deleted.');
                    }

                    if (isset($rule['target']) && self::is_safe_target($rule['target'])) {
                        // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- the target was validated by is_safe_target(); a redirect rule may legitimately point at an external URL the site owner configured.
                        wp_redirect($rule['target'], $code);
                        exit;
                    }
                }
            }
        }

        /**
         * Writes the hits collected during this request in a single option update.
         */
        public static function flush_hit_counts() {
            if (empty(self::$hit_buffer)) {
                return;
            }

            $hits = self::$hit_buffer;
            self::$hit_buffer = array();

            $redirects = self::get_redirects();
            $changed = false;

            foreach ($hits as $id => $count) {
                if (!isset($redirects[$id])) {
                    continue;
                }
                $redirects[$id]['hits'] = (isset($redirects[$id]['hits']) ? (int) $redirects[$id]['hits'] : 0) + (int) $count;
                $changed = true;
            }

            if ($changed) {
                update_option('gopixel_redirections', $redirects, false);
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
                    $old_path = wp_parse_url($old_url, PHP_URL_PATH);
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
                // Raw, so an external referer is kept; wp_get_referer() drops it and a
                // broken backlink shows up as "Direct".
                $referer = wp_get_raw_referer();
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

            update_option('gopixel_404_logs', $logs, false);
        }

        /**
         * Sanitised, size-limited request path used by the 404 monitor.
         */
        private static function current_uri() {
            $raw = isset($_SERVER['REQUEST_URI']) ? esc_url_raw(wp_unslash($_SERVER['REQUEST_URI'])) : '';
            $path = strtok((string) $raw, '?');
            if (false === $path || '/' === $path || '' === $path) {
                return '';
            }

            // Skip missing static assets: bots probe these constantly.
            if (preg_match('~\\.(?:css|js|map|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|txt|xml)$~i', $path)) {
                return '';
            }

            $path = untrailingslashit(sanitize_text_field(rawurldecode($path)));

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
            update_option('gopixel_404_logs', array(), false);
            return true;
        }
    }
}
`;
