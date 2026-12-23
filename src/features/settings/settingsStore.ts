import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { renameStorageEntry } from '@/features/storage';

import type { Settings } from './settings';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';

interface SettingsStore extends Settings {
  readonly update: (patch: Partial<Settings>) => void;
}

// The app was called Solfeggio until December 2026.
renameStorageEntry('solfeggio:settings', 'piano-piano:settings');

/** Persisted user settings (`localStorage` key `piano-piano:settings`). */
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => {
        set(patch);
      },
    }),
    {
      name: 'piano-piano:settings',
      version: 1,
      partialize: ({ update, ...settings }) => settings,
      merge: (persisted, current) => ({ ...current, ...sanitizeSettings(persisted) }),
    },
  ),
);
