import { describe, expect, it } from 'vitest';

import type { KeySignature } from '@/core/music';
import { createSeededRandom } from '@/core/random';

import type { SignatureWritingOptions, WritingProgress } from './generator';
import { fastWritingMs, pickWritingQuestion } from './generator';

const options: SignatureWritingOptions = { mode: 'both', maxAccidentals: 3, clef: 'treble' };
const noProgress: WritingProgress = { major: {}, minor: {} };

function askMany(overrides: Partial<SignatureWritingOptions>, progress = noProgress) {
  const random = createSeededRandom(11);
  const questions = [];
  let previous: KeySignature | undefined;
  for (let i = 0; i < 800; i++) {
    const question = pickWritingQuestion({ ...options, ...overrides }, progress, random, previous);
    questions.push(question);
    previous = question.signature;
  }
  return questions;
}

describe('pickWritingQuestion', () => {
  it('asks only the keys of the mode', () => {
    expect(new Set(askMany({ mode: 'minor' }).map((question) => question.mode))).toEqual(
      new Set(['minor']),
    );
    const both = new Set(askMany({}).map(({ mode, signature }) => `${mode} ${signature}`));
    expect(both.size).toBe(14);
  });

  it('never asks the same signature twice in a row, not even as the relative key', () => {
    const questions = askMany({});
    const repeated = questions.filter(
      (question, index) => question.signature === questions[index - 1]?.signature,
    );
    expect(repeated).toEqual([]);
  });

  it('asks a missed key more often, without its relative', () => {
    const missed = Array.from({ length: 5 }, () => ({ firstTry: false, ms: 9000 }));
    const known = Array.from({ length: 5 }, () => ({ firstTry: true, ms: 1000 }));
    const allKnown = Object.fromEntries([-3, -2, -1, 0, 1, 2, 3].map((key) => [key, known]));
    const questions = askMany({}, { major: allKnown, minor: { ...allKnown, 2: missed } });
    const count = (mode: string) =>
      questions.filter((question) => question.mode === mode && question.signature === 2).length;
    expect(count('minor')).toBeGreaterThan(2 * count('major'));
  });
});

describe('fastWritingMs', () => {
  it('allows more time for longer signatures', () => {
    expect(fastWritingMs(0)).toBe(3000);
    expect(fastWritingMs(-4)).toBe(7000);
  });
});
