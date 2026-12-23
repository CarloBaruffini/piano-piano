import { describe, expect, it } from 'vitest';

import type { KeyMode } from '@/core/music';
import { parsePitch } from '@/core/music';

import { buildBar } from './bar';
import type { BarQuestion } from './generator';
import type { BarSessionAction, BarSessionState } from './session';
import { barSessionReducer, createBarSession, isKeyRevealed } from './session';

/** E minor. */
const question: BarQuestion = {
  signature: 1,
  mode: 'minor',
  clef: 'treble',
  notes: buildBar(1, 'minor', '0 2 4 2 1 -1# 0', 'treble'),
};

const spell = (name: string) => {
  const { letter, accidental } = parsePitch(`${name}4`);
  return { letter, accidental };
};
const tonic = (name: string, at = 1000): BarSessionAction => ({
  type: 'pick',
  part: { tonic: spell(name) },
  at,
});
const mode = (value: KeyMode, at = 1000): BarSessionAction => ({
  type: 'pick',
  part: { mode: value },
  at,
});
const run = (state: BarSessionState, ...actions: BarSessionAction[]) =>
  actions.reduce(barSessionReducer, state);
const start = createBarSession(question, 1000);

describe('barSessionReducer', () => {
  it('checks the key once both its tonic and its mode are picked, in any order', () => {
    const half = run(start, tonic('E'));
    expect(half.picked).toEqual({ tonic: spell('E') });
    expect(half.lastEvent).toEqual({ kind: 'asked' });

    const solved = run(half, mode('minor', 4000));
    expect(solved.result).toEqual({ firstTry: true, ms: 3000 });
    expect(solved.lastEvent).toEqual({ kind: 'solved' });
    expect(run(start, mode('minor'), tonic('E')).result).not.toBeNull();
  });

  it('lets the user change the tonic before the key is complete', () => {
    expect(run(start, tonic('G'), tonic('E'), mode('minor')).result).toMatchObject({
      firstTry: true,
    });
  });

  it('tells the relative key from a key with another signature', () => {
    expect(run(start, tonic('G'), mode('major')).lastEvent).toEqual({
      kind: 'wrong',
      named: { tonic: spell('G'), mode: 'major' },
      mistake: 'mode',
      reveal: false,
    });
    // E major has four sharps: the right tonic does not make the signature right.
    expect(run(start, tonic('E'), mode('major')).lastEvent).toMatchObject({ mistake: 'signature' });
    expect(run(start, tonic('D#'), mode('major')).lastEvent).toMatchObject({
      mistake: 'signature',
    });
  });

  it('starts the answer again after a mistake and reveals the key after two', () => {
    const once = run(start, tonic('G'), mode('major'));
    expect(once.picked).toEqual({});
    expect(isKeyRevealed(once)).toBe(false);

    const twice = run(once, tonic('D'), mode('major'));
    expect(twice.lastEvent).toMatchObject({ kind: 'wrong', reveal: true });
    expect(isKeyRevealed(twice)).toBe(true);

    const solved = run(twice, tonic('E'), mode('minor'));
    expect(solved.result).toMatchObject({ firstTry: false });
    expect(isKeyRevealed(solved)).toBe(false);
  });

  it('does not count the same wrong key twice', () => {
    const once = run(start, tonic('G'), mode('major'));
    const again = run(once, tonic('G'), mode('major'));
    expect(again).toEqual(once);
  });

  it('ignores picks once solved, until the next question', () => {
    const solved = run(start, tonic('E'), mode('minor'));
    expect(run(solved, tonic('G'))).toBe(solved);
    expect(run(solved, { type: 'ask', question, at: 9000 })).toEqual(
      createBarSession(question, 9000),
    );
  });
});
