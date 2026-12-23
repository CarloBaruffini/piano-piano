import type { KeyResult } from '@/core/exercises/keyPractice';
import type { KeyMode, KeySignature } from '@/core/music';

import type { KeyQuestion } from './generator';
import type { KeyExerciseMode } from './modes';
import { STEPS } from './modes';

/** Wrong answers to the same key after which the right one is revealed. */
export const REVEAL_AFTER_WRONG_ANSWERS = 2;

/** What happened last, used for feedback. */
export type KeySessionEvent =
  | { readonly kind: 'asked' }
  /** A wrong key; `reveal` tells whether the right one should now be shown. */
  | { readonly kind: 'wrong'; readonly picked: KeySignature; readonly reveal: boolean }
  /** The major key was right and its relative minor is asked next. */
  | { readonly kind: 'nextStep' }
  | { readonly kind: 'solved' };

export interface KeySessionState {
  readonly mode: KeyExerciseMode;
  readonly question: KeyQuestion;
  /** Index in `STEPS[mode]` of the key to name now. */
  readonly stepIndex: number;
  /** Wrong keys picked for the current step, identified by their signature. */
  readonly wrongPicks: readonly KeySignature[];
  /** Whether any step of the question was answered wrongly. */
  readonly missed: boolean;
  /** Timestamp (ms) at which the question was asked. */
  readonly askedAt: number;
  /** Set once every key of the question is named. */
  readonly result: KeyResult | null;
  readonly lastEvent: KeySessionEvent;
}

export type KeySessionAction =
  | {
      readonly type: 'ask';
      readonly mode: KeyExerciseMode;
      readonly question: KeyQuestion;
      readonly at: number;
    }
  /** A key was picked, identified by its signature. Ignored once the question is solved. */
  | { readonly type: 'answer'; readonly signature: KeySignature; readonly at: number };

/** Creates a session that asks `question`. */
export function createKeySession(
  mode: KeyExerciseMode,
  question: KeyQuestion,
  at: number,
): KeySessionState {
  return {
    mode,
    question,
    stepIndex: 0,
    wrongPicks: [],
    missed: false,
    askedAt: at,
    result: null,
    lastEvent: { kind: 'asked' },
  };
}

/** Pure reducer for the key-signature exercise (use with `useReducer`). */
export function keySessionReducer(
  state: KeySessionState,
  action: KeySessionAction,
): KeySessionState {
  switch (action.type) {
    case 'ask':
      return createKeySession(action.mode, action.question, action.at);
    case 'answer':
      return answer(state, action.signature, action.at);
  }
}

function answer(state: KeySessionState, picked: KeySignature, at: number): KeySessionState {
  // Picking again a key already marked wrong is not a new mistake.
  if (state.result || state.wrongPicks.includes(picked)) return state;

  if (picked !== state.question.signature) {
    const wrongPicks = [...state.wrongPicks, picked];
    return {
      ...state,
      wrongPicks,
      missed: true,
      lastEvent: {
        kind: 'wrong',
        picked,
        reveal: wrongPicks.length >= REVEAL_AFTER_WRONG_ANSWERS,
      },
    };
  }

  if (state.stepIndex + 1 < STEPS[state.mode].length) {
    return {
      ...state,
      stepIndex: state.stepIndex + 1,
      wrongPicks: [],
      lastEvent: { kind: 'nextStep' },
    };
  }

  return {
    ...state,
    result: { firstTry: !state.missed, ms: at - state.askedAt },
    lastEvent: { kind: 'solved' },
  };
}

/** Whether the key to name now is the major or the minor one. */
export function currentKeyMode(state: Pick<KeySessionState, 'mode' | 'stepIndex'>): KeyMode {
  const steps = STEPS[state.mode];
  return steps[state.stepIndex] ?? steps[0];
}

/** Whether the right key should be shown to the user. */
export function isKeyRevealed(state: KeySessionState): boolean {
  return !state.result && state.wrongPicks.length >= REVEAL_AFTER_WRONG_ANSWERS;
}
