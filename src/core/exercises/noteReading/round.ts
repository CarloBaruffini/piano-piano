import type { Accidental, KeySignature, Pitch, PitchClass } from '@/core/music';
import { accidentalInSignature, diatonicIndex, pitchClass } from '@/core/music';

/**
 * What a reader forgets when they play the right line or space with the wrong accidental:
 * - `signature`: the key signature alters the note, in every octave;
 * - `sign`: an accidental is written before the note;
 * - `bar`: an accidental written before in the bar is still valid;
 * - `barline`: the bar line cancelled an accidental of a bar before;
 * - `octave`: the accidental written in the bar is on another line or space.
 */
export type AccidentalRule = 'signature' | 'sign' | 'bar' | 'barline' | 'octave';

/** The key a reader plays when they forget a rule. */
export interface AccidentalSlip {
  readonly played: PitchClass;
  readonly rule: AccidentalRule;
}

/** A note to read. */
export interface ReadingNote {
  /** What it sounds, with the accidental that is valid for it, written or not. */
  readonly pitch: Pitch;
  /** The accidental written before the note, if any: 0 is a natural sign. */
  readonly sign: Accidental | null;
  /** Wrong keys that show which rule was forgotten. */
  readonly slips: readonly AccidentalSlip[];
}

/** The notes on the staff at the same time. */
export interface Round {
  readonly signature: KeySignature;
  readonly notes: readonly ReadingNote[];
  /** Notes in each bar, or `null` without bar lines. */
  readonly barLength: number | null;
}

/** A round without signature nor bar lines: each accidental is written, and valid for its note only. */
export function plainRound(pitches: readonly Pitch[]): Round {
  return {
    signature: 0,
    notes: pitches.map((pitch) => ({
      pitch,
      sign: pitch.accidental === 0 ? null : pitch.accidental,
      slips: [],
    })),
    barLength: null,
  };
}

/**
 * Writes pitches in bars after a key signature. An accidental is written only when the note differs from
 * what is already valid: the last one written in the bar on the same line or space, or the signature.
 */
export function writeRound(
  signature: KeySignature,
  pitches: readonly Pitch[],
  barLength: number,
): Round {
  /** Accidentals written in the current bar and in the ones before, by position on the staff. */
  let inBar = new Map<number, Accidental>();
  let cancelled = new Map<number, Accidental>();

  const notes = pitches.map((pitch, index): ReadingNote => {
    if (index % barLength === 0) {
      cancelled = new Map([...cancelled, ...inBar]);
      inBar = new Map();
    }
    const position = diatonicIndex(pitch);
    const inKey = accidentalInSignature(signature, pitch.letter);
    const written = inBar.get(position);
    const sign = pitch.accidental === (written ?? inKey) ? null : pitch.accidental;

    const forgotten: (readonly [Accidental | undefined, AccidentalRule])[] = [];
    if (sign !== null) {
      forgotten.push([written, 'sign'], [inKey, 'sign'], [0, 'sign']);
    } else if (written !== undefined) {
      forgotten.push([inKey, 'bar'], [0, 'bar']);
    } else {
      const elsewhere = [...inBar].find(([other]) => (other - position) % 7 === 0);
      forgotten.push(
        [elsewhere?.[1], 'octave'],
        [cancelled.get(position), 'barline'],
        [0, 'signature'],
      );
    }

    if (sign !== null) inBar.set(position, sign);
    return { pitch, sign, slips: slipsOf(pitch, forgotten) };
  });
  return { signature, notes, barLength };
}

/** The wrong keys of a note, each with the first rule that explains it. */
function slipsOf(
  pitch: Pitch,
  forgotten: readonly (readonly [Accidental | undefined, AccidentalRule])[],
): readonly AccidentalSlip[] {
  const slips: AccidentalSlip[] = [];
  for (const [accidental, rule] of forgotten) {
    if (accidental === undefined || accidental === pitch.accidental) continue;
    const played = pitchClass({ ...pitch, accidental });
    if (!slips.some((slip) => slip.played === played)) slips.push({ played, rule });
  }
  return slips;
}
