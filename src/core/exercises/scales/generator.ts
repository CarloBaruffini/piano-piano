import type { KeyProgress, MaxAccidentals, SignatureClef } from '@/core/exercises/keyPractice';
import {
  FAST_ANSWER_MS,
  keyWeight,
  pickClef,
  signaturesInRange,
} from '@/core/exercises/keyPractice';
import type { Clef, KeySignature, ScaleNote, ScaleType } from '@/core/music';
import { SCALE_TYPES, writeScale } from '@/core/music';
import type { Random } from '@/core/random';
import { pickWeighted } from '@/core/random';

/** Which scales are asked: one type, or all of them. */
export type ScaleMode = ScaleType | 'mixed';

export const SCALE_MODES: readonly ScaleMode[] = [...SCALE_TYPES, 'mixed'];

export interface ScaleOptions {
  readonly mode: ScaleMode;
  readonly maxAccidentals: MaxAccidentals;
  readonly clef: SignatureClef;
}

/** A scale to play. */
export interface ScaleQuestion {
  readonly signature: KeySignature;
  readonly type: ScaleType;
  readonly clef: Clef;
  /** The notes in the order they are played. */
  readonly notes: readonly ScaleNote[];
}

/** Results of each type of scale. */
export type ScaleProgress = Record<ScaleType, KeyProgress>;

/** Time to play one note without working it out. */
const FAST_NOTE_MS = 1_000;

/** Notes to play: the melodic scale also comes down. */
const NOTE_COUNT: Record<ScaleType, number> = { major: 8, natural: 8, harmonic: 8, melodic: 15 };

/** Time within which playing a whole scale counts as fast. */
export function fastScaleMs(type: ScaleType): number {
  return FAST_ANSWER_MS + FAST_NOTE_MS * NOTE_COUNT[type];
}

/** The types of scale asked in a mode. */
export function scaleTypesOf(mode: ScaleMode): readonly ScaleType[] {
  return mode === 'mixed' ? SCALE_TYPES : [mode];
}

/**
 * Picks the next scale: those with mistakes or played slowly come up more often (see `keyWeight`).
 * Never the same signature twice in a row, not even as another type of scale.
 */
export function pickScaleQuestion(
  options: ScaleOptions,
  progress: ScaleProgress,
  random: Random,
  previous?: KeySignature,
): ScaleQuestion {
  const signatures = signaturesInRange(options.maxAccidentals).filter(
    (signature) => signature !== previous,
  );
  const [first = { signature: 0, type: 'major' }, ...rest] = scaleTypesOf(options.mode).flatMap(
    (type) => signatures.map((signature) => ({ signature, type })),
  );
  const { signature, type } = pickWeighted(
    [first, ...rest],
    (scale) => keyWeight(progress[scale.type][scale.signature], fastScaleMs(scale.type)),
    random,
  );
  const clef = pickClef(options.clef, random);
  return { signature, type, clef, notes: writeScale(signature, type, clef) };
}
