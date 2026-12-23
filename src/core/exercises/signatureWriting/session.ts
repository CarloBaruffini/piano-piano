import type { KeyResult } from '@/core/exercises/keyPractice';
import type { KeySignature, Spelling } from '@/core/music';
import { isSameSpelling, signatureAccidentals } from '@/core/music';

import type { WritingQuestion } from './generator';

/** Wrong answers to the same question after which the right signature is revealed. */
export const REVEAL_AFTER_WRONG_ATTEMPTS = 2;

/** A signature never has more accidentals than this. */
const MAX_ENTERED = 7;

/**
 * What is wrong in a written signature. Only the first problem is reported, from the most to
 * the least basic: sharps and flats together, the wrong kind, the wrong order, the wrong number.
 */
export type WritingMistake =
  | { readonly kind: 'mixed' }
  | { readonly kind: 'wrongKind' }
  /** `index` is the first accidental out of the fixed order. */
  | { readonly kind: 'order'; readonly index: number; readonly entered: Spelling }
  | { readonly kind: 'count' };

/** What happened last, used for feedback. */
export type WritingEvent =
  | { readonly kind: 'asked' }
  /** A wrong signature; `reveal` tells whether the right one should now be shown. */
  | { readonly kind: 'wrong'; readonly mistake: WritingMistake; readonly reveal: boolean }
  | { readonly kind: 'solved' };

export interface WritingSessionState {
  readonly question: WritingQuestion;
  /** Accidentals written so far, in the order they were entered. */
  readonly entered: readonly Spelling[];
  readonly wrongAttempts: number;
  /** Whether `entered` was just found wrong and has not changed since. */
  readonly rejected: boolean;
  /** Timestamp (ms) at which the question was asked. */
  readonly askedAt: number;
  /** Set once the signature is right. */
  readonly result: KeyResult | null;
  readonly lastEvent: WritingEvent;
}

export type WritingSessionAction =
  | { readonly type: 'ask'; readonly question: WritingQuestion; readonly at: number }
  /** Adds an accidental at the end, or removes it when it is already there. */
  | { readonly type: 'toggle'; readonly accidental: Spelling }
  | { readonly type: 'clear' }
  /** Checks what was written. */
  | { readonly type: 'confirm'; readonly at: number };

/** Creates a session that asks `question`. */
export function createWritingSession(question: WritingQuestion, at: number): WritingSessionState {
  return {
    question,
    entered: [],
    wrongAttempts: 0,
    rejected: false,
    askedAt: at,
    result: null,
    lastEvent: { kind: 'asked' },
  };
}

/** Pure reducer for the signature-writing exercise (use with `useReducer`). */
export function writingSessionReducer(
  state: WritingSessionState,
  action: WritingSessionAction,
): WritingSessionState {
  if (action.type === 'ask') return createWritingSession(action.question, action.at);
  if (state.result) return state;
  switch (action.type) {
    case 'toggle':
      return toggle(state, action.accidental);
    case 'clear':
      return { ...state, entered: [], rejected: false };
    case 'confirm':
      return confirm(state, action.at);
  }
}

function toggle(state: WritingSessionState, accidental: Spelling): WritingSessionState {
  const others = state.entered.filter((entered) => !isSameSpelling(entered, accidental));
  const isNew = others.length === state.entered.length;
  if (isNew && others.length >= MAX_ENTERED) return state;
  return { ...state, entered: isNew ? [...others, accidental] : others, rejected: false };
}

function confirm(state: WritingSessionState, at: number): WritingSessionState {
  // Confirming twice without a change is a double tap, not a second mistake.
  if (state.rejected) return state;

  const mistake = findMistake(state.entered, state.question.signature);
  if (!mistake) {
    return {
      ...state,
      result: { firstTry: state.wrongAttempts === 0, ms: at - state.askedAt },
      lastEvent: { kind: 'solved' },
    };
  }

  const wrongAttempts = state.wrongAttempts + 1;
  const reveal = wrongAttempts >= REVEAL_AFTER_WRONG_ATTEMPTS;
  return {
    ...state,
    // Once revealed, only the right beginning is kept, ready to be completed.
    entered: reveal
      ? state.entered.slice(0, rightBeginning(state.entered, state.question.signature))
      : state.entered,
    wrongAttempts,
    rejected: !reveal,
    lastEvent: { kind: 'wrong', mistake, reveal },
  };
}

/** How many of the first accidentals are those of the signature, in its order. */
function rightBeginning(entered: readonly Spelling[], signature: KeySignature): number {
  const expected = signatureAccidentals(signature);
  const wrong = entered.findIndex((accidental, index) => {
    const right = expected[index];
    return !right || !isSameSpelling(accidental, right);
  });
  return wrong === -1 ? entered.length : wrong;
}

/** The first problem of a written signature, or `null` when it is right. */
export function findMistake(
  entered: readonly Spelling[],
  signature: KeySignature,
): WritingMistake | null {
  const [first] = entered;
  if (first?.accidental !== undefined) {
    if (entered.some(({ accidental }) => accidental !== first.accidental)) return { kind: 'mixed' };
    // A key without accidentals has no kind nor order to get wrong: any accidental is too many.
    if (signature !== 0) {
      if (first.accidental !== Math.sign(signature)) return { kind: 'wrongKind' };
      const index = rightBeginning(entered, signature > 0 ? 7 : -7);
      const misplaced = entered[index];
      if (misplaced) return { kind: 'order', index, entered: misplaced };
    }
  }
  return entered.length === Math.abs(signature) ? null : { kind: 'count' };
}

/** The accidental to enter next once the answer is revealed, or `null`. */
export function hintedAccidental(state: WritingSessionState): Spelling | null {
  if (state.result || state.wrongAttempts < REVEAL_AFTER_WRONG_ATTEMPTS) return null;
  const { signature } = state.question;
  return signatureAccidentals(signature)[rightBeginning(state.entered, signature)] ?? null;
}
