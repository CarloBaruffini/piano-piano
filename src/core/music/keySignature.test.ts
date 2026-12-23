import { describe, expect, it } from 'vitest';

import type { KeyMode } from './keySignature';
import { KEY_SIGNATURES, signatureAccidentals, tonicOf } from './keySignature';
import { spellingName } from './naming';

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
