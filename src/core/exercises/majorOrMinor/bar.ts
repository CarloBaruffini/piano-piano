import type { Accidental, Clef, KeyMode, KeySignature, Letter, Pitch } from '@/core/music';
import {
  CLEF_BOTTOM_LINE,
  accidentalInSignature,
  diatonicIndex,
  pitchFromDiatonicIndex,
  tonicOf,
} from '@/core/music';

/**
 * How the notes of a bar show its key:
 * - `framed`: only notes of the signature, first and last note on the tonic. Major or natural minor.
 * - `open`: only notes of the signature, not framed by the tonic. Major only.
 * - `chromatic`: major with a passing accidental, which is not the leading note of the minor key.
 * - `harmonic`, `melodic`: minor with the seventh degree raised, alone or with the sixth.
 */
export type BarStyle = 'framed' | 'open' | 'chromatic' | 'harmonic' | 'melodic';

/**
 * The bars, as steps of the scale above the tonic of their key: 0 is the tonic, 7 its octave, -1 the
 * note below it, and `#` raises a note by a semitone. Every bar lasts 4/4 (see {@link BAR_RHYTHM}).
 *
 * The rules that keep the answer unambiguous are checked by the tests on every pattern and key:
 * - a note never appears both raised and natural in the same bar, so the melodic scale only ascends;
 * - a raised seventh degree always reaches the tonic;
 * - minor bars with a leading note end on the first or fifth degree, major ones on the first or third:
 *   the last note alone does not tell them apart;
 * - major bars contain their fifth degree, which the relative minor would raise.
 */
export const BAR_PATTERNS: Record<BarStyle, readonly [string, ...string[]]> = {
  framed: [
    '0 2 4 2 3 1 0',
    '0 4 5 4 2 1 0',
    '0 4 2 4 3 1 0',
    '0 -1 0 2 4 2 0',
    '7 4 5 4 2 1 0',
    '0 1 2 4 2 1 0',
    '0 -3 -1 0 2 1 0',
    '0 1 2 3 4 2 0',
    '7 6 5 4 2 1 0',
  ],
  open: ['4 2 1 0 -3 -1 0', '2 4 5 4 3 1 0', '0 -3 0 1 2 4 2', '4 5 6 7 4 3 2'],
  chromatic: [
    '0 2 3# 4 2 1 0',
    '0 2 1# 2 4 2 0',
    '0 -3 -4# -3 -1 1 0',
    '7 4 3# 4 2 1 0',
    '4 3# 4 2 1 -1 0',
    '2 0 -3 -4# -3 -1 0',
    '0 4 3# 4 0 1 2',
  ],
  harmonic: [
    '0 2 4 2 1 -1# 0',
    '4 3 2 1 0 -1# 0',
    '4 2 0 2 -1# 1 0',
    '0 -1# 0 1 2 3 4',
    '4 6# 7 5 4 2 0',
    '0 2 1 0 -1# 1 0',
    '4 5 4 2 1 -1# 0',
  ],
  melodic: [
    '2 0 -3 -2# -1# 1 0',
    '4 5# 6# 7 4 2 0',
    '2 4 5# 6# 7 6# 7',
    '0 -3 -2# -1# 0 2 4',
    '0 4 5# 6# 7 4 0',
    '2 1 0 4 5# 6# 7',
  ],
};

export type NoteDuration = 'eighth' | 'quarter';

/** Duration of the notes of every bar: six eighths and a quarter, a full 4/4. */
export const BAR_RHYTHM: readonly NoteDuration[] = [
  'eighth',
  'eighth',
  'eighth',
  'eighth',
  'eighth',
  'eighth',
  'quarter',
];

/** Steps from the bottom line to the middle one. */
const MIDDLE_LINE = 4;

/** Writes a pattern of {@link BAR_PATTERNS} in a key, in the octave closest to the middle of the staff. */
export function buildBar(
  signature: KeySignature,
  mode: KeyMode,
  pattern: string,
  clef: Clef,
): readonly Pitch[] {
  const notes = pattern.split(' ').map((note) => ({
    step: Number.parseInt(note, 10),
    raised: note.endsWith('#'),
  }));
  const steps = notes.map(({ step }) => step);
  const middleStep = (Math.min(...steps) + Math.max(...steps)) / 2;

  const { letter } = tonicOf(signature, mode);
  const lowestTonic = diatonicIndex({ letter, accidental: 0, octave: 0 });
  const middle = CLEF_BOTTOM_LINE[clef] + MIDDLE_LINE;
  const tonic = lowestTonic + 7 * Math.round((middle - middleStep - lowestTonic) / 7);

  return notes.map(({ step, raised }) => {
    const pitch = pitchFromDiatonicIndex(tonic + step);
    return { ...pitch, accidental: alter(signature, pitch.letter, raised) };
  });
}

/** The accidental of a letter in a signature, a semitone higher when `raised`. */
function alter(signature: KeySignature, letter: Letter, raised: boolean): Accidental {
  return (accidentalInSignature(signature, letter) + (raised ? 1 : 0)) as Accidental;
}
