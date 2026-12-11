/**
 * Headless equivalent of the "Download Plugin (.zip)" button plus packaging checks.
 *
 *   bun scripts/buildPluginPackage.ts            # build + verify
 *   PHP_BIN=/c/path/to/php bun scripts/...       # verify with a specific PHP
 *
 * Fails (exit 1) when a file lands outside the single `gopixel-seo-studio/`
 * folder, a PHP file does not lint, the plugin header and readme.txt
 * disagree about the version, or Pro plugin code appears under `src/`
 * (the Pro add-on lives only in the private `gopixel-seo-studio-pro` repo).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { WORDPRESS_PLUGIN_FILES } from '../src/utils/wordpressPluginFiles';
import { MAIN_PLUGIN_PHP } from '../src/utils/wpPlugin/mainPlugin';
import { README_TXT } from '../src/utils/wpPlugin/readmeText';

const PLUGIN_FOLDER = 'gopixel-seo-studio/';
const ZIP_NAME = 'gopixel-seo-studio.zip';

const failures: string[] = [];
function fail(message: string) {
  failures.push(message);
}

// 1. Every path must sit under the single plugin folder, with no duplicates.
const seen = new Set<string>();
for (const file of WORDPRESS_PLUGIN_FILES) {
  if (!file.path.startsWith(PLUGIN_FOLDER)) {
    fail(`path outside ${PLUGIN_FOLDER}: ${file.path}`);
  }
  if (file.path.includes('..') || file.path.includes('\\')) {
    fail(`unsafe path: ${file.path}`);
  }
  if (seen.has(file.path)) {
    fail(`duplicate path: ${file.path}`);
  }
  seen.add(file.path);
}

// 2. No Pro add-on code may reach this public repo. The markers below match
//    Pro source only: a definition or a Pro-only name. The free plugin may name
//    the Pro class in a `class_exists()` check, which is not Pro code.
const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const PRO_MARKERS = [
  { name: 'Pro constant', pattern: /\bGOPIXEL_PRO_[A-Z0-9_]*/ },
  { name: 'Pro function or option', pattern: /\bgopixel_pro_[a-z0-9_]*/ },
  { name: 'Pro plugin folder', pattern: /gopixel-seo-studio-pro/ },
  { name: 'Pro file name', pattern: /class-gopixel-pro/ },
  {
    name: 'Pro class definition',
    pattern:
      /\b(class|trait|interface)\s+(GoPixel_(SEO_)?Pro\b|GoPixel_ACF|GoPixel_AI_Visibility|GoPixel_AMP|GoPixel_BuddyPress|GoPixel_bbPress|GoPixel_Interlinking|GoPixel_News_Sitemap|GoPixel_Podcast|GoPixel_SEO_Analyzer|GoPixel_Video_Image_Sitemap|GoPixel_Web_Stories|GoPixel_WooCommerce)\b/,
  },
];
const MAX_PRO_REPORTS = 20;
let proReported = 0;
let srcFilesScanned = 0;

function collectSourceFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectSourceFiles(full));
    } else if (entry.isFile()) {
      found.push(full);
    }
  }
  return found;
}

for (const filePath of collectSourceFiles(SRC_DIR)) {
  const text = readFileSync(filePath, 'utf8');
  if (text.includes('\u0000')) continue; // binary asset, not code
  srcFilesScanned += 1;
  const where = relative(SRC_DIR, filePath).replace(/\\/g, '/');
  const lines = text.split('\n');
  for (const marker of PRO_MARKERS) {
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!marker.pattern.test(line)) continue;
      proReported += 1;
      if (proReported <= MAX_PRO_REPORTS) {
        fail(`Pro code in src/${where}:${index + 1} (${marker.name}): ${line.trim().slice(0, 90)}`);
      }
    }
  }
}
if (proReported > MAX_PRO_REPORTS) {
  fail(`... and ${proReported - MAX_PRO_REPORTS} more Pro marker lines under src/`);
}

