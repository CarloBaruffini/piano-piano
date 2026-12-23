import { describe, expect, it } from 'vitest';

import type { KeySignature } from '@/core/music';
import { createSeededRandom } from '@/core/random';

import type { KeySignatureOptions } from './generator';
import { pickQuestion, signaturesInRange } from './generator';
import type { KeyProgress } from './progress';

const options: KeySignatureOptions = { mode: 'major', maxAccidentals: 3, clef: 'both' };

function askMany(overrides: Partial<KeySignatureOptions>, progress: KeyProgress = {}) {
  const random = createSeededRandom(7);
  const questions = [];
  let previous: KeySignature | undefined;
  for (let i = 0; i < 700; i++) {
    const question = pickQuestion({ ...options, ...overrides }, progress, random, previous);
    questions.push(question);
    previous = question.signature;
  }
  return questions;
}

describe('signaturesInRange', () => {
  it('includes sharps, flats and the empty signature', () => {
    expect(signaturesInRange(3)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
    expect(signaturesInRange(7)).toHaveLength(15);
  });
});

describe('pickQuestion', () => {
  it('asks every signature in range and no other', () => {
    const asked = new Set(askMany({}).map((question) => question.signature));
    expect([...asked].sort((a, b) => a - b)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
  });

  it('never asks the same signature twice in a row', () => {
    const questions = askMany({}, { 2: [{ firstTry: false, ms: 9000 }] });
    const repeated = questions.filter(
      (question, index) => question.signature === questions[index - 1]?.signature,
    );
    expect(repeated).toEqual([]);
  });

  it('asks a missed signature more often than automatic ones', () => {
    const automatic = Array.from({ length: 5 }, () => ({ firstTry: true, ms: 1000 }));
    const progress: KeyProgress = Object.fromEntries(
      signaturesInRange(3).map((signature) => [signature, automatic]),
    );
    const mistake = { firstTry: false, ms: 9000 };
    const missed = [...automatic.slice(2), mistake, mistake];
    const questions = askMany({}, { ...progress, 2: missed });
    const count = (signature: KeySignature) =>
      questions.filter((question) => question.signature === signature).length;
    expect(count(2)).toBeGreaterThan(1.5 * count(1));
    expect(count(1)).toBeGreaterThan(0);
  });

  it('uses the chosen clef, or both', () => {
    const clefs = (clef: KeySignatureOptions['clef']) =>
      new Set(askMany({ clef }).map((question) => question.clef));
    expect(clefs('bass')).toEqual(new Set(['bass']));
    expect(clefs('both')).toEqual(new Set(['treble', 'bass']));
  });
});
