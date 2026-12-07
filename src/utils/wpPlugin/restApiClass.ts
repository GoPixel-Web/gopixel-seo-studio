export const REST_API_PHP = `<?php
/**
 * GoPixel SEO Studio REST API Endpoints
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Rest_Api')) {

    class GoPixel_Rest_Api {

        /**
         * Buckets already authorised during this request. Core can run a route's
         * permission callback more than once per request, and counting twice would
         * halve every limit.
         */
        private static $authorized = array();

        public static function init() {
            add_action('rest_api_init', array(__CLASS__, 'register_routes'));
        }

        public static function register_routes() {
            // 1. Analyze Content
            register_rest_route('gopixel/v1', '/analyze', array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'handle_analyze'),
                'permission_callback' => function() {
                    return self::authorize('analyze', 'edit_posts', 20);
                }
            ));

            // 2. AI Keyword Research
            register_rest_route('gopixel/v1', '/ai/keywords', array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'handle_ai_keywords'),
                'permission_callback' => function() {
                    return self::authorize('ai', 'manage_options', 10);
                }
            ));

            // 3. AI Meta Title & Description Generator
            register_rest_route('gopixel/v1', '/ai/meta', array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'handle_ai_meta'),
                'permission_callback' => function() {
                    return self::authorize('ai', 'manage_options', 10);
                }
            ));

            // 4. Instant Indexing URL submission
            register_rest_route('gopixel/v1', '/instant-index', array(
                'methods' => 'POST',
                'callback' => array(__CLASS__, 'handle_instant_index'),
                'permission_callback' => function() {
                    return self::authorize('index', 'manage_options', 20);
                }
            ));
        }

        /**
         * Capability check plus a per-user rate limit for the endpoints that spend
         * the site owner's API credits. Returns true or a WP_Error (HTTP 429).
         */
        private static function authorize($bucket, $capability, $limit) {
            if (!current_user_can($capability)) {
                return new WP_Error(
                    'rest_forbidden',
                    'Sorry, you are not allowed to do that.',
                    array('status' => rest_authorization_required_code())
                );
            }

            $user_id = get_current_user_id();
            if (!$user_id) {
                return new WP_Error('rest_forbidden', 'Sorry, you are not allowed to do that.', array('status' => 401));
            }

            // A route's permission callback can run twice in one request; only the
            // first call may spend a token.
            if (isset(self::$authorized[$bucket])) {
                return true;
            }

            $key  = 'gopixel_rl_' . $bucket . '_' . $user_id;
            $hits = (int) get_transient($key);

            if ($hits >= $limit) {
                $retry_after = MINUTE_IN_SECONDS;
                if (!headers_sent()) {
                    header('Retry-After: ' . $retry_after);
                }
                return new WP_Error(
                    'gopixel_rate_limited',
                    sprintf('Too many requests. Try again in %d seconds.', $retry_after),
                    array('status' => 429)
                );
            }

            set_transient($key, $hits + 1, MINUTE_IN_SECONDS);
            self::$authorized[$bucket] = true;
            return true;
        }

        /**
         * Returns the saved Gemini API key, or an empty string. It lives in the
         * non-autoloaded credentials option; the legacy location is still read for
         * sites that have not run the migration yet.
         */
        private static function get_ai_api_key() {
            if (function_exists('gopixel_seo_get_credential')) {
                $key = gopixel_seo_get_credential('gemini_api_key');
                if ('' !== $key) {
                    return $key;
                }
            }

            $options = get_option('gopixel_seo_options', array());
            if (is_array($options) && !empty($options['gemini_api_key'])) {
                return trim((string) $options['gemini_api_key']);
            }
            return '';
        }

        /**
         * Sends a prompt to Gemini and returns the decoded JSON reply.
         * Returns WP_Error when no key is saved, the request fails, or the model
         * does not answer with JSON. Callers never fall back to invented data.
         */
        private static function generate_json($prompt) {
            $api_key = self::get_ai_api_key();
            if ('' === $api_key) {
                return new WP_Error(
                    'gopixel_ai_no_key',
                    'No Gemini API key is saved. Add one in GoPixel SEO > Settings before using AI tools.',
                    array('status' => 400)
                );
            }

            $response = wp_remote_post(
                // phpcs:ignore PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- the Gemini endpoint is the provider this plugin's settings screen asks the site owner to configure a key for; the WordPress AI Client is not available on the supported WP 6.0+ floor.
                'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
                array(
                    'headers' => array(
                        'Content-Type'   => 'application/json',
                        'x-goog-api-key' => $api_key,
                    ),
                    'body' => wp_json_encode(array(
                        'contents' => array(array('parts' => array(array('text' => $prompt)))),
                        'generationConfig' => array(
                            'responseMimeType' => 'application/json',
                            'temperature'      => 0.7,
                            'maxOutputTokens'  => 2048,
                        ),
                    )),
                    'timeout' => 20,
                )
            );

            if (is_wp_error($response)) {
                return new WP_Error('gopixel_ai_request_failed', $response->get_error_message(), array('status' => 502));
            }

            $code = (int) wp_remote_retrieve_response_code($response);
            if ($code < 200 || $code >= 300) {
                return new WP_Error('gopixel_ai_upstream_error', sprintf('Gemini returned HTTP %d.', $code), array('status' => 502));
            }

            $body = json_decode(wp_remote_retrieve_body($response), true);
            $text = isset($body['candidates'][0]['content']['parts'][0]['text']) ? (string) $body['candidates'][0]['content']['parts'][0]['text'] : '';
            $text = trim($text);

            // Some models wrap JSON in a markdown fence; strip it before decoding.
            $fence = str_repeat(chr(96), 3);
            if (0 === strpos($text, $fence)) {
                $text = substr($text, 3);
                $newline = strpos($text, "\n");
                if (false !== $newline) {
                    $text = substr($text, $newline + 1);
                }
            }
            $text = trim($text);
            if (substr($text, -3) === $fence) {
                $text = trim(substr($text, 0, -3));
            }

            $decoded = json_decode($text, true);
            if (!is_array($decoded)) {
                return new WP_Error('gopixel_ai_invalid_response', 'Gemini did not return valid JSON.', array('status' => 502));
            }

            return $decoded;
        }

        public static function handle_analyze($request) {
            $params = $request->get_json_params();
            $content = !empty($params['content']) ? $params['content'] : '';
            $keyword = !empty($params['keyword']) ? sanitize_text_field($params['keyword']) : '';
            $title = !empty($params['title']) ? sanitize_text_field($params['title']) : '';
            $description = !empty($params['description']) ? sanitize_text_field($params['description']) : '';
            $slug = !empty($params['slug']) ? sanitize_text_field($params['slug']) : '';

            if (class_exists('GoPixel_Analyzer')) {
                $result = GoPixel_Analyzer::analyze($content, $keyword, $title, $description, $slug);
                return rest_ensure_response($result);
            }

            return new WP_Error('no_analyzer', 'Analyzer engine not loaded', array('status' => 500));
        }

        public static function handle_ai_keywords($request) {
            $params = $request->get_json_params();
            $keyword = !empty($params['keyword']) ? sanitize_text_field($params['keyword']) : '';

            if ('' === $keyword) {
                return new WP_Error('gopixel_missing_keyword', 'A focus keyword is required.', array('status' => 400));
            }

            $prompt = 'Act as an SEO strategist. Suggest 5 keyword ideas related to "' . $keyword . '". '
                . 'Return JSON only, shaped exactly like '
                . '{"keywords":[{"keyword":"...","intent":"Informational|Commercial|Transactional|Navigational","rationale":"max 12 words"}]}. '
                . 'Do not invent search volumes, difficulty scores or other metrics.';

            $ai = self::generate_json($prompt);
            if (is_wp_error($ai)) {
                return $ai;
            }

            $keywords = array();
            $rows = isset($ai['keywords']) && is_array($ai['keywords']) ? $ai['keywords'] : array();

            foreach ($rows as $row) {
                if (!is_array($row) || empty($row['keyword'])) {
                    continue;
                }
                $keywords[] = array(
                    'keyword'   => wp_html_excerpt(sanitize_text_field((string) $row['keyword']), 90, ''),
                    'intent'    => isset($row['intent']) ? sanitize_text_field((string) $row['intent']) : '',
                    'rationale' => isset($row['rationale']) ? wp_html_excerpt(sanitize_text_field((string) $row['rationale']), 120, '') : '',
                );
            }

            if (empty($keywords)) {
                return new WP_Error('gopixel_ai_empty_keywords', 'Gemini returned no usable keyword ideas. Try a different keyword.', array('status' => 502));
            }

            return rest_ensure_response(array('keywords' => array_slice($keywords, 0, 5)));
        }

        public static function handle_ai_meta($request) {
            $params = $request->get_json_params();
            $keyword = !empty($params['keyword']) ? sanitize_text_field($params['keyword']) : '';

            if ('' === $keyword) {
                return new WP_Error('gopixel_missing_keyword', 'A focus keyword is required.', array('status' => 400));
            }

            $prompt = 'Act as an SEO copywriter. Focus keyword: "' . $keyword . '". '
                . 'Return JSON only, shaped exactly like {"titles":["..."],"descriptions":["..."]}. '
                . 'Write exactly 3 titles of at most 60 characters and 2 meta descriptions of 140 to 155 characters. '
                . 'No commentary and no markdown.';

            $ai = self::generate_json($prompt);
            if (is_wp_error($ai)) {
                return $ai;
            }

            $titles = array();
            foreach ((array) (isset($ai['titles']) ? $ai['titles'] : array()) as $title) {
                if (is_string($title) && '' !== trim($title)) {
                    $titles[] = wp_html_excerpt(sanitize_text_field($title), 70, '');
                }
            }

            $descriptions = array();
            foreach ((array) (isset($ai['descriptions']) ? $ai['descriptions'] : array()) as $description) {
                if (is_string($description) && '' !== trim($description)) {
                    $descriptions[] = wp_html_excerpt(sanitize_text_field($description), 170, '');
                }
            }

            if (empty($titles) && empty($descriptions)) {
                return new WP_Error('gopixel_ai_empty_meta', 'Gemini returned no usable titles or descriptions.', array('status' => 502));
            }

            return rest_ensure_response(array(
                'titles'       => array_slice($titles, 0, 3),
                'descriptions' => array_slice($descriptions, 0, 2),
            ));
        }

        public static function handle_instant_index($request) {
            $params = $request->get_json_params();
            $urls = !empty($params['urls']) ? (array)$params['urls'] : array();

            if (empty($urls)) {
                return new WP_Error('no_urls', 'No URLs specified', array('status' => 400));
            }

            if (class_exists('GoPixel_Instant_Indexing')) {
                $res = GoPixel_Instant_Indexing::submit_urls($urls);
                if (!$res) {
                    // Report the real outcome instead of a body claiming success
                    // inside an HTTP 200 response.
                    return new WP_Error(
                        'gopixel_index_failed',
                        'IndexNow did not accept the submission. Check that the key file is publicly reachable.',
                        array('status' => 502)
                    );
                }
                return rest_ensure_response(array('success' => true));
            }

            return new WP_Error('no_module', 'Instant indexing module missing', array('status' => 500));
        }
    }
}
`;
