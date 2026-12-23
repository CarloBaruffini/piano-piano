import type { Clef } from './clef';
import { centredIndex } from './clef';
import type { KeyMode, KeySignature } from './keySignature';
import { accidentalInSignature, tonicOf } from './keySignature';
import type { Accidental, Pitch } from './pitch';
import { midiNumber, pitchFromDiatonicIndex } from './pitch';

/** The major scale and the three forms of the minor one. */
export type ScaleType = 'major' | 'natural' | 'harmonic' | 'melodic';

export const SCALE_TYPES: readonly ScaleType[] = ['major', 'natural', 'harmonic', 'melodic'];

/** Degree of a scale, from the tonic (1) to its octave (8). */
export type ScaleDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const DEGREES: readonly ScaleDegree[] = [1, 2, 3, 4, 5, 6, 7, 8];

/** Degrees are written with Roman numerals. */
export const DEGREE_NUMERALS: Record<ScaleDegree, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
  6: 'VI',
  7: 'VII',
  8: 'VIII',
};

/** A note of a written scale. */
export interface ScaleNote {
  readonly degree: ScaleDegree;
  readonly pitch: Pitch;
  /**
   * How the note differs from the key signature: `raised` by a semitone (harmonic and ascending
   * melodic scale), or `restored` after being raised (descending melodic scale).
   */
  readonly change: 'raised' | 'restored' | null;
}

/** Whether a scale belongs to a major or to a minor key. */
export function modeOfScale(type: ScaleType): KeyMode {
  return type === 'major' ? 'major' : 'minor';
}

/** The degrees that a scale raises by a semitone while ascending, compared with its signature. */
export function raisedDegrees(type: ScaleType): readonly ScaleDegree[] {
  if (type === 'harmonic') return [7];
  return type === 'melodic' ? [6, 7] : [];
}

/** The note of a key at a staff position (see `diatonicIndex`), a semitone higher when `raised`. */
export function pitchInKey(signature: KeySignature, index: number, raised = false): Pitch {
  const { letter } = pitchFromDiatonicIndex(index);
  const accidental = accidentalInSignature(signature, letter) + (raised ? 1 : 0);
  return pitchFromDiatonicIndex(index, accidental as Accidental);
}

/** Steps from the tonic to the centre of a scale of one octave. */
const STEPS_TO_CENTRE = 3.5;

/**
 * Writes the scale of a key from the tonic to its octave, close to the middle of the staff. The melodic
 * scale also comes down, without repeating the top note, because it changes: 15 notes instead of 8.
 */
export function writeScale(
  signature: KeySignature,
  type: ScaleType,
  clef: Clef,
): readonly ScaleNote[] {
  const { letter } = tonicOf(signature, modeOfScale(type));
  const tonic = centredIndex(clef, letter, STEPS_TO_CENTRE);
  const raised = raisedDegrees(type);
  const write = (degree: ScaleDegree, change: ScaleNote['change']): ScaleNote => ({
    degree,
    pitch: pitchInKey(signature, tonic + degree - 1, change === 'raised'),
    change,
  });

  const ascending = DEGREES.map((degree) =>
    write(degree, raised.includes(degree) ? 'raised' : null),
  );
  if (type !== 'melodic') return ascending;
  const descending = DEGREES.toReversed()
    .slice(1)
    .map((degree) => write(degree, raised.includes(degree) ? 'restored' : null));
  return [...ascending, ...descending];
}

/** Distance between two neighbouring degrees in semitones: a semitone, a tone, a tone and a half. */
export type ScaleStep = 1 | 2 | 3;

/** Distance between two neighbouring notes of a scale, whichever is higher. */
export function stepBetween(a: Pick<ScaleNote, 'pitch'>, b: Pick<ScaleNote, 'pitch'>): ScaleStep {
  return Math.abs(midiNumber(a.pitch) - midiNumber(b.pitch)) as ScaleStep;
}
