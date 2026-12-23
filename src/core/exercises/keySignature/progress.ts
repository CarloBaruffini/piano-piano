import type { KeyMode, KeySignature } from '@/core/music';

/** Which key the user has to name: the major, the minor, or the major and then its relative minor. */
export type KeyExerciseMode = 'major' | 'minor' | 'relative';

export const KEY_EXERCISE_MODES: readonly KeyExerciseMode[] = ['major', 'relative', 'minor'];

/** The keys to name for each signature, in order. */
export const STEPS: Record<KeyExerciseMode, readonly [KeyMode, ...KeyMode[]]> = {
  major: ['major'],
  minor: ['minor'],
  relative: ['major', 'minor'],
};

/** How one signature was answered. */
export interface KeyResult {
  /** Whether every key was right at the first attempt. */
  readonly firstTry: boolean;
  /** Time from seeing the signature to the last right answer, in milliseconds. */
  readonly ms: number;
}

/** The latest results of each signature, oldest first. */
export type KeyProgress = Partial<Record<KeySignature, readonly KeyResult[]>>;

/** How many results are kept per signature: enough to judge, few enough to follow progress. */
export const RECENT_RESULTS = 5;

/** Response times are capped here, so a break in the middle of a question does not count. */
export const MAX_RESPONSE_MS = 15_000;

/** A key named within this time is recognised at a glance rather than worked out. */
export const FAST_ANSWER_MS = 3_000;

/** Results needed before a signature can be called automatic. */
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

/** Adds a result to a signature, keeping only the latest {@link RECENT_RESULTS}. */
export function withResult(
  progress: KeyProgress,
  signature: KeySignature,
  { firstTry, ms }: KeyResult,
): KeyProgress {
  const result: KeyResult = { firstTry, ms: Math.min(Math.max(0, ms), MAX_RESPONSE_MS) };
  return {
    ...progress,
    [signature]: [...(progress[signature] ?? []), result].slice(-RECENT_RESULTS),
  };
}

/** Time within which a whole question counts as fast: relative mode asks for two keys. */
export function fastQuestionMs(mode: KeyExerciseMode): number {
  return FAST_ANSWER_MS * STEPS[mode].length;
}

/** Accuracy, speed and level of a signature from its recent results. */
export function summarizeKey(
  results: readonly KeyResult[] | undefined,
  mode: KeyExerciseMode,
): KeySummary {
  if (!results || results.length === 0) return { accuracy: null, averageMs: null, level: 'new' };
  const right = results.filter((result) => result.firstTry);
  const accuracy = right.length / results.length;
  const averageMs =
    right.length === 0 ? null : right.reduce((sum, result) => sum + result.ms, 0) / right.length;
  const automatic =
    results.length >= MIN_RESULTS_FOR_AUTOMATIC &&
    accuracy === 1 &&
    averageMs !== null &&
    averageMs <= fastQuestionMs(mode);
  return { accuracy, averageMs, level: automatic ? 'automatic' : 'learning' };
}

const NEW_WEIGHT = 4;
const ERROR_WEIGHT = 5;
const MAX_SLOWNESS_WEIGHT = 2;

/**
 * How often a signature should come up, relative to the others: 1 when it is right and fast,
 * up to 5 points more for mistakes and up to 2 more for slow answers. A signature never seen
 * weighs 4, so new ones come up early without crowding out the mistakes.
 */
export function keyWeight(
  results: readonly KeyResult[] | undefined,
  mode: KeyExerciseMode,
): number {
  const { accuracy, averageMs } = summarizeKey(results, mode);
  if (accuracy === null) return NEW_WEIGHT;
  const fast = fastQuestionMs(mode);
  const slowness = averageMs === null ? 0 : Math.max(0, averageMs / fast - 1);
  return 1 + ERROR_WEIGHT * (1 - accuracy) + Math.min(slowness, MAX_SLOWNESS_WEIGHT);
}
