import type { KeyProgress, MaxAccidentals, SignatureClef } from '@/core/exercises/keyPractice';
import { keyWeight, pickClef, signaturesInRange } from '@/core/exercises/keyPractice';
import type { Clef, KeyMode, KeySignature, Pitch } from '@/core/music';
import type { Random } from '@/core/random';
import { pickRandom, pickWeighted } from '@/core/random';

import type { BarStyle } from './bar';
import { BAR_PATTERNS, buildBar } from './bar';

/**
 * Which bars are asked: minor ones with raised degrees against major ones that may have a passing
 * accidental; only bars without accidentals (natural minor); or all of them.
 */
export type BarMode = 'accidentals' | 'natural' | 'mixed';

export const BAR_MODES: readonly BarMode[] = ['accidentals', 'natural', 'mixed'];

export interface MajorOrMinorOptions {
  readonly mode: BarMode;
  readonly maxAccidentals: MaxAccidentals;
  readonly clef: SignatureClef;
}

/** A bar of music whose key has to be named. */
export interface BarQuestion {
  readonly signature: KeySignature;
  readonly mode: KeyMode;
  readonly clef: Clef;
  readonly notes: readonly Pitch[];
}

/** Results of the major and of the minor bars. */
export type BarProgress = Record<KeyMode, KeyProgress>;

/** A key named within this time, reading the bar and entering its tonic and mode, is known. */
export const FAST_BAR_ANSWER_MS = 6_000;

/**
 * Results needed before a key can be called automatic. Knowing the signature leaves two keys, so
 * three right answers in a row would too often be luck.
 */
export const MIN_BAR_RESULTS_FOR_AUTOMATIC = 5;

/**
 * Styles of the bars of each mode, equally likely (one listed twice is twice as likely). Where bars
 * in natural minor can come up, major bars without accidentals must be framed by their tonic: it is
 * the only thing that differs. With raised degrees around, half of the major bars have a passing
 * accidental, so that spotting any accidental is not enough to answer.
 */
const STYLES: Record<BarMode, Record<KeyMode, readonly [BarStyle, ...BarStyle[]]>> = {
  accidentals: {
    major: ['framed', 'open', 'chromatic', 'chromatic'],
    minor: ['harmonic', 'melodic'],
  },
  natural: { major: ['framed'], minor: ['framed'] },
  mixed: { major: ['framed', 'chromatic'], minor: ['framed', 'harmonic', 'melodic'] },
};

/**
 * Picks the next bar. Major and minor are always equally likely, so that weak keys do not make one
 * of them the better guess; within them, the signatures missed or answered slowly come up more
 * often (see `keyWeight`). Never the same signature twice in a row.
 */
export function pickBarQuestion(
  options: MajorOrMinorOptions,
  progress: BarProgress,
  random: Random,
  previous?: KeySignature,
): BarQuestion {
  const mode = pickRandom<KeyMode>(['major', 'minor'], random);
  const [first = 0, ...rest] = signaturesInRange(options.maxAccidentals).filter(
    (signature) => signature !== previous,
  );
  const signature = pickWeighted(
    [first, ...rest],
    (candidate) => keyWeight(progress[mode][candidate], FAST_BAR_ANSWER_MS),
    random,
  );
  const clef = pickClef(options.clef, random);
  const pattern = pickRandom(BAR_PATTERNS[pickRandom(STYLES[options.mode][mode], random)], random);
  return { signature, mode, clef, notes: buildBar(signature, mode, pattern, clef) };
}
