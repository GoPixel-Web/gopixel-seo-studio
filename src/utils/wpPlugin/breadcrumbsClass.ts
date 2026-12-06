export const BREADCRUMBS_PHP = `<?php
/**
 * GoPixel SEO Studio Breadcrumbs Engine with Schema.org Microdata
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Breadcrumbs')) {

    class GoPixel_Breadcrumbs {

        public static function init() {
            add_shortcode('gopixel_breadcrumbs', array(__CLASS__, 'shortcode_handler'));
        }

        public static function shortcode_handler() {
            return self::get_html();
        }

        public static function get_html() {
            if (is_front_page() || is_home()) {
                return '';
            }

            $options = get_option('gopixel_seo_options');
            $sep = (is_array($options) && !empty($options['title_separator'])) ? $options['title_separator'] : '>';

            $crumbs = array();
            $crumbs[] = array(
                'name' => __('Home', 'gopixel-seo-studio'),
                'url' => home_url('/'),
            );

            if (is_singular()) {
                global $post;
                if ($post) {
                    $categories = get_the_category($post->ID);
                    if (!empty($categories)) {
                        $cat = $categories[0];
                        $crumbs[] = array(
                            'name' => $cat->name,
                            'url' => get_category_link($cat->term_id),
                        );
                    }
                    $crumbs[] = array(
                        'name' => get_the_title($post->ID),
                        'url' => get_permalink($post->ID),
                    );
                }
            } elseif (is_category()) {
                $cat = get_queried_object();
                if ($cat) {
                    $crumbs[] = array(
                        'name' => $cat->name,
                        'url' => get_category_link($cat->term_id),
                    );
                }
            } elseif (is_search()) {
                $crumbs[] = array(
                    'name' => sprintf(/* translators: %s: the search query typed by the visitor. */ __('Search results for "%s"', 'gopixel-seo-studio'), get_search_query()),
                    'url' => '',
                );
            }

            if (empty($crumbs)) {
                return '';
            }

            $html = '<nav class="gopixel-breadcrumb" aria-label="breadcrumbs" itemscope itemtype="https://schema.org/BreadcrumbList">';
            $position = 1;
            $count = count($crumbs);

            foreach ($crumbs as $index => $crumb) {
                $is_last = ($index === $count - 1);
                $html .= '<span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">';
                
                if (!empty($crumb['url']) && !$is_last) {
                    $html .= '<a itemprop="item" href="' . esc_url($crumb['url']) . '"><span itemprop="name">' . esc_html($crumb['name']) . '</span></a>';
                } else {
                    $html .= '<span itemprop="name" class="last">' . esc_html($crumb['name']) . '</span>';
                }

                $html .= '<meta itemprop="position" content="' . $position . '">';
                $html .= '</span>';

                if (!$is_last) {
                    $html .= ' <span class="separator">' . esc_html($sep) . '</span> ';
                }

                $position++;
            }

            $html .= '</nav>';
            return $html;
        }
    }
}
`;
