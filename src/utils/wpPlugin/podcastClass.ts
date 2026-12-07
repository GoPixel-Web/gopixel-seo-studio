export const PODCAST_PHP = `<?php
/**
 * GoPixel SEO Studio - Podcast RSS Feed & Schema Engine
 *
 * Publishes an Apple Podcasts / Spotify compliant RSS feed at /feed/podcast,
 * registers per-episode audio metadata, and outputs PodcastSeries + PodcastEpisode JSON-LD.
 *
 * @package GoPixel_SEO_Studio
 * @author  GoPixel (Kiran Mishra)
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Podcast')) {

    class GoPixel_Podcast {

        private static $instance = null;

        public static function get_instance() {
            if (null === self::$instance) {
                self::$instance = new self();
            }
            return self::$instance;
        }

        public function __construct() {
            add_action('init', array($this, 'register_podcast_feed'));
            add_action('add_meta_boxes', array($this, 'add_episode_metabox'));
            add_action('save_post', array($this, 'save_episode_meta'), 10, 2);
            add_action('wp_head', array($this, 'output_podcast_schema'), 5);
        }

        public static function get_options() {
            return wp_parse_args(
                get_option('gopixel_podcast_options', array()),
                array(
                    'show_title'       => get_bloginfo('name') . ' Podcast',
                    'show_description' => get_bloginfo('description'),
                    'author_name'      => get_bloginfo('name'),
                    'owner_email'      => get_option('admin_email'),
                    'category'         => 'Technology',
                    'language'         => 'en-us',
                    'explicit'         => 'false',
                    'cover_image'      => '',
                    'feed_slug'        => 'podcast',
                )
            );
        }

        public function register_podcast_feed() {
            $opts = self::get_options();
            $slug = !empty($opts['feed_slug']) ? sanitize_title($opts['feed_slug']) : 'podcast';
            add_feed($slug, array($this, 'render_podcast_rss'));
        }

        public function add_episode_metabox() {
            add_meta_box(
                'gopixel_podcast_episode',
                __('GoPixel Podcast Episode Details', 'gopixel-seo-studio'),
                array($this, 'render_episode_metabox'),
                'post',
                'normal',
                'default'
            );
        }

        public function render_episode_metabox($post) {
            wp_nonce_field('gopixel_podcast_meta', 'gopixel_podcast_nonce');
            $audio_url = get_post_meta($post->ID, '_gopixel_podcast_audio_url', true);
            $duration  = get_post_meta($post->ID, '_gopixel_podcast_duration', true);
            $file_size = get_post_meta($post->ID, '_gopixel_podcast_file_size', true);
            $ep_num    = get_post_meta($post->ID, '_gopixel_podcast_episode_number', true);
            $season    = get_post_meta($post->ID, '_gopixel_podcast_season_number', true);
            ?>
            <table class="form-table">
                <tr>
                    <th><label for="gopixel_podcast_audio_url">Audio File URL (MP3/M4A)</label></th>
                    <td><input type="url" id="gopixel_podcast_audio_url" name="gopixel_podcast_audio_url" value="<?php echo esc_attr($audio_url); ?>" class="large-text" placeholder="https://example.com/audio/episode-01.mp3" /></td>
                </tr>
                <tr>
                    <th><label for="gopixel_podcast_duration">Duration (HH:MM:SS)</label></th>
                    <td><input type="text" id="gopixel_podcast_duration" name="gopixel_podcast_duration" value="<?php echo esc_attr($duration); ?>" class="regular-text" placeholder="00:34:15" /></td>
                </tr>
                <tr>
                    <th><label for="gopixel_podcast_file_size">File Size (Bytes)</label></th>
                    <td><input type="number" id="gopixel_podcast_file_size" name="gopixel_podcast_file_size" value="<?php echo esc_attr($file_size); ?>" class="regular-text" placeholder="32400000" /></td>
                </tr>
                <tr>
                    <th><label for="gopixel_podcast_season_number">Season / Episode #</label></th>
                    <td>
                        Season <input type="number" id="gopixel_podcast_season_number" name="gopixel_podcast_season_number" value="<?php echo esc_attr($season); ?>" class="small-text" />
                        Episode <input type="number" name="gopixel_podcast_episode_number" value="<?php echo esc_attr($ep_num); ?>" class="small-text" />
                    </td>
                </tr>
            </table>
            <?php
        }

        public function save_episode_meta($post_id, $post) {
            if (!isset($_POST['gopixel_podcast_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['gopixel_podcast_nonce'])), 'gopixel_podcast_meta')) {
                return;
            }
            if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
            if (!current_user_can('edit_post', $post_id)) return;

            if (isset($_POST['gopixel_podcast_audio_url'])) {
                update_post_meta($post_id, '_gopixel_podcast_audio_url', esc_url_raw(wp_unslash($_POST['gopixel_podcast_audio_url'])));
            }
            if (isset($_POST['gopixel_podcast_duration'])) {
                update_post_meta($post_id, '_gopixel_podcast_duration', sanitize_text_field(wp_unslash($_POST['gopixel_podcast_duration'])));
            }
            if (isset($_POST['gopixel_podcast_file_size'])) {
                update_post_meta($post_id, '_gopixel_podcast_file_size', intval($_POST['gopixel_podcast_file_size']));
            }
            if (isset($_POST['gopixel_podcast_episode_number'])) {
                update_post_meta($post_id, '_gopixel_podcast_episode_number', intval($_POST['gopixel_podcast_episode_number']));
            }
            if (isset($_POST['gopixel_podcast_season_number'])) {
                update_post_meta($post_id, '_gopixel_podcast_season_number', intval($_POST['gopixel_podcast_season_number']));
            }
        }

        public function output_podcast_schema() {
            if (!is_singular('post')) return;
            global $post;
            if (!$post) return;

            $audio_url = get_post_meta($post->ID, '_gopixel_podcast_audio_url', true);
            if (empty($audio_url)) return;

            $opts = self::get_options();
            $duration = get_post_meta($post->ID, '_gopixel_podcast_duration', true);
            $ep_num = get_post_meta($post->ID, '_gopixel_podcast_episode_number', true);

            $schema = array(
                '@context'        => 'https://schema.org',
                '@type'           => 'PodcastEpisode',
                'name'            => get_the_title($post->ID),
                'url'             => get_permalink($post->ID),
                'datePublished'   => get_the_date('c', $post->ID),
                'description'     => wp_strip_all_tags(get_the_excerpt($post->ID)),
                'associatedMedia' => array(
                    '@type'      => 'MediaObject',
                    'contentUrl' => $audio_url,
                ),
                'partOfSeries'    => array(
                    '@type'   => 'PodcastSeries',
                    'name'    => $opts['show_title'],
                    'webFeed' => home_url('/feed/' . sanitize_title($opts['feed_slug']) . '/'),
                ),
            );
            if (!empty($ep_num)) {
                $schema['episodeNumber'] = intval($ep_num);
            }
            if (!empty($duration)) {
                $schema['timeRequired'] = $duration;
            }

            echo "\\n<!-- GoPixel SEO Studio PodcastEpisode JSON-LD -->\\n";
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-LD payload, serialized by gopixel_json_ld_encode() with the JSON_HEX_* flags.
            echo '<script type="application/ld+json">' . gopixel_json_ld_encode($schema) . '</script>' . "\\n";
        }

        public function render_podcast_rss() {
            $opts = self::get_options();
            header('Content-Type: application/rss+xml; charset=utf-8');

            $episodes = get_posts(array(
                'post_type'      => 'post',
                'post_status'    => 'publish',
                'posts_per_page' => 50,
                // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key, WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- the feed needs only episodes that have an audio file; the key is indexed.
                'meta_key'       => '_gopixel_podcast_audio_url',
                'meta_compare'   => '!=',
                // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- paired with the indexed meta_key above.
                'meta_value'     => '',
            ));

            echo '<?xml version="1.0" encoding="UTF-8"?>' . "\\n";
            echo '<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/">' . "\\n";
            echo "  <channel>\\n";
            echo "    <title>" . esc_html($opts['show_title']) . "</title>\\n";
            echo "    <link>" . esc_url(home_url('/')) . "</link>\\n";
            echo "    <language>" . esc_html($opts['language']) . "</language>\\n";
            echo "    <description>" . esc_html($opts['show_description']) . "</description>\\n";
            echo "    <itunes:author>" . esc_html($opts['author_name']) . "</itunes:author>\\n";
            echo "    <itunes:explicit>" . esc_html($opts['explicit']) . "</itunes:explicit>\\n";
            echo "    <itunes:owner><itunes:name>" . esc_html($opts['author_name']) . "</itunes:name><itunes:email>" . esc_html($opts['owner_email']) . "</itunes:email></itunes:owner>\\n";
            if (!empty($opts['cover_image'])) {
                echo '    <itunes:image href="' . esc_url($opts['cover_image']) . '" />' . "\\n";
            }
            echo '    <itunes:category text="' . esc_attr($opts['category']) . '" />' . "\\n";

            foreach ($episodes as $ep) {
                $audio = get_post_meta($ep->ID, '_gopixel_podcast_audio_url', true);
                $dur   = get_post_meta($ep->ID, '_gopixel_podcast_duration', true);
                $size  = intval(get_post_meta($ep->ID, '_gopixel_podcast_file_size', true));
                $num   = intval(get_post_meta($ep->ID, '_gopixel_podcast_episode_number', true));
                $seas  = intval(get_post_meta($ep->ID, '_gopixel_podcast_season_number', true));

                echo "    <item>\\n";
                echo "      <title>" . esc_html(get_the_title($ep->ID)) . "</title>\\n";
                echo "      <link>" . esc_url(get_permalink($ep->ID)) . "</link>\\n";
                echo "      <guid isPermaLink=\\"true\\">" . esc_url(get_permalink($ep->ID)) . "</guid>\\n";
                echo "      <pubDate>" . esc_html(mysql2date('D, d M Y H:i:s +0000', $ep->post_date_gmt, false)) . "</pubDate>\\n";
                echo "      <description>" . esc_html(wp_strip_all_tags(get_the_excerpt($ep->ID))) . "</description>\\n";
                echo '      <enclosure url="' . esc_url($audio) . '" length="' . absint($size > 0 ? $size : 10485760) . '" type="audio/mpeg" />' . "\\n";
                if (!empty($dur)) {
                    echo "      <itunes:duration>" . esc_html($dur) . "</itunes:duration>\\n";
                }
                if ($num > 0) {
                    echo "      <itunes:episode>" . absint($num) . "</itunes:episode>\\n";
                }
                if ($seas > 0) {
                    echo "      <itunes:season>" . absint($seas) . "</itunes:season>\\n";
                }
                echo "    </item>\\n";
            }

            echo "  </channel>\\n";
            echo "</rss>";
            exit;
        }
    }
}
`;
