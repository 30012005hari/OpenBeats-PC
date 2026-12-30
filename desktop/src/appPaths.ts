import { app } from 'electron';
import { constants, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Dev builds (launched with --dev) get their own folder, so they never clobber a release install's data. */
export const DEV = process.argv.includes('--dev');

/** The app's own folder in the user's Music directory (keeps legacy BitChord read fallback in readConfigJson). */
export function appRoot(): string {
  return join(app.getPath('music'), DEV ? 'OpenBeats-Dev' : 'OpenBeats');
}

/** Previous BitChord data root in the user's Music directory, used for non-destructive fallback & migration. */
export function legacyAppRoot(): string {
  return join(app.getPath('music'), DEV ? 'BitChord-Dev' : 'BitChord');
}

/** The subfolders created inside it on first run. */
export const APP_SUBFOLDERS = ['cache', 'config', 'thumbnails', 'songs', 'lyrics'] as const;

const MEDIA_SUBFOLDERS = ['songs', 'lyrics', 'thumbnails'] as const;

/**
 * Non-destructively copies any legacy downloaded media from `Music/BitChord/{songs,lyrics,thumbnails}`
 * into `Music/OpenBeats/{songs,lyrics,thumbnails}`, skipping files that already exist and leaving
 * legacy originals untouched so upgrading users never lose offline tracks.
 */
export function migrateLegacyMediaFolders(): number {
  const legacyRoot = legacyAppRoot();
  const root = appRoot();
  if (legacyRoot === root || !existsSync(legacyRoot)) return 0;
  let copied = 0;
  for (const sub of MEDIA_SUBFOLDERS) {
    const srcDir = join(legacyRoot, sub);
    if (!existsSync(srcDir)) continue;
    const dstDir = join(root, sub);
    mkdirSync(dstDir, { recursive: true });
    let entries;
    try {
      entries = readdirSync(srcDir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const dst = join(dstDir, entry.name);
      if (existsSync(dst)) continue;
      try {
        copyFileSync(join(srcDir, entry.name), dst, constants.COPYFILE_EXCL);
        copied++;
      } catch {
        // Ignore locked or racing files; we retry safely on next launch.
      }
    }
  }
  return copied;
}

/** Creates the app folder and its subfolders, migrating any legacy BitChord media non-destructively. */
export function ensureAppFolders(): string {
  const root = appRoot();
  mkdirSync(root, { recursive: true });
  for (const name of APP_SUBFOLDERS) mkdirSync(join(root, name), { recursive: true });
  migrateLegacyMediaFolders();
  return root;
}

/** Writes [content] atomically via a sibling temp file, cleaning up the temp file on failure. */
export function writeFileAtomic(file: string, content: string): void {
  mkdirSync(dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, content);
    renameSync(temp, file);
  } catch (error) {
    try {
      rmSync(temp, { force: true });
    } catch {
      // Ignore cleanup failure when the folder itself is blocked.
    }
    throw error;
  }
}

function writeConfigPaths(fileName: string): string[] {
  const primary = join(appRoot(), 'config', fileName);
  const fallback = join(app.getPath('userData'), 'config', fileName);
  return Array.from(new Set([primary, fallback]));
}

function readConfigPaths(fileName: string): string[] {
  const primary = join(appRoot(), 'config', fileName);
  const legacy = join(app.getPath('music'), DEV ? 'BitChord-Dev' : 'BitChord', 'config', fileName);
  const fallback = join(app.getPath('userData'), 'config', fileName);
  return Array.from(new Set([primary, legacy, fallback]));
}

/** Reads [fileName] from `Music/OpenBeats/config`, legacy `Music/BitChord/config`, or `userData/config`, picking the newer copy. */
export function readConfigJson(fileName: string): unknown {
  let newest: { mtimeMs: number; value: unknown } | undefined;
  for (const file of readConfigPaths(fileName)) {
    try {
      const value = JSON.parse(readFileSync(file, 'utf8'));
      const mtimeMs = statSync(file).mtimeMs;
      if (!newest || mtimeMs > newest.mtimeMs) newest = { mtimeMs, value };
    } catch {
      // Missing, unreadable, or corrupt — check the next location.
    }
  }
  return newest?.value;
}

/**
 * Writes [data] as JSON to `Music/OpenBeats/config/[fileName]`, falling back to
 * `userData/config/[fileName]` when the Music folder is blocked (e.g. Windows
 * Controlled Folder Access). Logs instead of throwing into timer callbacks.
 */
export function writeConfigJson(fileName: string, data: unknown): void {
  const payload = JSON.stringify(data, null, 2);
  let lastError: unknown;
  for (const file of writeConfigPaths(fileName)) {
    try {
      writeFileAtomic(file, payload);
      return;
    } catch (error) {
      lastError = error;
    }
  }
  console.error(`OpenBeats: failed saving ${fileName}`, lastError);
}