export const MIGRATOR_PHP = `<?php
/**
 * GoPixel SEO Studio - One-click SEO data migration
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Migrator')) {

    class GoPixel_Migrator {

        const NONCE = 'gopixel_run_migration';

        public static function init() {
            add_action('admin_post_gopixel_run_migration', array(__CLASS__, 'handle_migration'));
        }

        public static function get_sources() {
            return array(
                'rankmath' => array(
                    'name'        => 'Rank Math SEO',
                    'description' => __('Titles, descriptions, focus keywords, canonical URLs, robots directives, social tags, schema type, separator, verification codes and redirections.', 'gopixel-seo-studio'),
                ),
                'yoast' => array(
                    'name'        => 'Yoast SEO',
                    'description' => __('SEO titles, meta descriptions, focus keywords, canonical URLs, robots directives, OpenGraph fields, schema type, separator, verification codes and redirections.', 'gopixel-seo-studio'),
                ),
                'aioseo' => array(
                    'name'        => 'All in One SEO (AIOSEO)',
                    'description' => __('Titles, descriptions, keyphrases, canonical URLs, robots directives, social tags, schema type, separator, verification codes and redirections (v3 and v4).', 'gopixel-seo-studio'),
                ),
            );
        }

        public static function handle_migration() {
            if (!current_user_can('manage_options')) {
                wp_die(esc_html__('You do not have permission to run this migration.', 'gopixel-seo-studio'));
            }

            check_admin_referer(self::NONCE, 'gopixel_migration_nonce');

            $source = isset($_POST['gopixel_source']) ? sanitize_key(wp_unslash($_POST['gopixel_source'])) : '';
            $sources = self::get_sources();
            if (!isset($sources[$source])) {
                self::redirect_back(array('gopixel_migration_error' => 'invalid_source'));
            }

            $overwrite = !empty($_POST['gopixel_overwrite']);

            try {
                $result = self::import_source($source, $overwrite);
            } catch (Throwable $e) {
                self::redirect_back(array(
                    'gopixel_migration_error' => 'import_failed',
                    'gopixel_error_detail'    => rawurlencode($e->getMessage()),
                ));
            }

            $history = get_option('gopixel_migration_history', array());
            if (!is_array($history)) {
                $history = array();
            }
            $history[$source] = array(
                'time'      => current_time('mysql'),
                'posts'     => intval($result['posts']),
                'fields'    => intval($result['fields']),
                'redirects' => intval($result['redirects']),
                'settings'  => intval($result['settings']),
            );
            update_option('gopixel_migration_history', $history, false);

            self::redirect_back(array(
                'gopixel_migration_done' => $source,
                'gopixel_posts'          => intval($result['posts']),
                'gopixel_fields'         => intval($result['fields']),
                'gopixel_redirects'      => intval($result['redirects']),
                'gopixel_settings'       => intval($result['settings']),
            ));
        }

        private static function redirect_back($args) {
            $url = add_query_arg($args, admin_url('admin.php?page=gopixel-migration'));
            wp_safe_redirect($url);
            exit;
        }

        private static function table_exists($table) {
            global $wpdb;
            if ('' === $table) {
                return false;
            }
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-off schema probe for a custom table; nothing worth caching.
            $found = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table)));
            return $found === $table;
        }

        public static function get_source_stats($source) {
            global $wpdb;

            $meta_count = 0;
            $keys = self::post_meta_keys($source);
            if (!empty($keys)) {
                $placeholders = implode(',', array_fill(0, count($keys), '%s'));
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- aggregate over postmeta for the import preview; not worth caching.
                $meta_count = intval($wpdb->get_var($wpdb->prepare(
                    // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare -- $placeholders is a generated list of %s placeholders for the array bound on the next line.
                    "SELECT COUNT(DISTINCT post_id) FROM {$wpdb->postmeta} WHERE meta_key IN ($placeholders)",
                    $keys
                )));
            }

            $table_count = 0;
            $table = self::posts_table($source);
            if ('' !== $table && self::table_exists($table)) {
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list ($wpdb->prefix . 'aioseo_posts').
                $table_count = intval($wpdb->get_var("SELECT COUNT(DISTINCT post_id) FROM $table"));
            }

            $settings = self::collect_settings($source);

            return array(
                'posts'     => max($meta_count, $table_count),
                'settings'  => count($settings),
                'redirects' => self::count_redirects($source),
            );
        }

        private static function posts_table($source) {
            global $wpdb;
            if ('aioseo' === $source) {
                return $wpdb->prefix . 'aioseo_posts';
            }
            return '';
        }

        private static function count_redirects($source) {
            global $wpdb;
            $table = self::redirects_table($source);
            if ('' === $table || !self::table_exists($table)) {
                return 0;
            }
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list ($wpdb->prefix . '<source>_redirections').
            return intval($wpdb->get_var("SELECT COUNT(*) FROM $table"));
        }

        private static function redirects_table($source) {
            global $wpdb;
            if ('rankmath' === $source) {
                return $wpdb->prefix . 'rank_math_redirections';
            }
            if ('yoast' === $source) {
                return $wpdb->prefix . 'yoast_seo_redirects';
            }
            if ('aioseo' === $source) {
                return $wpdb->prefix . 'aioseo_redirects';
            }
            return '';
        }

        private static function post_meta_keys($source) {
            if ('rankmath' === $source) {
                return array(
                    'rank_math_title', 'rank_math_description', 'rank_math_focus_keyword',
                    'rank_math_canonical_url', 'rank_math_robots',
                    'rank_math_facebook_title', 'rank_math_facebook_description', 'rank_math_facebook_image',
                    'rank_math_twitter_title', 'rank_math_twitter_description', 'rank_math_twitter_image',
                );
            }
            if ('yoast' === $source) {
                return array(
                    '_yoast_wpseo_title', '_yoast_wpseo_metadesc', '_yoast_wpseo_focuskw',
                    '_yoast_wpseo_canonical', '_yoast_wpseo_meta-robots-noindex', '_yoast_wpseo_meta-robots-nofollow',
                    '_yoast_wpseo_meta-robots-adv', '_yoast_wpseo_opengraph-title', '_yoast_wpseo_opengraph-description',
                    '_yoast_wpseo_opengraph-image', '_yoast_wpseo_twitter-title', '_yoast_wpseo_twitter-description',
                    '_yoast_wpseo_twitter-image', '_yoast_wpseo_schema_page_type', '_yoast_wpseo_schema_article_type',
                );
            }
            if ('aioseo' === $source) {
                return array(
                    '_aioseo_title', '_aioseo_description', '_aioseo_keywords',
                    '_aioseo_canonical_url', '_aioseo_og_title', '_aioseo_og_description',
                    '_aioseo_og_image_custom_url', '_aioseo_twitter_title', '_aioseo_twitter_description',
                    '_aioseo_robots_noindex', '_aioseo_robots_nofollow', '_aioseo_robots_noarchive',
                    '_aioseo_robots_nosnippet', '_aioseo_schema_type',
                );
            }
            return array();
        }
        private static function get_post_ids($source) {
            global $wpdb;

            $ids = array();
            $keys = self::post_meta_keys($source);
            if (!empty($keys)) {
                $placeholders = implode(',', array_fill(0, count($keys), '%s'));
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- ID list for the import run; postmeta is not cache-keyed per query.
                $ids = $wpdb->get_col($wpdb->prepare(
                    // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare -- $placeholders is a generated list of %s placeholders for the array bound on the next line.
                    "SELECT DISTINCT post_id FROM {$wpdb->postmeta} WHERE meta_key IN ($placeholders)",
                    $keys
                ));
            }

            if ('rankmath' === $source && !empty($keys)) {
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- ID list for the import run; the LIKE scan has no cache to reuse.
                $schema_ids = $wpdb->get_col("SELECT DISTINCT post_id FROM {$wpdb->postmeta} WHERE meta_key LIKE 'rank_math_schema_%'");
                $ids = array_merge($ids, $schema_ids);
            }

            $table = self::posts_table($source);
            if ('' !== $table && self::table_exists($table)) {
                // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list ($wpdb->prefix . 'aioseo_posts').
                $ids = array_merge($ids, $wpdb->get_col("SELECT post_id FROM $table"));
            }

            $ids = array_unique(array_map('intval', $ids));
            $ids = array_filter($ids);
            return array_values($ids);
        }

        public static function import_source($source, $overwrite = false) {
            $result = array('posts' => 0, 'fields' => 0, 'redirects' => 0, 'settings' => 0);
            $ids = self::get_post_ids($source);

            foreach (array_chunk($ids, 200) as $chunk) {
                update_meta_cache('post', $chunk);
                foreach ($chunk as $post_id) {
                    $post = get_post($post_id);
                    if (!$post || in_array($post->post_type, array('revision', 'nav_menu_item'), true)) {
                        continue;
                    }
                    $fields = self::import_post($source, $post_id, $overwrite);
                    if ($fields > 0) {
                        $result['posts']++;
                        $result['fields'] += $fields;
                    }
                }
            }

            $result['settings'] = self::import_settings($source, $overwrite);
            $result['redirects'] = self::import_redirects($source);

            if ($result['posts'] > 0 || $result['settings'] > 0 || $result['redirects'] > 0) {
                update_option('gopixel_last_migration', array(
                    'source' => $source,
                    'time'   => current_time('mysql'),
                ), false);
            }

            return $result;
        }

        private static function import_post($source, $post_id, $overwrite) {
            if ('rankmath' === $source) {
                return self::import_rankmath_post($post_id, $overwrite);
            }
            if ('yoast' === $source) {
                return self::import_yoast_post($post_id, $overwrite);
            }
            if ('aioseo' === $source) {
                return self::import_aioseo_post($post_id, $overwrite);
            }
            return 0;
        }

        private static function meta_value($post_id, $key) {
            $value = get_post_meta($post_id, $key, true);
            if (is_array($value) || is_object($value)) {
                return '';
            }
            return trim((string) $value);
        }

        private static function first_meta($post_id, $keys) {
            foreach ((array) $keys as $key) {
                $value = self::meta_value($post_id, $key);
                if ('' !== $value) {
                    return $value;
                }
            }
            return '';
        }

        private static function set_meta_value($post_id, $key, $value, $overwrite, &$changed) {
            if (is_array($value) || is_object($value)) {
                return;
            }
            $value = trim((string) $value);
            if ('' === $value) {
                return;
            }
            $existing = get_post_meta($post_id, $key, true);
            if (!$overwrite && '' !== (string) $existing && null !== $existing && false !== $existing) {
                return;
            }
            if ((string) $existing === $value) {
                return;
            }
            update_post_meta($post_id, $key, $value);
            $changed++;
        }

        private static function set_robots($post_id, $index, $follow, $noarchive, $nosnippet, $overwrite, &$changed) {
            if ('noindex' === $index || 'index' === $index) {
                self::set_meta_value($post_id, '_gopixel_robots_index', $index, $overwrite, $changed);
            }
            if ('nofollow' === $follow || 'follow' === $follow) {
                self::set_meta_value($post_id, '_gopixel_robots_follow', $follow, $overwrite, $changed);
            }
            if ($noarchive) {
                self::set_meta_value($post_id, '_gopixel_robots_noarchive', '1', $overwrite, $changed);
            }
            if ($nosnippet) {
                self::set_meta_value($post_id, '_gopixel_robots_nosnippet', '1', $overwrite, $changed);
            }
        }

        private static function set_schema_type($post_id, $type, $overwrite, &$changed) {
            $type = self::normalize_schema_type($type);
            if ('' === $type) {
                return;
            }
            self::set_meta_value($post_id, '_gopixel_schema_type', $type, $overwrite, $changed);
        }

        private static function normalize_schema_type($type) {
            $type = trim((string) $type);
            if ('' === $type) {
                return '';
            }
            $map = array(
                'article'       => 'Article',
                'blog-post'     => 'BlogPosting',
                'blogposting'   => 'BlogPosting',
                'news-article'  => 'NewsArticle',
                'newsarticle'   => 'NewsArticle',
                'tech-article'  => 'TechArticle',
                'techarticle'   => 'TechArticle',
                'webpage'       => '',
                'web-page'      => '',
                'none'          => '',
                'default'       => '',
            );
            $lower = strtolower($type);
            $type = isset($map[$lower]) ? $map[$lower] : $type;
            if ('' === $type) {
                return '';
            }
            if (class_exists('GoPixel_Schema') && method_exists('GoPixel_Schema', 'get_supported_types')) {
                $supported = GoPixel_Schema::get_supported_types();
                foreach ($supported as $candidate) {
                    if (strtolower($candidate) === strtolower($type)) {
                        return $candidate;
                    }
                }
            }
            return '';
        }

        private static function clean_template($value, $source) {
            $value = trim((string) $value);
            if ('' === $value) {
                return '';
            }

            if ('yoast' === $source) {
                $value = str_replace(
                    array('%%title%%', '%%sitename%%', '%%sep%%', '%%date%%', '%%modified%%', '%%name%%', '%%page%%'),
                    array('%title%', '%sitename%', '%sep%', '%date%', '%modified%', '%author%', '%page%'),
                    $value
                );
                $value = preg_replace('/%%[a-z0-9_]+%%/i', '', $value);
            }

            if ('aioseo' === $source) {
                $value = str_replace(
                    array('#post_title', '#site_title', '#separator_sa', '#post_date', '#post_modified', '#author_name'),
                    array('%title%', '%sitename%', '%sep%', '%date%', '%modified%', '%author%'),
                    $value
                );
                $value = preg_replace('/#[a-z0-9_]+/i', '', $value);
            }

            // Drop source variables GoPixel cannot render so no raw tokens reach the front end.
            $value = preg_replace('/%(?!title%|sitename%|sep%|date%|modified%|author%|page%)[a-z0-9_]+%/i', '', $value);
            $value = preg_replace('/\\s+/', ' ', $value);
            return trim($value);
        }

        private static function first_keyword($value) {
            $value = trim((string) $value);
            if ('' === $value) {
                return '';
            }
            $parts = preg_split('/\\s*,\\s*/', $value);
            return isset($parts[0]) ? trim($parts[0]) : $value;
        }
        private static function import_rankmath_post($post_id, $overwrite) {
            $changed = 0;

            $title = self::meta_value($post_id, 'rank_math_title');
            if ('' !== $title) {
                self::set_meta_value($post_id, '_gopixel_title', self::clean_template($title, 'rankmath'), $overwrite, $changed);
            }

            $description = self::first_meta($post_id, array('rank_math_description'));
            if ('' !== $description) {
                self::set_meta_value($post_id, '_gopixel_description', wp_strip_all_tags($description), $overwrite, $changed);
            }

            $keyword = self::first_keyword(self::first_meta($post_id, array('rank_math_focus_keyword')));
            if ('' !== $keyword) {
                self::set_meta_value($post_id, '_gopixel_focus_keyword', $keyword, $overwrite, $changed);
            }

            $canonical = self::first_meta($post_id, array('rank_math_canonical_url'));
            if ('' !== $canonical) {
                self::set_meta_value($post_id, '_gopixel_canonical_url', esc_url_raw($canonical), $overwrite, $changed);
            }

            $social_title = self::first_meta($post_id, array('rank_math_facebook_title', 'rank_math_twitter_title'));
            if ('' !== $social_title) {
                self::set_meta_value($post_id, '_gopixel_social_title', self::clean_template($social_title, 'rankmath'), $overwrite, $changed);
            }

            $social_desc = self::first_meta($post_id, array('rank_math_facebook_description', 'rank_math_twitter_description'));
            if ('' !== $social_desc) {
                self::set_meta_value($post_id, '_gopixel_social_description', wp_strip_all_tags($social_desc), $overwrite, $changed);
            }

            $social_image = self::first_meta($post_id, array('rank_math_facebook_image', 'rank_math_twitter_image'));
            if ('' !== $social_image) {
                self::set_meta_value($post_id, '_gopixel_social_image', esc_url_raw($social_image), $overwrite, $changed);
            }

            $robots = get_post_meta($post_id, 'rank_math_robots', true);
            if (is_string($robots) && '' !== $robots) {
                $robots = array_filter(array_map('trim', explode(',', $robots)));
            }
            if (is_array($robots)) {
                $robots = array_map('strtolower', $robots);
                $index = in_array('noindex', $robots, true) ? 'noindex' : (in_array('index', $robots, true) ? 'index' : '');
                $follow = in_array('nofollow', $robots, true) ? 'nofollow' : (in_array('follow', $robots, true) ? 'follow' : '');
                self::set_robots(
                    $post_id,
                    $index,
                    $follow,
                    in_array('noarchive', $robots, true),
                    in_array('nosnippet', $robots, true),
                    $overwrite,
                    $changed
                );
            }

            $all_meta = get_post_meta($post_id);
            if (is_array($all_meta)) {
                foreach ($all_meta as $meta_key => $values) {
                    if (0 !== strpos($meta_key, 'rank_math_schema_')) {
                        continue;
                    }
                    // get_post_meta() has already unserialized the value. Only a
                    // stored array or a JSON string is accepted here, so a value
                    // from the database never becomes a PHP object.
                    $schema = isset($values[0]) ? $values[0] : '';
                    if (is_string($schema)) {
                        $schema = json_decode($schema, true);
                    }
                    if (is_array($schema) && !empty($schema['@type'])) {
                        $type = is_array($schema['@type']) ? reset($schema['@type']) : $schema['@type'];
                        self::set_schema_type($post_id, $type, $overwrite, $changed);
                        break;
                    }
                }
            }

            return $changed;
        }

        private static function import_yoast_post($post_id, $overwrite) {
            $changed = 0;

            $title = self::meta_value($post_id, '_yoast_wpseo_title');
            if ('' !== $title) {
                self::set_meta_value($post_id, '_gopixel_title', self::clean_template($title, 'yoast'), $overwrite, $changed);
            }

            $description = self::meta_value($post_id, '_yoast_wpseo_metadesc');
            if ('' !== $description) {
                self::set_meta_value($post_id, '_gopixel_description', wp_strip_all_tags($description), $overwrite, $changed);
            }

            $keyword = self::first_keyword(self::meta_value($post_id, '_yoast_wpseo_focuskw'));
            if ('' !== $keyword) {
                self::set_meta_value($post_id, '_gopixel_focus_keyword', $keyword, $overwrite, $changed);
            }

            $canonical = self::meta_value($post_id, '_yoast_wpseo_canonical');
            if ('' !== $canonical) {
                self::set_meta_value($post_id, '_gopixel_canonical_url', esc_url_raw($canonical), $overwrite, $changed);
            }

            $social_title = self::first_meta($post_id, array('_yoast_wpseo_opengraph-title', '_yoast_wpseo_twitter-title'));
            if ('' !== $social_title) {
                self::set_meta_value($post_id, '_gopixel_social_title', self::clean_template($social_title, 'yoast'), $overwrite, $changed);
            }

            $social_desc = self::first_meta($post_id, array('_yoast_wpseo_opengraph-description', '_yoast_wpseo_twitter-description'));
            if ('' !== $social_desc) {
                self::set_meta_value($post_id, '_gopixel_social_description', wp_strip_all_tags($social_desc), $overwrite, $changed);
            }

            $social_image = self::first_meta($post_id, array('_yoast_wpseo_opengraph-image', '_yoast_wpseo_twitter-image'));
            if ('' !== $social_image) {
                self::set_meta_value($post_id, '_gopixel_social_image', esc_url_raw($social_image), $overwrite, $changed);
            }

            $noindex = self::meta_value($post_id, '_yoast_wpseo_meta-robots-noindex');
            $nofollow = self::meta_value($post_id, '_yoast_wpseo_meta-robots-nofollow');
            $adv = strtolower(self::meta_value($post_id, '_yoast_wpseo_meta-robots-adv'));
            $index = ('1' === $noindex) ? 'noindex' : (('2' === $noindex) ? 'index' : '');
            $follow = ('1' === $nofollow) ? 'nofollow' : (('2' === $nofollow) ? 'follow' : '');
            self::set_robots(
                $post_id,
                $index,
                $follow,
                false !== strpos($adv, 'noarchive'),
                false !== strpos($adv, 'nosnippet'),
                $overwrite,
                $changed
            );

            $schema_type = self::first_meta($post_id, array('_yoast_wpseo_schema_article_type', '_yoast_wpseo_schema_page_type'));
            if ('' !== $schema_type) {
                self::set_schema_type($post_id, $schema_type, $overwrite, $changed);
            }

            return $changed;
        }
        private static function aioseo_row($post_id) {
            static $rows = null;
            global $wpdb;

            if (null === $rows) {
                $rows = array();
                $table = self::posts_table('aioseo');
                if (self::table_exists($table)) {
                    // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list; rows are cached in the static below.
                    $results = $wpdb->get_results("SELECT * FROM $table", ARRAY_A);
                    if (is_array($results)) {
                        foreach ($results as $row) {
                            if (!empty($row['post_id'])) {
                                $rows[intval($row['post_id'])] = $row;
                            }
                        }
                    }
                }
            }

            return isset($rows[$post_id]) ? $rows[$post_id] : array();
        }

        private static function import_aioseo_post($post_id, $overwrite) {
            $changed = 0;
            $row = self::aioseo_row($post_id);

            $title = !empty($row['title']) ? $row['title'] : self::meta_value($post_id, '_aioseo_title');
            if ('' !== trim((string) $title)) {
                self::set_meta_value($post_id, '_gopixel_title', self::clean_template($title, 'aioseo'), $overwrite, $changed);
            }

            $description = !empty($row['description']) ? $row['description'] : self::meta_value($post_id, '_aioseo_description');
            if ('' !== trim((string) $description)) {
                self::set_meta_value($post_id, '_gopixel_description', wp_strip_all_tags($description), $overwrite, $changed);
            }

            $keyword = '';
            if (!empty($row['keyphrases'])) {
                $keyphrases = is_string($row['keyphrases']) ? json_decode($row['keyphrases'], true) : $row['keyphrases'];
                if (is_array($keyphrases)) {
                    $keyword = isset($keyphrases['focus']['keyphrase']) ? $keyphrases['focus']['keyphrase'] : '';
                    if ('' === $keyword && isset($keyphrases['focus']['keywords'][0])) {
                        $keyword = $keyphrases['focus']['keywords'][0];
                    }
                }
            }
            if ('' === trim((string) $keyword)) {
                $keyword = self::meta_value($post_id, '_aioseo_keywords');
            }
            $keyword = self::first_keyword($keyword);
            if ('' !== $keyword) {
                self::set_meta_value($post_id, '_gopixel_focus_keyword', $keyword, $overwrite, $changed);
            }

            $canonical = !empty($row['canonical_url']) ? $row['canonical_url'] : self::meta_value($post_id, '_aioseo_canonical_url');
            if ('' !== trim((string) $canonical)) {
                self::set_meta_value($post_id, '_gopixel_canonical_url', esc_url_raw($canonical), $overwrite, $changed);
            }

            $social_title = !empty($row['og_title']) ? $row['og_title'] : self::first_meta($post_id, array('_aioseo_og_title', '_aioseo_twitter_title'));
            if ('' !== trim((string) $social_title)) {
                self::set_meta_value($post_id, '_gopixel_social_title', self::clean_template($social_title, 'aioseo'), $overwrite, $changed);
            }

            $social_desc = !empty($row['og_description']) ? $row['og_description'] : self::first_meta($post_id, array('_aioseo_og_description', '_aioseo_twitter_description'));
            if ('' !== trim((string) $social_desc)) {
                self::set_meta_value($post_id, '_gopixel_social_description', wp_strip_all_tags($social_desc), $overwrite, $changed);
            }

            $social_image = !empty($row['og_image_custom_url']) ? $row['og_image_custom_url'] : self::meta_value($post_id, '_aioseo_og_image_custom_url');
            if ('' !== trim((string) $social_image)) {
                self::set_meta_value($post_id, '_gopixel_social_image', esc_url_raw($social_image), $overwrite, $changed);
            }

            $noindex = !empty($row['robots_noindex']) ? $row['robots_noindex'] : self::meta_value($post_id, '_aioseo_robots_noindex');
            $nofollow = !empty($row['robots_nofollow']) ? $row['robots_nofollow'] : self::meta_value($post_id, '_aioseo_robots_nofollow');
            $noarchive = !empty($row['robots_noarchive']) ? $row['robots_noarchive'] : self::meta_value($post_id, '_aioseo_robots_noarchive');
            $nosnippet = !empty($row['robots_nosnippet']) ? $row['robots_nosnippet'] : self::meta_value($post_id, '_aioseo_robots_nosnippet');
            self::set_robots(
                $post_id,
                ('1' === (string) $noindex) ? 'noindex' : '',
                ('1' === (string) $nofollow) ? 'nofollow' : '',
                ('1' === (string) $noarchive),
                ('1' === (string) $nosnippet),
                $overwrite,
                $changed
            );

            $schema = !empty($row['schema_type']) ? $row['schema_type'] : self::meta_value($post_id, '_aioseo_schema_type');
            if ('' !== trim((string) $schema)) {
                self::set_schema_type($post_id, $schema, $overwrite, $changed);
            }

            return $changed;
        }

        private static function collect_settings($source) {
            $settings = array();

            if ('rankmath' === $source) {
                $titles = get_option('rank-math-options-titles', array());
                $general = get_option('rank-math-options-general', array());
                if (is_array($titles) && !empty($titles['title_separator'])) {
                    $settings['title_separator'] = $titles['title_separator'];
                }
                if (is_array($general)) {
                    foreach (array('google_verify', 'bing_verify', 'baidu_verify', 'yandex_verify', 'pinterest_verify') as $key) {
                        if (!empty($general[$key])) {
                            $settings[$key] = $general[$key];
                        }
                    }
                }
            }

            if ('yoast' === $source) {
                $titles = get_option('wpseo_titles', array());
                $wpseo = get_option('wpseo', array());
                if (is_array($titles) && !empty($titles['separator'])) {
                    $settings['title_separator'] = $titles['separator'];
                }
                if (is_array($wpseo)) {
                    $map = array(
                        'googleverify'    => 'google_verify',
                        'msverify'        => 'bing_verify',
                        'baiduverify'     => 'baidu_verify',
                        'yandexverify'    => 'yandex_verify',
                        'pinterestverify' => 'pinterest_verify',
                    );
                    foreach ($map as $from => $to) {
                        if (!empty($wpseo[$from])) {
                            $settings[$to] = $wpseo[$from];
                        }
                    }
                }
            }

            if ('aioseo' === $source) {
                $raw = get_option('aioseo_options', array());
                $options = is_string($raw) ? json_decode($raw, true) : $raw;
                if (is_string($options)) {
                    $options = json_decode($options, true);
                }
                if (is_array($options)) {
                    $separator = self::nested_value($options, array('searchAppearance', 'global', 'separator'));
                    if ('' !== $separator) {
                        $settings['title_separator'] = $separator;
                    }
                    $map = array(
                        'google'    => 'google_verify',
                        'bing'      => 'bing_verify',
                        'baidu'     => 'baidu_verify',
                        'yandex'    => 'yandex_verify',
                        'pinterest' => 'pinterest_verify',
                    );
                    foreach ($map as $from => $to) {
                        $value = self::nested_value($options, array('webmasterTools', $from));
                        if ('' !== $value) {
                            $settings[$to] = $value;
                        }
                    }
                }
            }

            return $settings;
        }

        private static function nested_value($data, $path) {
            $current = $data;
            foreach ($path as $key) {
                if (!is_array($current) || !isset($current[$key])) {
                    return '';
                }
                $current = $current[$key];
            }
            if (is_array($current) || is_object($current)) {
                return '';
            }
            return trim((string) $current);
        }
        private static function import_settings($source, $overwrite) {
            $settings = self::collect_settings($source);
            if (empty($settings)) {
                return 0;
            }

            $changed = 0;
            $opts = get_option('gopixel_seo_options', array());
            if (!is_array($opts)) {
                $opts = array();
            }
            $webmaster = get_option('gopixel_webmaster_options', array());
            if (!is_array($webmaster)) {
                $webmaster = array();
            }

            if (!empty($settings['title_separator'])) {
                $current = isset($opts['title_separator']) ? trim((string) $opts['title_separator']) : '';
                if ($overwrite || '' === $current || '-' === $current) {
                    $new = sanitize_text_field(self::normalize_separator($settings['title_separator']));
                    if ('' !== $new && $new !== $current) {
                        $opts['title_separator'] = $new;
                        $changed++;
                    }
                }
            }

            $verify_map = array(
                'google_verify'    => 'google_site_verification',
                'bing_verify'      => 'bing_site_verification',
                'baidu_verify'     => '',
                'yandex_verify'    => '',
                'pinterest_verify' => '',
            );
            foreach ($verify_map as $key => $main_key) {
                if (empty($settings[$key])) {
                    continue;
                }
                $value = sanitize_text_field($settings[$key]);
                if ('' === $value) {
                    continue;
                }
                $current = isset($webmaster[$key]) ? trim((string) $webmaster[$key]) : '';
                if ($overwrite || '' === $current) {
                    if ($value !== $current) {
                        $webmaster[$key] = $value;
                        $changed++;
                    }
                    if ('' !== $main_key) {
                        $main_current = isset($opts[$main_key]) ? trim((string) $opts[$main_key]) : '';
                        if ($value !== $main_current) {
                            $opts[$main_key] = $value;
                            $changed++;
                        }
                    }
                }
            }

            if ($changed > 0) {
                update_option('gopixel_seo_options', $opts);
                update_option('gopixel_webmaster_options', $webmaster);
            }

            return $changed;
        }

        private static function normalize_separator($value) {
            $map = array(
                'sc-dash'      => '-',
                'sc-ndash'     => '–',
                'sc-mdash'     => '—',
                'sc-colon'     => ':',
                'sc-pipe'      => '|',
                'sc-dot'       => '·',
                'sc-semicolon' => ';',
                'sc-arrow'     => '»',
                'sc-bullet'    => '•',
                'sc-star'      => '*',
                'sc-diamond'   => '◆',
                'sc-thin'      => '‑',
                'sc-slash'     => '/',
                'sc-space'     => ' ',
            );
            $value = trim((string) $value);
            $key = strtolower($value);
            return isset($map[$key]) ? $map[$key] : $value;
        }

        private static function import_redirects($source) {
            global $wpdb;

            $table = self::redirects_table($source);
            if ('' === $table || !self::table_exists($table)) {
                return 0;
            }

            if ('rankmath' === $source) {
                return self::import_rankmath_redirects($table);
            }
            if ('yoast' === $source) {
                return self::import_yoast_redirects($table);
            }
            if ('aioseo' === $source) {
                return self::import_aioseo_redirects($table);
            }
            return 0;
        }

        private static function import_rankmath_redirects($table) {
            global $wpdb;
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list ($wpdb->prefix . 'rank_math_redirections').
            $rows = $wpdb->get_results("SELECT sources, url_to, header_code FROM $table", ARRAY_A);
            if (!is_array($rows)) {
                return 0;
            }

            $list = self::existing_redirects();
            $added = 0;
            foreach ($rows as $row) {
                if (empty($row['url_to'])) {
                    continue;
                }
                $sources = self::decode_sources($row['sources']);
                if (empty($sources)) {
                    continue;
                }
                foreach ($sources as $rule) {
                    if (!is_array($rule) || empty($rule['pattern'])) {
                        continue;
                    }
                    $comparison = isset($rule['comparison']) ? strtolower($rule['comparison']) : 'exact';
                    if ('exact' !== $comparison) {
                        continue;
                    }
                    if (self::queue_redirect($rule['pattern'], $row['url_to'], $row['header_code'], $list)) {
                        $added++;
                    }
                }
            }

            if ($added > 0) {
                update_option('gopixel_redirections', $list, false);
            }
            return $added;
        }

        /**
         * Rank Math stores its source list as JSON or as a serialized PHP array.
         * JSON is tried first. A serialized value is accepted only as an array,
         * with objects refused, so an imported row cannot create PHP objects.
         */
        private static function decode_sources($raw) {
            if (is_array($raw)) {
                return $raw;
            }
            if (!is_string($raw) || '' === $raw) {
                return array();
            }

            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }

            if (function_exists('is_serialized') && is_serialized($raw)) {
                // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize, PluginCheck.Security.PHP.DiscouragedFunctions -- Legacy Rank Math data; objects are refused by allowed_classes.
                $decoded = @unserialize(trim($raw), array('allowed_classes' => false));
                if (is_array($decoded)) {
                    return $decoded;
                }
            }

            return array();
        }

        private static function import_yoast_redirects($table) {
            global $wpdb;
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- table name comes from this class's own allow-list ($wpdb->prefix . 'yoast_seo_redirects').
            $rows = $wpdb->get_results("SELECT origin, target, type, format FROM $table", ARRAY_A);
            if (!is_array($rows)) {
                return 0;
            }

            $list = self::existing_redirects();
            $added = 0;
            foreach ($rows as $row) {
                if (empty($row['origin']) || empty($row['target'])) {
                    continue;
                }
                if (isset($row['format']) && 'regex' === strtolower($row['format'])) {
                    continue;
                }
                if (self::queue_redirect($row['origin'], $row['target'], $row['type'], $list)) {
                    $added++;
                }
            }

            if ($added > 0) {
                update_option('gopixel_redirections', $list, false);
            }
            return $added;
        }

        private static function import_aioseo_redirects($table) {
            global $wpdb;
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- scheme probe on the allow-listed redirects table; table names cannot be placeholders.
            $columns = $wpdb->get_col("SHOW COLUMNS FROM $table", 0);
            if (!is_array($columns) || !in_array('source_url', $columns, true)) {
                return 0;
            }

            $target_col = in_array('target_url', $columns, true) ? 'target_url' : (in_array('destination_url', $columns, true) ? 'destination_url' : '');
            if ('' === $target_col) {
                return 0;
            }
            $code_col = in_array('redirect_code', $columns, true) ? 'redirect_code' : (in_array('redirect_type', $columns, true) ? 'redirect_type' : '');
            $select = 'source_url, ' . $target_col . ('' !== $code_col ? ', ' . $code_col : '');
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- $select and $table are column names read back from SHOW COLUMNS on the allow-listed table, never user input.
            $rows = $wpdb->get_results("SELECT $select FROM $table", ARRAY_A);
            if (!is_array($rows)) {
                return 0;
            }

            $list = self::existing_redirects();
            $added = 0;
            foreach ($rows as $row) {
                if (empty($row['source_url']) || empty($row[$target_col])) {
                    continue;
                }
                $code = ('' !== $code_col && isset($row[$code_col])) ? $row[$code_col] : 301;
                if (self::queue_redirect($row['source_url'], $row[$target_col], $code, $list)) {
                    $added++;
                }
            }

            if ($added > 0) {
                update_option('gopixel_redirections', $list, false);
            }
            return $added;
        }

        private static function existing_redirects() {
            $list = get_option('gopixel_redirections', array());
            return is_array($list) ? $list : array();
        }

        private static function queue_redirect($source, $target, $code, &$list) {
            $source = self::normalize_redirect_source($source);
            if ('' === $source) {
                return false;
            }

            $target = trim((string) $target);
            if ('' === $target || 0 === strpos($target, '//')) {
                return false;
            }
            if (!preg_match('~^https?://~i', $target) && '/' !== substr($target, 0, 1)) {
                return false;
            }

            if (strlen($source) > 1) {
                $source = untrailingslashit($source);
            }
            foreach ($list as $existing) {
                if (isset($existing['source']) && untrailingslashit($existing['source']) === $source) {
                    return false;
                }
            }

            $code = intval($code);
            if (!in_array($code, array(301, 302, 307, 308, 410, 451), true)) {
                $code = 301;
            }

            $id = md5($source);
            $list[$id] = array(
                'id'      => $id,
                'source'  => $source,
                'target'  => esc_url_raw($target),
                'code'    => $code,
                'hits'    => 0,
                'created' => current_time('mysql'),
            );
            return true;
        }

        private static function normalize_redirect_source($source) {
            $source = trim((string) $source);
            if ('' === $source || false !== strpos($source, '*') || false !== strpos($source, '(')) {
                return '';
            }
            if (preg_match('~^https?://~i', $source)) {
                $host = wp_parse_url($source, PHP_URL_HOST);
                $site_host = wp_parse_url(home_url(), PHP_URL_HOST);
                if (!$host || !$site_host || strtolower($host) !== strtolower($site_host)) {
                    return '';
                }
                $source = wp_parse_url($source, PHP_URL_PATH);
            }
            if ('' === $source) {
                return '';
            }
            if ('/' !== substr($source, 0, 1)) {
                $source = '/' . $source;
            }
            return $source;
        }
        public static function render_page() {
            $sources = self::get_sources();
            $history = get_option('gopixel_migration_history', array());
            if (!is_array($history)) {
                $history = array();
            }
            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only import result flags read after the redirect; nothing is saved on this request.
            $gopixel_query = array_map('sanitize_text_field', (array) wp_unslash($_GET));
            $gopixel_done_source    = isset($gopixel_query['gopixel_migration_done']) ? sanitize_key($gopixel_query['gopixel_migration_done']) : '';
            $gopixel_done_posts     = isset($gopixel_query['gopixel_posts']) ? absint($gopixel_query['gopixel_posts']) : 0;
            $gopixel_done_fields    = isset($gopixel_query['gopixel_fields']) ? absint($gopixel_query['gopixel_fields']) : 0;
            $gopixel_done_redirects = isset($gopixel_query['gopixel_redirects']) ? absint($gopixel_query['gopixel_redirects']) : 0;
            $gopixel_done_settings  = isset($gopixel_query['gopixel_settings']) ? absint($gopixel_query['gopixel_settings']) : 0;
            $gopixel_error_detail   = isset($gopixel_query['gopixel_error_detail']) ? sanitize_text_field(rawurldecode($gopixel_query['gopixel_error_detail'])) : '';
            ?>
            <div class="wrap gopixel-wrap">
                <h1><?php esc_html_e('Migration & Import', 'gopixel-seo-studio'); ?></h1>
                <p><?php esc_html_e('Move your SEO data from Rank Math, Yoast SEO or All in One SEO into GoPixel SEO Studio with one click. Source data is copied, never deleted.', 'gopixel-seo-studio'); ?></p>

                <?php if ('' !== $gopixel_done_source) : ?>
                    <?php
                    $done_source = $gopixel_done_source;
                    $done_name = isset($sources[$done_source]) ? $sources[$done_source]['name'] : $done_source;
                    $done_posts = $gopixel_done_posts;
                    $done_fields = $gopixel_done_fields;
                    $done_redirects = $gopixel_done_redirects;
                    $done_settings = $gopixel_done_settings;
                    ?>
                    <div class="notice notice-success is-dismissible">
                        <p>
                            <strong><?php echo esc_html(sprintf(/* translators: %s: name of the plugin the data was imported from. */ __('%s import complete.', 'gopixel-seo-studio'), $done_name)); ?></strong>
                            <?php echo esc_html(sprintf(/* translators: 1: posts updated, 2: fields imported, 3: redirects added, 4: settings imported. */ __('%1$d posts updated, %2$d fields imported, %3$d redirects added, %4$d settings imported.', 'gopixel-seo-studio'), $done_posts, $done_fields, $done_redirects, $done_settings)); ?>
                        </p>
                    </div>
                <?php endif; ?>

                <?php if (isset($gopixel_query['gopixel_migration_error'])) : ?>
                    <div class="notice notice-error is-dismissible">
                        <p><strong><?php esc_html_e('The import could not be completed.', 'gopixel-seo-studio'); ?></strong>
                        <?php
                        if ('' !== $gopixel_error_detail) {
                            echo ' ' . esc_html($gopixel_error_detail);
                        }
                        ?>
                        </p>
                    </div>
                <?php endif; ?>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:20px;">
                    <?php foreach ($sources as $slug => $source) : ?>
                        <?php
                        $stats = self::get_source_stats($slug);
                        $total = $stats['posts'] + $stats['settings'] + $stats['redirects'];
                        $last = isset($history[$slug]) ? $history[$slug] : null;
                        ?>
                        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                                <h2 style="margin:0;font-size:17px;"><?php echo esc_html($source['name']); ?></h2>
                                <span style="font-size:11px;font-weight:700;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:<?php echo $total > 0 ? '#dcfce7;color:#166534' : '#f1f5f9;color:#64748b'; ?>;">
                                    <?php echo $total > 0 ? esc_html__('Data found', 'gopixel-seo-studio') : esc_html__('No data', 'gopixel-seo-studio'); ?>
                                </span>
                            </div>
                            <p style="color:#475569;font-size:13px;min-height:54px;"><?php echo esc_html($source['description']); ?></p>

                            <div style="display:flex;gap:16px;margin:12px 0 16px;font-size:12px;color:#334155;">
                                <span><strong><?php echo intval($stats['posts']); ?></strong> <?php esc_html_e('posts', 'gopixel-seo-studio'); ?></span>
                                <span><strong><?php echo intval($stats['settings']); ?></strong> <?php esc_html_e('settings', 'gopixel-seo-studio'); ?></span>
                                <span><strong><?php echo intval($stats['redirects']); ?></strong> <?php esc_html_e('redirects', 'gopixel-seo-studio'); ?></span>
                            </div>

                            <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                                <input type="hidden" name="action" value="gopixel_run_migration" />
                                <input type="hidden" name="gopixel_source" value="<?php echo esc_attr($slug); ?>" />
                                <?php wp_nonce_field(self::NONCE, 'gopixel_migration_nonce'); ?>
                                <label style="display:block;font-size:12px;color:#475569;margin-bottom:12px;">
                                    <input type="checkbox" name="gopixel_overwrite" value="1" />
                                    <?php esc_html_e('Overwrite existing GoPixel values (default keeps values you already set)', 'gopixel-seo-studio'); ?>
                                </label>
                                <button type="submit" class="button button-primary" <?php disabled($total, 0); ?>>
                                    <?php esc_html_e('Import from this plugin', 'gopixel-seo-studio'); ?>
                                </button>
                            </form>

                            <?php if (is_array($last) && !empty($last['time'])) : ?>
                                <p style="margin:12px 0 0;font-size:11px;color:#64748b;">
                                    <?php echo esc_html(sprintf(/* translators: 1: date of the last import, 2: number of posts, 3: number of redirects. */ __('Last import: %1$s (%2$d posts, %3$d redirects)', 'gopixel-seo-studio'), $last['time'], intval($last['posts']), intval($last['redirects']))); ?>
                                </p>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>

                <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin-top:20px;max-width:960px;">
                    <h3 style="margin-top:0;"><?php esc_html_e('What gets imported', 'gopixel-seo-studio'); ?></h3>
                    <p style="margin-bottom:0;color:#475569;font-size:13px;">
                        <?php esc_html_e('Per-post titles, descriptions, focus keywords, canonical URLs, robots directives, social title/description/image, supported schema type, global title separator, webmaster verification codes, and exact-match redirects. Unsupported source template variables are removed. Nothing is changed in the source plugin, so you can switch back at any time.', 'gopixel-seo-studio'); ?>
                    </p>
                </div>
            </div>
            <?php
        }
    }
}
`;
