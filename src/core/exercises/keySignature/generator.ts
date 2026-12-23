import type { Clef, KeySignature } from '@/core/music';
import { KEY_SIGNATURES } from '@/core/music';
import type { Random } from '@/core/random';
import { pickRandom, pickWeighted } from '@/core/random';

import type { KeyExerciseMode, KeyProgress } from './progress';
import { keyWeight } from './progress';

/** Largest number of sharps or flats in the signatures asked. */
export type MaxAccidentals = 3 | 5 | 7;

export const MAX_ACCIDENTALS_OPTIONS: readonly MaxAccidentals[] = [3, 5, 7];

/** Clefs of the exercise: the two of piano music, or a random one of them for each question. */
export type SignatureClef = 'treble' | 'bass' | 'both';

export const SIGNATURE_CLEFS: readonly SignatureClef[] = ['treble', 'bass', 'both'];

export interface KeySignatureOptions {
  readonly mode: KeyExerciseMode;
  readonly maxAccidentals: MaxAccidentals;
  readonly clef: SignatureClef;
}

/** A signature to recognise. */
export interface KeyQuestion {
  readonly signature: KeySignature;
  readonly clef: Clef;
}

/** The signatures an exercise may ask, from most flats to most sharps. */
export function signaturesInRange(maxAccidentals: MaxAccidentals): readonly KeySignature[] {
  return KEY_SIGNATURES.filter((signature) => Math.abs(signature) <= maxAccidentals);
}

/**
 * Picks the next signature: those missed or answered slowly come up more often (see
 * {@link keyWeight}). Never the same signature twice in a row.
 */
export function pickQuestion(
  options: KeySignatureOptions,
  progress: KeyProgress,
  random: Random,
  previous?: KeySignature,
): KeyQuestion {
  const [first = 0, ...rest] = signaturesInRange(options.maxAccidentals).filter(
    (signature) => signature !== previous,
  );
  return {
    signature: pickWeighted(
      [first, ...rest],
      (signature) => keyWeight(progress[signature], options.mode),
      random,
    ),
    clef: options.clef === 'both' ? pickRandom(['treble', 'bass'], random) : options.clef,
  };
}
