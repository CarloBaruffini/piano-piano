import type { MaxAccidentals } from '@/core/exercises/keyPractice';
import { MAX_ACCIDENTALS_OPTIONS, signaturesInRange } from '@/core/exercises/keyPractice';
import type { Accidental, Clef, KeySignature, LedgerLines, Letter, Pitch } from '@/core/music';
import {
  accidentalInSignature,
  diatonicIndex,
  isSamePitch,
  pitchFromDiatonicIndex,
  readingRange,
} from '@/core/music';
import type { Random } from '@/core/random';
import { pickRandom, randomInt } from '@/core/random';

import type { Round } from './round';
import { plainRound, writeRound } from './round';

/** Largest number of sharps or flats in the key signature; 0 for no signature at all. */
export type MaxSignature = 0 | MaxAccidentals;

export const MAX_SIGNATURE_OPTIONS: readonly MaxSignature[] = [0, ...MAX_ACCIDENTALS_OPTIONS];

/** What the generated notes look like. */
export interface NoteReadingOptions {
  readonly clef: Clef;
  readonly ledgerLines: LedgerLines;
  /** Whether notes may carry a sharp or a flat. */
  readonly accidentals: boolean;
  /** Whether notes are written in bars after a key signature, and how long it may be. */
  readonly maxSignature: MaxSignature;
}

/** Probability that a note gets an accidental when accidentals are enabled. */
export const ACCIDENTAL_PROBABILITY = 0.4;

/**
 * Accidentals that may be written on a letter. E♯, B♯, C♭ and F♭ are excluded so that
 * every generated note matches exactly one piano key under its usual name.
 */
export function allowedAccidentals(letter: Letter): readonly Exclude<Accidental, 0>[] {
  const sharpAllowed = letter !== 2 && letter !== 6; // E, B
  const flatAllowed = letter !== 0 && letter !== 3; // C, F
  return [...(sharpAllowed ? [1 as const] : []), ...(flatAllowed ? [-1 as const] : [])];
}

/**
 * Picks a random pitch for a reading exercise: a uniformly random position in the
 * clef's {@link readingRange}, optionally with an accidental. Never returns a pitch
 * identical to `previous`, so the same note does not appear twice in a row.
 */
export function randomPitch(options: NoteReadingOptions, random: Random, previous?: Pitch): Pitch {
  const range = readingRange(options.clef, options.ledgerLines);
  for (;;) {
    const natural = pitchFromDiatonicIndex(randomInt(range.low, range.high, random));
    const pitch = withRandomAccidental(natural, options, random);
    if (!previous || !isSamePitch(pitch, previous)) return pitch;
  }
}

function withRandomAccidental(pitch: Pitch, options: NoteReadingOptions, random: Random): Pitch {
  if (!options.accidentals || random() >= ACCIDENTAL_PROBABILITY) return pitch;
  const [first, ...rest] = allowedAccidentals(pitch.letter);
  if (first === undefined) return pitch;
  return { ...pitch, accidental: pickRandom([first, ...rest], random) };
}

/** Generates a round of `count` pitches with no immediate repetitions. */
export function generatePitches(
  options: NoteReadingOptions,
  count: number,
  random: Random,
): Pitch[] {
  const pitches: Pitch[] = [];
  for (let i = 0; i < count; i++) {
    pitches.push(randomPitch(options, random, pitches.at(-1)));
  }
  return pitches;
}

/** Probability that a note is taken among those the signature alters: few are, with one or two. */
export const SIGNATURE_NOTE_PROBABILITY = 0.4;

/** Probability of going back to a line or space with an accidental, in its bar or in the next one. */
export const RECALL_PROBABILITY = 0.5;

/** With a signature the round has two bars, so that an accidental can be cancelled by a bar line. */
const BARS = 2;

/**
 * Generates a round of about `count` notes: with a signature they fill two bars, so an odd number grows by
 * one. The signature is never empty nor the `previous` one, and at least one note depends on it.
 */
export function generateRound(
  options: NoteReadingOptions,
  count: number,
  random: Random,
  previous?: KeySignature,
): Round {
  if (options.maxSignature === 0) return plainRound(generatePitches(options, count, random));

  const signature = pickSignature(options.maxSignature, random, previous);
  const barLength = Math.ceil(count / BARS);
  for (;;) {
    const pitches = pitchesInKey(options, signature, barLength, random);
    const round = writeRound(signature, pitches, barLength);
    if (round.notes.some(({ slips }) => slips.some(({ rule }) => rule === 'signature'))) {
      return round;
    }
  }
}

function pickSignature(max: MaxAccidentals, random: Random, previous?: KeySignature): KeySignature {
  const [first = 1, ...rest] = signaturesInRange(max).filter(
    (signature) => signature !== 0 && signature !== previous,
  );
  return pickRandom([first, ...rest], random);
}

/** Pitches for the bars of a round, which often come back to the notes with an accidental. */
function pitchesInKey(
  options: NoteReadingOptions,
  signature: KeySignature,
  barLength: number,
  random: Random,
): Pitch[] {
  const { low, high } = readingRange(options.clef, options.ledgerLines);
  const positions = Array.from({ length: high - low + 1 }, (_, index) => low + index);
  const inKey = (position: number) =>
    accidentalInSignature(signature, pitchFromDiatonicIndex(position).letter);
  const altered = positions.filter((position) => inKey(position) !== 0);

  const pitches: Pitch[] = [];
  const recalled = new Set<number>();
  let inBar = new Map<number, Accidental>();
  while (pitches.length < barLength * BARS) {
    if (pitches.length % barLength === 0) inBar = new Map();
    const last = pitches.at(-1);
    const toRecall = [...recalled].filter((position) => !last || position !== diatonicIndex(last));
    const position = pickPosition([toRecall, altered, positions], random);

    const valid = inBar.get(position) ?? inKey(position);
    const natural = pitchFromDiatonicIndex(position);
    const changes = accidentalChanges(natural.letter, valid, inKey(position));
    const [change, ...others] = changes;
    const isChanged =
      options.accidentals && change !== undefined && random() < ACCIDENTAL_PROBABILITY;
    const accidental = isChanged ? pickRandom([change, ...others], random) : valid;

    const pitch: Pitch = { ...natural, accidental };
    if (last && isSamePitch(pitch, last)) continue;
    if (isChanged) {
      inBar.set(position, accidental);
      recalled.add(position);
    }
    pitches.push(pitch);
  }
  return pitches;
}

/** A position to recall, or altered by the signature, or any, with their probabilities. */
function pickPosition(
  [toRecall, altered, all]: readonly [readonly number[], readonly number[], readonly number[]],
  random: Random,
): number {
  const choice =
    toRecall.length > 0 && random() < RECALL_PROBABILITY
      ? toRecall
      : random() < SIGNATURE_NOTE_PROBABILITY
        ? altered
        : all;
  const [first = 0, ...rest] = choice;
  return pickRandom([first, ...rest], random);
}

/**
 * Accidentals that may be written on a letter where `valid` is in force. A note of the signature only
 * loses its accidental or takes it back; the others get a sharp or a flat, or lose it.
 */
function accidentalChanges(
  letter: Letter,
  valid: Accidental,
  inKey: Accidental,
): readonly Accidental[] {
  if (valid !== 0) return [0];
  return inKey !== 0 ? [inKey] : allowedAccidentals(letter);
}
