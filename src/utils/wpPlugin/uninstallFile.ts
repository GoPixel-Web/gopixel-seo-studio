export const UNINSTALL_PHP = `<?php
/**
 * GoPixel SEO Studio - Uninstall cleanup
 * Author: GoPixel (https://gopixel.in)
 * Developer: Kiran Mishra
 *
 * Data is only removed when the site owner explicitly enabled
 * "Delete all data on uninstall" in GoPixel SEO > General Settings.
 */

if (!defined('WP_UNINSTALL_PLUGIN')) {
    exit;
}

if (!get_option('gopixel_delete_data_on_uninstall')) {
    return;
}

global $wpdb;

// Only this plugin's own options are removed. A LIKE 'gopixel_%' query would
// also delete the settings of any other plugin that happens to use that
// prefix, so the names are listed explicitly. Add a name here whenever a
// module introduces a new option.
$gopixel_options = array(
    'gopixel_seo_options',
    'gopixel_active_modules',
    'gopixel_credentials',
    'gopixel_redirections',
    'gopixel_redirect_hits',
    'gopixel_404_logs',
    'gopixel_index_logs',
    'gopixel_seo_analyzer_report',
    'gopixel_ai_visibility_report',
    'gopixel_head_owner',
    'gopixel_rewrite_rules_version',
    'gopixel_delete_data_on_uninstall',
    'gopixel_last_migration',
    'gopixel_migration_history',
    'gopixel_meta_keys_migrated',
    'gopixel_legacy_options_migrated',
    'gopixel_module_defaults_migrated',
    'gopixel_credentials_migrated',
    'gopixel_split_notice_seen',
    'gopixel_sitemap_options',
    'gopixel_news_sitemap_options',
    'gopixel_video_sitemap_options',
    'gopixel_web_stories_options',
    'gopixel_podcast_options',
    'gopixel_rss_options',
    'gopixel_robots_txt',
    'gopixel_llms_txt_options',
    'gopixel_image_seo_options',
    'gopixel_analytics_options',
    'gopixel_webmaster_options',
    'gopixel_local_seo_options',
    'gopixel_toc_options',
    'gopixel_author_box_options',
    'gopixel_interlinking_options',
    'gopixel_woocommerce_options',
    'gopixel_acf_options',
    'gopixel_amp_options',
    'gopixel_bbpress_options',
    'gopixel_buddypress_options',
    'gopixel_ai_visibility_options',
);

$gopixel_placeholders = implode(', ', array_fill(0, count($gopixel_options), '%s'));
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare -- uninstall cleanup of the plugin's own options; $gopixel_placeholders is a generated list of %s placeholders for the array bound below.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name IN ({$gopixel_placeholders})", $gopixel_options));

// Cached transients created by the plugin.
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- uninstall cleanup of this plugin's own cached transients.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $wpdb->esc_like('_transient_gopixel_') . '%'));
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- uninstall cleanup of this plugin's own cached transients.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $wpdb->esc_like('_transient_timeout_gopixel_') . '%'));

// Post, term and user SEO metadata written by the plugin.
$gopixel_meta_like = $wpdb->esc_like('_gopixel_') . '%';
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- uninstall bulk delete of this plugin's own meta rows.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->postmeta} WHERE meta_key LIKE %s", $gopixel_meta_like));
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- uninstall bulk delete of this plugin's own meta rows.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->termmeta} WHERE meta_key LIKE %s", $gopixel_meta_like));
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- uninstall bulk delete of this plugin's own meta rows.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->usermeta} WHERE meta_key LIKE %s", $gopixel_meta_like));

// The video sitemap meta keys carry no leading underscore, so the LIKE pattern
// above does not match them.
$gopixel_plain_meta = array('gopixel_video_url', 'gopixel_video_duration');
foreach ($gopixel_plain_meta as $gopixel_meta_key) {
    delete_post_meta_by_key($gopixel_meta_key);
}

// Options in another plugin's namespace (rank_math_* and similar) are never
// deleted, even when a legacy GoPixel build wrote them.

// Queued IndexNow submissions. wp_unschedule_hook() removes the events that carry
// a URL argument; wp_clear_scheduled_hook() without args would leave them behind.
wp_unschedule_hook('gopixel_indexnow_submit');

wp_cache_flush();
`;
