import { describe, expect, it } from 'vitest';

import type { KeyMode } from './keySignature';
import {
  KEY_SIGNATURES,
  accidentalInSignature,
  minorLeadingNote,
  signatureAccidentals,
  tonicOf,
} from './keySignature';
import { spellingName } from './naming';
import { pitchClass } from './pitch';

const tonics = (mode: KeyMode) =>
  KEY_SIGNATURES.map((signature) => spellingName(tonicOf(signature, mode), 'solfege'));

describe('tonicOf', () => {
  it('names the fifteen major keys, from seven flats to seven sharps', () => {
    expect(tonics('major').join(' ')).toBe(
      'Do♭ Sol♭ Re♭ La♭ Mi♭ Si♭ Fa Do Sol Re La Mi Si Fa♯ Do♯',
    );
  });

  it('names the fifteen relative minor keys in the same order', () => {
    expect(tonics('minor').join(' ')).toBe(
      'La♭ Mi♭ Si♭ Fa Do Sol Re La Mi Si Fa♯ Do♯ Sol♯ Re♯ La♯',
    );
  });
});

describe('signatureAccidentals', () => {
  const names = (signature: Parameters<typeof signatureAccidentals>[0]) =>
    signatureAccidentals(signature).map((spelling) => spellingName(spelling, 'solfege'));

  it('lists sharps and flats in the order they are written', () => {
    expect(names(7)).toEqual(['Fa♯', 'Do♯', 'Sol♯', 'Re♯', 'La♯', 'Mi♯', 'Si♯']);
    expect(names(-7)).toEqual(['Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭', 'Do♭', 'Fa♭']);
  });

  it('is the beginning of that order for smaller signatures', () => {
    expect(names(2)).toEqual(['Fa♯', 'Do♯']);
    expect(names(-3)).toEqual(['Si♭', 'Mi♭', 'La♭']);
    expect(names(0)).toEqual([]);
  });
});

describe('accidentalInSignature', () => {
  it('gives the accidental a signature puts on each letter', () => {
    const letters = [0, 1, 2, 3, 4, 5, 6] as const;
    const accidentals = (signature: Parameters<typeof accidentalInSignature>[0]) =>
      letters.map((letter) => accidentalInSignature(signature, letter));
    expect(accidentals(0)).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(accidentals(2)).toEqual([1, 0, 0, 1, 0, 0, 0]);
    expect(accidentals(-3)).toEqual([0, 0, -1, 0, 0, -1, -1]);
  });
});

describe('minorLeadingNote', () => {
  it('names the raised seventh degree of the fifteen minor keys', () => {
    const names = KEY_SIGNATURES.map((signature) =>
      spellingName(minorLeadingNote(signature), 'solfege'),
    );
    expect(names.join(' ')).toBe('Sol Re La Mi Si Fa♯ Do♯ Sol♯ Re♯ La♯ Mi♯ Si♯ Fa𝄪 Do𝄪 Sol𝄪');
  });

  it('is a semitone below the tonic and a semitone above the signature', () => {
    for (const signature of KEY_SIGNATURES) {
      const leading = { ...minorLeadingNote(signature), octave: 4 };
      const tonic = { ...tonicOf(signature, 'minor'), octave: 4 };
      expect((pitchClass(leading) + 1) % 12).toBe(pitchClass(tonic));
      expect(leading.accidental).toBe(accidentalInSignature(signature, leading.letter) + 1);
    }
  });
});
