/**
 * Headless equivalent of the "Download Plugin (.zip)" button plus packaging checks.
 *
 *   bun scripts/buildPluginPackage.ts            # build + verify
 *   PHP_BIN=/c/path/to/php bun scripts/...       # verify with a specific PHP
 *
 * Fails (exit 1) when a file lands outside the single `gopixel-seo-studio/`
 * folder, a PHP file does not lint, or the plugin header and readme.txt
 * disagree about the version.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

// 2. Version strings must agree across the header and readme.txt.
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

// 3. php -l every PHP template.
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

// 4. Build the archive exactly like downloadWordPressPluginZip().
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

// 5. Re-open the archive and check its layout.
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
      `(${phpFiles.length} PHP, all \`php -l\` clean), all under ${PLUGIN_FOLDER}`,
  );
}

rmSync(workDir, { recursive: true, force: true });