// 3. Version strings must agree across the header and readme.txt.
const VERSION_PATTERN = '([0-9][0-9A-Za-z.\-]*)';
const headerVersion = new RegExp(`\\*\\s*Version:\\s*${VERSION_PATTERN}`).exec(MAIN_PLUGIN_PHP)?.[1];
const definedVersion = new RegExp(`GOPIXEL_SEO_VERSION',\\s*'${VERSION_PATTERN}'`).exec(MAIN_PLUGIN_PHP)?.[1];
const stableTag = new RegExp(`^Stable tag:\\s*${VERSION_PATTERN}`, 'm').exec(README_TXT)?.[1];
const changelog = README_TXT.includes(`= ${headerVersion} =`);
if (!headerVersion || headerVersion !== definedVersion || headerVersion !== stableTag) {
  fail(`version mismatch: header=${headerVersion} constant=${definedVersion} stable tag=${stableTag}`);
}
if (!changelog) {
  fail(`readme.txt has no changelog section for ${headerVersion}`);
}

// 4. php -l every PHP template.
const phpFiles = WORDPRESS_PLUGIN_FILES.filter((file) => file.path.endsWith('.php'));
const workDir = mkdtempSync(join(tmpdir(), 'gopixel-lint-'));
const phpBin = process.env.PHP_BIN || 'php';
try {
  for (const file of phpFiles) {
    const target = join(workDir, file.path.replace(/[/\\]/g, '__'));
    writeFileSync(target, file.content, 'utf8');
    try {
      execFileSync(phpBin, ['-l', target], { stdio: 'pipe' });
    } catch (error) {
      const output = error instanceof Error ? String((error as { stderr?: Buffer }).stderr ?? error.message) : '';
      fail(`${file.path}: ${output.trim()}`);
    }
  }
} catch (error) {
  fail(`could not run PHP (set PHP_BIN): ${error instanceof Error ? error.message : String(error)}`);
}

// 5. Build the archive exactly like downloadWordPressPluginZip().
const zip = new JSZip();
const folder = zip.folder('gopixel-seo-studio');
if (!folder) {
  throw new Error('Failed to create plugin directory in ZIP');
}
for (const file of WORDPRESS_PLUGIN_FILES) {
  folder.file(file.path.replace(/^gopixel-seo-studio\//, ''), file.content);
}
const buffer = await zip.generateAsync({
  type: 'nodebuffer',
  compression: 'DEFLATE',
  compressionOptions: { level: 9 },
});

// 6. Re-open the archive and check its layout.
const reopened = await JSZip.loadAsync(buffer);
const entries = Object.values(reopened.files).filter((entry) => !entry.dir);
for (const entry of entries) {
  if (!entry.name.startsWith(PLUGIN_FOLDER)) {
    fail(`archive entry outside ${PLUGIN_FOLDER}: ${entry.name}`);
  }
}
if (entries.length !== WORDPRESS_PLUGIN_FILES.length) {
  fail(`archive has ${entries.length} files, expected ${WORDPRESS_PLUGIN_FILES.length}`);
}
const topLevel = new Set(entries.map((entry) => entry.name.split('/')[0]));
if (topLevel.size !== 1 || [...topLevel][0] !== 'gopixel-seo-studio') {
  fail(`archive must have one top-level folder, found: ${[...topLevel].join(', ')}`);
}

if (failures.length > 0) {
  console.error(`Packaging check failed (${failures.length}):`);
  for (const message of failures) {
    console.error(` - ${message}`);
  }
  process.exitCode = 1;
} else {
  writeFileSync(ZIP_NAME, buffer);
  console.log(
    `OK: ${ZIP_NAME} v${headerVersion} — ${entries.length} files ` +
      `(${phpFiles.length} PHP, all \`php -l\` clean), all under ${PLUGIN_FOLDER}, ` +
      `${srcFilesScanned} src files with no Pro code`,
  );
}

rmSync(workDir, { recursive: true, force: true });
