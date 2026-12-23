import type { Letter, Pitch } from './pitch';
import { pitchFromDiatonicIndex } from './pitch';

export type Clef = 'treble' | 'bass' | 'alto';

export const CLEFS: readonly Clef[] = ['treble', 'bass', 'alto'];

/** How many ledger lines above and below the staff an exercise may use. */
export type LedgerLines = 0 | 1 | 2;

export const LEDGER_LINE_OPTIONS: readonly LedgerLines[] = [0, 1, 2];

/**
 * Diatonic index (see `diatonicIndex`) of the bottom line of the staff:
 * E4 for treble, G2 for bass, F3 for alto. The top line is 8 steps higher.
 */
export const CLEF_BOTTOM_LINE: Record<Clef, number> = {
  treble: 4 * 7 + 2,
  bass: 2 * 7 + 4,
  alto: 3 * 7 + 3,
};

/** Inclusive range of diatonic indexes. */
export interface DiatonicRange {
  readonly low: number;
  readonly high: number;
}

/**
 * Staff positions available to a reading exercise: the five lines and four spaces,
 * the space just outside the staff on each side, and two positions (line and space)
 * per allowed ledger line. That is `[b − 1 − 2L, b + 9 + 2L]` for bottom line `b`.
 */
export function readingRange(clef: Clef, ledgerLines: LedgerLines): DiatonicRange {
  const bottom = CLEF_BOTTOM_LINE[clef];
  return {
    low: bottom - 1 - 2 * ledgerLines,
    high: bottom + 9 + 2 * ledgerLines,
  };
}

/** Lowest and highest natural pitch of a reading range, for display and tests. */
export function rangeBounds(range: DiatonicRange): readonly [Pitch, Pitch] {
  return [pitchFromDiatonicIndex(range.low), pitchFromDiatonicIndex(range.high)];
}

/** Steps from the bottom line to the middle one. */
const MIDDLE_LINE = 4;

/**
 * Diatonic index of a letter in the octave that brings a group of notes closest to the middle of the
 * staff. `stepsToCentre` goes from that letter to the centre of the group: 3.5 for the lowest note of
 * a scale of one octave.
 */
export function centredIndex(clef: Clef, letter: Letter, stepsToCentre: number): number {
  const wanted = CLEF_BOTTOM_LINE[clef] + MIDDLE_LINE - stepsToCentre;
  return letter + 7 * Math.round((wanted - letter) / 7);
}
