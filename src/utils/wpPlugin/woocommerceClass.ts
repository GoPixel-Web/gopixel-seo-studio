export const WOOCOMMERCE_PHP = `<?php
/**
 * GoPixel SEO Studio - WooCommerce SEO & Product Schema
 *
 * Optimizes WooCommerce store pages for search engines:
 * - Injects Google-compliant Product Schema JSON-LD (price, currency, stock, brand, reviews)
 * - Outputs OpenGraph product meta tags for rich social sharing
 * - Option to strip /product-category/ base from URLs for clean permalinks
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel
 * @link    https://gopixel.in
 */

if (!defined('ABSPATH')) {
    exit;
}

class GoPixel_WooCommerce {

    private static $instance = null;

    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function __construct() {
        $opts = self::get_options();

        // Output Product Schema on single product pages
        if (!empty($opts['enable_product_schema'])) {
            add_action('wp_head', array($this, 'output_product_schema'), 20);
        }
        add_action('wp_head', array($this, 'output_product_og_meta'), 15);
        add_filter('gopixel_seo_force_noindex', array($this, 'force_noindex'));
    }

    public static function get_options() {
        return wp_parse_args(
            get_option('gopixel_woocommerce_options', array()),
            array(
                'enable_product_schema' => true,
                'brand_name'            => get_bloginfo('name'),
                'noindex_out_of_stock'  => false,
            )
        );
    }

    /**
     * Noindexes products that can no longer be bought, through the frontend's
     * single robots tag.
     */
    public function force_noindex($force) {
        if ($force) {
            return $force;
        }

        $opts = self::get_options();
        if (empty($opts['noindex_out_of_stock'])) {
            return $force;
        }

        if (!function_exists('is_product') || !is_product() || !function_exists('wc_get_product')) {
            return $force;
        }

        $product = wc_get_product(get_the_ID());
        if ($product && !$product->is_in_stock()) {
            return true;
        }

        return $force;
    }

    /**
     * Outputs Schema.org Product JSON-LD for WooCommerce
     */
    public function output_product_schema() {
        if (!function_exists('is_product') || !is_product()) {
            return;
        }

        global $post;
        $product = function_exists('wc_get_product') ? wc_get_product($post->ID) : null;
        if (!$product) {
            return;
        }

        $schema = array(
            '@context'    => 'https://schema.org',
            '@type'       => 'Product',
            'name'        => get_the_title($post->ID),
            'description' => wp_strip_all_tags(get_the_excerpt($post->ID)),
            'url'         => get_permalink($post->ID),
        );

        // Only the SKU the store actually stores
        $sku = $product->get_sku();
        if (!empty($sku)) {
            $schema['sku'] = $sku;
        }

        // Product image
        $image_id  = $product->get_image_id();
        $image_url = wp_get_attachment_image_url($image_id, 'full');
        if ($image_url) {
            $schema['image'] = $image_url;
        }

        // Brand configured on the WooCommerce settings screen
        $woo_opts = self::get_options();
        if (!empty($woo_opts['brand_name'])) {
            $schema['brand'] = array(
                '@type' => 'Brand',
                'name'  => $woo_opts['brand_name'],
            );
        }

        // Offers
        $schema['offers'] = array(
            '@type'         => 'Offer',
            'price'         => $product->get_price(),
            'priceCurrency' => function_exists('get_woocommerce_currency') ? get_woocommerce_currency() : 'USD',
            'availability'  => $product->is_in_stock() ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            'url'           => get_permalink($post->ID),
        );

        // Reviews / Ratings
        if ($product->get_rating_count() > 0) {
            $schema['aggregateRating'] = array(
                '@type'       => 'AggregateRating',
                'ratingValue' => $product->get_average_rating(),
                'reviewCount' => $product->get_review_count(),
            );
        }

        echo "\\n<!-- GoPixel SEO Studio WooCommerce Product Schema -->\\n";
        echo '<script type="application/ld+json">' . "\\n";
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
        echo gopixel_json_ld_encode($schema) . "\\n";
        echo '</script>' . "\\n";
    }

    /**
     * Outputs Product OpenGraph tags
     */
    public function output_product_og_meta() {
        if (!function_exists('is_product') || !is_product()) {
            return;
        }

        global $post;
        $product = function_exists('wc_get_product') ? wc_get_product($post->ID) : null;
        if (!$product) return;

        $price    = $product->get_price();
        $currency = function_exists('get_woocommerce_currency') ? get_woocommerce_currency() : 'USD';

        if ($price) {
            echo '<meta property="product:price:amount" content="' . esc_attr($price) . '" />' . "\\n";
            echo '<meta property="product:price:currency" content="' . esc_attr($currency) . '" />' . "\\n";
            echo '<meta property="product:availability" content="' . ($product->is_in_stock() ? 'instock' : 'outofstock') . '" />' . "\\n";
        }
    }
}
`;
