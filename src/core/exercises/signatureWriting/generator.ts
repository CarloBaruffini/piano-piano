import type { KeyProgress, MaxAccidentals, SignatureClef } from '@/core/exercises/keyPractice';
import {
  FAST_ANSWER_MS,
  keyWeight,
  pickClef,
  signaturesInRange,
} from '@/core/exercises/keyPractice';
import type { Clef, KeyMode, KeySignature } from '@/core/music';
import type { Random } from '@/core/random';
import { pickWeighted } from '@/core/random';

/** Which keys are asked: major, minor, or a mix. */
export type WritingMode = KeyMode | 'both';

export const WRITING_MODES: readonly WritingMode[] = ['major', 'minor', 'both'];

export interface SignatureWritingOptions {
  readonly mode: WritingMode;
  readonly maxAccidentals: MaxAccidentals;
  readonly clef: SignatureClef;
}

/** A key whose signature has to be written. */
export interface WritingQuestion {
  readonly signature: KeySignature;
  readonly mode: KeyMode;
  readonly clef: Clef;
}

/** Results of the major and of the minor keys. */
export type WritingProgress = Record<KeyMode, KeyProgress>;

/** Time to enter one accidental without thinking. */
const FAST_ENTRY_MS = 1_000;

/** Time within which writing a signature counts as fast: longer ones take more taps. */
export function fastWritingMs(signature: KeySignature): number {
  return FAST_ANSWER_MS + FAST_ENTRY_MS * Math.abs(signature);
}

/** The major and minor modes asked in a writing mode. */
export function keyModesOf(mode: WritingMode): readonly KeyMode[] {
  return mode === 'both' ? ['major', 'minor'] : [mode];
}

/**
 * Picks the next key: those missed or answered slowly come up more often (see `keyWeight`).
 * Never the same signature twice in a row, not even as a key and its relative.
 */
export function pickWritingQuestion(
  options: SignatureWritingOptions,
  progress: WritingProgress,
  random: Random,
  previous?: KeySignature,
): WritingQuestion {
  const signatures = signaturesInRange(options.maxAccidentals).filter(
    (signature) => signature !== previous,
  );
  const [first = { signature: 0, mode: 'major' }, ...rest] = keyModesOf(options.mode).flatMap(
    (mode) => signatures.map((signature) => ({ signature, mode })),
  );
  const key = pickWeighted(
    [first, ...rest],
    ({ signature, mode }) => keyWeight(progress[mode][signature], fastWritingMs(signature)),
    random,
  );
  return { ...key, clef: pickClef(options.clef, random) };
}
