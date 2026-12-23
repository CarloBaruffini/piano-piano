import { describe, expect, it } from 'vitest';

import type { KeyQuestion } from './generator';
import type { KeyExerciseMode } from './progress';
import type { KeySessionAction, KeySessionState } from './session';
import { createKeySession, currentKeyMode, isKeyRevealed, keySessionReducer } from './session';

const question: KeyQuestion = { signature: 2, clef: 'treble' };
const ask = (mode: KeyExerciseMode) => createKeySession(mode, question, 1000);
const answer = (signature: KeyQuestion['signature'], at = 1000): KeySessionAction => ({
  type: 'answer',
  signature,
  at,
});
const run = (state: KeySessionState, ...actions: KeySessionAction[]) =>
  actions.reduce(keySessionReducer, state);

describe('keySessionReducer', () => {
  it('asks for the key of the mode', () => {
    expect(currentKeyMode(ask('major'))).toBe('major');
    expect(currentKeyMode(ask('minor'))).toBe('minor');
    expect(currentKeyMode(ask('relative'))).toBe('major');
  });

  it('solves the question on a right answer and records the time', () => {
    const state = run(ask('major'), answer(2, 2500));
    expect(state.result).toEqual({ firstTry: true, ms: 1500 });
    expect(state.lastEvent).toEqual({ kind: 'solved' });
  });

  it('asks for the relative minor after the major', () => {
    const major = run(ask('relative'), answer(2, 2000));
    expect(major.result).toBeNull();
    expect(major.lastEvent).toEqual({ kind: 'nextStep' });
    expect(currentKeyMode(major)).toBe('minor');

    const minor = run(major, answer(2, 4000));
    expect(minor.result).toEqual({ firstTry: true, ms: 3000 });
  });

  it('keeps the question open on a wrong answer', () => {
    const state = run(ask('major'), answer(3));
    expect(state.result).toBeNull();
    expect(state.wrongPicks).toEqual([3]);
    expect(state.lastEvent).toEqual({ kind: 'wrong', picked: 3, reveal: false });
    expect(run(state, answer(2)).result).toMatchObject({ firstTry: false });
  });

  it('reveals the key after two different wrong answers', () => {
    const once = run(ask('major'), answer(3), answer(3));
    expect(once.wrongPicks).toEqual([3]);
    expect(isKeyRevealed(once)).toBe(false);

    const twice = run(once, answer(-1));
    expect(isKeyRevealed(twice)).toBe(true);
    expect(twice.lastEvent).toMatchObject({ reveal: true });
    expect(isKeyRevealed(run(twice, answer(2)))).toBe(false);
  });

  it('forgets the wrong picks, but not the mistake, at the next step', () => {
    const minor = run(ask('relative'), answer(3), answer(2));
    expect(minor.wrongPicks).toEqual([]);
    expect(run(minor, answer(2)).result).toMatchObject({ firstTry: false });
  });

  it('ignores answers once solved, until the next question', () => {
    const solved = run(ask('major'), answer(2));
    expect(run(solved, answer(3))).toBe(solved);

    const next = run(solved, {
      type: 'ask',
      mode: 'minor',
      question: { signature: -3, clef: 'bass' },
      at: 9000,
    });
    expect(next).toEqual(createKeySession('minor', { signature: -3, clef: 'bass' }, 9000));
  });
});
