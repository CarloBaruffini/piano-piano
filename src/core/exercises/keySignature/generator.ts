import type { KeyProgress, MaxAccidentals, SignatureClef } from '@/core/exercises/keyPractice';
import { keyWeight, pickClef, signaturesInRange } from '@/core/exercises/keyPractice';
import type { Clef, KeySignature } from '@/core/music';
import type { Random } from '@/core/random';
import { pickWeighted } from '@/core/random';

import type { KeyExerciseMode } from './modes';
import { fastQuestionMs } from './modes';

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

/**
 * Picks the next signature: those missed or answered slowly come up more often (see
 * `keyWeight`). Never the same signature twice in a row.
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
  const fastMs = fastQuestionMs(options.mode);
  return {
    signature: pickWeighted(
      [first, ...rest],
      (signature) => keyWeight(progress[signature], fastMs),
      random,
    ),
    clef: pickClef(options.clef, random),
  };
}
