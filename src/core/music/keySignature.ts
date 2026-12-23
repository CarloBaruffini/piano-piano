import type { Accidental, Letter, Spelling } from './pitch';

/**
 * A key signature as its position on the circle of fifths: the number of sharps when
 * positive, of flats when negative, 0 for none (2 = two sharps, -3 = three flats).
 */
export type KeySignature = -7 | -6 | -5 | -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** The fifteen key signatures, from seven flats to seven sharps. */
export const KEY_SIGNATURES: readonly KeySignature[] = [
  -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7,
];

/** Whether a key is major or minor. */
export type KeyMode = 'major' | 'minor';

const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

/** Spelling at a position on the line of fifths: … B♭ = -2, F = -1, C = 0, G = 1, D = 2 … */
function spellingOnLineOfFifths(position: number): Spelling {
  return {
    letter: mod(position * 4, 7) as Letter,
    accidental: Math.floor((position + 1) / 7) as Accidental,
  };
}

/**
 * Tonic of the major or minor key written with a signature: two sharps give D in major and
 * B in minor. The relative minor sits three fifths further, a minor third below the major.
 */
export function tonicOf(signature: KeySignature, mode: KeyMode): Spelling {
  return spellingOnLineOfFifths(mode === 'major' ? signature : signature + 3);
}

/**
 * The accidentals of a signature in the order they are written after the clef:
 * sharps F C G D A E B, flats B E A D G C F.
 */
export function signatureAccidentals(signature: KeySignature): readonly Spelling[] {
  return Array.from({ length: Math.abs(signature) }, (_, index) =>
    // F♯ is at position 6 and each new sharp is a fifth up; B♭ is at -2 and flats go down.
    spellingOnLineOfFifths(signature > 0 ? 6 + index : -2 - index),
  );
}

/** The accidental that a signature puts on a letter: with two sharps, 1 for F and C, 0 for the others. */
export function accidentalInSignature(signature: KeySignature, letter: Letter): Accidental {
  return signatureAccidentals(signature).find((entry) => entry.letter === letter)?.accidental ?? 0;
}

/**
 * The leading note of the minor key of a signature: its seventh degree raised by a semitone, as in
 * the harmonic and the ascending melodic scale (D♯ for E minor). The signature never includes it.
 */
export function minorLeadingNote(signature: KeySignature): Spelling {
  // Five fifths above the minor tonic, like every leading note.
  return spellingOnLineOfFifths(signature + 8);
}
