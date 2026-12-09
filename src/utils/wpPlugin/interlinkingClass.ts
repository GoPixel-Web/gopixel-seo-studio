export const INTERLINKING_PHP = `<?php
/**
 * GoPixel SEO Studio - Smart Interlinking Engine Module
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Interlinking')) {

    class GoPixel_Interlinking {

        private static $instance = null;

        public static function init() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        private function __construct() {
            add_filter('the_content', array($this, 'auto_interlink_keywords'), 15);
            add_shortcode('gopixel_related_links', array($this, 'render_related_links'));
            add_shortcode('gopixel_interlink', array($this, 'render_related_links'));
        }

        /**
         * Get interlinking rules and options
         */
        public static function get_options() {
            $defaults = array(
                'enabled'               => true,
                'max_total_links'       => 5,
                'link_once_per_keyword' => true,
                // No rules until the site owner configures their own keywords and targets.
                'rules'                 => array(),
            );
            $saved = get_option('gopixel_interlinking_options', array());
            return is_array($saved) ? wp_parse_args($saved, $defaults) : $defaults;
        }

        /**
         * Automatically converts configured keywords into internal links in post content
         */
        public function auto_interlink_keywords($content) {
            if (!is_singular('post') || !in_the_loop() || !is_main_query()) {
                return $content;
            }

            $options = self::get_options();
            if (empty($options['enabled']) || empty($options['rules']) || !is_array($options['rules'])) {
                return $content;
            }

            $max_total = intval($options['max_total_links']);
            if ($max_total <= 0) $max_total = 5;
            $links_added = 0;

            // Split content into HTML tags and text nodes to avoid linking inside existing <a>, <h*>, etc.
            // We use a safe tokenization regex:
            $parts = preg_split('~(</?[a-zA-Z][^>]*>)~', $content, -1, PREG_SPLIT_DELIM_CAPTURE);
            if (!is_array($parts)) {
                return $content;
            }

            $inside_link = false;
            $inside_heading = false;
            $inside_code = false;
            $linked_keywords = array();

            foreach ($parts as &$part) {
                if (empty($part)) continue;

                // Check tags
                if (preg_match('~^<a\b~i', $part)) {
                    $inside_link = true;
                    continue;
                } else if (preg_match('~^</a>~i', $part)) {
                    $inside_link = false;
                    continue;
                } else if (preg_match('~^<h[1-6]\b~i', $part)) {
                    $inside_heading = true;
                    continue;
                } else if (preg_match('~^</h[1-6]>~i', $part)) {
                    $inside_heading = false;
                    continue;
                } else if (preg_match('~^<(?:code|pre|script|style)\b~i', $part)) {
                    $inside_code = true;
                    continue;
                } else if (preg_match('~^</(?:code|pre|script|style)>~i', $part)) {
                    $inside_code = false;
                    continue;
                } else if ($part[0] === '<' && substr($part, -1) === '>') {
                    // Other HTML tag, do not modify
                    continue;
                }

                // If inside non-linkable section, skip
                if ($inside_link || $inside_heading || $inside_code) {
                    continue;
                }

                // Check rules
                foreach ($options['rules'] as $rule) {
                    if ($links_added >= $max_total) break 2;

                    $kw = trim($rule['keyword']);
                    $target_url = trim($rule['target_url']);
                    if (empty($kw) || empty($target_url)) continue;

                    if (!empty($options['link_once_per_keyword']) && in_array(strtolower($kw), $linked_keywords)) {
                        continue;
                    }

                    $escaped_kw = preg_quote($kw, '~');
                    $pattern = '~\\b(' . $escaped_kw . ')\\b~i';

                    if (preg_match($pattern, $part)) {
                        // One rel attribute only. A second one is ignored by the
                        // browser, so "new tab" plus "nofollow" would drop nofollow.
                        $attrs = '';
                        $rel   = array();
                        if (!empty($rule['new_tab'])) {
                            $attrs .= ' target="_blank"';
                            $rel[]  = 'noopener';
                        }
                        if (!empty($rule['nofollow'])) {
                            $rel[] = 'nofollow';
                        }
                        if (!empty($rel)) {
                            $attrs .= ' rel="' . esc_attr(implode(' ', $rel)) . '"';
                        }

                        $replacement = '<a href="' . esc_url($target_url) . '"' . $attrs . ' class="gopixel-auto-link">$1</a>';
                        $limit = (!empty($options['link_once_per_keyword'])) ? 1 : ($max_total - $links_added);

                        $new_part = preg_replace($pattern, $replacement, $part, $limit, $count);
                        if ($count > 0) {
                            $part = $new_part;
                            $links_added += $count;
                            $linked_keywords[] = strtolower($kw);
                        }
                    }
                }
            }

            return implode('', $parts);
        }

        /**
         * Render [gopixel_related_links] shortcode
         */
        public function render_related_links($atts) {
            $atts = shortcode_atts(array(
                'title' => 'Recommended Internal Resources',
                'count' => 3,
                'class' => '',
            ), $atts, 'gopixel_related_links');

            $count = intval($atts['count']);
            if ($count <= 0) $count = 3;

            // Query recent related posts
            $args = array(
                'post_type'      => 'post',
                'post_status'    => 'publish',
                'posts_per_page' => $count,
                'orderby'        => 'date',
                'order'          => 'DESC',
            );

            if (is_singular()) {
                global $post;
                if ($post) {
                    // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in -- a single post exclusion so the current post is not suggested as its own related link.
                    $args['post__not_in'] = array($post->ID);
                    $cats = wp_get_post_categories($post->ID);
                    if (!empty($cats)) {
                        $args['category__in'] = $cats;
                    }
                }
            }

            $query = new WP_Query($args);
            if (!$query->have_posts()) {
                return '';
            }

            ob_start();
            ?>
            <div class="gopixel-related-links-box <?php echo esc_attr($atts['class']); ?>" style="margin:28px 0;padding:20px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;">
                    <span style="font-size:16px;">💡</span>
                    <strong style="font-size:15px;color:#0f172a;letter-spacing:-0.2px;">
                        <?php echo esc_html($atts['title']); ?>
                    </strong>
                </div>
                <ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;">
                    <?php while ($query->have_posts()) : $query->the_post(); ?>
                        <li style="display:flex;align-items:center;gap:8px;">
                            <span style="color:#4f46e5;font-size:14px;">→</span>
                            <a href="<?php the_permalink(); ?>" style="color:#2563eb;text-decoration:none;font-weight:600;font-size:14px;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">
                                <?php the_title(); ?>
                            </a>
                        </li>
                    <?php endwhile; wp_reset_postdata(); ?>
                </ul>
            </div>
            <?php
            return ob_get_clean();
        }
    }
}
`;
