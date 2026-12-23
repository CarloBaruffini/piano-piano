import { useCallback, useEffect, useReducer } from 'react';

import type { KeySignatureOptions } from '@/core/exercises/keySignature';
import { createKeySession, keySessionReducer, pickQuestion } from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';
import { defaultRandom } from '@/core/random';

import { useKeyProgressStore } from './progressStore';

/** Pause on a solved question before the next one, in milliseconds. */
export const NEXT_QUESTION_DELAY_MS = 800;
/** Longer pause after a mistake, to look at the signature and its key together. */
export const NEXT_QUESTION_AFTER_MISTAKE_MS = 1800;

function nextQuestion(options: KeySignatureOptions, previous?: KeySignature) {
  const { progress } = useKeyProgressStore.getState();
  return pickQuestion(options, progress[options.mode], defaultRandom, previous);
}

/**
 * Runs a key-signature session: owns the reducer state and the side effects around it
 * (random questions, the pause between them, the persisted results).
 */
export function useKeySignatureSession(options: KeySignatureOptions) {
  const [state, dispatch] = useReducer(keySessionReducer, null, () =>
    createKeySession(options.mode, nextQuestion(options), performance.now()),
  );
  const record = useKeyProgressStore((store) => store.record);
  const { mode, question, result } = state;
  const { signature } = question;

  /** Asks a new question, optionally with options that are not committed to state yet. */
  const ask = useCallback(
    (nextOptions: KeySignatureOptions = options) => {
      dispatch({
        type: 'ask',
        mode: nextOptions.mode,
        question: nextQuestion(nextOptions, signature),
        at: performance.now(),
      });
    },
    [options, signature],
  );

  useEffect(() => {
    if (result) record(mode, signature, result);
  }, [result, mode, signature, record]);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(
      () => {
        ask();
      },
      result.firstTry ? NEXT_QUESTION_DELAY_MS : NEXT_QUESTION_AFTER_MISTAKE_MS,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [result, ask]);

  const answer = useCallback((picked: KeySignature) => {
    dispatch({ type: 'answer', signature: picked, at: performance.now() });
  }, []);

  return { state, ask, answer };
}
