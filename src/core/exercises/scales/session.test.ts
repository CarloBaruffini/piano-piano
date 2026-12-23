import { describe, expect, it } from 'vitest';

import type { KeySignature, ScaleType } from '@/core/music';
import { formatPitch, midiNumber, parsePitch, writeScale } from '@/core/music';

import type { ScaleSessionState } from './session';
import { createScaleSession, revealedNote, scaleSessionReducer, staffNotes } from './session';

const ask = (signature: KeySignature, type: ScaleType = 'major') =>
  createScaleSession(
    { signature, type, clef: 'treble', notes: writeScale(signature, type, 'treble') },
    1000,
  );

/** Plays some notes, one every 100 ms after the question. */
const play = (state: ScaleSessionState, notes: string) =>
  notes.split(' ').reduce(
    (current, note, index) =>
      scaleSessionReducer(current, {
        type: 'play',
        midi: midiNumber(parsePitch(note)),
        at: 1100 + 100 * index,
      }),
    state,
  );

const D_MAJOR = 'D4 E4 F#4 G4 A4 B4 C#5 D5';

describe('scaleSessionReducer', () => {
  it('follows the scale note by note, then gives the result', () => {
    const almost = play(ask(2), 'D4 E4 F#4 G4 A4 B4 C#5');
    expect(almost).toMatchObject({
      currentIndex: 7,
      result: null,
      lastEvent: { kind: 'correct', index: 6 },
    });
    const solved = play(ask(2), D_MAJOR);
    expect(solved.lastEvent).toEqual({ kind: 'solved' });
    expect(solved.result).toEqual({ firstTry: true, ms: 800 });
  });

  it('accepts the right note in any octave and spelling', () => {
    expect(play(ask(2), 'D2 E6 Gb1').currentIndex).toBe(3);
  });

  it('keeps the note to play after a mistake, and reveals it after two', () => {
    const once = play(ask(2), 'D4 E4 F4');
    expect(once.lastEvent).toEqual({ kind: 'wrong', index: 2, played: 5, reveal: false });
    expect(revealedNote(once)).toBeNull();

    const twice = play(once, 'G4');
    expect(twice.lastEvent).toMatchObject({ kind: 'wrong', index: 2, reveal: true });
    expect(revealedNote(twice)?.degree).toBe(3);

    const right = play(twice, 'F#4');
    expect(right).toMatchObject({ currentIndex: 3, wrongAttempts: 0, missed: [2] });
    expect(revealedNote(right)).toBeNull();
    expect(play(right, 'G4 A4 B4 C#5 D5').result?.firstTry).toBe(false);
  });

  it('ignores the last right note played again, even after a mistake', () => {
    const state = play(ask(2), 'D4 E4');
    expect(play(state, 'E4')).toBe(state);
    const mistaken = play(state, 'F4');
    expect(play(mistaken, 'E4')).toBe(mistaken);
  });

  it('ignores what is played after the end', () => {
    const solved = play(ask(2), D_MAJOR);
    expect(play(solved, 'E4')).toBe(solved);
  });

  it('asks for the melodic scale up and down', () => {
    const top = play(ask(0, 'melodic'), 'A4 B4 C5 D5 E5 F#5 G#5 A5');
    expect(top.result).toBeNull();
    // The raised degrees are only for the way up.
    expect(play(top, 'G#5').lastEvent).toMatchObject({ kind: 'wrong', index: 8 });
    expect(play(top, 'G5 F5 E5 D5 C5 B4 A4').result?.firstTry).toBe(true);
  });
});

describe('staffNotes', () => {
  const show = (state: ScaleSessionState) =>
    staffNotes(state).map(({ state: noteState, step }) => `${noteState} ${step ?? '-'}`);

  it('shows the notes played and the steps between them', () => {
    expect(show(play(ask(2), 'D4 F4 E4 F#4'))).toEqual([
      'correct -',
      'missed 2',
      'correct 2',
      'current -',
      'pending -',
      'pending -',
      'pending -',
      'pending -',
    ]);
  });

  it('shows the step to the note to play after a mistake', () => {
    expect(show(play(ask(2), 'D4 E4 F#4 G#4'))[3]).toBe('current 1');
  });

  it('turns to the descending half of the melodic scale, from the top note', () => {
    const top = play(ask(0, 'melodic'), 'A4 B4 C5 D5 E5 F#5 G#5 A5');
    expect(staffNotes(top).map(({ pitch }) => formatPitch(pitch))).toEqual(
      'A5 G5 F5 E5 D5 C5 B4 A4'.split(' '),
    );
    expect(show(top).slice(0, 2)).toEqual(['correct -', 'current -']);
  });

  it('keeps the whole scale on the staff at the end', () => {
    expect(show(play(ask(0), 'C4 D4 E4 F4 G4 A4 B4 C5'))).toEqual([
      'correct -',
      'correct 2',
      'correct 2',
      'correct 1',
      'correct 2',
      'correct 2',
      'correct 2',
      'correct 1',
    ]);
  });
});
