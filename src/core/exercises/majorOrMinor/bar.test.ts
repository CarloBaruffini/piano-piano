import { describe, expect, it } from 'vitest';

import type { Clef, KeyMode, KeySignature } from '@/core/music';
import {
  CLEF_BOTTOM_LINE,
  KEY_SIGNATURES,
  diatonicIndex,
  formatPitch,
  isSameSpelling,
  minorLeadingNote,
  tonicOf,
} from '@/core/music';

import type { BarStyle } from './bar';
import { BAR_PATTERNS, BAR_RHYTHM, buildBar } from './bar';
import { evidenceOf } from './evidence';

const MODES_OF_STYLE: Record<BarStyle, readonly KeyMode[]> = {
  framed: ['major', 'minor'],
  open: ['major'],
  chromatic: ['major'],
  harmonic: ['minor'],
  melodic: ['minor'],
};
const STYLES = Object.keys(BAR_PATTERNS) as BarStyle[];
const CLEFS: readonly Clef[] = ['treble', 'bass'];

/** Every bar the exercise can ask: each pattern in each key and clef. */
const ALL_BARS = STYLES.flatMap((style) =>
  MODES_OF_STYLE[style].flatMap((mode) =>
    BAR_PATTERNS[style].flatMap((pattern) =>
      KEY_SIGNATURES.flatMap((signature) =>
        CLEFS.map((clef) => ({
          style,
          mode,
          signature,
          clef,
          notes: buildBar(signature, mode, pattern, clef),
          name: `${style} ${mode} ${signature} ${clef}: ${pattern}`,
        })),
      ),
    ),
  ),
);

/** Names of the bars that break a rule: none, when the rule holds. */
const breaking = (isWrong: (bar: (typeof ALL_BARS)[number]) => boolean) =>
  ALL_BARS.filter(isWrong).map(({ name }) => name);

const write = (signature: KeySignature, mode: KeyMode, pattern: string, clef: Clef = 'treble') =>
  buildBar(signature, mode, pattern, clef).map(formatPitch).join(' ');

describe('buildBar', () => {
  it('writes a pattern from the tonic of the key, with the accidentals of the signature', () => {
    expect(write(1, 'major', '0 2 4 2 3 1 0')).toBe('G4 B4 D5 B4 C5 A4 G4');
    expect(write(2, 'major', '0 2 4 2 3 1 0', 'bass')).toBe('D3 F#3 A3 F#3 G3 E3 D3');
  });

  it('raises degrees by a semitone, whatever the signature gives them', () => {
    expect(write(1, 'minor', '0 2 4 2 1 -1# 0')).toBe('E4 G4 B4 G4 F#4 D#4 E4');
    expect(write(-3, 'minor', '2 0 -3 -2# -1# 1 0')).toBe('Eb5 C5 G4 A4 B4 D5 C5');
    expect(write(6, 'minor', '4 6# 7 5 4 2 0')).toBe('A#4 C##5 D#5 B4 A#4 F#4 D#4');
  });
});

describe('every bar', () => {
  it('has a single answer, worked out from the signature and the notes alone', () => {
    expect(
      breaking(({ mode, signature, notes }) => evidenceOf(signature, notes).mode !== mode),
    ).toEqual([]);
  });

  it('never has the same note both raised and natural', () => {
    expect(
      breaking(({ notes }) =>
        notes.some((note) =>
          notes.some(
            (other) => other.letter === note.letter && other.accidental !== note.accidental,
          ),
        ),
      ),
    ).toEqual([]);
  });

  it('contains its tonic, and its fifth degree when major', () => {
    expect(
      breaking(({ mode, signature, notes }) => {
        const has = (letter: number) => notes.some((note) => note.letter === letter);
        const fifthOfMajor = minorLeadingNote(signature).letter;
        return !has(tonicOf(signature, mode).letter) || (mode === 'major' && !has(fifthOfMajor));
      }),
    ).toEqual([]);
  });

  it('does not end on the tonic of the relative key', () => {
    expect(
      breaking(({ mode, signature, notes }) => {
        const relative = tonicOf(signature, mode === 'major' ? 'minor' : 'major');
        const last = notes.at(-1);
        return last === undefined || isSameSpelling(last, relative);
      }),
    ).toEqual([]);
  });

  it('fills a 4/4', () => {
    const eighths = BAR_RHYTHM.reduce((sum, note) => sum + (note === 'quarter' ? 2 : 1), 0);
    expect(eighths).toBe(8);
    expect(breaking(({ notes }) => notes.length !== BAR_RHYTHM.length)).toEqual([]);
  });

  it('stays within one ledger line of the staff', () => {
    expect(
      breaking(({ clef, notes }) =>
        notes.some((note) => {
          const position = diatonicIndex(note) - CLEF_BOTTOM_LINE[clef];
          return position < -3 || position > 11;
        }),
      ),
    ).toEqual([]);
  });
});
