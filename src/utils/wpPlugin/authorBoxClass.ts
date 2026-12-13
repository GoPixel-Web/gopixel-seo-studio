export const AUTHOR_BOX_PHP = `<?php
/**
 * GoPixel SEO Studio - Author Box & E-E-A-T Profile Module
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Author_Box')) {

    class GoPixel_Author_Box {

        private static $instance = null;

        public static function init() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        private function __construct() {
            add_filter('the_content', array($this, 'maybe_auto_append_author_box'), 20);
            add_shortcode('gopixel_author_box', array($this, 'render_shortcode'));
        }

        /**
         * Get Author Box options with fallbacks
         */
        public static function get_options() {
            $defaults = array(
                'enabled'          => true,
                'author_name'      => '',
                'author_title'     => '',
                'bio'              => '',
                'avatar_url'       => '',
                'website'          => '',
                'twitter'          => '',
                'linkedin'         => '',
                'github'           => '',
                'auto_append'      => true,
                'enable_schema'    => true,
            );
            $saved = get_option('gopixel_author_box_options', array());
            return is_array($saved) ? wp_parse_args($saved, $defaults) : $defaults;
        }

        /**
         * Auto-append Author Box to single posts if enabled
         */
        public function maybe_auto_append_author_box($content) {
            if (!is_singular('post') || !in_the_loop() || !is_main_query()) {
                return $content;
            }

            $options = self::get_options();
            if (empty($options['enabled']) || empty($options['auto_append'])) {
                return $content;
            }

            // Don't double append if shortcode already inside content
            if (has_shortcode($content, 'gopixel_author_box') || has_shortcode($content, 'author_box')) {
                return $content;
            }

            return $content . "\\n\\n" . $this->render_shortcode(array());
        }

        /**
         * Render [gopixel_author_box] Shortcode
         */
        public function render_shortcode($atts) {
            $options = self::get_options();
            $atts = shortcode_atts(array(
                'name'        => !empty($options['author_name']) ? $options['author_name'] : '',
                'title'       => !empty($options['author_title']) ? $options['author_title'] : '',
                'bio'         => !empty($options['bio']) ? $options['bio'] : '',
                'avatar'      => '',
                'website'     => !empty($options['website']) ? $options['website'] : '',
                'show_social' => 'true',
            ), $atts, 'gopixel_author_box');

            // The post author, when the shortcode runs on a single entry.
            $author_id = 0;
            if (is_singular()) {
                global $post;
                if ($post) {
                    $author_id = (int) $post->post_author;
                }
            }

            // Fallback to post author if not specified
            if (empty($atts['name']) && $author_id) {
                $atts['name'] = get_the_author_meta('display_name', $author_id);
                if (empty($atts['bio'])) {
                    $atts['bio'] = get_the_author_meta('description', $author_id);
                }
            }

            // Nothing to render until the site supplies an author name.
            if ('' === trim((string) $atts['name'])) {
                return '';
            }

            // Image order: the shortcode attribute, then the image of this
            // author (a per-user image answers first), then the site-wide
            // Avatar URL setting, then Gravatar.
            $image = !empty($atts['avatar']) ? (string) $atts['avatar'] : '';

            if ('' === $image) {
                /**
                 * Filters the author image that the author box shows for the
                 * post author. It runs before the site-wide Avatar URL
                 * setting, so a per-user image wins over that setting.
                 *
                 * @param string $image     Image URL. Default empty.
                 * @param int    $author_id Post author user ID, or 0 off a single entry.
                 */
                $image = (string) apply_filters('gopixel_author_box_user_avatar', '', $author_id);
            }

            if ('' === $image && !empty($options['avatar_url'])) {
                $image = (string) $options['avatar_url'];
            }

            $avatar_html = '';
            if ('' !== $image) {
                $avatar_html = '<img src="' . esc_url($image) . '" alt="' . esc_attr($atts['name']) . '" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid #e2e8f0;" />';
            } else if ($author_id) {
                $avatar_html = get_avatar($author_id, 80, '', esc_attr($atts['name']), array(
                    'extra_attr' => 'style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid #e2e8f0;"'
                ));
            }

            ob_start();
            ?>
            <div class="gopixel-author-box" style="margin:32px 0;padding:24px;border:1px solid #e2e8f0;border-radius:14px;background:#ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.04);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
                <div style="display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap;">
                    <div style="flex-shrink:0;">
                        <?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_avatar() returns escaped img markup. ?>
                        <?php echo wp_kses_post($avatar_html); ?>
                    </div>
                    <div style="flex:1;min-width:240px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:4px;">
                            <div>
                                <h4 style="margin:0;font-size:18px;font-weight:700;color:#0f172a;">
                                    <?php echo esc_html($atts['name']); ?>
                                </h4>
                                <?php if (!empty($atts['title'])) : ?>
                                    <span style="display:inline-block;margin-top:2px;font-size:12px;font-weight:600;color:#4f46e5;">
                                        <?php echo esc_html($atts['title']); ?>
                                    </span>
                                <?php endif; ?>
                            </div>
                        </div>

                        <?php if (!empty($atts['bio'])) : ?>
                            <p style="margin:10px 0 14px 0;font-size:13px;line-height:1.6;color:#475569;">
                                <?php echo esc_html($atts['bio']); ?>
                            </p>
                        <?php endif; ?>

                        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:12px;font-size:12px;">
                            <?php if (!empty($atts['website'])) : ?>
                                <a href="<?php echo esc_url($atts['website']); ?>" target="_blank" rel="noopener" style="color:#2563eb;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:4px;">
                                    🔗 Website
                                </a>
                            <?php endif; ?>
                            <?php if ($atts['show_social'] === 'true') : ?>
                                <?php if (!empty($options['twitter'])) : ?>
                                    <a href="<?php echo esc_url($options['twitter']); ?>" target="_blank" rel="noopener" style="color:#0284c7;text-decoration:none;font-weight:500;">
                                        Twitter / X
                                    </a>
                                <?php endif; ?>
                                <?php if (!empty($options['linkedin'])) : ?>
                                    <a href="<?php echo esc_url($options['linkedin']); ?>" target="_blank" rel="noopener" style="color:#0a66c2;text-decoration:none;font-weight:500;">
                                        LinkedIn
                                    </a>
                                <?php endif; ?>
                                <?php if (!empty($options['github'])) : ?>
                                    <a href="<?php echo esc_url($options['github']); ?>" target="_blank" rel="noopener" style="color:#334155;text-decoration:none;font-weight:500;">
                                        GitHub
                                    </a>
                                <?php endif; ?>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>

                <?php if (!empty($options['enable_schema'])) : ?>
                    <!-- Person Schema for Author Box -->
                    <script type="application/ld+json">
                    <?php
                    $person_schema = array(
                        '@context'    => 'https://schema.org',
                        '@type'       => 'Person',
                        'name'        => $atts['name'],
                        'jobTitle'    => $atts['title'],
                        'url'         => $atts['website'],
                        'description' => $atts['bio'],
                    );
                    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
                    echo gopixel_json_ld_encode($person_schema, false);
                    ?>
                    </script>
                <?php endif; ?>
            </div>
            <?php
            return ob_get_clean();
        }
    }
}
`;
