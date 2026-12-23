import type { KeyResult } from '@/core/exercises/keyPractice';
import type { KeyMode, Spelling } from '@/core/music';
import { isSameSpelling, tonicOf } from '@/core/music';

import type { BarQuestion } from './generator';

/** Wrong keys for the same bar after which the right one is revealed. */
export const REVEAL_AFTER_WRONG_KEYS = 2;

/** A key as the user names it. It may not exist, like D♯ major. */
export interface NamedKey {
  readonly tonic: Spelling;
  readonly mode: KeyMode;
}

/**
 * What is wrong in a key: `mode` when it is the relative of the right one, so the signature was read
 * well and the bar was not; `signature` when the signature is of other keys.
 */
export type NamingMistake = 'mode' | 'signature';

/** What happened last, used for feedback. */
export type BarSessionEvent =
  | { readonly kind: 'asked' }
  /** A wrong key; `reveal` tells whether the right one should now be shown. */
  | {
      readonly kind: 'wrong';
      readonly named: NamedKey;
      readonly mistake: NamingMistake;
      readonly reveal: boolean;
    }
  | { readonly kind: 'solved' };

export interface BarSessionState {
  readonly question: BarQuestion;
  /** What was picked of the answer so far: it is checked as soon as it is complete. */
  readonly picked: Partial<NamedKey>;
  readonly wrongKeys: readonly NamedKey[];
  /** Timestamp (ms) at which the question was asked. */
  readonly askedAt: number;
  /** Set once the key is right. */
  readonly result: KeyResult | null;
  readonly lastEvent: BarSessionEvent;
}

export type BarSessionAction =
  | { readonly type: 'ask'; readonly question: BarQuestion; readonly at: number }
  /** The tonic or the mode of the answer was picked, in any order. */
  | { readonly type: 'pick'; readonly part: Partial<NamedKey>; readonly at: number };

/** Creates a session that asks `question`. */
export function createBarSession(question: BarQuestion, at: number): BarSessionState {
  return {
    question,
    picked: {},
    wrongKeys: [],
    askedAt: at,
    result: null,
    lastEvent: { kind: 'asked' },
  };
}

/** Pure reducer for the "major or minor?" exercise (use with `useReducer`). */
export function barSessionReducer(
  state: BarSessionState,
  action: BarSessionAction,
): BarSessionState {
  switch (action.type) {
    case 'ask':
      return createBarSession(action.question, action.at);
    case 'pick':
      return pick(state, action.part, action.at);
  }
}

function pick(state: BarSessionState, part: Partial<NamedKey>, at: number): BarSessionState {
  if (state.result) return state;
  const picked = { ...state.picked, ...part };
  const { tonic, mode } = picked;
  if (!tonic || !mode) return { ...state, picked };

  const named: NamedKey = { tonic, mode };
  if (isSameKey(named, rightKey(state.question))) {
    return {
      ...state,
      picked,
      result: { firstTry: state.wrongKeys.length === 0, ms: at - state.askedAt },
      lastEvent: { kind: 'solved' },
    };
  }

  // Naming again a key already found wrong is not a new mistake.
  if (state.wrongKeys.some((wrong) => isSameKey(wrong, named))) return { ...state, picked: {} };

  const wrongKeys = [...state.wrongKeys, named];
  return {
    ...state,
    picked: {},
    wrongKeys,
    lastEvent: {
      kind: 'wrong',
      named,
      mistake: isSameKey(named, relativeKey(state.question)) ? 'mode' : 'signature',
      reveal: wrongKeys.length >= REVEAL_AFTER_WRONG_KEYS,
    },
  };
}

const isSameKey = (a: NamedKey, b: NamedKey) =>
  a.mode === b.mode && isSameSpelling(a.tonic, b.tonic);

/** The key of a bar. */
export function rightKey({ signature, mode }: BarQuestion): NamedKey {
  return { tonic: tonicOf(signature, mode), mode };
}

/** The other key with the same signature. */
function relativeKey({ signature, mode }: BarQuestion): NamedKey {
  const relativeMode = mode === 'major' ? 'minor' : 'major';
  return { tonic: tonicOf(signature, relativeMode), mode: relativeMode };
}

/** Whether the right key should be shown to the user. */
export function isKeyRevealed(state: BarSessionState): boolean {
  return !state.result && state.wrongKeys.length >= REVEAL_AFTER_WRONG_KEYS;
}
