import { describe, expect, it } from 'vitest';

import { CLEF_BOTTOM_LINE } from './clef';
import type { KeySignature } from './keySignature';
import { KEY_SIGNATURES, minorLeadingNote } from './keySignature';
import { diatonicIndex, formatPitch, formatSpelling, isSameSpelling } from './pitch';
import type { ScaleType } from './scale';
import { SCALE_TYPES, pitchInKey, stepBetween, writeScale } from './scale';

const write = (signature: KeySignature, type: ScaleType) =>
  writeScale(signature, type, 'treble')
    .map(({ pitch }) => formatPitch(pitch))
    .join(' ');

const stepsOf = (signature: KeySignature, type: ScaleType) => {
  const notes = writeScale(signature, type, 'bass');
  return notes.slice(1).map((note, index) => {
    const previous = notes[index];
    return previous && stepBetween(previous, note);
  });
};

describe('writeScale', () => {
  it('writes major scales with the accidentals of their signature', () => {
    expect(write(0, 'major')).toBe('C4 D4 E4 F4 G4 A4 B4 C5');
    expect(write(2, 'major')).toBe('D4 E4 F#4 G4 A4 B4 C#5 D5');
    expect(write(-1, 'major')).toBe('F4 G4 A4 Bb4 C5 D5 E5 F5');
  });

  it('writes the three forms of a minor scale', () => {
    expect(write(0, 'natural')).toBe('A4 B4 C5 D5 E5 F5 G5 A5');
    expect(write(0, 'harmonic')).toBe('A4 B4 C5 D5 E5 F5 G#5 A5');
    expect(write(0, 'melodic')).toBe('A4 B4 C5 D5 E5 F#5 G#5 A5 G5 F5 E5 D5 C5 B4 A4');
  });

  it('raises a flat to a natural and a sharp to a double sharp', () => {
    expect(write(-3, 'harmonic')).toBe('C4 D4 Eb4 F4 G4 Ab4 B4 C5');
    expect(write(5, 'harmonic')).toBe('G#4 A#4 B4 C#5 D#5 E5 F##5 G#5');
  });

  it('follows the steps of the notes in every key', () => {
    const melodicDown = [2, 2, 1, 2, 2, 1, 2];
    const expected: Record<ScaleType, readonly number[]> = {
      major: [2, 2, 1, 2, 2, 2, 1],
      natural: [2, 1, 2, 2, 1, 2, 2],
      harmonic: [2, 1, 2, 2, 1, 3, 1],
      melodic: [2, 1, 2, 2, 2, 2, 1, ...melodicDown],
    };
    for (const signature of KEY_SIGNATURES) {
      for (const type of SCALE_TYPES) expect(stepsOf(signature, type)).toEqual(expected[type]);
    }
  });

  it('marks the notes that differ from the signature', () => {
    const changes = writeScale(0, 'melodic', 'treble').flatMap(({ pitch, change, degree }) =>
      change ? [`${degree} ${formatSpelling(pitch)} ${change}`] : [],
    );
    expect(changes).toEqual(['6 F# raised', '7 G# raised', '7 G restored', '6 F restored']);
  });

  it('raises the seventh degree to the leading note', () => {
    for (const signature of KEY_SIGNATURES) {
      const seventh = writeScale(signature, 'harmonic', 'treble')[6];
      expect(seventh && isSameSpelling(seventh.pitch, minorLeadingNote(signature))).toBe(true);
    }
  });

  it('stays within one ledger line of the staff', () => {
    for (const clef of ['treble', 'bass'] as const) {
      const positions = KEY_SIGNATURES.flatMap((signature) =>
        SCALE_TYPES.flatMap((type) =>
          writeScale(signature, type, clef).map(
            ({ pitch }) => diatonicIndex(pitch) - CLEF_BOTTOM_LINE[clef],
          ),
        ),
      );
      expect(Math.min(...positions)).toBe(-2);
      expect(Math.max(...positions)).toBe(11);
    }
  });
});

describe('pitchInKey', () => {
  it('applies the signature and raises on request', () => {
    const f4 = 4 * 7 + 3;
    expect(formatPitch(pitchInKey(1, f4))).toBe('F#4');
    expect(formatPitch(pitchInKey(1, f4, true))).toBe('F##4');
    expect(formatPitch(pitchInKey(-7, f4, true))).toBe('F4');
  });
});
