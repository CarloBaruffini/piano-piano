import type { Clef, KeySignature } from '@/core/music';
import { KEY_SIGNATURES } from '@/core/music';
import type { Random } from '@/core/random';
import { pickRandom } from '@/core/random';

/** Largest number of sharps or flats in the signatures asked. */
export type MaxAccidentals = 3 | 5 | 7;

export const MAX_ACCIDENTALS_OPTIONS: readonly MaxAccidentals[] = [3, 5, 7];

/** Clefs of the key exercises: the two of piano music, or a random one for each question. */
export type SignatureClef = 'treble' | 'bass' | 'both';

export const SIGNATURE_CLEFS: readonly SignatureClef[] = ['treble', 'bass', 'both'];

/** The signatures an exercise may ask, from most flats to most sharps. */
export function signaturesInRange(maxAccidentals: MaxAccidentals): readonly KeySignature[] {
  return KEY_SIGNATURES.filter((signature) => Math.abs(signature) <= maxAccidentals);
}

/** The clef of a question. */
export function pickClef(clef: SignatureClef, random: Random): Clef {
  return clef === 'both' ? pickRandom(['treble', 'bass'], random) : clef;
}
