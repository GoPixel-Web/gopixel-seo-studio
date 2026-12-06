export const LOCAL_SEO_PHP = `<?php
/**
 * GoPixel SEO Studio - Local SEO & Knowledge Graph Module
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Local_Seo')) {

    class GoPixel_Local_Seo {

        private static $instance = null;

        public static function init() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        private function __construct() {
            add_action('wp_head', array($this, 'output_local_business_schema'), 2);
            add_shortcode('gopixel_local_seo', array($this, 'render_shortcode'));
            add_shortcode('gopixel_local_business', array($this, 'render_shortcode'));
        }

        /**
         * Get Local SEO options with fallbacks
         */
        public static function get_options() {
            $defaults = array(
                'business_type'    => 'LocalBusiness',
                'business_name'    => get_bloginfo('name'),
                'alternate_name'   => '',
                'url'              => home_url(),
                'logo'             => '',
                'image'            => '',
                'street_address'   => '',
                'locality'         => '',
                'region'           => '',
                'postal_code'      => '',
                'country'          => '',
                'latitude'         => '',
                'longitude'        => '',
                'telephone'        => '',
                'email'            => '',
                'price_range'      => '',
                'map_embed_url'    => '',
                'social_profiles'  => '',
                'opening_hours'    => array(),
            );

            $saved = get_option('gopixel_local_seo_options', array());
            return is_array($saved) ? wp_parse_args($saved, $defaults) : $defaults;
        }

        /**
         * Whether the current request is a page that actually represents the business:
         * the front page, or a singular view embedding one of the Local SEO shortcodes.
         */
        private static function is_local_business_view() {
            if (is_front_page()) {
                return true;
            }

            if (!is_singular()) {
                return false;
            }

            $post = get_queried_object();
            if (!$post || empty($post->post_content)) {
                return false;
            }

            return has_shortcode($post->post_content, 'gopixel_local_seo')
                || has_shortcode($post->post_content, 'gopixel_local_business');
        }

        /**
         * Output LocalBusiness Schema JSON-LD in wp_head
         */
        public function output_local_business_schema() {
            // LocalBusiness describes one business, not every URL on the site: only the
            // front page or a page that embeds the shortcode qualifies, and only when a
            // real postal address exists. Name/url-only markup is not valid LocalBusiness.
            if (!self::is_local_business_view()) {
                return;
            }

            $options = self::get_options();
            if (empty($options['business_name'])) {
                return;
            }

            if (empty($options['street_address']) && empty($options['locality'])) {
                return;
            }

            $schema = array(
                '@context'         => 'https://schema.org',
                '@type'            => !empty($options['business_type']) ? esc_attr($options['business_type']) : 'LocalBusiness',
                '@id'              => esc_url($options['url'] . '#localbusiness'),
                'name'             => esc_attr($options['business_name']),
                'url'              => esc_url($options['url']),
            );

            if (!empty($options['telephone'])) {
                $schema['telephone'] = esc_attr($options['telephone']);
            }

            if (!empty($options['email'])) {
                $schema['email'] = sanitize_email($options['email']);
            }

            if (!empty($options['price_range'])) {
                $schema['priceRange'] = esc_attr($options['price_range']);
            }

            if (!empty($options['alternate_name'])) {
                $schema['alternateName'] = esc_attr($options['alternate_name']);
            }

            if (!empty($options['logo'])) {
                $schema['logo'] = esc_url($options['logo']);
            }

            if (!empty($options['image'])) {
                $schema['image'] = esc_url($options['image']);
            }

            // PostalAddress - only the parts the site actually filled in
            $address = array('@type' => 'PostalAddress');
            $address_map = array(
                'streetAddress'   => 'street_address',
                'addressLocality' => 'locality',
                'addressRegion'   => 'region',
                'postalCode'      => 'postal_code',
                'addressCountry'  => 'country',
            );
            foreach ($address_map as $prop => $key) {
                if (!empty($options[$key])) {
                    $address[$prop] = esc_attr($options[$key]);
                }
            }
            if (count($address) > 1) {
                $schema['address'] = $address;
            }

            // GeoCoordinates
            if (!empty($options['latitude']) && !empty($options['longitude'])) {
                $schema['geo'] = array(
                    '@type'     => 'GeoCoordinates',
                    'latitude'  => floatval($options['latitude']),
                    'longitude' => floatval($options['longitude']),
                );
            }

            // OpeningHoursSpecification
            if (!empty($options['opening_hours']) && is_array($options['opening_hours'])) {
                $specList = array();
                foreach ($options['opening_hours'] as $hour) {
                    if (empty($hour['closed']) && !empty($hour['opens']) && !empty($hour['closes'])) {
                        $specList[] = array(
                            '@type'     => 'OpeningHoursSpecification',
                            'dayOfWeek' => esc_attr($hour['day']),
                            'opens'     => esc_attr($hour['opens']),
                            'closes'    => esc_attr($hour['closes']),
                        );
                    }
                }
                if (!empty($specList)) {
                    $schema['openingHoursSpecification'] = $specList;
                }
            }

            // Social sameAs
            if (!empty($options['social_profiles'])) {
                $rawProfiles = explode("\\n", str_replace("\\r", "", $options['social_profiles']));
                $sameAs = array();
                foreach ($rawProfiles as $p) {
                    $p = trim($p);
                    if (!empty($p)) {
                        $sameAs[] = esc_url_raw($p);
                    }
                }
                if (!empty($sameAs)) {
                    $schema['sameAs'] = $sameAs;
                }
            }

            echo "\\n<!-- GoPixel SEO Studio - LocalBusiness Schema -->\\n";
            echo '<script type="application/ld+json" class="gopixel-local-schema">' . "\\n";
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
            echo gopixel_json_ld_encode($schema);
            echo "\\n</script>\\n<!-- /GoPixel SEO Studio LocalBusiness Schema -->\\n\\n";
        }

        /**
         * Render [gopixel_local_seo] shortcode
         */
        public function render_shortcode($atts) {
            $atts = shortcode_atts(array(
                'show_map'   => 'true',
                'show_hours' => 'true',
                'layout'     => 'card',
                'title'      => '',
            ), $atts, 'gopixel_local_seo');

            $options = self::get_options();
            $card_title = !empty($atts['title']) ? $atts['title'] : $options['business_name'];

            ob_start();
            ?>
            <div class="gopixel-local-card" style="border:1px solid #e2e8f0;border-radius:12px;padding:24px;background:#ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.05);margin:24px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:16px;border-bottom:1px solid #f1f5f9;padding-bottom:16px;margin-bottom:16px;">
                    <div>
                        <h3 style="margin:0 0 4px 0;font-size:20px;font-weight:700;color:#0f172a;">
                            <?php echo esc_html($card_title); ?>
                        </h3>
                        <span style="display:inline-block;padding:2px 10px;border-radius:9999px;font-size:11px;font-weight:600;background:#e0e7ff;color:#4338ca;">
                            <?php echo esc_html($options['business_type']); ?>
                        </span>
                    </div>
                    <?php if (!empty($options['telephone'])) : ?>
                        <a href="tel:<?php echo esc_attr(preg_replace('/[^0-9+]/', '', $options['telephone'])); ?>" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:8px;background:#2563eb;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;">
                            📞 Call Now: <?php echo esc_html($options['telephone']); ?>
                        </a>
                    <?php endif; ?>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:20px;">
                    <!-- Address & Contact -->
                    <div style="font-size:14px;line-height:1.6;">
                        <strong style="display:block;margin-bottom:6px;color:#0f172a;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Location &amp; Address:</strong>
                        <p style="margin:0 0 12px 0;color:#475569;">
                            📍 <?php echo esc_html($options['street_address']); ?><br/>
                            <?php echo esc_html($options['locality']); ?>, <?php echo esc_html($options['region']); ?> - <?php echo esc_html($options['postal_code']); ?><br/>
                            <?php echo esc_html($options['country']); ?>
                        </p>
                        
                        <?php if (!empty($options['email'])) : ?>
                            <p style="margin:0 0 8px 0;">
                                ✉️ <strong>Email:</strong> <a href="mailto:<?php echo esc_attr($options['email']); ?>" style="color:#2563eb;text-decoration:none;"><?php echo esc_html($options['email']); ?></a>
                            </p>
                        <?php endif; ?>

                        <?php if (!empty($options['url'])) : ?>
                            <p style="margin:0;">
                                🌐 <strong>Website:</strong> <a href="<?php echo esc_url($options['url']); ?>" target="_blank" rel="noopener" style="color:#2563eb;text-decoration:none;"><?php echo esc_html($options['url']); ?></a>
                            </p>
                        <?php endif; ?>
                    </div>

                    <!-- Hours -->
                    <?php if ($atts['show_hours'] === 'true' && !empty($options['opening_hours'])) : ?>
                        <div style="font-size:13px;">
                            <strong style="display:block;margin-bottom:6px;color:#0f172a;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Operating Hours:</strong>
                            <table style="width:100%;border-collapse:collapse;">
                                <?php foreach ($options['opening_hours'] as $hour) : ?>
                                    <tr style="border-bottom:1px solid #f8fafc;">
                                        <td style="padding:4px 0;color:#334155;font-weight:500;"><?php echo esc_html($hour['day']); ?></td>
                                        <td style="padding:4px 0;text-align:right;color:#64748b;">
                                            <?php if (!empty($hour['closed'])) : ?>
                                                <span style="color:#ef4444;font-weight:600;">Closed</span>
                                            <?php else : ?>
                                                <?php echo esc_html($hour['opens']); ?> - <?php echo esc_html($hour['closes']); ?>
                                            <?php endif; ?>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Google Map Embed -->
                <?php if ($atts['show_map'] === 'true') : ?>
                    <div style="margin-top:20px;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0;line-height:0;">
                        <?php
                        $map_src = !empty($options['map_embed_url'])
                            ? $options['map_embed_url']
                            : 'https://maps.google.com/maps?q=' . rawurlencode($options['street_address'] . ' ' . $options['locality'] . ' ' . $options['country']) . '&t=&z=14&ie=UTF8&iwloc=&output=embed';
                        ?>
                        <iframe
                            src="<?php echo esc_url($map_src); ?>"
                            width="100%"
                            height="240"
                            style="border:0;"
                            allowfullscreen=""
                            loading="lazy"
                            referrerpolicy="no-referrer-when-downgrade"
                            title="<?php echo esc_attr($card_title); ?> Location Map"
                        ></iframe>
                    </div>
                <?php endif; ?>
            </div>
            <?php
            return ob_get_clean();
        }
    }
}
`;
