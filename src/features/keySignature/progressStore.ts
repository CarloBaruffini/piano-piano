import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { KeyExerciseMode, KeyProgress, KeyResult } from '@/core/exercises/keySignature';
import { KEY_EXERCISE_MODES, withResult } from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';
import { KEY_SIGNATURES } from '@/core/music';

type ProgressByMode = Record<KeyExerciseMode, KeyProgress>;

interface KeyProgressStore {
  readonly progress: ProgressByMode;
  readonly record: (mode: KeyExerciseMode, signature: KeySignature, result: KeyResult) => void;
  /** Forgets the results of one mode. */
  readonly reset: (mode: KeyExerciseMode) => void;
}

const EMPTY: ProgressByMode = { major: {}, minor: {}, relative: {} };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isResult = (value: unknown): value is KeyResult =>
  isRecord(value) && typeof value.firstTry === 'boolean' && Number.isFinite(value.ms);

/** Keeps only the valid results of persisted data; anything else is dropped. */
export function sanitizeProgress(stored: unknown): ProgressByMode {
  const byMode = isRecord(stored) ? stored : {};
  const modeProgress = (mode: KeyExerciseMode) => {
    const saved = isRecord(byMode[mode]) ? byMode[mode] : {};
    return KEY_SIGNATURES.reduce<KeyProgress>((progress, signature) => {
      const results: unknown = saved[signature];
      return Array.isArray(results)
        ? results
            .filter(isResult)
            .reduce((current, result) => withResult(current, signature, result), progress)
        : progress;
    }, {});
  };
  return Object.fromEntries(
    KEY_EXERCISE_MODES.map((mode) => [mode, modeProgress(mode)]),
  ) as ProgressByMode;
}

/**
 * Latest results of each signature, per mode (`localStorage` key `piano-piano:key-progress`).
 * They feed the statistics and decide which signatures come up more often.
 */
export const useKeyProgressStore = create<KeyProgressStore>()(
  persist(
    (set) => ({
      progress: EMPTY,
      record: (mode, signature, result) => {
        set(({ progress }) => ({
          progress: { ...progress, [mode]: withResult(progress[mode], signature, result) },
        }));
      },
      reset: (mode) => {
        set(({ progress }) => ({ progress: { ...progress, [mode]: {} } }));
      },
    }),
    {
      name: 'piano-piano:key-progress',
      version: 1,
      partialize: ({ progress }) => ({ progress }),
      merge: (persisted, current) => ({
        ...current,
        progress: sanitizeProgress(isRecord(persisted) ? persisted.progress : null),
      }),
    },
  ),
);
