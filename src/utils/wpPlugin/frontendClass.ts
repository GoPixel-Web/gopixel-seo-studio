export const FRONTEND_PHP = `<?php
/**
 * GoPixel SEO Studio Frontend Meta Tags & Head Outputs
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Frontend')) {

    class GoPixel_Frontend {

        public static function init() {
            add_filter('pre_get_document_title', array(__CLASS__, 'filter_document_title'), 15);
            add_filter('wp_title', array(__CLASS__, 'filter_wp_title'), 15, 2);
            add_action('wp_head', array(__CLASS__, 'output_head_meta'), 1);
            // GoPixel feeds its robots rules into core's single tag instead of printing
            // a second one, so search/404/password rules and per-post settings merge.
            add_filter('wp_robots', array(__CLASS__, 'filter_wp_robots'), 20);
            // GoPixel prints the only canonical tag; core's rel_canonical would add a
            // second, conflicting one on every single post.
            remove_action('wp_head', 'rel_canonical');
        }

        /**
         * Single source of truth for the canonical URL. Singular views use the custom
         * canonical when set (including paged comments), home and archives link to
         * their own paged URL, and search results / 404s get no canonical at all.
         */
        public static function get_canonical_url() {
            global $post;

            if (is_singular()) {
                if (!$post) {
                    return '';
                }

                $canonical = get_post_meta($post->ID, '_gopixel_canonical_url', true);
                if (empty($canonical)) {
                    $canonical = get_permalink($post->ID);
                }
                if (empty($canonical)) {
                    return '';
                }

                // WordPress serves the second page of a single post at
                // /post-title/2/. Comment pages live at /post-title/comment-page-2/,
                // a URL this plugin does not build, so they point at the post itself.
                $cpage = (int) get_query_var('cpage');
                if ($cpage > 1) {
                    return $canonical;
                }

                $paged = max((int) get_query_var('page'), (int) get_query_var('paged'));
                if ($paged > 1) {
                    $canonical = user_trailingslashit(trailingslashit($canonical) . $paged);
                }

                return $canonical;
            }

            $is_archive = is_category() || is_tag() || is_tax() || is_author() || is_date() || is_post_type_archive();

            if (is_front_page() || is_home() || $is_archive) {
                $paged = max(1, (int) get_query_var('paged'), (int) get_query_var('page'));
                if ($paged > 1) {
                    return get_pagenum_link($paged);
                }
                return is_front_page() ? home_url('/') : get_pagenum_link(1);
            }

            return '';
        }

        /**
         * Filter document title
         */
        public static function filter_document_title($title) {
            if (is_singular()) {
                global $post;
                if ($post) {
                    $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                    if (!empty($custom_title)) {
                        return self::replace_vars($custom_title, $post);
                    }
                }
                return $title;
            }

            // Home and archive views follow the saved separator and site name
            // instead of the theme's separator, which the plugin does not control.
            $context_title = self::get_context_title();
            return ('' !== $context_title) ? $context_title : $title;
        }

        public static function filter_wp_title($title, $sep) {
            if (is_singular()) {
                global $post;
                if ($post) {
                    $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                    if (!empty($custom_title)) {
                        return self::replace_vars($custom_title, $post);
                    }
                }
                return $title;
            }

            $context_title = self::get_context_title();
            return ('' !== $context_title) ? $context_title : $title;
        }

        /**
         * Builds the title of a home or archive view as
         * "<view name> <separator> <site name>", with a page number when paged.
         * Gallery views and other unmapped views keep the theme title.
         */
        private static function get_context_title() {
            $options = get_option('gopixel_seo_options');
            $sep     = (is_array($options) && !empty($options['title_separator'])) ? $options['title_separator'] : '-';
            $site    = wp_strip_all_tags((string) get_bloginfo('name'));

            // is_front_page() is checked first: with a static front page the blog
            // posts page also answers is_home(), and only the front page carries
            // the tagline. The posts page uses its own page title.
            if (is_front_page()) {
                $name    = $site;
                $tagline = wp_strip_all_tags((string) get_bloginfo('description'));
                if ('' !== $tagline) {
                    $name .= ' ' . $sep . ' ' . $tagline;
                }
                return self::with_page_number($name, $sep);
            }

            if (is_home()) {
                $posts_page = (int) get_option('page_for_posts');
                $name       = ($posts_page > 0) ? wp_strip_all_tags((string) get_the_title($posts_page)) : '';
                if ('' === $name) {
                    return self::with_page_number($site, $sep);
                }
                return self::with_page_number($name . ' ' . $sep . ' ' . $site, $sep);
            }

            $archive = '';
            if (is_category() || is_tag() || is_tax()) {
                $archive = wp_strip_all_tags((string) single_term_title('', false));
            } elseif (is_author()) {
                $archive = wp_strip_all_tags((string) get_the_author_meta('display_name', (int) get_queried_object_id()));
            } elseif (is_post_type_archive()) {
                $archive = wp_strip_all_tags((string) post_type_archive_title('', false));
            } elseif (is_date()) {
                $archive = wp_strip_all_tags((string) get_the_archive_title());
            }

            if ('' === $archive) {
                return '';
            }

            return self::with_page_number($archive . ' ' . $sep . ' ' . $site, $sep);
        }

        private static function with_page_number($title, $sep) {
            $paged = max((int) get_query_var('paged'), (int) get_query_var('page'));
            if ($paged > 1) {
                $page_label = sprintf(
                    /* translators: %d: page number. */
                    __('Page %d', 'gopixel-seo-studio'),
                    $paged
                );
                // The separator keeps "Page 2" apart from the site name.
                $title .= ' ' . $sep . ' ' . $page_label;
            }
            return trim($title);
        }

        /**
         * Output all SEO meta tags in wp_head
         */
        public static function output_head_meta() {
            global $post;

            $is_singular = is_singular() && $post;

            // A password-protected post hides its content until the visitor enters
            // the password. No tag may quote the text in the meantime.
            $is_protected = $is_singular && post_password_required($post);

            // 1. Meta Description (single views only)
            $meta_desc = '';
            if ($is_singular && !$is_protected) {
                $meta_desc = get_post_meta($post->ID, '_gopixel_description', true);
                if (!empty($meta_desc)) {
                    $meta_desc = self::replace_vars($meta_desc, $post);
                    echo '<meta name="description" content="' . esc_attr($meta_desc) . '">' . "\\n";
                }
            }

            // 2. Canonical URL (exactly one per page, for singles, home and archives)
            $canonical = self::get_canonical_url();
            if (!empty($canonical)) {
                echo '<link rel="canonical" href="' . esc_url($canonical) . '">' . "\\n";
            }

            // 3. Robots: GoPixel contributes to core's single robots tag on the
            // 'wp_robots' filter, so no second tag is printed here.

            // 4. OpenGraph Tags (Facebook, LinkedIn, Pinterest)
            $site_name = get_bloginfo('name');
            $locale = get_locale();

            if ($is_singular) {
                $custom_title = get_post_meta($post->ID, '_gopixel_title', true);
                $og_title = get_post_meta($post->ID, '_gopixel_social_title', true) ?: ($custom_title ?: get_the_title($post->ID));
                $og_desc = get_post_meta($post->ID, '_gopixel_social_description', true);
                if (empty($og_desc)) {
                    $og_desc = $meta_desc;
                }
                if (empty($og_desc) && !$is_protected) {
                    $og_desc = wp_trim_words(strip_shortcodes($post->post_content), 30);
                }
                // Templates like %title% %sep% %sitename% must be resolved here too, or
                // the raw placeholders reach the page.
                $og_title = self::replace_vars($og_title, $post);
                $og_desc  = self::replace_vars($og_desc, $post);
                $og_url = $canonical;
                $og_type = ('post' === get_post_type($post)) ? 'article' : 'website';
                $og_img = get_post_meta($post->ID, '_gopixel_social_image', true);
                if (empty($og_img) && has_post_thumbnail($post->ID)) {
                    $og_img = get_the_post_thumbnail_url($post->ID, 'large');
                }
            } else {
                $og_title = wp_get_document_title();
                $og_desc = get_bloginfo('description');
                $og_url = $canonical;
                $og_type = 'website';
                $og_img = get_site_icon_url(512);
            }

            // Virtual pages (BuddyPress members, bbPress profiles) are singular but
            // have no permalink, so the canonical is empty. Fall back to the
            // requested URL instead of printing an empty og:url.
            if (empty($og_url)) {
                $path = isset($_SERVER['REQUEST_URI']) ? strtok(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])), '?') : '/';
                $og_url = home_url($path);
            }

            // Modules (BuddyPress) replace these values for their virtual pages, so
            // the page carries one og:type and one og:url instead of two.
            $og_type  = apply_filters('gopixel_seo_og_type', $og_type, $post);
            $og_title = apply_filters('gopixel_seo_og_title', $og_title, $post);
            $og_desc  = apply_filters('gopixel_seo_og_description', $og_desc, $post);
            $og_url   = apply_filters('gopixel_seo_og_url', $og_url, $post);

            echo '<meta property="og:locale" content="' . esc_attr($locale) . '">' . "\\n";
            echo '<meta property="og:type" content="' . esc_attr($og_type) . '">' . "\\n";
            echo '<meta property="og:title" content="' . esc_attr($og_title) . '">' . "\\n";
            echo '<meta property="og:description" content="' . esc_attr($og_desc) . '">' . "\\n";
            echo '<meta property="og:url" content="' . esc_url($og_url) . '">' . "\\n";
            echo '<meta property="og:site_name" content="' . esc_attr($site_name) . '">' . "\\n";
            if ('article' === $og_type) {
                echo '<meta property="article:published_time" content="' . esc_attr(get_the_date('c', $post->ID)) . '">' . "\\n";
                echo '<meta property="article:modified_time" content="' . esc_attr(get_the_modified_date('c', $post->ID)) . '">' . "\\n";
            }

            if (!empty($og_img)) {
                echo '<meta property="og:image" content="' . esc_url($og_img) . '">' . "\\n";
                echo '<meta property="og:image:alt" content="' . esc_attr($og_title) . '">' . "\\n";
            }

            // 5. Twitter Card Tags
            echo '<meta name="twitter:card" content="' . (empty($og_img) ? 'summary' : 'summary_large_image') . '">' . "\\n";
            echo '<meta name="twitter:title" content="' . esc_attr($og_title) . '">' . "\\n";
            echo '<meta name="twitter:description" content="' . esc_attr($og_desc) . '">' . "\\n";
            if (!empty($og_img)) {
                echo '<meta name="twitter:image" content="' . esc_url($og_img) . '">' . "\\n";
            }
        }

        /**
         * Merges GoPixel's robots rules into core's single robots tag.
         *
         * Internal search, 404s, empty archives and password-protected posts are
         * noindexed here, per-post settings override the defaults, and modules that
         * need to force noindex (bbPress replies and profiles, BuddyPress activity)
         * use the 'gopixel_seo_force_noindex' filter instead of a second tag.
         */
        public static function filter_wp_robots($robots) {
            // "Discourage search engines" is a site-wide decision: core already set
            // noindex, and no per-post rule may turn indexing back on.
            if (!get_option('blog_public')) {
                return $robots;
            }

            $post = is_singular() ? get_post() : null;

            if (apply_filters('gopixel_seo_force_noindex', false, $post)) {
                unset($robots['index'], $robots['follow'], $robots['nofollow']);
                $robots['noindex'] = true;
                $robots['follow'] = true;
                return $robots;
            }

            // Search results are never indexable; 404s must not be indexed either.
            if (is_search() || is_404()) {
                unset($robots['index'], $robots['follow'], $robots['nofollow']);
                $robots['noindex'] = true;
                $robots['follow'] = true;
                return $robots;
            }

            if (!$post) {
                // Thin taxonomy archives: noindex when the site owner opted in.
                $options = get_option('gopixel_seo_options', array());
                $noindex_empty = is_array($options) && !empty($options['noindex_empty_taxonomies']);
                if ($noindex_empty && (is_category() || is_tag() || is_tax())) {
                    $found = isset($GLOBALS['wp_query']->found_posts) ? (int) $GLOBALS['wp_query']->found_posts : 0;
                    if (0 === $found) {
                        unset($robots['index'], $robots['follow'], $robots['nofollow']);
                        $robots['noindex'] = true;
                        $robots['follow'] = true;
                    }
                }
                return $robots;
            }

            $robots_index = get_post_meta($post->ID, '_gopixel_robots_index', true);
            $robots_follow = get_post_meta($post->ID, '_gopixel_robots_follow', true);

            // Nothing stored for this post: leave core's rules (password-protected
            // posts, private post types, previews) exactly as they are.
            if ('' === $robots_index && '' === $robots_follow) {
                return $robots;
            }

            $robots_index = $robots_index ?: 'index';
            $robots_follow = $robots_follow ?: 'follow';

            unset($robots['index'], $robots['noindex'], $robots['follow'], $robots['nofollow']);
            $robots[$robots_index === 'noindex' ? 'noindex' : 'index'] = true;
            $robots[$robots_follow === 'nofollow' ? 'nofollow' : 'follow'] = true;

            if ($robots_index === 'index') {
                $robots['max-snippet'] = '-1';
                $robots['max-image-preview'] = 'large';
                $robots['max-video-preview'] = '-1';
            }

            $noarchive = get_post_meta($post->ID, '_gopixel_robots_noarchive', true);
            if ($noarchive === '1' || $noarchive === 'true') {
                $robots['noarchive'] = true;
            }

            $nosnippet = get_post_meta($post->ID, '_gopixel_robots_nosnippet', true);
            if ($nosnippet === '1' || $nosnippet === 'true') {
                $robots['nosnippet'] = true;
            }

            return $robots;
        }

        /**
         * Replaces dynamic variables in titles & descriptions (%title%, %sitename%, %sep%, etc.)
         */
        public static function replace_vars($str, $post) {
            $options = get_option('gopixel_seo_options');
            $sep = (is_array($options) && !empty($options['title_separator'])) ? $options['title_separator'] : '-';

            $replacements = array(
                '%title%' => get_the_title($post->ID),
                '%sitename%' => get_bloginfo('name'),
                '%sep%' => $sep,
                '%date%' => get_the_date('', $post->ID),
                '%modified%' => get_the_modified_date('', $post->ID),
                '%author%' => get_the_author_meta('display_name', $post->post_author),
                '%page%' => get_query_var('paged') ? 'Page ' . get_query_var('paged') : '',
            );

            $output = str_replace(array_keys($replacements), array_values($replacements), $str);

            // Lets modules (ACF) resolve their own %acf(field)% variables.
            $output = apply_filters('gopixel_seo_meta_variables', $output, $post->ID);

            // The ACF module lives in the Pro add-on. A leftover %acf(field)% token
            // must not print as text, so drop whatever no module resolved.
            $output = preg_replace('/%acf\\([^%)]*\\)%/i', '', (string) $output);

            // A post title may contain markup; the title tag and the og:/twitter:
            // attributes are plain text, so strip it instead of escaping it into
            // entities that would then be encoded a second time by esc_attr().
            return wp_strip_all_tags((string) $output);
        }
    }
}
`;
