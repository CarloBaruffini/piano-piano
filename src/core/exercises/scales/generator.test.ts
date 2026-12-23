import { describe, expect, it } from 'vitest';

import type { KeySignature } from '@/core/music';
import { SCALE_TYPES, writeScale } from '@/core/music';
import { createSeededRandom } from '@/core/random';

import type { ScaleOptions, ScaleProgress } from './generator';
import { fastScaleMs, pickScaleQuestion } from './generator';

const options: ScaleOptions = { mode: 'mixed', maxAccidentals: 3, clef: 'treble' };
const noProgress: ScaleProgress = { major: {}, natural: {}, harmonic: {}, melodic: {} };

function askMany(overrides: Partial<ScaleOptions>, progress = noProgress) {
  const random = createSeededRandom(5);
  const questions = [];
  let previous: KeySignature | undefined;
  for (let i = 0; i < 1000; i++) {
    const question = pickScaleQuestion({ ...options, ...overrides }, progress, random, previous);
    questions.push(question);
    previous = question.signature;
  }
  return questions;
}

describe('pickScaleQuestion', () => {
  it('asks only the scales of the mode, with their notes', () => {
    const questions = askMany({ mode: 'harmonic', clef: 'bass' });
    expect(new Set(questions.map(({ type }) => type))).toEqual(new Set(['harmonic']));
    for (const { signature, type, clef, notes } of questions) {
      expect(notes).toEqual(writeScale(signature, type, clef));
    }
    const mixed = new Set(askMany({}).map(({ type, signature }) => `${type} ${signature}`));
    expect(mixed.size).toBe(4 * 7);
  });

  it('never asks the same signature twice in a row, not even as another scale', () => {
    const questions = askMany({});
    const repeated = questions.filter(
      ({ signature }, index) => signature === questions[index - 1]?.signature,
    );
    expect(repeated).toEqual([]);
  });

  it('asks a missed scale more often', () => {
    const missed = Array.from({ length: 5 }, () => ({ firstTry: false, ms: 20_000 }));
    const known = Array.from({ length: 5 }, () => ({ firstTry: true, ms: 5000 }));
    const allKnown = Object.fromEntries([-3, -2, -1, 0, 1, 2, 3].map((key) => [key, known]));
    const progress = {
      major: allKnown,
      natural: allKnown,
      harmonic: { ...allKnown, 1: missed },
      melodic: allKnown,
    };
    const questions = askMany({}, progress);
    const count = (scale: string) =>
      questions.filter(({ type, signature }) => type === scale && signature === 1).length;
    expect(count('harmonic')).toBeGreaterThan(2 * count('natural'));
  });
});

describe('fastScaleMs', () => {
  it('counts the notes to play', () => {
    for (const type of SCALE_TYPES) {
      expect(fastScaleMs(type)).toBe(3000 + 1000 * writeScale(0, type, 'treble').length);
    }
  });
});
