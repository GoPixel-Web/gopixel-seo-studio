export const BUDDYPRESS_PHP = `<?php
/**
 * GoPixel SEO Studio - BuddyPress Social Community SEO Support
 *
 * Outputs SEO titles, OpenGraph tags, ProfilePage/Person Schema for BuddyPress
 * member profiles, groups, and directories with privacy-aware noindex options.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_BuddyPress')) {

    class GoPixel_BuddyPress {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('wp_head', array($this, 'output_buddypress_seo'), 3);
            add_filter('gopixel_seo_force_noindex', array($this, 'force_noindex'));
            add_filter('document_title_parts', array($this, 'filter_group_title'), 20);
        }

        /**
         * Applies the configured group title template.
         */
        public function filter_group_title($title_parts) {
            if (!function_exists('bp_is_group') || !bp_is_group()) {
                return $title_parts;
            }

            $opts = self::get_options();
            if (empty($opts['group_title_template'])) {
                return $title_parts;
            }

            $group_name = function_exists('bp_get_current_group_name') ? bp_get_current_group_name() : get_the_title();
            $title_parts['title'] = str_replace(
                array('%group%', '%sitename%'),
                array($group_name, get_bloginfo('name')),
                $opts['group_title_template']
            );

            return $title_parts;
        }

        /**
         * Noindexes the activity stream through the frontend's single robots tag.
         */
        public function force_noindex($force) {
            if ($force || !function_exists('is_buddypress') || !is_buddypress()) {
                return $force;
            }

            $opts = self::get_options();

            if (!empty($opts['noindex_activity']) && function_exists('bp_is_activity_component') && bp_is_activity_component()) {
                return true;
            }

            if (!empty($opts['noindex_private_groups']) && function_exists('bp_is_group') && bp_is_group() && function_exists('bp_get_current_group_id')) {
                $group_id = bp_get_current_group_id();
                if ($group_id && function_exists('groups_get_group')) {
                    $group = groups_get_group(array('group_id' => $group_id));
                    if ($group && isset($group->status) && 'public' !== $group->status) {
                        return true;
                    }
                }
            }

            return $force;
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_buddypress_options', array()),
                array(
                    'profile_title_template' => '%name% - Member Profile | %sitename%',
                    'group_title_template'   => '%group% - Community Group | %sitename%',
                    'enable_profile_schema'  => true,
                    'noindex_activity'       => true,
                    'noindex_private_groups' => true,
                    'output_opengraph'       => true,
                )
            );
        }

        public function output_buddypress_seo() {
            if (!function_exists('is_buddypress') || !is_buddypress()) {
                return;
            }
            $opts = self::get_options();

            if (function_exists('bp_is_user') && bp_is_user()) {
                $user_id = function_exists('bp_displayed_user_id') ? bp_displayed_user_id() : 0;
                if (!$user_id) return;
                $user = get_userdata($user_id);
                if (!$user) return;

                $name = $user->display_name;
                $bio  = get_user_meta($user_id, 'description', true);
                $url  = function_exists('bp_core_get_user_domain') ? bp_core_get_user_domain($user_id) : home_url('/');

                if (!empty($opts['output_opengraph'])) {
                    echo '<meta property="og:type" content="profile" />' . "\\n";
                    echo '<meta property="og:title" content="' . esc_attr($name) . '" />' . "\\n";
                    if (!empty($bio)) {
                        echo '<meta property="og:description" content="' . esc_attr(wp_trim_words($bio, 25)) . '" />' . "\\n";
                    }
                    echo '<meta property="og:url" content="' . esc_url($url) . '" />' . "\\n";
                }

                if (!empty($opts['enable_profile_schema'])) {
                    $schema = array(
                        '@context'   => 'https://schema.org',
                        '@type'      => 'ProfilePage',
                        'mainEntity' => array(
                            '@type'       => 'Person',
                            'name'        => $name,
                            'description' => !empty($bio) ? wp_strip_all_tags($bio) : '',
                            'url'         => $url,
                        ),
                    );
                    echo "\\n<!-- GoPixel SEO Studio BuddyPress ProfilePage Schema -->\\n";
                    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
                    echo '<script type="application/ld+json">' . gopixel_json_ld_encode($schema) . '</script>' . "\\n";
                }
            }
        }
    }
}
`;
