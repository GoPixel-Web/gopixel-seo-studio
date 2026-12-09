export const TOC_PHP = `<?php
/**
 * GoPixel SEO Studio - Table of Contents (TOC) Module
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_TOC')) {

    class GoPixel_TOC {

        private static $instance = null;
        private $headings = array();

        public static function init() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        private function __construct() {
            // Filter content to inject IDs into headings & process auto-insert
            add_filter('the_content', array($this, 'filter_content_headings'), 10);

            // Shortcodes
            add_shortcode('gopixel_toc', array($this, 'render_shortcode'));
        }

        /**
         * Get TOC configuration options
         */
        public static function get_options() {
            $defaults = array(
                'enabled'      => true,
                'title'        => 'Table of Contents',
                'depth'        => 3,
                'collapsible'  => true,
                'auto_insert'  => false,
            );
            $saved = get_option('gopixel_toc_options', array());
            return is_array($saved) ? wp_parse_args($saved, $defaults) : $defaults;
        }

        /**
         * Parses content, adds ID anchors to headings, and stores headings for TOC
         */
        public function filter_content_headings($content) {
            if (!is_singular() || !in_the_loop() || !is_main_query()) {
                return $content;
            }

            $options = self::get_options();
            if (empty($options['enabled'])) {
                return $content;
            }

            $this->headings = array();
            $used_ids   = array();
            $max_depth  = intval($options['depth']);
            if ($max_depth < 2) $max_depth = 3;

            // Pattern for H2, H3, H4. The 's' flag lets a heading text that
            // spans more than one line match.
            $pattern = '~<h([2-4])(.*?)>(.*?)</h[2-4]>~is';

            $content = preg_replace_callback($pattern, function($matches) use ($max_depth, &$used_ids) {
                $level = intval($matches[1]);
                $attrs = $matches[2];
                $title_html = $matches[3];
                $clean_title = wp_strip_all_tags($title_html);

                if ($level > $max_depth || empty(trim($clean_title))) {
                    return $matches[0];
                }

                // Check if ID attribute already exists
                $has_id = false;
                $id     = '';
                if (preg_match('~id=["\\\'](.*?)["\\\']~i', $attrs, $id_match)) {
                    $id     = sanitize_title($id_match[1]);
                    $has_id = ('' !== $id);
                }

                if (empty($id)) {
                    $id = sanitize_title($clean_title);
                    if (empty($id)) {
                        $id = 'section-' . count($this->headings);
                    }
                }

                // Two headings with the same text must not share an anchor, or
                // every link jumps to the first one. Existing IDs are kept as
                // they are; only a generated ID is made unique and injected.
                if ($has_id) {
                    $used_ids[$id] = true;
                } else {
                    $id = self::unique_heading_id($id, $used_ids);
                    $attrs .= ' id="' . esc_attr($id) . '"';
                }

                $this->headings[] = array(
                    'level' => $level,
                    'title' => $clean_title,
                    'id'    => $id,
                );

                return '<h' . $level . $attrs . '>' . $title_html . '</h' . $level . '>';
            }, $content);

            // Auto-insert TOC before first H2 if enabled and no manual shortcode was used
            if (!empty($options['auto_insert']) && !has_shortcode($content, 'gopixel_toc') && !has_shortcode($content, 'toc')) {
                if (count($this->headings) >= 2) {
                    $toc_html = $this->render_shortcode(array());
                    $first_h2_pos = stripos($content, '<h2');
                    if ($first_h2_pos !== false) {
                        $content = substr_replace($content, $toc_html . "\\n\\n", $first_h2_pos, 0);
                    }
                }
            }

            return $content;
        }

        /**
         * Render [gopixel_toc] Shortcode
         */
        public function render_shortcode($atts) {
            $options = self::get_options();
            $atts = shortcode_atts(array(
                'title'       => !empty($options['title']) ? $options['title'] : 'Table of Contents',
                'depth'       => !empty($options['depth']) ? $options['depth'] : 3,
                'collapsible' => !empty($options['collapsible']) ? 'true' : 'false',
                'ordered'     => 'false',
                'class'       => '',
            ), $atts, 'gopixel_toc');

            // If headings haven't been extracted yet (e.g. shortcode processed first), extract from post_content
            if (empty($this->headings)) {
                global $post;
                if ($post && !empty($post->post_content)) {
                    $this->extract_headings_from_raw($post->post_content, intval($atts['depth']));
                }
            }

            if (empty($this->headings)) {
                return ''; // No headings found
            }

            $is_ordered  = ($atts['ordered'] === 'true');
            // The attribute may be "true", "false", "0" or "off".
            $is_collapsible = !in_array(strtolower((string) $atts['collapsible']), array('false', 'no', '0', 'off'), true);
            $list_tag = $is_ordered ? 'ol' : 'ul';
            $unique_id = 'gopixel-toc-' . wp_rand(100, 999);

            ob_start();
            ?>
            <nav class="gopixel-toc-container <?php echo esc_attr($atts['class']); ?>" id="<?php echo esc_attr($unique_id); ?>" aria-label="<?php echo esc_attr($atts['title']); ?>" style="margin:24px 0;padding:20px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span style="font-size:16px;">📑</span>
                        <strong style="font-size:15px;color:#0f172a;letter-spacing:-0.2px;"><?php echo esc_html($atts['title']); ?></strong>
                    </div>
                    <?php if ($is_collapsible) : ?>
                        <button type="button" onclick="gopixelToggleToc('<?php echo esc_js($unique_id); ?>')" style="background:transparent;border:1px solid #cbd5e1;padding:4px 10px;border-radius:6px;font-size:12px;cursor:pointer;color:#475569;font-weight:600;" aria-expanded="true">
                            <span class="gopixel-toc-toggle-text">Hide</span>
                        </button>
                    <?php endif; ?>
                </div>

                <<?php echo esc_html($list_tag); ?> class="gopixel-toc-list" style="margin:0;padding-left:<?php echo $is_ordered ? '20px' : '0'; ?>;list-style:<?php echo $is_ordered ? 'decimal' : 'none'; ?>;font-size:14px;line-height:1.7;">
                    <?php
                    $base_level = $this->headings[0]['level'];
                    foreach ($this->headings as $h) :
                        $indent = max(0, ($h['level'] - $base_level) * 18);
                    ?>
                        <li style="margin-left:<?php echo esc_attr($indent); ?>px;margin-bottom:4px;list-style-type:<?php echo ($h['level'] > 2) ? 'circle' : ($is_ordered ? 'decimal' : 'none'); ?>;">
                            <a href="#<?php echo esc_attr($h['id']); ?>" style="color:#2563eb;text-decoration:none;font-weight:<?php echo ($h['level'] === 2) ? '600' : '400'; ?>;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">
                                <?php echo esc_html($h['title']); ?>
                            </a>
                        </li>
                    <?php endforeach; ?>
                </<?php echo esc_html($list_tag); ?>>

                <script>
                function gopixelToggleToc(id) {
                    var container = document.getElementById(id);
                    if (!container) return;
                    var list = container.querySelector('.gopixel-toc-list');
                    var btn = container.querySelector('.gopixel-toc-toggle-text');
                    if (!list) return;
                    if (list.style.display === 'none') {
                        list.style.display = '';
                        if (btn) btn.textContent = 'Hide';
                    } else {
                        list.style.display = 'none';
                        if (btn) btn.textContent = 'Show';
                    }
                }
                </script>
            </nav>
            <?php
            return ob_get_clean();
        }

        /**
         * Returns an ID that no earlier heading on this page has used.
         */
        private static function unique_heading_id($id, &$used) {
            $base      = ('' !== (string) $id) ? (string) $id : 'section';
            $candidate = $base;
            $i         = 2;
            while (isset($used[$candidate])) {
                $candidate = $base . '-' . $i;
                $i++;
            }
            $used[$candidate] = true;
            return $candidate;
        }

        private function extract_headings_from_raw($content, $max_depth) {
            $this->headings = array();
            $used_ids = array();
            $pattern  = '~<h([2-4])(.*?)>(.*?)</h[2-4]>~is';
            if (preg_match_all($pattern, $content, $matches, PREG_SET_ORDER)) {
                foreach ($matches as $m) {
                    $level = intval($m[1]);
                    if ($level <= $max_depth) {
                        $clean = wp_strip_all_tags($m[3]);
                        if (!empty(trim($clean))) {
                            // Use the ID the filter already put on the heading.
                            $id = '';
                            if (preg_match('~id=["\\\'](.*?)["\\\']~i', $m[2], $id_match)) {
                                $id = sanitize_title($id_match[1]);
                            }
                            if (empty($id)) {
                                $id = sanitize_title($clean);
                            }
                            $id = self::unique_heading_id($id, $used_ids);
                            $this->headings[] = array(
                                'level' => $level,
                                'title' => $clean,
                                'id'    => $id,
                            );
                        }
                    }
                }
            }
        }
    }
}
`;
