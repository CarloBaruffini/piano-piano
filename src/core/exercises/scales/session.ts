import type { KeyResult } from '@/core/exercises/keyPractice';
import type { PitchClass, ScaleNote, ScaleStep } from '@/core/music';
import { pitchClass, pitchClassOfMidi, stepBetween } from '@/core/music';

import type { ScaleQuestion } from './generator';

/** Wrong attempts on the same note after which the right one is revealed. */
export const REVEAL_AFTER_WRONG_NOTES = 2;

/** What happened last, used for feedback and key animations. */
export type ScaleEvent =
  | { readonly kind: 'asked' }
  /** `index` is the note just played right. */
  | { readonly kind: 'correct'; readonly index: number }
  /** A wrong note instead of the one at `index`; `reveal` tells whether to show the right one. */
  | {
      readonly kind: 'wrong';
      readonly index: number;
      readonly played: PitchClass;
      readonly reveal: boolean;
    }
  | { readonly kind: 'solved' };

export interface ScaleSessionState {
  readonly question: ScaleQuestion;
  /** Index of the note to play; equals the number of notes when the scale is complete. */
  readonly currentIndex: number;
  /** Wrong attempts on the note to play. */
  readonly wrongAttempts: number;
  /** Indexes of the notes that took more than one attempt. */
  readonly missed: readonly number[];
  /** Timestamp (ms) at which the question was asked. */
  readonly askedAt: number;
  /** Set once the scale is complete. */
  readonly result: KeyResult | null;
  readonly lastEvent: ScaleEvent;
}

export type ScaleSessionAction =
  | { readonly type: 'ask'; readonly question: ScaleQuestion; readonly at: number }
  /** A note was played, in any octave. */
  | { readonly type: 'play'; readonly midi: number; readonly at: number };

/** Creates a session that asks `question`. */
export function createScaleSession(question: ScaleQuestion, at: number): ScaleSessionState {
  return {
    question,
    currentIndex: 0,
    wrongAttempts: 0,
    missed: [],
    askedAt: at,
    result: null,
    lastEvent: { kind: 'asked' },
  };
}

/** Pure reducer for the scale exercise (use with `useReducer`). */
export function scaleSessionReducer(
  state: ScaleSessionState,
  action: ScaleSessionAction,
): ScaleSessionState {
  switch (action.type) {
    case 'ask':
      return createScaleSession(action.question, action.at);
    case 'play':
      return play(state, pitchClassOfMidi(action.midi), action.at);
  }
}

function play(state: ScaleSessionState, played: PitchClass, at: number): ScaleSessionState {
  const { currentIndex: index, missed } = state;
  const { notes } = state.question;
  const expected = notes[index];
  if (!expected) return state;

  if (played !== pitchClass(expected.pitch)) {
    // A scale never repeats a note: hearing the last one again is a double press, or someone who goes
    // back a step to start again, not a mistake.
    const previous = notes[index - 1];
    if (previous && played === pitchClass(previous.pitch)) return state;
    const wrongAttempts = state.wrongAttempts + 1;
    return {
      ...state,
      wrongAttempts,
      missed: wrongAttempts === 1 ? [...missed, index] : missed,
      lastEvent: {
        kind: 'wrong',
        index,
        played,
        reveal: wrongAttempts >= REVEAL_AFTER_WRONG_NOTES,
      },
    };
  }

  const solved = index + 1 === notes.length;
  return {
    ...state,
    currentIndex: index + 1,
    wrongAttempts: 0,
    result: solved ? { firstTry: missed.length === 0, ms: at - state.askedAt } : null,
    lastEvent: solved ? { kind: 'solved' } : { kind: 'correct', index },
  };
}

/** The note to play once it is revealed, or `null`. */
export function revealedNote(state: ScaleSessionState): ScaleNote | null {
  if (state.wrongAttempts < REVEAL_AFTER_WRONG_NOTES) return null;
  return state.question.notes[state.currentIndex] ?? null;
}

/** Index of the top note, where the melodic scale turns and comes down. */
export const TOP_NOTE_INDEX = 7;

/** Display state of a note: still to play, to play now, played right, played after mistakes. */
export type ScaleNoteState = 'pending' | 'current' | 'correct' | 'missed';

/** A note on the staff. */
export interface ScaleStaffNote extends ScaleNote {
  readonly state: ScaleNoteState;
  /** Distance from the previous note, once it was played or needed as a hint. */
  readonly step: ScaleStep | null;
}

/**
 * The eight notes on the staff: the ascending scale or, once the top is reached, the descending one, which
 * starts from the top note already played.
 */
export function staffNotes({
  question: { notes },
  currentIndex,
  wrongAttempts,
  missed,
}: Pick<
  ScaleSessionState,
  'question' | 'currentIndex' | 'wrongAttempts' | 'missed'
>): readonly ScaleStaffNote[] {
  const start = currentIndex > TOP_NOTE_INDEX && notes.length > 8 ? TOP_NOTE_INDEX : 0;
  return notes.slice(start, start + 8).map((note, offset) => {
    const index = start + offset;
    const previous = offset > 0 ? notes[index - 1] : undefined;
    const isStepKnown = index < currentIndex || (index === currentIndex && wrongAttempts > 0);
    return {
      ...note,
      state: noteState(index, currentIndex, missed),
      step: previous && isStepKnown ? stepBetween(previous, note) : null,
    };
  });
}

function noteState(index: number, currentIndex: number, missed: readonly number[]): ScaleNoteState {
  if (index === currentIndex) return 'current';
  if (index > currentIndex) return 'pending';
  return missed.includes(index) ? 'missed' : 'correct';
}
