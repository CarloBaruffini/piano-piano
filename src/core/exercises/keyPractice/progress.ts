import type { KeySignature } from '@/core/music';

/** How one question about a key was answered. */
export interface KeyResult {
  /** Whether everything was right at the first attempt. */
  readonly firstTry: boolean;
  /** Time from seeing the question to the last right answer, in milliseconds. */
  readonly ms: number;
}

/** The latest results of each key, identified by its signature, oldest first. */
export type KeyProgress = Partial<Record<KeySignature, readonly KeyResult[]>>;

/** How many results are kept per key: enough to judge, few enough to follow progress. */
export const RECENT_RESULTS = 5;

/** An answer given within this time is known at a glance rather than worked out. */
export const FAST_ANSWER_MS = 3_000;

/** Response times are capped at this many times the fast time, so a break does not count. */
export const MAX_SLOWNESS = 5;

/** Results needed before a key can be called automatic, unless the exercise asks for more. */
const MIN_RESULTS_FOR_AUTOMATIC = 3;

/** `new`: never answered. `automatic`: always right and fast lately. `learning`: anything else. */
export type KeyLevel = 'new' | 'learning' | 'automatic';

export interface KeySummary {
  /** Share of recent results right at the first attempt, or `null` without results. */
  readonly accuracy: number | null;
  /**
   * Mean time of the recent results right at the first attempt, or `null` without any.
   * Mistakes are left out: their time includes reading the explanation.
   */
  readonly averageMs: number | null;
  readonly level: KeyLevel;
}

/**
 * Adds a result to a key, keeping only the latest {@link RECENT_RESULTS}. `fastMs` is the time
 * within which its question counts as fast: longer times are capped relative to it.
 */
export function withResult(
  progress: KeyProgress,
  signature: KeySignature,
  { firstTry, ms }: KeyResult,
  fastMs: number,
): KeyProgress {
  const result: KeyResult = { firstTry, ms: Math.min(Math.max(0, ms), MAX_SLOWNESS * fastMs) };
  return {
    ...progress,
    [signature]: [...(progress[signature] ?? []), result].slice(-RECENT_RESULTS),
  };
}

/**
 * Accuracy, speed and level of a key from its recent results. `minResultsForAutomatic` is higher
 * for exercises where the right answer can be a lucky guess.
 */
export function summarizeKey(
  results: readonly KeyResult[] | undefined,
  fastMs: number,
  minResultsForAutomatic = MIN_RESULTS_FOR_AUTOMATIC,
): KeySummary {
  if (!results || results.length === 0) return { accuracy: null, averageMs: null, level: 'new' };
  const right = results.filter((result) => result.firstTry);
  const accuracy = right.length / results.length;
  const averageMs =
    right.length === 0 ? null : right.reduce((sum, result) => sum + result.ms, 0) / right.length;
  const automatic =
    results.length >= minResultsForAutomatic &&
    accuracy === 1 &&
    averageMs !== null &&
    averageMs <= fastMs;
  return { accuracy, averageMs, level: automatic ? 'automatic' : 'learning' };
}

const NEW_WEIGHT = 4;
const ERROR_WEIGHT = 5;
const MAX_SLOWNESS_WEIGHT = 2;

/**
 * How often a key should come up, relative to the others: 1 when it is right and fast, up to
 * 5 points more for mistakes and up to 2 more for slow answers. A key never seen weighs 4, so
 * new ones come up early without crowding out the mistakes.
 */
export function keyWeight(results: readonly KeyResult[] | undefined, fastMs: number): number {
  const { accuracy, averageMs } = summarizeKey(results, fastMs);
  if (accuracy === null) return NEW_WEIGHT;
  const slowness = averageMs === null ? 0 : Math.max(0, averageMs / fastMs - 1);
  return 1 + ERROR_WEIGHT * (1 - accuracy) + Math.min(slowness, MAX_SLOWNESS_WEIGHT);
}
