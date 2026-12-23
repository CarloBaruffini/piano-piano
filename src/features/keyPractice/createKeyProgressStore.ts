import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { KeyProgress, KeyResult } from '@/core/exercises/keyPractice';
import { RECENT_RESULTS, withResult } from '@/core/exercises/keyPractice';
import type { KeySignature } from '@/core/music';
import { KEY_SIGNATURES } from '@/core/music';

type ProgressByMode<Mode extends string> = Record<Mode, KeyProgress>;

export interface KeyProgressStore<Mode extends string> {
  readonly progress: ProgressByMode<Mode>;
  /** Adds a result; `fastMs` is the time within which its question counts as fast. */
  readonly record: (mode: Mode, signature: KeySignature, result: KeyResult, fastMs: number) => void;
  /** Forgets the results of some modes. */
  readonly reset: (modes: readonly Mode[]) => void;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isResult = (value: unknown): value is KeyResult =>
  isRecord(value) &&
  typeof value.firstTry === 'boolean' &&
  typeof value.ms === 'number' &&
  value.ms >= 0;

function sanitizeMode(stored: unknown): KeyProgress {
  if (!isRecord(stored)) return {};
  const progress: KeyProgress = {};
  for (const signature of KEY_SIGNATURES) {
    const results: unknown = stored[signature];
    if (Array.isArray(results)) {
      progress[signature] = results
        .filter(isResult)
        .map(({ firstTry, ms }) => ({ firstTry, ms }))
        .slice(-RECENT_RESULTS);
    }
  }
  return progress;
}

/** Keeps only the valid results of persisted data; anything else is dropped. */
export function sanitizeProgress<Mode extends string>(
  stored: unknown,
  modes: readonly Mode[],
): ProgressByMode<Mode> {
  const byMode = isRecord(stored) ? stored : {};
  return Object.fromEntries(
    modes.map((mode) => [mode, sanitizeMode(byMode[mode])]),
  ) as ProgressByMode<Mode>;
}

/**
 * Creates the store of an exercise's latest results for each key, per mode, persisted in
 * `localStorage` under `name`. They feed the statistics and decide which keys come up more often.
 */
export function createKeyProgressStore<Mode extends string>(name: string, modes: readonly Mode[]) {
  return create<KeyProgressStore<Mode>>()(
    persist(
      (set) => ({
        progress: sanitizeProgress(null, modes),
        record: (mode, signature, result, fastMs) => {
          set(({ progress }) => ({
            progress: {
              ...progress,
              [mode]: withResult(progress[mode], signature, result, fastMs),
            },
          }));
        },
        reset: (resetModes) => {
          set(({ progress }) => ({
            progress: { ...progress, ...sanitizeProgress(null, resetModes) },
          }));
        },
      }),
      {
        name,
        version: 1,
        partialize: ({ progress }) => ({ progress }),
        merge: (persisted, current) => ({
          ...current,
          progress: sanitizeProgress(isRecord(persisted) ? persisted.progress : null, modes),
        }),
      },
    ),
  );
}
