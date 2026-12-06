export const ADMIN_PAGES_PHP = `<?php
/**
 * GoPixel SEO Studio - Extended Admin Pages & Form Handlers (v4.0 Modules)
 *
 * Renders WordPress Admin UI screens and handles nonce-verified saves for:
 * AI Visibility, SEO Analyzer, 404 Monitor, Link Counter, Schema Builder (35+ Types),
 * LLMs.txt, Image SEO, News Sitemap, Video Sitemap, Google Web Stories, Podcast,
 * ACF Support, AMP, bbPress, BuddyPress, and WooCommerce.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Admin_Pages')) {

    class GoPixel_Admin_Pages {

        public static function handle_module_saves() {
            if (!current_user_can('manage_options')) {
                return;
            }

            // Toggle single module
            if (isset($_POST['gopixel_toggle_module']) && check_admin_referer('gopixel_modules_nonce')) {
                $slug = sanitize_key(wp_unslash($_POST['gopixel_toggle_module']));
                $defaults = GoPixel_SEO_Studio_Plugin::get_default_modules();

                // Only known module slugs may be written to the option.
                if (!array_key_exists($slug, $defaults)) {
                    add_settings_error('gopixel_messages', 'gopixel_mod_unknown', __('Unknown module.', 'gopixel-seo-studio'), 'error');
                    return;
                }

                $mods = GoPixel_SEO_Studio_Plugin::get_active_modules();
                $mods[$slug] = empty($mods[$slug]);
                update_option('gopixel_active_modules', $mods);
                // The module set was already booted for this request, so a flush here would
                // persist the old rules. Drop them and let WordPress rebuild on the next load.
                delete_option('rewrite_rules');
                add_settings_error('gopixel_messages', 'gopixel_mod_toggled', __('Module state updated. Admin menu refreshed.', 'gopixel-seo-studio'), 'updated');
            }

            // Bulk module actions
            if (isset($_POST['gopixel_bulk_modules']) && check_admin_referer('gopixel_modules_nonce')) {
                $action = sanitize_key(wp_unslash($_POST['gopixel_bulk_modules']));
                $defaults = GoPixel_SEO_Studio_Plugin::get_default_modules();
                if ($action === 'enable_all') {
                    foreach ($defaults as $k => $v) {
                        $defaults[$k] = true;
                    }
                    update_option('gopixel_active_modules', $defaults);
                    delete_option('rewrite_rules');
                    add_settings_error('gopixel_messages', 'gopixel_mod_all', __('All modules enabled.', 'gopixel-seo-studio'), 'updated');
                } elseif ($action === 'recommended') {
                    update_option('gopixel_active_modules', $defaults);
                    delete_option('rewrite_rules');
                    add_settings_error('gopixel_messages', 'gopixel_mod_rec', __('Reset modules to recommended defaults.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Save AI Visibility
            if (isset($_POST['gopixel_save_ai_visibility']) && check_admin_referer('gopixel_ai_vis_nonce')) {
                $opts = array(
                    'brand_name'          => (isset($_POST['brand_name']) ? sanitize_text_field(wp_unslash($_POST['brand_name'])) : ''),
                    'primary_topic'       => (isset($_POST['primary_topic']) ? sanitize_text_field(wp_unslash($_POST['primary_topic'])) : ''),
                    'allow_gptbot'        => isset($_POST['allow_gptbot']),
                    'allow_perplexitybot' => isset($_POST['allow_perplexitybot']),
                    'allow_claudebot'     => isset($_POST['allow_claudebot']),
                    'allow_google_ext'    => isset($_POST['allow_google_ext']),
                    'allow_oai_searchbot' => isset($_POST['allow_oai_searchbot']),
                    'expose_llms_link'    => isset($_POST['expose_llms_link']),
                );
                update_option('gopixel_ai_visibility_options', $opts);
                if (class_exists('GoPixel_AI_Visibility')) {
                    GoPixel_AI_Visibility::run_local_audit();
                }
                add_settings_error('gopixel_messages', 'gopixel_aiv_saved', __('AI Visibility settings saved and audit updated.', 'gopixel-seo-studio'), 'updated');
            }

            // Run AI Visibility Audit
            if (isset($_POST['gopixel_run_ai_visibility']) && check_admin_referer('gopixel_ai_vis_run_nonce')) {
                if (class_exists('GoPixel_AI_Visibility')) {
                    GoPixel_AI_Visibility::run_local_audit();
                    add_settings_error('gopixel_messages', 'gopixel_aiv_ran', __('AI Visibility audit completed.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Run Site-Wide SEO Analyzer
            if (isset($_POST['gopixel_run_seo_analyzer']) && check_admin_referer('gopixel_analyzer_run_nonce')) {
                if (class_exists('GoPixel_SEO_Analyzer')) {
                    GoPixel_SEO_Analyzer::run_site_audit();
                    add_settings_error('gopixel_messages', 'gopixel_ana_ran', __('Site-wide SEO analysis completed.', 'gopixel-seo-studio'), 'updated');
                }
            }

            // Recalculate Link Counter
            if (isset($_POST['gopixel_recalc_links']) && check_admin_referer('gopixel_links_nonce')) {
                if (class_exists('GoPixel_Link_Counter')) {
                    $count = GoPixel_Link_Counter::recalculate_all();
                    add_settings_error('gopixel_messages', 'gopixel_links_done', sprintf(/* translators: %d: number of posts and pages scanned for links. */ __('Recalculated internal & external links across %d posts/pages.', 'gopixel-seo-studio'), $count), 'updated');
                }
            }

            // Save Image SEO
            if (isset($_POST['gopixel_save_image_seo']) && check_admin_referer('gopixel_image_seo_nonce')) {
                update_option('gopixel_image_seo_options', array(
                    'auto_alt'      => isset($_POST['auto_alt']),
                    'alt_format'    => (isset($_POST['alt_format']) ? sanitize_text_field(wp_unslash($_POST['alt_format'])) : ''),
                    'auto_title'    => isset($_POST['auto_title']),
                    'title_format'  => (isset($_POST['title_format']) ? sanitize_text_field(wp_unslash($_POST['title_format'])) : ''),
                    'casing'        => (isset($_POST['casing']) ? sanitize_text_field(wp_unslash($_POST['casing'])) : ''),
                    'add_lazy_load' => isset($_POST['add_lazy_load']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_img_saved', __('Image SEO settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save News Sitemap
            if (isset($_POST['gopixel_save_news_sitemap']) && check_admin_referer('gopixel_news_sitemap_nonce')) {
                update_option('gopixel_news_sitemap_options', array(
                    'publication_name'   => (isset($_POST['publication_name']) ? sanitize_text_field(wp_unslash($_POST['publication_name'])) : ''),
                    'language'           => (isset($_POST['language']) ? sanitize_text_field(wp_unslash($_POST['language'])) : ''),
                    'post_types'         => array('post'),
                    'exclude_categories' => (isset($_POST['exclude_categories']) ? sanitize_text_field(wp_unslash($_POST['exclude_categories'])) : ''),
                    'default_genres'     => (isset($_POST['default_genres']) ? sanitize_text_field(wp_unslash($_POST['default_genres'])) : ''),
                    'hours_window'       => max(1, (isset($_POST['hours_window']) ? intval(wp_unslash($_POST['hours_window'])) : 0)),
                ));
                flush_rewrite_rules();
                add_settings_error('gopixel_messages', 'gopixel_news_saved', __('News Sitemap settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Video Sitemap
            if (isset($_POST['gopixel_save_video_sitemap']) && check_admin_referer('gopixel_video_sitemap_nonce')) {
                update_option('gopixel_video_sitemap_options', array(
                    'post_types'       => array('post', 'page'),
                    'scan_youtube'     => isset($_POST['scan_youtube']),
                    'scan_vimeo'       => isset($_POST['scan_vimeo']),
                    'scan_mp4'         => isset($_POST['scan_mp4']),
                    'family_friendly'  => isset($_POST['family_friendly']),
                    'default_duration' => max(10, (isset($_POST['default_duration']) ? intval(wp_unslash($_POST['default_duration'])) : 0)),
                ));
                flush_rewrite_rules();
                add_settings_error('gopixel_messages', 'gopixel_vid_saved', __('Video Sitemap settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Web Stories
            if (isset($_POST['gopixel_save_web_stories']) && check_admin_referer('gopixel_web_stories_nonce')) {
                update_option('gopixel_web_stories_options', array(
                    'enable_sitemap'   => isset($_POST['enable_sitemap']),
                    'inject_opengraph' => isset($_POST['inject_opengraph']),
                    'inject_schema'    => isset($_POST['inject_schema']),
                    'publisher_name'   => (isset($_POST['publisher_name']) ? sanitize_text_field(wp_unslash($_POST['publisher_name'])) : ''),
                    'publisher_logo'   => (isset($_POST['publisher_logo']) ? esc_url_raw(wp_unslash($_POST['publisher_logo'])) : ''),
                    'max_stories'      => max(10, (isset($_POST['max_stories']) ? intval(wp_unslash($_POST['max_stories'])) : 0)),
                ));
                flush_rewrite_rules();
                add_settings_error('gopixel_messages', 'gopixel_ws_saved', __('Google Web Stories settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Podcast
            if (isset($_POST['gopixel_save_podcast']) && check_admin_referer('gopixel_podcast_nonce')) {
                update_option('gopixel_podcast_options', array(
                    'show_title'       => (isset($_POST['show_title']) ? sanitize_text_field(wp_unslash($_POST['show_title'])) : ''),
                    'show_description' => (isset($_POST['show_description']) ? sanitize_textarea_field(wp_unslash($_POST['show_description'])) : ''),
                    'author_name'      => (isset($_POST['author_name']) ? sanitize_text_field(wp_unslash($_POST['author_name'])) : ''),
                    'owner_email'      => (isset($_POST['owner_email']) ? sanitize_email(wp_unslash($_POST['owner_email'])) : ''),
                    'category'         => (isset($_POST['category']) ? sanitize_text_field(wp_unslash($_POST['category'])) : ''),
                    'language'         => (isset($_POST['language']) ? sanitize_text_field(wp_unslash($_POST['language'])) : ''),
                    'explicit'         => (isset($_POST['explicit']) ? sanitize_text_field(wp_unslash($_POST['explicit'])) : ''),
                    'cover_image'      => (isset($_POST['cover_image']) ? esc_url_raw(wp_unslash($_POST['cover_image'])) : ''),
                    'feed_slug'        => !empty($_POST['feed_slug']) ? sanitize_title(wp_unslash($_POST['feed_slug'])) : 'podcast',
                ));
                flush_rewrite_rules();
                add_settings_error('gopixel_messages', 'gopixel_pod_saved', __('Podcast RSS & Schema settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save ACF Support
            if (isset($_POST['gopixel_save_acf']) && check_admin_referer('gopixel_acf_nonce')) {
                update_option('gopixel_acf_options', array(
                    'scan_text_fields' => isset($_POST['scan_text_fields']),
                    'scan_repeaters'   => isset($_POST['scan_repeaters']),
                    'index_acf_images' => isset($_POST['index_acf_images']),
                    'enable_variables' => isset($_POST['enable_variables']),
                    'expose_rest_meta' => isset($_POST['expose_rest_meta']),
                    'excluded_fields'  => (isset($_POST['excluded_fields']) ? sanitize_text_field(wp_unslash($_POST['excluded_fields'])) : ''),
                ));
                add_settings_error('gopixel_messages', 'gopixel_acf_saved', __('ACF support settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save AMP Support
            if (isset($_POST['gopixel_save_amp']) && check_admin_referer('gopixel_amp_nonce')) {
                update_option('gopixel_amp_options', array(
                    'enable_amp_meta'            => isset($_POST['enable_amp_meta']),
                    'inject_schema'              => isset($_POST['inject_schema']),
                    'inject_opengraph'           => isset($_POST['inject_opengraph']),
                    'canonical_enforcement'      => isset($_POST['canonical_enforcement']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_amp_saved', __('AMP compatibility settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save bbPress Support
            if (isset($_POST['gopixel_save_bbpress']) && check_admin_referer('gopixel_bbpress_nonce')) {
                update_option('gopixel_bbpress_options', array(
                    'forum_title_template'  => (isset($_POST['forum_title_template']) ? sanitize_text_field(wp_unslash($_POST['forum_title_template'])) : ''),
                    'topic_title_template'  => (isset($_POST['topic_title_template']) ? sanitize_text_field(wp_unslash($_POST['topic_title_template'])) : ''),
                    'enable_forum_schema'   => isset($_POST['enable_forum_schema']),
                    'schema_mode'           => (isset($_POST['schema_mode']) ? sanitize_text_field(wp_unslash($_POST['schema_mode'])) : ''),
                    'noindex_replies'       => isset($_POST['noindex_replies']),
                    'noindex_user_profiles' => isset($_POST['noindex_user_profiles']),
                    'include_in_sitemap'    => isset($_POST['include_in_sitemap']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_bbp_saved', __('bbPress SEO settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save BuddyPress Support
            if (isset($_POST['gopixel_save_buddypress']) && check_admin_referer('gopixel_buddypress_nonce')) {
                update_option('gopixel_buddypress_options', array(
                    'profile_title_template' => (isset($_POST['profile_title_template']) ? sanitize_text_field(wp_unslash($_POST['profile_title_template'])) : ''),
                    'group_title_template'   => (isset($_POST['group_title_template']) ? sanitize_text_field(wp_unslash($_POST['group_title_template'])) : ''),
                    'enable_profile_schema'  => isset($_POST['enable_profile_schema']),
                    'noindex_activity'       => isset($_POST['noindex_activity']),
                    'noindex_private_groups' => isset($_POST['noindex_private_groups']),
                    'output_opengraph'       => isset($_POST['output_opengraph']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_bp_saved', __('BuddyPress SEO settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save robots.txt (file editor module)
            if (isset($_POST['gopixel_save_robots']) && check_admin_referer('gopixel_robots_nonce')) {
                $robots = (isset($_POST['gopixel_robots_txt']) ? sanitize_textarea_field(wp_unslash($_POST['gopixel_robots_txt'])) : '');
                if (class_exists('GoPixel_File_Editor')) {
                    GoPixel_File_Editor::save_robots_txt($robots);
                }
                add_settings_error('gopixel_messages', 'gopixel_robots_saved', __('robots.txt saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save RSS Feed Optimizer
            if (isset($_POST['gopixel_save_rss']) && check_admin_referer('gopixel_rss_nonce')) {
                update_option('gopixel_rss_options', array(
                    'enable_attribution' => isset($_POST['gopixel_rss_attribution']),
                    'before_text'        => (isset($_POST['gopixel_rss_before']) ? sanitize_text_field(wp_unslash($_POST['gopixel_rss_before'])) : ''),
                    'after_text'         => (isset($_POST['gopixel_rss_after']) ? sanitize_text_field(wp_unslash($_POST['gopixel_rss_after'])) : ''),
                    'strip_media'        => isset($_POST['gopixel_rss_strip_media']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_rss_saved', __('RSS feed settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save Schema Default
            if (isset($_POST['gopixel_save_schema']) && check_admin_referer('gopixel_schema_nonce')) {
                $opts = get_option('gopixel_seo_options', array());
                $opts['default_schema_type'] = (isset($_POST['default_schema_type']) ? sanitize_text_field(wp_unslash($_POST['default_schema_type'])) : '');
                update_option('gopixel_seo_options', $opts);
                add_settings_error('gopixel_messages', 'gopixel_schema_saved', __('Default Schema.org type updated.', 'gopixel-seo-studio'), 'updated');
            }

            // Save LLMs.txt
            if (isset($_POST['gopixel_save_llms']) && check_admin_referer('gopixel_llms_nonce')) {
                update_option('gopixel_llms_txt_options', array(
                    'enabled'      => isset($_POST['llms_enabled']),
                    'custom_intro' => (isset($_POST['custom_intro']) ? sanitize_textarea_field(wp_unslash($_POST['custom_intro'])) : ''),
                    'max_posts'    => (isset($_POST['max_posts']) ? max(10, absint(wp_unslash($_POST['max_posts']))) : 50),
                ));
                add_settings_error('gopixel_messages', 'gopixel_llms_saved', __('LLMs.txt settings saved.', 'gopixel-seo-studio'), 'updated');
            }

            // Save WooCommerce
            if (isset($_POST['gopixel_save_woocommerce']) && check_admin_referer('gopixel_woo_nonce')) {
                update_option('gopixel_woocommerce_options', array(
                    'enable_product_schema' => isset($_POST['enable_product_schema']),
                    'brand_name'            => (isset($_POST['brand_name']) ? sanitize_text_field(wp_unslash($_POST['brand_name'])) : ''),
                    'noindex_out_of_stock'  => isset($_POST['noindex_out_of_stock']),
                ));
                add_settings_error('gopixel_messages', 'gopixel_woo_saved', __('WooCommerce SEO settings saved.', 'gopixel-seo-studio'), 'updated');
            }
        }

        public static function render_ai_visibility_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_AI_Visibility') ? GoPixel_AI_Visibility::get_options() : array();
            $report = get_option('gopixel_ai_visibility_report');
            if (!is_array($report) && class_exists('GoPixel_AI_Visibility')) {
                $report = GoPixel_AI_Visibility::run_local_audit();
            }
            ?>
            <div class="wrap gopixel-wrap">
                <h1>AI Visibility (GEO &amp; Answer Engine Optimization)</h1>
                <p>Audit how ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews crawl and cite your WordPress site.</p>

                <div style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:960px;margin:16px 0;">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
                        <div>
                            <strong style="font-size:16px;">AI Visibility Score: <?php echo esc_html(isset($report['score']) ? $report['score'] : 0); ?> / 100</strong>
                            <div style="font-size:12px;color:#64748b;">Last audited: <?php echo esc_html(isset($report['timestamp']) ? $report['timestamp'] : 'Never'); ?></div>
                        </div>
                        <form method="post">
                            <?php wp_nonce_field('gopixel_ai_vis_run_nonce'); ?>
                            <button type="submit" name="gopixel_run_ai_visibility" class="button button-primary">Re-Run AI Visibility Audit</button>
                        </form>
                    </div>
                    <?php if (!empty($report['checks'])): ?>
                    <table class="widefat striped" style="margin-top:16px;">
                        <thead><tr><th>Signal</th><th>Status</th><th>Details</th></tr></thead>
                        <tbody>
                            <?php foreach ($report['checks'] as $chk): ?>
                            <tr>
                                <td><strong><?php echo esc_html($chk['title']); ?></strong></td>
                                <td><?php echo esc_html(ucfirst($chk['status'])); ?></td>
                                <td><?php echo esc_html($chk['detail']); ?></td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                    <?php endif; ?>
                </div>

                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:960px;">
                    <?php wp_nonce_field('gopixel_ai_vis_nonce'); ?>
                    <h3>AI Crawler Permissions (robots.txt)</h3>
                    <table class="form-table">
                        <tr><th>Brand Name</th><td><input type="text" name="brand_name" value="<?php echo esc_attr($opts['brand_name']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Primary Topic</th><td><input type="text" name="primary_topic" value="<?php echo esc_attr($opts['primary_topic']); ?>" class="large-text" /></td></tr>
                        <tr><th>Allowed AI Bots</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="allow_gptbot" <?php checked(!empty($opts['allow_gptbot'])); ?> /> Allow GPTBot (OpenAI)</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="allow_oai_searchbot" <?php checked(!empty($opts['allow_oai_searchbot'])); ?> /> Allow OAI-SearchBot (ChatGPT Search)</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="allow_perplexitybot" <?php checked(!empty($opts['allow_perplexitybot'])); ?> /> Allow PerplexityBot</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="allow_claudebot" <?php checked(!empty($opts['allow_claudebot'])); ?> /> Allow ClaudeBot (Anthropic)</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="allow_google_ext" <?php checked(!empty($opts['allow_google_ext'])); ?> /> Allow Google-Extended (Gemini / AI Overviews)</label>
                            <label style="display:block;"><input type="checkbox" name="expose_llms_link" <?php checked(!empty($opts['expose_llms_link'])); ?> /> Output <code>&lt;link rel="alternate" type="text/markdown" href="/llms.txt"&gt;</code> in head</label>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_ai_visibility" class="button button-primary" value="Save AI Visibility Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_seo_analyzer_page() {
            settings_errors('gopixel_messages');
            $report = get_option('gopixel_seo_analyzer_report');
            if (!is_array($report) && class_exists('GoPixel_SEO_Analyzer')) {
                $report = GoPixel_SEO_Analyzer::run_site_audit();
            }
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Site-Wide SEO Analyzer</h1>
                <p>Comprehensive technical, security, performance, and AI readiness inspection for your live WordPress installation.</p>
                <div style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:1000px;margin-top:16px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
                        <div>
                            <strong style="font-size:20px;">Overall Site Score: <?php echo esc_html(isset($report['score']) ? $report['score'] : 0); ?> / 100</strong>
                            <div style="font-size:12px;color:#64748b;">
                                Passed: <?php echo esc_html(isset($report['passed']) ? $report['passed'] : 0); ?> &middot;
                                Warnings: <?php echo esc_html(isset($report['warnings']) ? $report['warnings'] : 0); ?> &middot;
                                Failed: <?php echo esc_html(isset($report['failed']) ? $report['failed'] : 0); ?>
                            </div>
                        </div>
                        <form method="post">
                            <?php wp_nonce_field('gopixel_analyzer_run_nonce'); ?>
                            <button type="submit" name="gopixel_run_seo_analyzer" class="button button-primary">Run Fresh Site Audit</button>
                        </form>
                    </div>
                    <?php if (!empty($report['checks'])): ?>
                    <table class="widefat striped">
                        <thead><tr><th>Category</th><th>Check</th><th>Status</th><th>Metric</th><th>Recommended Action</th></tr></thead>
                        <tbody>
                            <?php foreach ($report['checks'] as $c): ?>
                            <tr>
                                <td><?php echo esc_html($c['category']); ?></td>
                                <td><strong><?php echo esc_html($c['title']); ?></strong><br/><span style="color:#64748b;font-size:12px;"><?php echo esc_html($c['detail']); ?></span></td>
                                <td><strong><?php echo esc_html(ucfirst($c['status'])); ?></strong></td>
                                <td><code><?php echo esc_html($c['metric']); ?></code></td>
                                <td><?php echo esc_html($c['fix']); ?></td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                    <?php endif; ?>
                </div>
            </div>
            <?php
        }

        public static function render_404_monitor_page() {
            settings_errors('gopixel_messages');
            $logs = class_exists('GoPixel_Redirections') ? GoPixel_Redirections::get_404_logs() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>404 Error Monitor</h1>
                <p>Track broken URLs hitting your WordPress site and convert them into 301 redirects in one click.</p>
                <div style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:1000px;margin-top:16px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                        <strong>Logged 404 URLs (<?php echo count($logs); ?>)</strong>
                        <form method="post">
                            <?php wp_nonce_field('gopixel_clear_404_nonce'); ?>
                            <button type="submit" name="gopixel_clear_404" class="button">Clear All 404 Logs</button>
                        </form>
                    </div>
                    <table class="widefat striped">
                        <thead><tr><th>Broken URI</th><th>Hits</th><th>Referer</th><th>Last Hit</th><th>Action</th></tr></thead>
                        <tbody>
                            <?php if (empty($logs)): ?>
                            <tr><td colspan="5">No 404 errors logged yet.</td></tr>
                            <?php else: foreach ($logs as $row): ?>
                            <tr>
                                <td><code><?php echo esc_html(isset($row['uri']) ? $row['uri'] : ''); ?></code></td>
                                <td><?php echo esc_html(isset($row['hits']) ? $row['hits'] : 1); ?></td>
                                <td><?php echo esc_html(!empty($row['referer']) ? $row['referer'] : 'Direct'); ?></td>
                                <td><?php echo esc_html(isset($row['last_accessed']) ? $row['last_accessed'] : ''); ?></td>
                                <td><a class="button button-small" href="<?php echo esc_url(admin_url('admin.php?page=gopixel-redirections&prefill_source=' . urlencode(isset($row['uri']) ? $row['uri'] : ''))); ?>">Redirect 301</a></td>
                            </tr>
                            <?php endforeach; endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>
            <?php
        }

        public static function render_link_counter_page() {
            settings_errors('gopixel_messages');
            $posts = get_posts(array('post_type' => array('post', 'page'), 'post_status' => 'publish', 'numberposts' => 50));
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Link Counter &amp; Orphan Page Detector</h1>
                <p>Inspect internal outbound, external outbound, and incoming links across published posts and pages.</p>
                <div style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:1000px;margin-top:16px;">
                    <form method="post" style="margin-bottom:16px;">
                        <?php wp_nonce_field('gopixel_links_nonce'); ?>
                        <button type="submit" name="gopixel_recalc_links" class="button button-primary">Recalculate All Site Links</button>
                    </form>
                    <table class="widefat striped">
                        <thead><tr><th>Title</th><th>Type</th><th>Internal Out</th><th>External Out</th><th>Incoming Internal</th><th>Status</th></tr></thead>
                        <tbody>
                            <?php foreach ($posts as $p):
                                $int = intval(get_post_meta($p->ID, '_gopixel_internal_links', true));
                                $ext = intval(get_post_meta($p->ID, '_gopixel_external_links', true));
                                $inc = intval(get_post_meta($p->ID, '_gopixel_incoming_links', true));
                            ?>
                            <tr>
                                <td><a href="<?php echo esc_url(get_edit_post_link($p->ID)); ?>"><strong><?php echo esc_html(get_the_title($p->ID)); ?></strong></a></td>
                                <td><?php echo esc_html($p->post_type); ?></td>
                                <td><?php echo (int) $int; ?></td>
                                <td><?php echo (int) $ext; ?></td>
                                <td><strong><?php echo (int) $inc; ?></strong></td>
                                <td><?php echo $inc === 0 ? '<span style="color:#dc2626;font-weight:600;">Orphan Page</span>' : '<span style="color:#16a34a;">Linked</span>'; ?></td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
            <?php
        }

        public static function render_schema_page() {
            settings_errors('gopixel_messages');
            $opts = get_option('gopixel_seo_options', array());
            $default_type = !empty($opts['default_schema_type']) ? $opts['default_schema_type'] : 'Article';
            $types = class_exists('GoPixel_Schema') ? GoPixel_Schema::get_supported_types() : array('Article');
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Schema (Structured Data) &mdash; <?php echo count($types); ?> Supported Types</h1>
                <p>Configure your global default Schema.org entity type. Individual posts can override this in the GoPixel SEO editor panel.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:960px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_schema_nonce'); ?>
                    <table class="form-table">
                        <tr>
                            <th><label for="default_schema_type">Default Global Schema Type</label></th>
                            <td>
                                <select id="default_schema_type" name="default_schema_type">
                                    <?php foreach ($types as $t): ?>
                                        <option value="<?php echo esc_attr($t); ?>" <?php selected($default_type, $t); ?>><?php echo esc_html($t); ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </td>
                        </tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_schema" class="button button-primary" value="Save Default Schema" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_llms_txt_page() {
            settings_errors('gopixel_messages');
            $opts = wp_parse_args(get_option('gopixel_llms_txt_options', array()), array('enabled' => true, 'custom_intro' => '', 'max_posts' => 50));
            ?>
            <div class="wrap gopixel-wrap">
                <h1>LLMs.txt AI Model Index</h1>
                <p>Serve curated Markdown indexes at <a href="<?php echo esc_url(home_url('/llms.txt')); ?>" target="_blank">/llms.txt</a> and <a href="<?php echo esc_url(home_url('/llms-full.txt')); ?>" target="_blank">/llms-full.txt</a>.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_llms_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Enable Endpoints</th><td><label><input type="checkbox" name="llms_enabled" <?php checked(!empty($opts['enabled'])); ?> /> Serve /llms.txt and /llms-full.txt</label></td></tr>
                        <tr><th>Custom Brand Context</th><td><textarea name="custom_intro" rows="4" class="large-text"><?php echo esc_textarea($opts['custom_intro']); ?></textarea></td></tr>
                        <tr><th>Max Indexed Posts</th><td><input type="number" name="max_posts" value="<?php echo esc_attr($opts['max_posts']); ?>" min="10" max="500" class="small-text" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_llms" class="button button-primary" value="Save LLMs.txt Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_image_seo_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Image_Seo') ? GoPixel_Image_Seo::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Image SEO Automation</h1>
                <p>Automatically populate missing image ALT and Title attributes using variables: <code>%title%</code>, <code>%filename%</code>, <code>%sitename%</code>, <code>%focuskw%</code>.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_image_seo_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Auto Missing ALT</th><td><label><input type="checkbox" name="auto_alt" <?php checked(!empty($opts['auto_alt'])); ?> /> Inject ALT attribute when missing</label></td></tr>
                        <tr><th>ALT Template</th><td><input type="text" name="alt_format" value="<?php echo esc_attr($opts['alt_format']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Auto Missing Title</th><td><label><input type="checkbox" name="auto_title" <?php checked(!empty($opts['auto_title'])); ?> /> Inject Title attribute when missing</label></td></tr>
                        <tr><th>Title Template</th><td><input type="text" name="title_format" value="<?php echo esc_attr($opts['title_format']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Text Casing</th><td>
                            <select name="casing">
                                <option value="titlecase" <?php selected($opts['casing'], 'titlecase'); ?>>Title Case</option>
                                <option value="sentence" <?php selected($opts['casing'], 'sentence'); ?>>Sentence case</option>
                                <option value="lowercase" <?php selected($opts['casing'], 'lowercase'); ?>>lowercase</option>
                                <option value="none" <?php selected($opts['casing'], 'none'); ?>>Unchanged</option>
                            </select>
                        </td></tr>
                        <tr><th>Native Lazy Loading</th><td><label><input type="checkbox" name="add_lazy_load" <?php checked(!empty($opts['add_lazy_load'])); ?> /> Add <code>loading="lazy"</code> to post images</label></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_image_seo" class="button button-primary" value="Save Image SEO Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_news_sitemap_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_News_Sitemap') ? GoPixel_News_Sitemap::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Google News Sitemap</h1>
                <p>Live endpoint: <a href="<?php echo esc_url(home_url('/news-sitemap.xml')); ?>" target="_blank"><?php echo esc_html(home_url('/news-sitemap.xml')); ?></a></p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_news_sitemap_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Publication Name</th><td><input type="text" name="publication_name" value="<?php echo esc_attr($opts['publication_name']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Language (ISO 639)</th><td><input type="text" name="language" value="<?php echo esc_attr($opts['language']); ?>" class="small-text" /></td></tr>
                        <tr><th>Sliding Window (Hours)</th><td><input type="number" name="hours_window" value="<?php echo esc_attr($opts['hours_window']); ?>" min="1" max="168" class="small-text" /> <span class="description">Google News standard is 48 hours.</span></td></tr>
                        <tr><th>Default Genres</th><td><input type="text" name="default_genres" value="<?php echo esc_attr($opts['default_genres']); ?>" class="regular-text" placeholder="PressRelease, Blog, Opinion" /></td></tr>
                        <tr><th>Exclude Category IDs</th><td><input type="text" name="exclude_categories" value="<?php echo esc_attr($opts['exclude_categories']); ?>" class="regular-text" placeholder="e.g. 12, 18" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_news_sitemap" class="button button-primary" value="Save News Sitemap Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_video_sitemap_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Video_Image_Sitemap') ? GoPixel_Video_Image_Sitemap::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Video Sitemap</h1>
                <p>Live endpoint: <a href="<?php echo esc_url(home_url('/video-sitemap.xml')); ?>" target="_blank"><?php echo esc_html(home_url('/video-sitemap.xml')); ?></a></p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_video_sitemap_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Video Sources</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="scan_youtube" <?php checked(!empty($opts['scan_youtube'])); ?> /> Auto-detect YouTube embeds</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="scan_vimeo" <?php checked(!empty($opts['scan_vimeo'])); ?> /> Auto-detect Vimeo &amp; Wistia embeds</label>
                            <label style="display:block;"><input type="checkbox" name="scan_mp4" <?php checked(!empty($opts['scan_mp4'])); ?> /> Auto-detect HTML5 MP4 video files</label>
                        </td></tr>
                        <tr><th>Family Friendly</th><td><label><input type="checkbox" name="family_friendly" <?php checked(!empty($opts['family_friendly'])); ?> /> Mark videos as family_friendly=yes</label></td></tr>
                        <tr><th>Fallback Duration (sec)</th><td><input type="number" name="default_duration" value="<?php echo esc_attr($opts['default_duration']); ?>" class="small-text" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_video_sitemap" class="button button-primary" value="Save Video Sitemap Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_web_stories_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Web_Stories') ? GoPixel_Web_Stories::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Google Web Stories SEO</h1>
                <p>Live Web Stories Sitemap: <a href="<?php echo esc_url(home_url('/web-story-sitemap.xml')); ?>" target="_blank"><?php echo esc_html(home_url('/web-story-sitemap.xml')); ?></a></p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_web_stories_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Enable Sitemap</th><td><label><input type="checkbox" name="enable_sitemap" <?php checked(!empty($opts['enable_sitemap'])); ?> /> Generate /web-story-sitemap.xml</label></td></tr>
                        <tr><th>OpenGraph Tags</th><td><label><input type="checkbox" name="inject_opengraph" <?php checked(!empty($opts['inject_opengraph'])); ?> /> Inject AMP-safe OpenGraph tags in story head</label></td></tr>
                        <tr><th>Schema Markup</th><td><label><input type="checkbox" name="inject_schema" <?php checked(!empty($opts['inject_schema'])); ?> /> Output Article/Story JSON-LD</label></td></tr>
                        <tr><th>Publisher Name</th><td><input type="text" name="publisher_name" value="<?php echo esc_attr($opts['publisher_name']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Publisher Logo URL</th><td><input type="url" name="publisher_logo" value="<?php echo esc_attr($opts['publisher_logo']); ?>" class="large-text" /></td></tr>
                        <tr><th>Max Stories</th><td><input type="number" name="max_stories" value="<?php echo esc_attr($opts['max_stories']); ?>" class="small-text" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_web_stories" class="button button-primary" value="Save Web Stories Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_podcast_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_Podcast') ? GoPixel_Podcast::get_options() : array();
            $feed_url = home_url('/feed/' . sanitize_title($opts['feed_slug']) . '/');
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Podcast RSS Feed &amp; Schema</h1>
                <p>Apple Podcasts &amp; Spotify Feed URL: <a href="<?php echo esc_url($feed_url); ?>" target="_blank"><?php echo esc_html($feed_url); ?></a></p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_podcast_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Show Title</th><td><input type="text" name="show_title" value="<?php echo esc_attr($opts['show_title']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Show Description</th><td><textarea name="show_description" rows="3" class="large-text"><?php echo esc_textarea($opts['show_description']); ?></textarea></td></tr>
                        <tr><th>Host / Author</th><td><input type="text" name="author_name" value="<?php echo esc_attr($opts['author_name']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Owner Email</th><td><input type="email" name="owner_email" value="<?php echo esc_attr($opts['owner_email']); ?>" class="regular-text" /></td></tr>
                        <tr><th>iTunes Category</th><td><input type="text" name="category" value="<?php echo esc_attr($opts['category']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Language</th><td><input type="text" name="language" value="<?php echo esc_attr($opts['language']); ?>" class="small-text" /></td></tr>
                        <tr><th>Explicit Content</th><td>
                            <select name="explicit">
                                <option value="false" <?php selected($opts['explicit'], 'false'); ?>>Clean (false)</option>
                                <option value="true" <?php selected($opts['explicit'], 'true'); ?>>Explicit (true)</option>
                            </select>
                        </td></tr>
                        <tr><th>Cover Artwork URL</th><td><input type="url" name="cover_image" value="<?php echo esc_attr($opts['cover_image']); ?>" class="large-text" placeholder="3000x3000 JPG/PNG" /></td></tr>
                        <tr><th>Feed Slug</th><td><input type="text" name="feed_slug" value="<?php echo esc_attr($opts['feed_slug']); ?>" class="regular-text" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_podcast" class="button button-primary" value="Save Podcast Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_acf_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_ACF') ? GoPixel_ACF::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>Advanced Custom Fields (ACF) Support</h1>
                <p>Analyze custom ACF content fields during SEO scoring, expose ACF images to sitemaps, and use <code>%acf(field_name)%</code> variables.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_acf_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Content Analysis</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="scan_text_fields" <?php checked(!empty($opts['scan_text_fields'])); ?> /> Scan ACF Text &amp; WYSIWYG fields in SEO Analyzer</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="scan_repeaters" <?php checked(!empty($opts['scan_repeaters'])); ?> /> Recursively scan Repeater &amp; Flexible Content fields</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="index_acf_images" <?php checked(!empty($opts['index_acf_images'])); ?> /> Include ACF Image &amp; Gallery fields in /image-sitemap.xml</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="enable_variables" <?php checked(!empty($opts['enable_variables'])); ?> /> Enable <code>%acf(field_name)%</code> variable replacement</label>
                            <label style="display:block;"><input type="checkbox" name="expose_rest_meta" <?php checked(!empty($opts['expose_rest_meta'])); ?> /> Expose SEO + ACF meta in WP REST API for Headless CMS</label>
                        </td></tr>
                        <tr><th>Excluded Field Names</th><td><input type="text" name="excluded_fields" value="<?php echo esc_attr($opts['excluded_fields']); ?>" class="large-text" placeholder="internal_notes, private_key" /></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_acf" class="button button-primary" value="Save ACF Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_amp_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_AMP') ? GoPixel_AMP::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>AMP &amp; AMPforWP Compatibility</h1>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_amp_nonce'); ?>
                    <table class="form-table">
                        <tr><th>AMP Head Injection</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="enable_amp_meta" <?php checked(!empty($opts['enable_amp_meta'])); ?> /> Output GoPixel meta description &amp; tags on AMP pages</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="canonical_enforcement" <?php checked(!empty($opts['canonical_enforcement'])); ?> /> Enforce canonical link back to primary HTML page</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="inject_opengraph" <?php checked(!empty($opts['inject_opengraph'])); ?> /> Inject OpenGraph tags in AMP head</label>
                            <label style="display:block;"><input type="checkbox" name="inject_schema" <?php checked(!empty($opts['inject_schema'])); ?> /> Inject GoPixel JSON-LD Schema in AMP head</label>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_amp" class="button button-primary" value="Save AMP Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_bbpress_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_bbPress') ? GoPixel_bbPress::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>bbPress Forums SEO</h1>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_bbpress_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Forum Title Template</th><td><input type="text" name="forum_title_template" value="<?php echo esc_attr($opts['forum_title_template']); ?>" class="large-text" /></td></tr>
                        <tr><th>Topic Title Template</th><td><input type="text" name="topic_title_template" value="<?php echo esc_attr($opts['topic_title_template']); ?>" class="large-text" /></td></tr>
                        <tr><th>Topic Schema Type</th><td>
                            <select name="schema_mode">
                                <option value="DiscussionForumPosting" <?php selected($opts['schema_mode'], 'DiscussionForumPosting'); ?>>DiscussionForumPosting (Google Forums)</option>
                                <option value="QAPage" <?php selected($opts['schema_mode'], 'QAPage'); ?>>QAPage (Q&amp;A Rich Results)</option>
                            </select>
                        </td></tr>
                        <tr><th>Indexing Rules</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="enable_forum_schema" <?php checked(!empty($opts['enable_forum_schema'])); ?> /> Enable JSON-LD Schema on bbPress topics</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="noindex_replies" <?php checked(!empty($opts['noindex_replies'])); ?> /> Noindex standalone Reply permalinks</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="noindex_user_profiles" <?php checked(!empty($opts['noindex_user_profiles'])); ?> /> Noindex bbPress user profile pages</label>
                            <label style="display:block;"><input type="checkbox" name="include_in_sitemap" <?php checked(!empty($opts['include_in_sitemap'])); ?> /> Include public forums &amp; topics in XML Sitemap</label>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_bbpress" class="button button-primary" value="Save bbPress Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_buddypress_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_BuddyPress') ? GoPixel_BuddyPress::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>BuddyPress Community SEO</h1>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_buddypress_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Member Profile Title</th><td><input type="text" name="profile_title_template" value="<?php echo esc_attr($opts['profile_title_template']); ?>" class="large-text" /></td></tr>
                        <tr><th>Group Title Template</th><td><input type="text" name="group_title_template" value="<?php echo esc_attr($opts['group_title_template']); ?>" class="large-text" /></td></tr>
                        <tr><th>Community Controls</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="enable_profile_schema" <?php checked(!empty($opts['enable_profile_schema'])); ?> /> Output ProfilePage &amp; Person Schema on member profiles</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="output_opengraph" <?php checked(!empty($opts['output_opengraph'])); ?> /> Output OpenGraph profile metadata</label>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="noindex_activity" <?php checked(!empty($opts['noindex_activity'])); ?> /> Noindex activity stream feeds</label>
                            <label style="display:block;"><input type="checkbox" name="noindex_private_groups" <?php checked(!empty($opts['noindex_private_groups'])); ?> /> Noindex private or hidden groups</label>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_buddypress" class="button button-primary" value="Save BuddyPress Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_woocommerce_page() {
            settings_errors('gopixel_messages');
            $opts = wp_parse_args(get_option('gopixel_woocommerce_options', array()), array(
                'enable_product_schema' => true,
                'brand_name'            => get_bloginfo('name'),
                'noindex_out_of_stock'  => false,
            ));
            ?>
            <div class="wrap gopixel-wrap">
                <h1>WooCommerce SEO &amp; Product Schema</h1>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_woo_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Default Store Brand</th><td><input type="text" name="brand_name" value="<?php echo esc_attr($opts['brand_name']); ?>" class="regular-text" /></td></tr>
                        <tr><th>Store Optimization</th><td>
                            <label style="display:block;margin-bottom:6px;"><input type="checkbox" name="enable_product_schema" <?php checked(!empty($opts['enable_product_schema'])); ?> /> Output Product, Offer, GTIN/SKU &amp; AggregateRating JSON-LD</label>
                            <label style="display:block;"><input type="checkbox" name="noindex_out_of_stock" <?php checked(!empty($opts['noindex_out_of_stock'])); ?> /> Noindex permanently out-of-stock products</label>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_woocommerce" class="button button-primary" value="Save WooCommerce Settings" /></p>
                </form>
            </div>
            <?php
        }

        public static function render_file_editor_page() {
            settings_errors('gopixel_messages');
            $custom = get_option('gopixel_robots_txt', '');
            $default = class_exists('GoPixel_File_Editor') ? GoPixel_File_Editor::get_default_robots() : '';
            ?>
            <div class="wrap gopixel-wrap">
                <h1>robots.txt Manager</h1>
                <p>These rules are served through the WordPress <code>robots_txt</code> filter, so the file is generated dynamically and no server file permissions are needed.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_robots_nonce'); ?>
                    <table class="form-table">
                        <tr><th>robots.txt content</th><td>
                            <textarea name="gopixel_robots_txt" rows="12" class="large-text code" placeholder="Leave empty to use the default rules below"><?php echo esc_textarea($custom); ?></textarea>
                            <p class="description">Empty means the default rules are used. Saved content replaces them entirely.</p>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_robots" class="button button-primary" value="Save robots.txt" /></p>
                </form>
                <h2 style="margin-top:24px;">Default rules (used when the field is empty)</h2>
                <pre style="background:#0f172a;color:#e2e8f0;padding:16px;border-radius:8px;max-width:900px;overflow:auto;"><?php echo esc_html($default); ?></pre>
                <p><a href="<?php echo esc_url(home_url('/robots.txt')); ?>" target="_blank" rel="noopener noreferrer">View live robots.txt &rarr;</a></p>
                <p class="description">If Settings &rarr; Reading has &ldquo;Discourage search engines from indexing this site&rdquo; checked, WordPress serves <code>Disallow: /</code> and these rules are ignored.</p>
            </div>
            <?php
        }

        public static function render_rss_feed_page() {
            settings_errors('gopixel_messages');
            $opts = class_exists('GoPixel_RSS_Feed') ? GoPixel_RSS_Feed::get_options() : array();
            ?>
            <div class="wrap gopixel-wrap">
                <h1>RSS Feed Optimizer</h1>
                <p>Adds attribution before and after every feed entry and can strip embedded media, so scrapers cannot republish full posts from your feed.</p>
                <form method="post" style="background:#fff;padding:20px;border:1px solid #e2e8f0;border-radius:10px;max-width:900px;margin-top:16px;">
                    <?php wp_nonce_field('gopixel_rss_nonce'); ?>
                    <table class="form-table">
                        <tr><th>Attribution</th><td>
                            <label><input type="checkbox" name="gopixel_rss_attribution" <?php checked(!empty($opts['enable_attribution'])); ?> /> Append attribution to feed entries</label>
                        </td></tr>
                        <tr><th>Before content</th><td>
                            <input type="text" name="gopixel_rss_before" value="<?php echo esc_attr($opts['before_text']); ?>" class="large-text" placeholder="e.g. Originally published on %site%" />
                            <p class="description">Leave empty to add nothing before the content.</p>
                        </td></tr>
                        <tr><th>After content</th><td>
                            <input type="text" name="gopixel_rss_after" value="<?php echo esc_attr($opts['after_text']); ?>" class="large-text" />
                        </td></tr>
                        <tr><th>Media</th><td>
                            <label><input type="checkbox" name="gopixel_rss_strip_media" <?php checked(!empty($opts['strip_media'])); ?> /> Strip images, video, audio, figures, and iframes from feed content</label>
                        </td></tr>
                        <tr><th>Variables</th><td>
                            <code>%site%</code> <code>%url%</code> <code>%link%</code> <code>%title%</code> <code>%author%</code> <code>%year%</code>
                        </td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_rss" class="button button-primary" value="Save RSS Settings" /></p>
                </form>
                <p><a href="<?php echo esc_url(get_bloginfo('rss2_url')); ?>" target="_blank" rel="noopener noreferrer">Preview your main feed &rarr;</a></p>
            </div>
            <?php
        }
    }
}
`;
