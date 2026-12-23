import { describe, expect, it } from 'vitest';

import type { KeySignature, Spelling } from '@/core/music';
import { formatSpelling, parsePitch } from '@/core/music';

import type { WritingQuestion } from './generator';
import type { WritingSessionAction, WritingSessionState } from './session';
import {
  createWritingSession,
  findMistake,
  hintedAccidental,
  writingSessionReducer,
} from './session';

/** Parses `F# C#` into spellings. */
const spell = (text: string): Spelling[] =>
  text
    .split(' ')
    .filter(Boolean)
    .map((name) => {
      const { letter, accidental } = parsePitch(`${name}4`);
      return { letter, accidental };
    });

const written = (state: WritingSessionState) => state.entered.map(formatSpelling).join(' ');

const ask = (signature: KeySignature) => {
  const question: WritingQuestion = { signature, mode: 'major', clef: 'treble' };
  return createWritingSession(question, 1000);
};
const enter = (text: string): WritingSessionAction[] =>
  spell(text).map((accidental) => ({ type: 'toggle', accidental }));
const confirm = (at = 1000): WritingSessionAction => ({ type: 'confirm', at });
const run = (state: WritingSessionState, ...actions: WritingSessionAction[]) =>
  actions.reduce(writingSessionReducer, state);

describe('findMistake', () => {
  const kind = (text: string, signature: KeySignature) =>
    findMistake(spell(text), signature)?.kind ?? null;

  it('accepts the accidentals of the signature in their order', () => {
    expect(kind('F# C#', 2)).toBeNull();
    expect(kind('Bb Eb Ab', -3)).toBeNull();
    expect(kind('F# C# G# D# A# E# B#', 7)).toBeNull();
    expect(kind('', 0)).toBeNull();
  });

  it('tells what is wrong, the most basic problem first', () => {
    expect(kind('F# Bb', 2)).toBe('mixed');
    expect(kind('Bb Eb', 2)).toBe('wrongKind');
    expect(kind('C# F#', 2)).toBe('order');
    expect(kind('F#', 2)).toBe('count');
    expect(kind('F# C# G#', 2)).toBe('count');
    expect(kind('', -1)).toBe('count');
  });

  it('only counts when the key has no accidentals', () => {
    expect(kind('Bb', 0)).toBe('count');
    expect(kind('D#', 0)).toBe('count');
  });

  it('points at the first accidental out of order, even past the end of the signature', () => {
    expect(findMistake(spell('F# G# C#'), 3)).toEqual({
      kind: 'order',
      index: 1,
      entered: spell('G#')[0],
    });
    expect(findMistake(spell('F# C# D#'), 2)).toMatchObject({ kind: 'order', index: 2 });
  });
});

describe('writingSessionReducer', () => {
  it('writes accidentals in the order entered and removes those entered again', () => {
    const state = run(ask(3), ...enter('F# G# C#'));
    expect(written(state)).toBe('F# G# C#');
    expect(written(run(state, ...enter('G#')))).toBe('F# C#');
    expect(written(run(state, { type: 'clear' }))).toBe('');
  });

  it('accepts at most seven accidentals', () => {
    const full = run(ask(7), ...enter('F# C# G# D# A# E# B#'));
    expect(run(full, ...enter('Bb'))).toBe(full);
  });

  it('says nothing until the signature is confirmed', () => {
    const state = run(ask(2), ...enter('F# C#'));
    expect(state.result).toBeNull();
    expect(state.lastEvent).toEqual({ kind: 'asked' });

    const solved = run(state, confirm(4500));
    expect(solved.result).toEqual({ firstTry: true, ms: 3500 });
    expect(solved.lastEvent).toEqual({ kind: 'solved' });
  });

  it('solves a key without accidentals by confirming an empty signature', () => {
    expect(run(ask(0), confirm(2000)).result).toEqual({ firstTry: true, ms: 1000 });
  });

  it('keeps what was written after the first mistake, to correct it', () => {
    const wrong = run(ask(2), ...enter('F#'), confirm());
    expect(wrong.lastEvent).toEqual({ kind: 'wrong', mistake: { kind: 'count' }, reveal: false });
    expect(written(wrong)).toBe('F#');
    expect(hintedAccidental(wrong)).toBeNull();
    expect(run(wrong, ...enter('C#'), confirm()).result).toMatchObject({ firstTry: false });
  });

  it('does not count a double tap on confirm as a second mistake', () => {
    const wrong = run(ask(2), ...enter('F#'), confirm());
    expect(run(wrong, confirm())).toBe(wrong);
  });

  it('reveals the signature after two mistakes, from its right beginning', () => {
    const revealed = run(ask(3), ...enter('F# G#'), confirm(), ...enter('D#'), confirm());
    expect(revealed.lastEvent).toMatchObject({ kind: 'wrong', reveal: true });
    expect(written(revealed)).toBe('F#');
    expect(hintedAccidental(revealed)).toEqual(spell('C#')[0]);

    const complete = run(revealed, ...enter('C# G#'));
    expect(hintedAccidental(complete)).toBeNull();
    expect(run(complete, confirm()).result).toMatchObject({ firstTry: false });
  });

  it('ignores everything once solved, until the next question', () => {
    const solved = run(ask(1), ...enter('F#'), confirm());
    expect(run(solved, ...enter('C#'), { type: 'clear' }, confirm())).toBe(solved);

    const question: WritingQuestion = { signature: -2, mode: 'minor', clef: 'bass' };
    expect(run(solved, { type: 'ask', question, at: 9000 })).toEqual(
      createWritingSession(question, 9000),
    );
  });
});
