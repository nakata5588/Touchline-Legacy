import { spawn, type ChildProcess } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { readdir, stat } from 'node:fs/promises';

/** Only the directory conventions published by Bosman; override via CLI if needed. */
export function saveFolder(
  platform: NodeJS.Platform = process.platform,
  home = homedir(),
  appData = process.env.APPDATA,
): string {
  if (platform === 'win32') {
    if (!appData) throw new Error('APPDATA not available; specify the folder explicitly.');
    return join(appData, 'cm0102');
  }
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', 'cm0102');
  if (platform === 'linux') return join(home, '.local', 'share', 'cm0102');
  throw new Error('Unknown platform; specify the save folder explicitly.');
}

/** No executable is bundled, located automatically, downloaded, patched or generated. */
export async function resolveGameExecutable(path: string): Promise<string> {
  if (!path.trim()) throw new Error('Specify the path of your installed game executable.');
  const executable = resolve(path);
  const info = await stat(executable);
  if (!info.isFile()) throw new Error('The game path must be a regular file, not a directory.');
  return executable;
}

/** Start the user-selected installed executable as a separate process, without a shell. */
export async function launchExistingGame(path: string, env:NodeJS.ProcessEnv=process.env): Promise<ChildProcess> {
  const executable = await resolveGameExecutable(path);
  return spawn(executable, [], { cwd: dirname(executable), shell: false, stdio: 'inherit', env });
}

export interface LocalFile {
  name: string;
  size: number;
  modifiedAt: string;
}

/** List only regular files in the chosen user directory. No reads of file contents or mutations. */
export async function inventorySaveFolder(path: string): Promise<LocalFile[]> {
  const dir = resolve(path);
  const entries = await readdir(dir, { withFileTypes: true });
  const result: LocalFile[] = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const info = await stat(join(dir, entry.name));
    if (!info.isFile()) continue;
    result.push({ name: entry.name, size: info.size, modifiedAt: info.mtime.toISOString() });
  }
  return result.sort((a,b) => b.modifiedAt.localeCompare(a.modifiedAt) || a.name.localeCompare(b.name));
}
