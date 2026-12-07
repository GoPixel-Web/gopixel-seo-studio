export const BUILDER_SEO_PHP = `<?php
/**
 * GoPixel SEO Studio - Page Builder SEO Panel
 *
 * Adds a "GoPixel SEO" panel to the Divi, SeedProd, Beaver Builder and Bricks
 * Builder editors. The panel reads and writes the same post meta keys used by
 * the GoPixel SEO metabox, Gutenberg sidebar and Elementor controls, so head
 * output, schema and the stored score stay consistent.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_Builder_SEO {

    private static $instance = null;

    const NONCE_ACTION = 'gopixel_builder_seo';

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        add_action('admin_enqueue_scripts', array($this, 'maybe_enqueue'));
        add_action('wp_enqueue_scripts', array($this, 'maybe_enqueue'));
        add_action('wp_ajax_gopixel_builder_seo_get', array($this, 'ajax_get'));
        add_action('wp_ajax_gopixel_builder_seo_save', array($this, 'ajax_save'));
    }

    /**
     * Detect which supported builder is currently open, if any.
     */
    public static function detect_builder() {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only query flags that only report which builder is open; nothing is saved here.
        $query = array_map('sanitize_text_field', (array) wp_unslash($_GET));

        if (function_exists('bricks_is_builder') && bricks_is_builder()) {
            return 'bricks';
        }
        if (isset($query['bricks'])) {
            return 'bricks';
        }
        if (function_exists('et_fb_enabled') && et_fb_enabled()) {
            return 'divi';
        }
        if (isset($query['et_fb']) && '1' === (string) $query['et_fb']) {
            return 'divi';
        }
        if (class_exists('FLBuilderModel') && method_exists('FLBuilderModel', 'is_builder_active') && FLBuilderModel::is_builder_active()) {
            return 'beaver';
        }
        if (isset($query['fl_builder'])) {
            return 'beaver';
        }
        if (isset($query['page']) && false !== strpos($query['page'], 'seedprod')) {
            return 'seedprod';
        }
        return '';
    }

    /**
     * Resolve the post being edited in the current builder request.
     */
    private static function resolve_post_id() {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only builder request IDs; the REST and AJAX endpoints verify their own nonce and capability.
        $query = (array) wp_unslash($_GET);
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- read-only builder request IDs; the REST and AJAX endpoints verify their own nonce and capability.
        $body = (array) wp_unslash($_POST);
        foreach (array('post_id', 'post', 'page_id', 'id') as $key) {
            if (!empty($query[$key])) {
                return absint($query[$key]);
            }
        }
        if (!empty($body['post_id'])) {
            return absint($body['post_id']);
        }
        if (function_exists('get_the_ID')) {
            $current = get_the_ID();
            if ($current) {
                return (int) $current;
            }
        }
        global $post;
        if (is_object($post) && !empty($post->ID)) {
            return (int) $post->ID;
        }
        return 0;
    }

    /**
     * Load the panel only inside a supported builder, for users who can edit the post.
     */
    public function maybe_enqueue() {
        if (!is_user_logged_in()) {
            return;
        }
        $builder = self::detect_builder();
        if ('' === $builder) {
            return;
        }
        $post_id = self::resolve_post_id();
        if (!$post_id || !current_user_can('edit_post', $post_id)) {
            return;
        }
        if (wp_script_is('gopixel-builder-seo', 'enqueued')) {
            return;
        }

        wp_enqueue_style(
            'gopixel-builder-seo',
            GOPIXEL_SEO_URL . 'assets/css/gopixel-builder-seo.css',
            array(),
            GOPIXEL_SEO_VERSION
        );
        wp_enqueue_script(
            'gopixel-builder-seo',
            GOPIXEL_SEO_URL . 'assets/js/gopixel-builder-seo.js',
            array(),
            GOPIXEL_SEO_VERSION,
            true
        );
        wp_localize_script('gopixel-builder-seo', 'gopixelBuilderSeo', array(
            'ajaxUrl'     => esc_url_raw(admin_url('admin-ajax.php')),
            'nonce'       => wp_create_nonce(self::NONCE_ACTION),
            'postId'      => (int) $post_id,
            'builder'     => $builder,
            'schemaTypes' => class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article', 'Product', 'FAQPage', 'HowTo', 'Custom'),
        ));
    }

    /**
     * Validate the AJAX request and return the editable post ID.
     */
    private static function verify_request() {
        check_ajax_referer(self::NONCE_ACTION, 'nonce');
        $post_id = isset($_POST['post_id']) ? absint($_POST['post_id']) : 0;
        if (!$post_id) {
            wp_send_json_error(array('message' => __('Missing post ID.', 'gopixel-seo-studio')), 400);
        }
        if (!current_user_can('edit_post', $post_id)) {
            wp_send_json_error(array('message' => __('You are not allowed to edit this post.', 'gopixel-seo-studio')), 403);
        }
        return $post_id;
    }

    /**
     * Current SEO values for the panel.
     */
    public static function get_seo_data($post_id) {
        return array(
            'title'        => (string) get_post_meta($post_id, '_gopixel_title', true),
            'description'  => (string) get_post_meta($post_id, '_gopixel_description', true),
            'focusKeyword' => (string) get_post_meta($post_id, '_gopixel_focus_keyword', true),
            'canonical'    => (string) get_post_meta($post_id, '_gopixel_canonical_url', true),
            'robotsIndex'  => (string) (get_post_meta($post_id, '_gopixel_robots_index', true) ?: 'index'),
            'robotsFollow' => (string) (get_post_meta($post_id, '_gopixel_robots_follow', true) ?: 'follow'),
            'schemaType'   => (string) (get_post_meta($post_id, '_gopixel_schema_type', true) ?: 'Article'),
            'schemaData'   => (string) get_post_meta($post_id, '_gopixel_schema_data', true),
            'score'        => (int) get_post_meta($post_id, '_gopixel_seo_score', true),
            'postTitle'    => get_the_title($post_id),
            'permalink'    => get_permalink($post_id),
        );
    }

    public function ajax_get() {
        $post_id = self::verify_request();
        wp_send_json_success(self::get_seo_data($post_id));
    }

    public function ajax_save() {
        $post_id = self::verify_request();

        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- self::verify_request() above verifies the AJAX nonce and the edit_post capability.
        $body = (array) wp_unslash($_POST);

        $title  = isset($body['title']) ? sanitize_text_field($body['title']) : '';
        $desc   = isset($body['description']) ? sanitize_textarea_field($body['description']) : '';
        $focus  = isset($body['focusKeyword']) ? sanitize_text_field($body['focusKeyword']) : '';
        $canon  = isset($body['canonical']) ? esc_url_raw($body['canonical']) : '';
        $index  = isset($body['robotsIndex']) ? sanitize_text_field($body['robotsIndex']) : 'index';
        $follow = isset($body['robotsFollow']) ? sanitize_text_field($body['robotsFollow']) : 'follow';
        $type   = isset($body['schemaType']) ? sanitize_text_field($body['schemaType']) : 'Article';
        // Raw JSON-LD is validated with json_decode() before it is stored.
        $json   = isset($body['schemaData']) ? (string) $body['schemaData'] : '';

        if (class_exists('GoPixel_SEO_Studio_Plugin')) {
            $title = GoPixel_SEO_Studio_Plugin::sanitize_dynamic_meta($title);
            $desc  = GoPixel_SEO_Studio_Plugin::sanitize_dynamic_meta($desc);
        } else {
            $title = wp_kses_post($title);
            $desc  = wp_kses_post($desc);
        }

        $supported = class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article');
        if (!in_array($type, $supported, true)) {
            $type = 'Article';
        }

        $decoded   = json_decode($json, true);
        $json_valid = is_array($decoded) && !empty($decoded);

        update_post_meta($post_id, '_gopixel_title', $title);
        update_post_meta($post_id, '_gopixel_description', $desc);
        update_post_meta($post_id, '_gopixel_focus_keyword', $focus);
        update_post_meta($post_id, '_gopixel_canonical_url', $canon);
        update_post_meta($post_id, '_gopixel_robots_index', ('noindex' === $index) ? 'noindex' : 'index');
        update_post_meta($post_id, '_gopixel_robots_follow', ('nofollow' === $follow) ? 'nofollow' : 'follow');
        update_post_meta($post_id, '_gopixel_schema_type', $type);
        update_post_meta($post_id, '_gopixel_schema_data', $json_valid ? wp_json_encode($decoded) : '');

        if (class_exists('GoPixel_Analyzer') && '' !== trim($focus)) {
            $post = get_post($post_id);
            if ($post) {
                $content  = apply_filters('gopixel_seo_analyze_content', $post->post_content, $post_id);
                $fallback = ('' !== $title) ? $title : get_the_title($post_id);
                $analysis = GoPixel_Analyzer::analyze($content, $focus, $fallback, $desc, $post->post_name);
                update_post_meta($post_id, '_gopixel_seo_score', absint($analysis['score']));
            }
        }

        $data                = self::get_seo_data($post_id);
        $data['jsonValid']   = $json_valid;
        $data['jsonEmpty']   = ('' === trim($json));
        wp_send_json_success($data);
    }
}
`;
