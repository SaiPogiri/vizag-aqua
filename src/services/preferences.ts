import type { LocalPreferences } from '../types/v2';

const PREFS_KEY = 'vizag_aqua_prefs_v2';

export const DEFAULT_PREFS: LocalPreferences = {
  schemaVersion: 2,
  theme: 'light',
  language: 'en',
  largeText: false,
  activeLocalityId: 'LOC-MDW',
  activeRole: 'resident',
  activeSupplierId: 'SUP-01',
  vendorOnline: true,
  v1Migrated: false,
  v1BackupExists: false,
};

export function loadPreferences(): LocalPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<LocalPreferences>) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: LocalPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}
