import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CANONICAL_FILES = [
  'index.html',
  'web.html',
  'styles.css',
  'sw.js',
  'manifest.json',
  'favicon.svg',
  'favicon.png',
  'icon-192.png',
  'icon-512.png',
  'icons.svg',
  'privacy.html',
  'terms.html',
  'compliance.html',
  'whitepaper.html',
  'honors.html',
];

const CANONICAL_DIRS = ['js', 'images', 'vendor'];

const WEB_TARGETS = [
  'jchatt_web_v2/dist',
  'dist',
];

const ANDROID_TARGETS = [
  'jchatt_web_v2/android/app/src/main/assets/public',
  'android/app/src/main/assets/public',
];

const ALL_TARGETS = [...WEB_TARGETS, ...ANDROID_TARGETS];

function isApk(nameOrPath) {
  return nameOrPath.toLowerCase().endsWith('.apk');
}

function listFilesSorted(dirAbs, relPrefix = '') {
  if (!fs.existsSync(dirAbs)) return [];
  const entries = fs.readdirSync(dirAbs, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  const results = [];
  for (const entry of entries) {
    const absPath = path.join(dirAbs, entry.name);
    const relPath = relPrefix ? path.join(relPrefix, entry.name) : entry.name;
    if (entry.isDirectory()) {
      results.push(...listFilesSorted(absPath, relPath));
    } else if (entry.isFile()) {
      results.push({ absPath, relPath });
    }
  }
  return results;
}

function copyFileDeterministic(srcAbs, destAbs) {
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  fs.copyFileSync(srcAbs, destAbs);
}

function pruneAndroidDisallowed(targetAbs) {
  let removed = 0;
  const downloadsDir = path.join(targetAbs, 'downloads');
  if (fs.existsSync(downloadsDir)) {
    fs.rmSync(downloadsDir, { recursive: true, force: true });
    removed += 1;
  }

  function walkAndPruneApks(dirAbs) {
    if (!fs.existsSync(dirAbs)) return;
    const entries = fs.readdirSync(dirAbs, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirAbs, entry.name);
      if (entry.isDirectory()) {
        walkAndPruneApks(fullPath);
      } else if (entry.isFile() && isApk(entry.name)) {
        fs.rmSync(fullPath, { force: true });
        removed += 1;
      }
    }
  }

  walkAndPruneApks(targetAbs);
  return removed;
}

export function syncAssets({ quiet = false } = {}) {
  const missingFiles = [];
  const summary = {
    rootFilesSynced: 0,
    dirFilesSynced: {},
    downloadsSynced: 0,
    androidPruned: {},
    targetTotals: {},
    totalCopies: 0,
    missingFiles,
  };

  for (const targetRel of ALL_TARGETS) {
    summary.targetTotals[targetRel] = 0;
  }

  // 1. Canonical root files -> all targets
  for (const relFile of CANONICAL_FILES) {
    const srcAbs = path.join(ROOT_DIR, relFile);
    if (!fs.existsSync(srcAbs) || !fs.statSync(srcAbs).isFile()) {
      missingFiles.push(relFile);
      continue;
    }
    summary.rootFilesSynced += 1;
    for (const targetRel of ALL_TARGETS) {
      const destAbs = path.join(ROOT_DIR, targetRel, relFile);
      copyFileDeterministic(srcAbs, destAbs);
      summary.targetTotals[targetRel] += 1;
      summary.totalCopies += 1;
    }
  }

  // 2. Canonical directories (js/, images/, vendor/) -> all targets (excluding **/*.apk and downloads/)
  for (const dirName of CANONICAL_DIRS) {
    const srcDirAbs = path.join(ROOT_DIR, dirName);
    const files = listFilesSorted(srcDirAbs).filter(
      ({ relPath }) => !isApk(relPath) && !relPath.split(path.sep).includes('downloads')
    );
    summary.dirFilesSynced[dirName] = files.length;

    for (const { absPath, relPath } of files) {
      for (const targetRel of ALL_TARGETS) {
        const destAbs = path.join(ROOT_DIR, targetRel, dirName, relPath);
        copyFileDeterministic(absPath, destAbs);
        summary.targetTotals[targetRel] += 1;
        summary.totalCopies += 1;
      }
    }
  }

  // 3. downloads/ -> web hosting targets ONLY (never inside Android assets/public/)
  const downloadsSrcAbs = path.join(ROOT_DIR, 'downloads');
  if (fs.existsSync(downloadsSrcAbs)) {
    const downloadFiles = listFilesSorted(downloadsSrcAbs);
    summary.downloadsSynced = downloadFiles.length;
    for (const { absPath, relPath } of downloadFiles) {
      for (const targetRel of WEB_TARGETS) {
        const destAbs = path.join(ROOT_DIR, targetRel, 'downloads', relPath);
        copyFileDeterministic(absPath, destAbs);
        summary.targetTotals[targetRel] += 1;
        summary.totalCopies += 1;
      }
    }
  }

  // 4. Ensure Android targets never retain stale downloads/ or **/*.apk
  for (const androidTargetRel of ANDROID_TARGETS) {
    const androidTargetAbs = path.join(ROOT_DIR, androidTargetRel);
    summary.androidPruned[androidTargetRel] = pruneAndroidDisallowed(androidTargetAbs);
  }

  if (!quiet) {
    console.log('=== Jchatt Asset Sync Summary ===');
    console.log(`Canonical root files synced: ${summary.rootFilesSynced}/${CANONICAL_FILES.length}`);
    if (missingFiles.length > 0) {
      console.warn(`Missing canonical files: ${missingFiles.join(', ')}`);
    }
    for (const dirName of CANONICAL_DIRS) {
      console.log(`Directory '${dirName}/': ${summary.dirFilesSynced[dirName]} files`);
    }
    console.log(`Directory 'downloads/' (web targets only): ${summary.downloadsSynced} files`);
    for (const targetRel of ALL_TARGETS) {
      const prunedNote = summary.androidPruned[targetRel]
        ? ` (pruned ${summary.androidPruned[targetRel]} disallowed APK/downloads entries)`
        : '';
      console.log(`  -> ${targetRel}: ${summary.targetTotals[targetRel]} files synced${prunedNote}`);
    }
    console.log(`Total file copy operations: ${summary.totalCopies}`);
  }

  return summary;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  const result = syncAssets();
  if (result.missingFiles.length > 0) {
    process.exitCode = 1;
  }
}
