export const SCHEMA_PHP = `<?php
/**
 * GoPixel SEO Studio - Complete Schema.org JSON-LD Structured Data Engine (30+ Types)
 *
 * Outputs clean @graph JSON-LD covering Editorial, Commerce, Knowledge & Q&A,
 * Local & Identity, Media & Publishing, and Events & Verticals Schema types.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Schema')) {

    class GoPixel_Schema {

        public static function init() {
            add_action('wp_head', array(__CLASS__, 'output_schema'), 2);
        }

        public static function get_supported_types() {
            return array(
                'Article',
                'BlogPosting',
                'NewsArticle',
                'TechArticle',
                'Report',
                'ScholarlyArticle',
                'Product',
                'ProductGroup',
                'Service',
                'Offer',
                'SoftwareApplication',
                'FAQPage',
                'HowTo',
                'QAPage',
                'FactCheck',
                'DiscussionForumPosting',
                'ItemList',
                'LocalBusiness',
                'Organization',
                'Restaurant',
                'Store',
                'Hotel',
                'Person',
                'ProfilePage',
                'VideoObject',
                'AudioObject',
                'ImageObject',
                'PodcastSeries',
                'PodcastEpisode',
                'Book',
                'Movie',
                'MusicAlbum',
                'CreativeWorkSeries',
                'Event',
                'Festival',
                'SportsEvent',
                'MusicEvent',
                'TouristAttraction',
                'Course',
                'JobPosting',
                'Recipe',
                'Dataset',
                'Review',
                'MedicalWebPage',
                'RealEstateListing',
                'Vehicle',
                'SpecialAnnouncement',
                'EducationalOrganization',
                'Custom',
            );
        }

        public static function output_schema() {
            if (!is_singular()) {
                return;
            }

            global $post;
            if (!$post) {
                return;
            }

            $stored_type = get_post_meta($post->ID, '_gopixel_schema_type', true);
            $schema_type = $stored_type;
            if (empty($schema_type)) {
                $options = get_option('gopixel_seo_options', array());
                $schema_type = (is_array($options) && !empty($options['default_schema_type'])) ? $options['default_schema_type'] : 'Article';
            }

            // Custom raw schema JSON. Applied when the post opts into the Custom
            // type, or when it still has raw JSON and no explicit type (legacy).
            $custom_json = get_post_meta($post->ID, '_gopixel_schema_data', true);
            $custom_requested = ('Custom' === $schema_type) || ('' === $stored_type && !empty($custom_json));
            if ($custom_requested && !empty($custom_json)) {
                $decoded = json_decode($custom_json, true);
                if (is_array($decoded) && !empty($decoded)) {
                    if (isset($decoded['@graph']) && !isset($decoded['@context'])) {
                        $decoded['@context'] = 'https://schema.org';
                    }
                    echo "\\n<!-- GoPixel SEO Studio Custom Schema JSON-LD -->\\n";
                    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
                    echo '<script type="application/ld+json">' . gopixel_json_ld_encode($decoded) . '</script>' . "\\n";
                    return;
                }
            }
            if ('Custom' === $schema_type) {
                // Empty or invalid raw JSON: fall back to the default Article entity.
                $schema_type = 'Article';
            }

            $schema_graph = array();

            // 1. WebSite Schema with SearchAction
            $schema_graph[] = array(
                '@type'           => 'WebSite',
                '@id'             => home_url('/#website'),
                'url'             => home_url('/'),
                'name'            => get_bloginfo('name'),
                'potentialAction' => array(
                    '@type'       => 'SearchAction',
                    'target'      => home_url('/?s={search_term_string}'),
                    'query-input' => 'required name=search_term_string',
                ),
            );

            // 2. Organization Schema
            $schema_graph[] = array(
                '@type' => 'Organization',
                '@id'   => home_url('/#organization'),
                'name'  => get_bloginfo('name'),
                'url'   => home_url('/'),
            );

            // 3. BreadcrumbList Schema
            $schema_graph[] = array(
                '@type'           => 'BreadcrumbList',
                '@id'             => get_permalink($post->ID) . '#breadcrumb',
                'itemListElement' => array(
                    array(
                        '@type'    => 'ListItem',
                        'position' => 1,
                        'name'     => 'Home',
                        'item'     => home_url('/'),
                    ),
                    array(
                        '@type'    => 'ListItem',
                        'position' => 2,
                        'name'     => get_the_title($post->ID),
                        'item'     => get_permalink($post->ID),
                    ),
                ),
            );

            // 4. Primary Entity Schema (30+ Schema.org Types)
            // WooCommerce already publishes Product JSON-LD on product pages. An
            // Article entity for the same URL contradicts it, so only an explicitly
            // chosen non-article type is emitted there.
            $is_woo_product = ('product' === $post->post_type && function_exists('wc_get_product'));
            $article_types  = array('Article', 'BlogPosting', 'NewsArticle', 'TechArticle', 'Report', 'ScholarlyArticle');
            if (!$is_woo_product || !in_array($schema_type, $article_types, true)) {
                $main_schema = self::build_entity_schema($schema_type, $post);
                if (!empty($main_schema)) {
                    $schema_graph[] = $main_schema;
                }
            }

            $payload = array(
                '@context' => 'https://schema.org',
                '@graph'   => $schema_graph,
            );

            echo "\\n<!-- GoPixel SEO Studio Structured Data (JSON-LD) -->\\n";
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
            echo '<script type="application/ld+json">' . gopixel_json_ld_encode($payload) . '</script>' . "\\n";
        }

        /**
         * Valid WebPage entity for a type whose required fields the plugin does
         * not hold. It keeps the page in the graph without claiming facts.
         */
        private static function build_webpage_schema($type, $permalink, $title, $desc) {
            $page = array(
                '@type'       => 'WebPage',
                '@id'         => $permalink . '#webpage',
                'url'         => $permalink,
                'name'        => $title,
                'isPartOf'    => array('@id' => $permalink),
            );
            if ('' !== $desc) {
                $page['description'] = $desc;
            }
            // The selected type stays visible for the site owner.
            $page['additionalType'] = 'https://schema.org/' . $type;

            return $page;
        }

        private static function build_entity_schema($type, $post) {
            $permalink = get_permalink($post->ID);
            $title     = get_post_meta($post->ID, '_gopixel_title', true) ?: get_the_title($post->ID);
            $desc      = get_post_meta($post->ID, '_gopixel_description', true);
            // A password-protected post must not reach the JSON-LD through its text.
            if (empty($desc) && !post_password_required($post)) {
                $desc = wp_trim_words(wp_strip_all_tags(strip_shortcodes($post->post_content)), 30);
            }
            // SEO titles may be templates (%title% %sep% %sitename%). Keep the regex
            // only resolver in one place, then strip markup from the JSON-LD text.
            if (class_exists('GoPixel_Frontend')) {
                $title = GoPixel_Frontend::replace_vars($title, $post);
                $desc  = GoPixel_Frontend::replace_vars($desc, $post);
            }
            $title = wp_strip_all_tags($title);
            $desc  = wp_strip_all_tags($desc);
            $image_url = has_post_thumbnail($post->ID) ? get_the_post_thumbnail_url($post->ID, 'full') : '';
            $author    = get_the_author_meta('display_name', $post->post_author);
            $published = get_the_date('c', $post->ID);
            $modified  = get_the_modified_date('c', $post->ID);

            $base_author = array(
                '@type' => 'Person',
                'name'  => $author,
                'url'   => get_author_posts_url($post->post_author),
            );

            /**
             * Filter the author of every entity that carries one. The Pro Author
             * Profiles module adds the profile image, the job title and the
             * social links here, so the page keeps one Person node.
             */
            $base_author = apply_filters('gopixel_seo_schema_author', $base_author, $post);

            switch ($type) {
                case 'Product':
                    $product = array(
                        '@type'       => 'Product',
                        '@id'         => $permalink . '#product',
                        'name'        => $title,
                        'description' => $desc,
                        'image'       => $image_url ? array($image_url) : array(),
                        'brand'       => array('@type' => 'Brand', 'name' => get_bloginfo('name')),
                    );

                    $sku = get_post_meta($post->ID, '_sku', true);
                    if ('' !== trim((string) $sku)) {
                        $product['sku'] = $sku;
                    }

                    // Offer data is only published when the store actually holds it.
                    $price = get_post_meta($post->ID, '_price', true);
                    if ('' !== trim((string) $price)) {
                        $offer = array(
                            '@type' => 'Offer',
                            'price' => $price,
                            'url'   => $permalink,
                        );
                        if (function_exists('get_woocommerce_currency')) {
                            $offer['priceCurrency'] = get_woocommerce_currency();
                        }
                        $stock = get_post_meta($post->ID, '_stock_status', true);
                        if ('instock' === $stock || 'outofstock' === $stock) {
                            $offer['availability'] = ('outofstock' === $stock) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';
                        }
                        $product['offers'] = $offer;
                    }

                    return $product;

                case 'Service':
                    return array(
                        '@type'       => 'Service',
                        '@id'         => $permalink . '#service',
                        'name'        => $title,
                        'description' => $desc,
                        'provider'    => array('@id' => home_url('/#organization')),
                        'url'         => $permalink,
                    );

                case 'Offer':
                    return array(
                        '@type'       => 'Offer',
                        '@id'         => $permalink . '#offer',
                        'name'        => $title,
                        'description' => $desc,
                        'url'         => $permalink,
                    );

                case 'SoftwareApplication':
                    return array(
                        '@type'               => 'SoftwareApplication',
                        '@id'                 => $permalink . '#software',
                        'name'                => $title,
                        'description'         => $desc,
                        'applicationCategory' => 'BusinessApplication',
                        'operatingSystem'     => 'Web, WordPress',
                        'url'                 => $permalink,
                    );

                // These types have required fields the plugin cannot know: a FAQ
                // answer, a HowTo step, an event date and place, a job location, a
                // list item or a review rating. A bare shell is an invalid item in
                // Search Console, so the page is published as a valid WebPage.
                case 'FAQ':
                case 'FAQPage':
                case 'HowTo':
                case 'QAPage':
                case 'ItemList':
                    return self::build_webpage_schema($type, $permalink, $title, $desc);

                case 'FactCheck':
                    // A ClaimReview needs a reviewRating and a claim. Google rejects
                    // an item without them, so the page is published as a WebPage.
                    return self::build_webpage_schema($type, $permalink, $title, $desc);

                case 'DiscussionForumPosting':
                    return array(
                        '@type'         => 'DiscussionForumPosting',
                        '@id'           => $permalink . '#forum-post',
                        'headline'      => $title,
                        'text'          => $desc,
                        'datePublished' => $published,
                        'author'        => $base_author,
                        'url'           => $permalink,
                    );

                case 'LocalBusiness':
                case 'Restaurant':
                case 'Store':
                case 'Hotel':
                case 'EducationalOrganization':
                    return array(
                        '@type'       => $type,
                        '@id'         => $permalink . '#localbusiness',
                        'name'        => $title,
                        'description' => $desc,
                        'url'         => $permalink,
                    );

                case 'Organization':
                    return array(
                        '@type'       => 'Organization',
                        '@id'         => $permalink . '#org-entity',
                        'name'        => $title,
                        'description' => $desc,
                        'url'         => $permalink,
                    );

                case 'Person':
                    return array(
                        '@type'       => 'Person',
                        '@id'         => $permalink . '#person',
                        'name'        => $title,
                        'description' => $desc,
                        'url'         => $permalink,
                    );

                case 'ProfilePage':
                    return array(
                        '@type'      => 'ProfilePage',
                        '@id'        => $permalink . '#profile',
                        'mainEntity' => $base_author,
                    );

                case 'VideoObject':
                    return array(
                        '@type'        => 'VideoObject',
                        '@id'          => $permalink . '#video',
                        'name'         => $title,
                        'description'  => $desc,
                        'thumbnailUrl' => $image_url ? array($image_url) : array(),
                        'uploadDate'   => $published,
                    );

                case 'AudioObject':
                    return array(
                        '@type'       => 'AudioObject',
                        '@id'         => $permalink . '#audio',
                        'name'        => $title,
                        'description' => $desc,
                    );

                case 'PodcastSeries':
                    // The /feed/podcast/ route comes from the Pro Podcast module.
                    // Without it, webFeed would point at a 404, so fall back to a
                    // plain WebPage instead of a broken series. is_pro() is the
                    // real check: Pro loads the module class on demand, so
                    // class_exists() is true even with no license and no feed.
                    $podcast_live = GoPixel_SEO_Studio_Plugin::is_pro()
                        && GoPixel_SEO_Studio_Plugin::is_module_active('podcast');
                    if (!$podcast_live) {
                        return self::build_webpage_schema($type, $permalink, $title, $desc);
                    }
                    return array(
                        '@type'       => 'PodcastSeries',
                        '@id'         => $permalink . '#podcast-series',
                        'name'        => $title,
                        'description' => $desc,
                        'webFeed'     => home_url('/feed/podcast/'),
                    );

                case 'PodcastEpisode':
                    return array(
                        '@type'         => 'PodcastEpisode',
                        '@id'           => $permalink . '#podcast-episode',
                        'name'          => $title,
                        'description'   => $desc,
                        'datePublished' => $published,
                        'url'           => $permalink,
                    );

                case 'Book':
                case 'Movie':
                case 'MusicAlbum':
                case 'CreativeWorkSeries':
                case 'ProductGroup':
                case 'TouristAttraction':
                case 'Course':
                case 'Dataset':
                case 'MedicalWebPage':
                case 'RealEstateListing':
                case 'Vehicle':
                    return array(
                        '@type'       => $type,
                        '@id'         => $permalink . '#' . strtolower($type),
                        'name'        => $title,
                        'description' => $desc,
                        'url'         => $permalink,
                        'author'      => $base_author,
                    );

                case 'Event':
                case 'Festival':
                case 'SportsEvent':
                case 'MusicEvent':
                case 'JobPosting':
                    return self::build_webpage_schema($type, $permalink, $title, $desc);

                case 'Recipe':
                    // A recipe without ingredients and instructions is an invalid item.
                    return self::build_webpage_schema($type, $permalink, $title, $desc);

                case 'ImageObject':
                    // An ImageObject without a URL has nothing to describe.
                    if ('' === $image_url) {
                        return self::build_webpage_schema($type, $permalink, $title, $desc);
                    }
                    return array(
                        '@type'      => 'ImageObject',
                        '@id'        => $permalink . '#primaryimage',
                        'contentUrl' => $image_url,
                        'name'       => $title,
                        'caption'    => $desc,
                        'url'        => $permalink,
                    );

                case 'Custom':
                    // Raw JSON-LD is emitted in output_schema() instead.
                    return array();

                // A review without a rating and a reviewed item is an invalid item.
                case 'Review':
                    return self::build_webpage_schema($type, $permalink, $title, $desc);

                case 'SpecialAnnouncement':
                    return array(
                        '@type'       => 'SpecialAnnouncement',
                        '@id'         => $permalink . '#announcement',
                        'name'        => $title,
                        'text'        => $desc,
                        'datePosted'  => $published,
                        'url'         => $permalink,
                    );

                case 'TechArticle':
                case 'NewsArticle':
                case 'BlogPosting':
                case 'Article':
                default:
                    $resolved = in_array($type, array('NewsArticle', 'BlogPosting', 'TechArticle', 'Report', 'ScholarlyArticle'), true) ? $type : 'Article';
                    $article = array(
                        '@type'            => $resolved,
                        '@id'              => $permalink . '#article',
                        'isPartOf'         => array('@id' => $permalink),
                        'author'           => $base_author,
                        'headline'         => $title,
                        'datePublished'    => $published,
                        'dateModified'     => $modified,
                        'mainEntityOfPage' => array('@type' => 'WebPage', '@id' => $permalink),
                        'publisher'        => array('@id' => home_url('/#organization')),
                        'description'      => $desc,
                    );
                    if (!empty($image_url)) {
                        $article['image'] = array(
                            '@type' => 'ImageObject',
                            'url'   => $image_url,
                        );
                    }
                    return $article;
            }
        }
    }
}
`;
