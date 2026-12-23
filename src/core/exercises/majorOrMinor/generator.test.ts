import { describe, expect, it } from 'vitest';

import type { KeyMode, KeySignature } from '@/core/music';
import { createSeededRandom } from '@/core/random';

import { evidenceOf } from './evidence';
import type { BarProgress, MajorOrMinorOptions } from './generator';
import { pickBarQuestion } from './generator';

const options: MajorOrMinorOptions = { mode: 'accidentals', maxAccidentals: 3, clef: 'both' };
const noProgress: BarProgress = { major: {}, minor: {} };
const COUNT = 1200;

function askMany(overrides: Partial<MajorOrMinorOptions> = {}, progress = noProgress) {
  const random = createSeededRandom(7);
  const questions = [];
  let previous: KeySignature | undefined;
  for (let i = 0; i < COUNT; i++) {
    const question = pickBarQuestion({ ...options, ...overrides }, progress, random, previous);
    questions.push({ ...question, evidence: evidenceOf(question.signature, question.notes).kind });
    previous = question.signature;
  }
  return questions;
}

type Asked = ReturnType<typeof askMany>[number];
const share = (questions: readonly Asked[], matches: (question: Asked) => boolean) =>
  questions.filter(matches).length / questions.length;
const evidences = (questions: readonly Asked[], mode: KeyMode) =>
  [
    ...new Set(questions.filter((question) => question.mode === mode).map((q) => q.evidence)),
  ].sort();

describe('pickBarQuestion', () => {
  it('asks major and minor equally often, even when only minor keys are weak', () => {
    const missed = Array.from({ length: 5 }, () => ({ firstTry: false, ms: 9000 }));
    const weakMinor = Object.fromEntries([-3, -2, -1, 0, 1, 2, 3].map((key) => [key, missed]));
    for (const progress of [noProgress, { major: {}, minor: weakMinor }]) {
      expect(share(askMany({}, progress), ({ mode }) => mode === 'minor')).toBeCloseTo(0.5, 1);
    }
  });

  it('shows raised degrees for minor and sets traps for major', () => {
    const questions = askMany();
    expect(evidences(questions, 'minor')).toEqual(['leadingNote']);
    expect(evidences(questions, 'major')).toEqual(['frame', 'noLeadingNote', 'passingNote']);
    const major = questions.filter(({ mode }) => mode === 'major');
    expect(share(major, ({ evidence }) => evidence === 'passingNote')).toBeCloseTo(0.5, 1);
  });

  it('frames every bar with its tonic when there are no accidentals', () => {
    const questions = askMany({ mode: 'natural' });
    expect(evidences(questions, 'minor')).toEqual(['frame']);
    expect(evidences(questions, 'major')).toEqual(['frame']);
  });

  it('mixes them, without major bars that only lack a leading note', () => {
    const questions = askMany({ mode: 'mixed' });
    expect(evidences(questions, 'minor')).toEqual(['frame', 'leadingNote']);
    expect(evidences(questions, 'major')).toEqual(['frame', 'passingNote']);
  });

  it('stays in range and never repeats a signature, not even as the relative key', () => {
    const questions = askMany();
    expect(new Set(questions.map(({ signature }) => signature)).size).toBe(7);
    expect(new Set(questions.map(({ clef }) => clef))).toEqual(new Set(['treble', 'bass']));
    expect(
      questions.filter(({ signature }, index) => signature === questions[index - 1]?.signature),
    ).toEqual([]);
  });

  it('asks a missed key more often, without its relative', () => {
    const missed = Array.from({ length: 5 }, () => ({ firstTry: false, ms: 9000 }));
    const known = Array.from({ length: 5 }, () => ({ firstTry: true, ms: 1000 }));
    const allKnown = Object.fromEntries([-3, -2, -1, 0, 1, 2, 3].map((key) => [key, known]));
    const questions = askMany({}, { major: allKnown, minor: { ...allKnown, 2: missed } });
    const shareOf = (mode: KeyMode) =>
      share(questions, (question) => question.mode === mode && question.signature === 2);
    expect(shareOf('minor')).toBeGreaterThan(2 * shareOf('major'));
  });
});
