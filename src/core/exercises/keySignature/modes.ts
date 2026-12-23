import { FAST_ANSWER_MS } from '@/core/exercises/keyPractice';
import type { KeyMode } from '@/core/music';

/** Which key the user has to name: the major, the minor, or the major and then its relative minor. */
export type KeyExerciseMode = 'major' | 'minor' | 'relative';

export const KEY_EXERCISE_MODES: readonly KeyExerciseMode[] = ['major', 'relative', 'minor'];

/** The keys to name for each signature, in order. */
export const STEPS: Record<KeyExerciseMode, readonly [KeyMode, ...KeyMode[]]> = {
  major: ['major'],
  minor: ['minor'],
  relative: ['major', 'minor'],
};

/** Time within which a whole question counts as fast: relative mode asks for two keys. */
export function fastQuestionMs(mode: KeyExerciseMode): number {
  return FAST_ANSWER_MS * STEPS[mode].length;
}
