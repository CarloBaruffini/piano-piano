import { describe, expect, it } from 'vitest';

import type { BarQuestion } from '@/core/exercises/majorOrMinor';
import { barSessionReducer, buildBar, createBarSession } from '@/core/exercises/majorOrMinor';
import type { KeyMode, KeySignature } from '@/core/music';
import { tonicOf } from '@/core/music';

import { feedbackFor } from './feedback';

type Key = readonly [KeySignature, KeyMode];

const BARS = {
  framed: '0 2 4 2 3 1 0',
  open: '4 2 1 0 -3 -1 0',
  chromatic: '4 3# 4 2 1 -1 0',
  harmonic: '0 2 4 2 1 -1# 0',
  melodic: '2 0 -3 -2# -1# 1 0',
} as const;

/** Feedback on a bar after naming some keys, each identified by its signature and mode. */
function after([signature, mode]: Key, bar: keyof typeof BARS, ...named: Key[]) {
  const notes = buildBar(signature, mode, BARS[bar], 'treble');
  const question: BarQuestion = { signature, mode, clef: 'treble', notes };
  const state = named.reduce(
    (current, [namedSignature, namedMode]) =>
      barSessionReducer(current, {
        type: 'pick',
        part: { tonic: tonicOf(namedSignature, namedMode), mode: namedMode },
        at: 0,
      }),
    createBarSession(question, 0),
  );
  return feedbackFor(state, 'solfege').text;
}

/** Feedback on a bar whose key was named at once. */
const solved = (key: Key, bar: keyof typeof BARS) => after(key, bar, key);

describe('feedbackFor', () => {
  it('asks for the tonic and the mode', () => {
    expect(after([1, 'minor'], 'harmonic')).toBe('Scegli la tonica e il modo.');
  });

  it('confirms a minor key with its raised degrees', () => {
    expect(solved([1, 'minor'], 'harmonic')).toBe(
      '✓ Mi minore: il Re♯ è la sensibile e sale a Mi.',
    );
    expect(solved([0, 'minor'], 'melodic')).toBe(
      '✓ La minore: Fa♯ e Sol♯ sono il VI e il VII grado alzati e salgono a La.',
    );
  });

  it('writes naturals and double sharps as they are on the staff', () => {
    expect(solved([-3, 'minor'], 'melodic')).toContain('La♮ e Si♮ sono il VI e il VII');
    expect(solved([5, 'minor'], 'harmonic')).toContain('il Fa doppio diesis è la sensibile');
  });

  it('confirms a major key with what is missing or only passing', () => {
    expect(solved([1, 'major'], 'open')).toBe(
      '✓ Sol maggiore: manca il Re♯, la sensibile di Mi minore.',
    );
    expect(solved([0, 'major'], 'chromatic')).toBe(
      '✓ Do maggiore: il Fa♯ è di passaggio, la sensibile di La minore sarebbe Sol♯.',
    );
  });

  it('confirms a bar without accidentals with its first and last note', () => {
    expect(solved([-1, 'minor'], 'framed')).toBe('✓ Re minore: la battuta inizia e finisce su Re.');
    expect(solved([-1, 'major'], 'framed')).toBe(
      '✓ Fa maggiore: manca il Do♯, e la battuta inizia e finisce su Fa.',
    );
  });

  it('gives the rule of the signature when the key has another one', () => {
    expect(after([1, 'minor'], 'harmonic', [2, 'major'])).toBe(
      '✗ Non è Re maggiore. La tonica maggiore è un semitono sopra l’ultimo diesis. La relativa minore è tre semitoni sotto.',
    );
  });

  it('says where to look in the bar when only the mode is wrong', () => {
    const accidentals = after([1, 'minor'], 'harmonic', [1, 'major']);
    expect(accidentals).toContain('L’armatura è quella, il modo no.');
    expect(accidentals).toContain('VII grado alzato');
    // The same question for a major bar: it must not tell whether the leading note is there.
    expect(after([1, 'major'], 'chromatic', [1, 'minor'])).toBe(accidentals);
    expect(after([1, 'minor'], 'framed', [1, 'major'])).toContain('inizia e finisce');
  });

  it('names the key and its proof after the second mistake', () => {
    expect(after([1, 'minor'], 'harmonic', [1, 'major'], [2, 'major'])).toBe(
      'È Mi minore, non Sol maggiore: il Re♯ è la sensibile e sale a Mi.',
    );
  });
});
