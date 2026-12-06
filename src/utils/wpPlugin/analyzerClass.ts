export const ANALYZER_PHP = `<?php
/**
 * GoPixel SEO Studio 30+ On-Page SEO Scoring Engine
 */

if (!defined('ABSPATH')) {
    exit;
}

if (!class_exists('GoPixel_Analyzer')) {

    class GoPixel_Analyzer {

        public static function analyze($content, $keyword, $title = '', $description = '', $slug = '') {
            $keyword = trim(strtolower($keyword));
            // Page builders such as Divi, WPBakery, Beaver Builder and SiteOrigin
            // keep their markup in shortcodes. Drop the shortcode tags but keep the
            // text between them, so builder attributes are not counted as words.
            $content = preg_replace('/\\[[^\\[\\]]*\\]/', ' ', $content);
            $clean_content = wp_strip_all_tags($content);
            $words = preg_split('/\\s+/', trim($clean_content));
            $word_count = !empty($clean_content) ? count($words) : 0;

            $checks = array();
            $score = 0;

            // ----------------------------------------------------
            // 1. BASIC SEO (40 Points)
            // ----------------------------------------------------
            // 1.1 Keyword in Title
            $title_lower = strtolower($title);
            $kw_in_title = (!empty($keyword) && stripos($title_lower, $keyword) !== false);
            $checks[] = array(
                'id' => 'kw_in_title',
                'category' => 'Basic SEO',
                'title' => 'Focus Keyword in the SEO Title',
                'status' => $kw_in_title ? 'pass' : 'fail',
                'score' => $kw_in_title ? 10 : 0,
                'advice' => $kw_in_title ? 'Hurray! Focus keyword appears in the SEO title.' : 'Add your focus keyword to the SEO title.'
            );
            if ($kw_in_title) $score += 10;

            // 1.2 Keyword in Meta Description
            $desc_lower = strtolower($description);
            $kw_in_desc = (!empty($keyword) && stripos($desc_lower, $keyword) !== false);
            $checks[] = array(
                'id' => 'kw_in_desc',
                'category' => 'Basic SEO',
                'title' => 'Focus Keyword in Meta Description',
                'status' => $kw_in_desc ? 'pass' : 'fail',
                'score' => $kw_in_desc ? 8 : 0,
                'advice' => $kw_in_desc ? 'Focus keyword is included in the meta description.' : 'Add your focus keyword to your meta description.'
            );
            if ($kw_in_desc) $score += 8;

            // 1.3 Keyword in URL Slug
            $slug_clean = str_replace(array('-', '_'), ' ', strtolower($slug));
            $kw_in_slug = (!empty($keyword) && stripos($slug_clean, $keyword) !== false);
            $checks[] = array(
                'id' => 'kw_in_slug',
                'category' => 'Basic SEO',
                'title' => 'Focus Keyword in URL Permalinks',
                'status' => $kw_in_slug ? 'pass' : 'fail',
                'score' => $kw_in_slug ? 6 : 0,
                'advice' => $kw_in_slug ? 'Focus keyword appears in the URL slug.' : 'Use your focus keyword in the post slug.'
            );
            if ($kw_in_slug) $score += 6;

            // 1.4 Keyword in First 10% of Content
            $first_10_percent = substr($clean_content, 0, intval(strlen($clean_content) * 0.15) ?: 300);
            $kw_in_start = (!empty($keyword) && stripos(strtolower($first_10_percent), $keyword) !== false);
            $checks[] = array(
                'id' => 'kw_in_start',
                'category' => 'Basic SEO',
                'title' => 'Focus Keyword in First 10% of Content',
                'status' => $kw_in_start ? 'pass' : 'fail',
                'score' => $kw_in_start ? 6 : 0,
                'advice' => $kw_in_start ? 'Focus keyword appears near the introduction.' : 'Mention your focus keyword early in the first paragraph.'
            );
            if ($kw_in_start) $score += 6;

            // 1.5 Word Count
            $word_status = ($word_count >= 1000) ? 'pass' : (($word_count >= 600) ? 'warning' : 'fail');
            $word_score = ($word_count >= 1000) ? 10 : (($word_count >= 600) ? 6 : 2);
            $checks[] = array(
                'id' => 'word_count',
                'category' => 'Basic SEO',
                'title' => 'Content Length (' . $word_count . ' words)',
                'status' => $word_status,
                'score' => $word_score,
                'advice' => ($word_count >= 1000) ? 'Great job! Content is comprehensive with ' . $word_count . ' words.' : 'Content should be at least 600-1000 words for competitive rankings.'
            );
            $score += $word_score;

            // ----------------------------------------------------
            // 2. ADDITIONAL SEO (30 Points)
            // ----------------------------------------------------
            // 2.1 Keyword in Subheadings
            $has_subheading = preg_match_all('/<h[2-4][^>]*>(.*?)<\\/h[2-4]>/i', $content, $headings);
            $kw_in_heading = false;
            if (!empty($headings[1]) && !empty($keyword)) {
                foreach ($headings[1] as $h) {
                    if (stripos(strtolower($h), $keyword) !== false) {
                        $kw_in_heading = true;
                        break;
                    }
                }
            }
            $checks[] = array(
                'id' => 'kw_in_heading',
                'category' => 'Additional SEO',
                'title' => 'Focus Keyword in Subheading (H2, H3)',
                'status' => $kw_in_heading ? 'pass' : 'warning',
                'score' => $kw_in_heading ? 6 : 2,
                'advice' => $kw_in_heading ? 'Focus keyword is present in subheadings.' : 'Include your focus keyword in at least one H2 or H3 subheading.'
            );
            if ($kw_in_heading) $score += 6; else $score += 2;

            // 2.2 Keyword in Image Alt Attributes
            $has_img_alt = false;
            if (preg_match_all('~alt=["\\x27]([^"\\x27]*)["\\x27]~i', $content, $alt_matches)) {
                foreach ($alt_matches[1] as $alt) {
                    if (!empty($keyword) && stripos(strtolower($alt), $keyword) !== false) {
                        $has_img_alt = true;
                        break;
                    }
                }
            }
            $checks[] = array(
                'id' => 'image_alt',
                'category' => 'Additional SEO',
                'title' => 'Focus Keyword in Image Alt Attributes',
                'status' => $has_img_alt ? 'pass' : 'warning',
                'score' => $has_img_alt ? 6 : 0,
                'advice' => $has_img_alt ? 'Found focus keyword in image alt attributes.' : 'Add your focus keyword to the alt text of at least one image.'
            );
            if ($has_img_alt) $score += 6;

            // 2.3 Keyword Density
            $density = 0;
            if ($word_count > 0 && !empty($keyword)) {
                $kw_occurrences = substr_count(strtolower($clean_content), $keyword);
                $density = round(($kw_occurrences * count(explode(' ', $keyword)) / $word_count) * 100, 2);
            }
            $density_pass = ($density >= 0.8 && $density <= 2.5);
            $checks[] = array(
                'id' => 'kw_density',
                'category' => 'Additional SEO',
                'title' => 'Keyword Density (' . $density . '%)',
                'status' => $density_pass ? 'pass' : ($density > 2.5 ? 'warning' : 'fail'),
                'score' => $density_pass ? 6 : 2,
                'advice' => $density_pass ? 'Optimal keyword density between 0.8% and 2.5%.' : ($density > 2.5 ? 'Keyword density is too high (' . $density . '%). Avoid keyword stuffing.' : 'Keyword density is low (' . $density . '%). Mention it naturally more often.')
            );
            if ($density_pass) $score += 6; else $score += 2;

            // 2.4 External and Internal Links
            $has_links = preg_match_all('~href=["\\x27]([^"\\x27]+)["\\x27]~i', $content, $links);
            $internal_links = 0;
            $external_links = 0;
            $site_host = wp_parse_url(home_url(), PHP_URL_HOST);

            if (!empty($links[1])) {
                foreach ($links[1] as $url) {
                    $link_host = wp_parse_url($url, PHP_URL_HOST);
                    if (empty($link_host) || stripos($url, $site_host) !== false || substr($url, 0, 1) === '/' || substr($url, 0, 1) === '#') {
                        $internal_links++;
                    } else {
                        $external_links++;
                    }
                }
            }

            $has_ext_pass = ($external_links > 0);
            $checks[] = array(
                'id' => 'external_links',
                'category' => 'Additional SEO',
                'title' => 'External Links Added (' . $external_links . ')',
                'status' => $has_ext_pass ? 'pass' : 'warning',
                'score' => $has_ext_pass ? 6 : 0,
                'advice' => $has_ext_pass ? 'Great! You have external links pointing to credible sources.' : 'Add at least one external link to an authoritative site.'
            );
            if ($has_ext_pass) $score += 6;

            $has_int_pass = ($internal_links > 0);
            $checks[] = array(
                'id' => 'internal_links',
                'category' => 'Additional SEO',
                'title' => 'Internal Links Added (' . $internal_links . ')',
                'status' => $has_int_pass ? 'pass' : 'warning',
                'score' => $has_int_pass ? 6 : 0,
                'advice' => $has_int_pass ? 'Found ' . $internal_links . ' internal links connecting your content.' : 'Add internal links to other relevant posts on your site.'
            );
            if ($has_int_pass) $score += 6;

            // ----------------------------------------------------
            // 3. TITLE READABILITY (15 Points)
            // ----------------------------------------------------
            // 3.1 Keyword at the Beginning of SEO Title
            $kw_at_start = (!empty($keyword) && stripos($title_lower, $keyword) === 0);
            $checks[] = array(
                'id' => 'kw_at_start',
                'category' => 'Title Readability',
                'title' => 'Focus Keyword at the Start of SEO Title',
                'status' => $kw_at_start ? 'pass' : 'warning',
                'score' => $kw_at_start ? 5 : 2,
                'advice' => $kw_at_start ? 'Focus keyword is at the very beginning of the title.' : 'Consider placing the focus keyword closer to the start of the title.'
            );
            if ($kw_at_start) $score += 5; else $score += 2;

            // 3.2 Power Words in Title
            $power_words = array('best', 'ultimate', 'guide', 'proven', 'secret', 'essential', 'top', 'fast', 'easy', 'step-by-step', 'review', 'complete');
            $has_power_word = false;
            foreach ($power_words as $pw) {
                if (stripos($title_lower, $pw) !== false) {
                    $has_power_word = true;
                    break;
                }
            }
            $checks[] = array(
                'id' => 'power_word',
                'category' => 'Title Readability',
                'title' => 'Power Word Used in SEO Title',
                'status' => $has_power_word ? 'pass' : 'warning',
                'score' => $has_power_word ? 5 : 0,
                'advice' => $has_power_word ? 'Title uses power words to entice search clicks.' : 'Add a power word (e.g., Best, Proven, Ultimate, Guide) to boost CTR.'
            );
            if ($has_power_word) $score += 5;

            // 3.3 Number in Title
            $has_number = (bool)preg_match('/\\d+/', $title);
            $checks[] = array(
                'id' => 'number_in_title',
                'category' => 'Title Readability',
                'title' => 'Number Included in SEO Title',
                'status' => $has_number ? 'pass' : 'warning',
                'score' => $has_number ? 5 : 0,
                'advice' => $has_number ? 'Great! Numbers increase click-through rates on Google.' : 'Add a number to your title (e.g. 7 Tips, 2026 Guide).'
            );
            if ($has_number) $score += 5;

            // ----------------------------------------------------
            // 4. CONTENT READABILITY (15 Points)
            // ----------------------------------------------------
            // 4.1 Headings Structure / Subheadings Present
            $headings_count = !empty($headings[0]) ? count($headings[0]) : 0;
            $has_structure = ($headings_count >= 2);
            $checks[] = array(
                'id' => 'structure',
                'category' => 'Content Readability',
                'title' => 'Subheadings & Scannability (' . $headings_count . ' headings)',
                'status' => $has_structure ? 'pass' : 'warning',
                'score' => $has_structure ? 8 : 2,
                'advice' => $has_structure ? 'Content is broken down into structured sections with subheadings.' : 'Break your text with H2 and H3 subheadings for easier skimming.'
            );
            if ($has_structure) $score += 8; else $score += 2;

            // 4.2 Media Present
            $has_media = (stripos($content, '<img') !== false || stripos($content, '<iframe') !== false || stripos($content, '<video') !== false);
            $checks[] = array(
                'id' => 'media_present',
                'category' => 'Content Readability',
                'title' => 'Images or Media in Content',
                'status' => $has_media ? 'pass' : 'warning',
                'score' => $has_media ? 7 : 0,
                'advice' => $has_media ? 'Images or media found in the post.' : 'Add relevant images or video embeds to enrich the reader experience.'
            );
            if ($has_media) $score += 7;

            return array(
                'score' => min(100, max(0, $score)),
                'checks' => $checks,
                'wordCount' => $word_count,
                'keywordDensity' => $density,
                'internalLinks' => $internal_links,
                'externalLinks' => $external_links,
            );
        }
    }
}
`;
