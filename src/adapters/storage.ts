import type { Career } from '../core/types.ts';
import { loadCareer, saveCareer } from '../core/career.ts';

export const SAVE_KEY = 'touchline-legacy.career.v1';
export const BACKUP_KEY = SAVE_KEY + '.backup';
export interface CareerStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export interface Recovery {
  career: Career | null;
  source: 'primary' | 'backup' | 'none';
  warning: string | null;
}

export function readSave(store: CareerStore): Recovery {
  let primary: string | null;
  try { primary = store.getItem(SAVE_KEY); }
  catch { return { career: null, source: 'none', warning: 'Storage unavailable.' }; }
  if (primary !== null) {
    try { return { career: loadCareer(primary), source: 'primary', warning: null }; }
    catch { /* try validated backup */ }
  }
  try {
    const backup = store.getItem(BACKUP_KEY);
    if (backup !== null) return { career: loadCareer(backup), source: 'backup', warning: 'Primary save missing or damaged; previous valid save recovered.' };
  } catch { /* no valid backup */ }
  return { career: null, source: 'none', warning: primary !== null ? 'No valid career save found.' : null };
}

export function writeSave(store: CareerStore, career: Career): void {
  const next = saveCareer(career);
  loadCareer(next);
  const previous = store.getItem(SAVE_KEY);
  if (previous !== null) {
    let valid = false;
    try { loadCareer(previous); valid = true; } catch { /* preserve existing backup */ }
    if (valid && previous !== next) store.setItem(BACKUP_KEY, previous);
  }
  store.setItem(SAVE_KEY, next);
}
