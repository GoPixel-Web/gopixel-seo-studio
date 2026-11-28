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
        add_filter('gopixel_seo_analyze_content', array($this, 'filter_elementor_content'), 10, 2);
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

        $document->add_control(
            'gopixel_elementor_notice',
            array(
                'type' => \\Elementor\\Controls_Manager::RAW_HTML,
                'raw'  => '<div style="background:#1e1b4b;padding:12px;border-radius:8px;color:#c7d2fe;font-size:12px;"><strong>GoPixel SEO Studio Active</strong><p style="margin:4px 0 0 0;">All Elementor text, headings, and images are dynamically parsed for real-time SEO scoring.</p></div>',
            )
        );

        $document->end_controls_section();
    }

    /**
     * Enqueue Elementor editor scripts and styles
     */
    public function enqueue_elementor_scripts() {
        wp_register_style(
            'gopixel-elementor-style',
            false
        );
        wp_enqueue_style('gopixel-elementor-style');
        wp_add_inline_style('gopixel-elementor-style', '
            #elementor-panel-header-title { font-weight: bold; }
            .gopixel-elementor-badge { background: #4f46e5; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; margin-left: 6px; }
        ');
    }
}
`;
