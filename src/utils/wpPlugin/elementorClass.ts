export const ELEMENTOR_PHP = `<?php
/**
 * GoPixel SEO Studio - Elementor Compatibility Engine
 *
 * Provides deep integration with the Elementor Page Builder:
 * - Injects GoPixel SEO control panel into Elementor editor sidebar
 * - Automatically parses Elementor JSON content (_elementor_data) for SEO analysis
 * - Renders live score badge and recommendations directly inside Elementor
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_Elementor {

    private static $instance = null;

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        // Hook into Elementor init
        add_action('elementor/init', array($this, 'init_elementor_support'));
        add_action('elementor/editor/after_enqueue_scripts', array($this, 'enqueue_elementor_scripts'));
        add_action('elementor/document/after_save', array($this, 'sync_document_meta'), 10, 2);
        add_filter('gopixel_seo_analyze_content', array($this, 'filter_elementor_content'), 10, 2);
        add_filter('elementor/editor/localize_settings', array($this, 'filter_editor_localize_settings'));
    }

    /**
     * Initializes Elementor support
     */
    public function init_elementor_support() {
        // Register GoPixel SEO tab in Elementor page settings
        add_action('elementor/documents/register_controls', array($this, 'register_document_controls'));
    }

    /**
     * Extracts text content from Elementor JSON data for SEO Analyzer
     */
    public function filter_elementor_content($content, $post_id) {
        if (!class_exists('\\Elementor\\Plugin')) {
            return $content;
        }

        $document = \\Elementor\\Plugin::$instance->documents->get($post_id);
        if ($document && $document->is_built_with_elementor()) {
            $elementor_data = get_post_meta($post_id, '_elementor_data', true);
            if (!empty($elementor_data)) {
                $elements = is_string($elementor_data) ? json_decode($elementor_data, true) : $elementor_data;
                if (is_array($elements)) {
                    $extracted_text = $this->extract_strings_from_elements($elements);
                    if (!empty($extracted_text)) {
                        return $extracted_text . " " . $content;
                    }
                }
            }
        }

        return $content;
    }

    /**
     * Recursively extract readable text and headings from Elementor elements
     */
    private function extract_strings_from_elements($elements) {
        $text = '';
        foreach ($elements as $element) {
            if (isset($element['settings'])) {
                $s = $element['settings'];
                // Text editor, title, headings, and buttons
                if (!empty($s['editor'])) $text .= ' ' . $s['editor'];
                if (!empty($s['title'])) $text .= ' ' . $s['title'];
                if (!empty($s['text'])) $text .= ' ' . $s['text'];
                if (!empty($s['description_text'])) $text .= ' ' . $s['description_text'];
            }
            if (!empty($element['elements'])) {
                $text .= ' ' . $this->extract_strings_from_elements($element['elements']);
            }
        }
        return wp_strip_all_tags($text);
    }

    /**
     * Register controls in Elementor Settings
     */
    public function register_document_controls($document) {
        // Only on editable post types
        if (!$document instanceof \\Elementor\\Core\\DocumentTypes\\PageBase) {
            return;
        }

        $document->start_controls_section(
            'gopixel_seo_section',
            array(
                'label' => __('GoPixel SEO Studio', 'gopixel-seo-studio'),
                'tab'   => \\Elementor\\Controls_Manager::TAB_SETTINGS,
            )
        );

        $post_id  = (int) $document->get_main_id();
        $score    = (int) get_post_meta($post_id, '_gopixel_seo_score', true);
        $color    = $score >= 80 ? '#10b981' : ($score >= 50 ? '#f59e0b' : '#ef4444');
        $schema   = get_post_meta($post_id, '_gopixel_schema_type', true) ?: 'Article';
        $types    = class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article', 'Product', 'FAQPage', 'HowTo');
        $type_opts = array();
        foreach ($types as $type) {
            $type_opts[$type] = ('Custom' === $type) ? __('Custom (raw JSON-LD)', 'gopixel-seo-studio') : $type;
        }

        $document->add_control(
            'gopixel_elementor_score',
            array(
                'type' => \\Elementor\\Controls_Manager::RAW_HTML,
                'raw'  => '<div style="background:#1e1b4b;padding:12px;border-radius:8px;color:#c7d2fe;font-size:12px;"><strong>GoPixel SEO Score: <span style="background:' . esc_attr($color) . ';color:#fff;padding:2px 8px;border-radius:6px;">' . esc_html($score) . ' / 100</span></strong><p style="margin:6px 0 0 0;">Saved to the same meta keys as the GoPixel SEO dashboard, so the frontend head output and score stay in sync.</p></div>',
            )
        );

        $document->add_control(
            'gopixel_focus_keyword',
            array(
                'type'        => \\Elementor\\Controls_Manager::TEXT,
                'label'       => __('Focus Keyword', 'gopixel-seo-studio'),
                'default'     => (string) get_post_meta($post_id, '_gopixel_focus_keyword', true),
                'placeholder' => __('e.g., WordPress SEO optimization', 'gopixel-seo-studio'),
                'label_block' => true,
            )
        );

        $document->add_control(
            'gopixel_seo_title',
            array(
                'type'        => \\Elementor\\Controls_Manager::TEXT,
                'label'       => __('SEO Title', 'gopixel-seo-studio'),
                'default'     => (string) get_post_meta($post_id, '_gopixel_title', true),
                'placeholder' => __('Custom SERP title, supports %acf(field)%', 'gopixel-seo-studio'),
                'label_block' => true,
            )
        );

        $document->add_control(
            'gopixel_seo_description',
            array(
                'type'        => \\Elementor\\Controls_Manager::TEXTAREA,
                'label'       => __('Meta Description', 'gopixel-seo-studio'),
                'default'     => (string) get_post_meta($post_id, '_gopixel_description', true),
                'placeholder' => __('Compelling 155-character snippet...', 'gopixel-seo-studio'),
                'rows'        => 3,
            )
        );

        $document->add_control(
            'gopixel_canonical_url',
            array(
                'type'        => \\Elementor\\Controls_Manager::TEXT,
                'label'       => __('Canonical URL', 'gopixel-seo-studio'),
                'default'     => (string) get_post_meta($post_id, '_gopixel_canonical_url', true),
                'placeholder' => 'https://...',
                'label_block' => true,
            )
        );

        $document->add_control(
            'gopixel_robots_index',
            array(
                'type'    => \\Elementor\\Controls_Manager::SELECT,
                'label'   => __('Robots Meta', 'gopixel-seo-studio'),
                'default' => (string) (get_post_meta($post_id, '_gopixel_robots_index', true) ?: 'index'),
                'options' => array(
                    'index'   => __('Index (Default)', 'gopixel-seo-studio'),
                    'noindex' => __('Noindex', 'gopixel-seo-studio'),
                ),
            )
        );

        $document->add_control(
            'gopixel_robots_follow',
            array(
                'type'    => \\Elementor\\Controls_Manager::SELECT,
                'label'   => __('Robots Follow', 'gopixel-seo-studio'),
                'default' => (string) (get_post_meta($post_id, '_gopixel_robots_follow', true) ?: 'follow'),
                'options' => array(
                    'follow'   => __('Follow (Default)', 'gopixel-seo-studio'),
                    'nofollow' => __('Nofollow', 'gopixel-seo-studio'),
                ),
            )
        );

        $document->add_control(
            'gopixel_schema_type',
            array(
                'type'    => \\Elementor\\Controls_Manager::SELECT,
                'label'   => __('Schema Type', 'gopixel-seo-studio'),
                'default' => $schema,
                'options' => $type_opts,
            )
        );

        $document->add_control(
            'gopixel_schema_data',
            array(
                'type'        => \\Elementor\\Controls_Manager::TEXTAREA,
                'label'       => __('Custom Schema JSON-LD', 'gopixel-seo-studio'),
                'default'     => (string) get_post_meta($post_id, '_gopixel_schema_data', true),
                'placeholder' => '{ "@context": "https://schema.org", "@type": "Thing" }',
                'description' => __('Used only when Schema Type is Custom. Invalid JSON is discarded on save.', 'gopixel-seo-studio'),
                'rows'        => 6,
            )
        );

        $document->end_controls_section();
    }

    /**
     * Elementor keeps its own copy of the GoPixel SEO values in _elementor_page_settings and
     * sends that copy to the editor. It goes stale as soon as the values are edited in the
     * dashboard or the block editor, so the panel would show old values and re-publishing the
     * page would write them back over the newer meta. The shared post meta is the source of
     * truth, so swap the copy in the editor config for the meta values: the panel opens on the
     * current values and its Publish request writes those same values back, keeping the copy in
     * agreement instead of letting it drift.
     */
    public function filter_editor_localize_settings($client_env) {
        if (!is_array($client_env)) {
            return $client_env;
        }

        // Elementor ships the document config and its page settings as "initial_document".
        $key = isset($client_env['initial_document']) ? 'initial_document' : 'document';
        if (!isset($client_env[$key]) || !is_array($client_env[$key])) {
            return $client_env;
        }

        $document = $client_env[$key];
        $post_id  = isset($document['id']) ? (int) $document['id'] : 0;
        if (!$post_id || empty($document['settings']['settings']) || !is_array($document['settings']['settings'])) {
            return $client_env;
        }

        $client_env[$key]['settings']['settings'] = $this->sync_page_settings_with_meta(
            $document['settings']['settings'],
            $post_id
        );

        return $client_env;
    }

    /**
     * Returns the page settings with every GoPixel SEO value replaced by its post meta value.
     */
    private function sync_page_settings_with_meta(array $settings, $post_id) {
        $map = array(
            'gopixel_seo_title'       => '_gopixel_title',
            'gopixel_seo_description' => '_gopixel_description',
            'gopixel_focus_keyword'   => '_gopixel_focus_keyword',
            'gopixel_canonical_url'   => '_gopixel_canonical_url',
            'gopixel_robots_index'    => '_gopixel_robots_index',
            'gopixel_robots_follow'   => '_gopixel_robots_follow',
            'gopixel_schema_type'     => '_gopixel_schema_type',
            'gopixel_schema_data'     => '_gopixel_schema_data',
        );

        foreach ($map as $control => $meta_key) {
            $meta_value = (string) get_post_meta($post_id, $meta_key, true);

            // Nothing stored in the meta: drop the copy so the control default applies.
            if ('' === $meta_value) {
                unset($settings[$control]);
                continue;
            }

            $settings[$control] = $meta_value;
        }

        return $settings;
    }

    /**
     * Copy the GoPixel SEO controls into the shared post meta keys and refresh the score.
     */
    public function sync_document_meta($document, $data = array()) {
        if (!is_object($document) || !method_exists($document, 'get_main_id')) {
            return;
        }

        $post_id = (int) $document->get_main_id();
        if (!$post_id || !current_user_can('edit_post', $post_id)) {
            return;
        }

        $settings = (is_array($data) && !empty($data['settings'])) ? $data['settings'] : $document->get_settings();
        if (!is_array($settings)) {
            return;
        }

        $map = array(
            'gopixel_seo_title'       => '_gopixel_title',
            'gopixel_seo_description' => '_gopixel_description',
            'gopixel_focus_keyword'   => '_gopixel_focus_keyword',
            'gopixel_canonical_url'   => '_gopixel_canonical_url',
            'gopixel_robots_index'    => '_gopixel_robots_index',
            'gopixel_robots_follow'   => '_gopixel_robots_follow',
            'gopixel_schema_type'     => '_gopixel_schema_type',
        );

        foreach ($map as $control => $meta_key) {
            if (!array_key_exists($control, $settings)) {
                continue;
            }
            $raw = $settings[$control];
            if ('gopixel_seo_title' === $control || 'gopixel_seo_description' === $control) {
                $value = class_exists('GoPixel_SEO_Studio_Plugin') ? GoPixel_SEO_Studio_Plugin::sanitize_dynamic_meta($raw) : wp_kses_post($raw);
            } elseif ('gopixel_canonical_url' === $control) {
                $value = esc_url_raw($raw);
            } elseif ('gopixel_robots_index' === $control && class_exists('GoPixel_SEO_Studio_Plugin')) {
                $value = GoPixel_SEO_Studio_Plugin::sanitize_robots_index($raw);
            } elseif ('gopixel_robots_follow' === $control && class_exists('GoPixel_SEO_Studio_Plugin')) {
                $value = GoPixel_SEO_Studio_Plugin::sanitize_robots_follow($raw);
            } elseif ('gopixel_schema_type' === $control && class_exists('GoPixel_SEO_Studio_Plugin')) {
                $value = GoPixel_SEO_Studio_Plugin::sanitize_schema_type($raw);
            } else {
                $value = sanitize_text_field($raw);
            }
            update_post_meta($post_id, $meta_key, $value);
        }

        if (array_key_exists('gopixel_schema_data', $settings)) {
            $decoded = json_decode((string) $settings['gopixel_schema_data'], true);
            update_post_meta($post_id, '_gopixel_schema_data', (is_array($decoded) && !empty($decoded)) ? wp_json_encode($decoded) : '');
        }

        if (class_exists('GoPixel_Analyzer')) {
            $keyword = (string) get_post_meta($post_id, '_gopixel_focus_keyword', true);
            $post    = get_post($post_id);
            if ('' !== trim($keyword) && $post) {
                $title   = (string) get_post_meta($post_id, '_gopixel_title', true);
                $title   = ('' !== $title) ? $title : get_the_title($post_id);
                $desc    = (string) get_post_meta($post_id, '_gopixel_description', true);
                $content = apply_filters('gopixel_seo_analyze_content', $post->post_content, $post_id);
                $result  = GoPixel_Analyzer::analyze($content, $keyword, $title, $desc, $post->post_name);
                update_post_meta($post_id, '_gopixel_seo_score', absint($result['score']));
            }
        }
    }

    /**
     * Enqueue Elementor editor scripts and styles
     */
    public function enqueue_elementor_scripts() {
        wp_register_style(
            'gopixel-elementor-style',
            false,
            array(),
            GOPIXEL_SEO_VERSION
        );
        wp_enqueue_style('gopixel-elementor-style');
        wp_add_inline_style('gopixel-elementor-style', '
            #elementor-panel-header-title { font-weight: bold; }
            .gopixel-elementor-badge { background: #4f46e5; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; margin-left: 6px; }
        ');
    }
}
`;
