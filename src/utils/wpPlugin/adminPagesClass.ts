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
                ));
                add_settings_error('gopixel_messages', 'gopixel_img_saved', __('Image SEO settings saved.', 'gopixel-seo-studio'), 'updated');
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
                        <tr><th>Native Lazy Loading</th><td><?php esc_html_e('Handled by WordPress core, so the first image stays eager for a fast LCP.', 'gopixel-seo-studio'); ?></td></tr>
                    </table>
                    <p class="submit"><input type="submit" name="gopixel_save_image_seo" class="button button-primary" value="Save Image SEO Settings" /></p>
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
