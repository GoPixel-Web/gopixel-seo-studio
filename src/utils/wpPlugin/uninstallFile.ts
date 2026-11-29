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

$gopixel_option_like = $wpdb->esc_like('gopixel_') . '%';
$gopixel_meta_like   = $wpdb->esc_like('_gopixel_') . '%';

// Plugin options, including module settings, reports and migration history.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $gopixel_option_like));

// Cached transients created by the plugin.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $wpdb->esc_like('_transient_gopixel_') . '%'));
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s", $wpdb->esc_like('_transient_timeout_gopixel_') . '%'));

// Post, term and user SEO metadata.
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->postmeta} WHERE meta_key LIKE %s", $gopixel_meta_like));
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->termmeta} WHERE meta_key LIKE %s", $gopixel_meta_like));
$wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->usermeta} WHERE meta_key LIKE %s", $gopixel_meta_like));

// Options in another plugin's namespace (rank_math_*) are never deleted, even
// when a legacy GoPixel build wrote them.

wp_cache_flush();
`;
