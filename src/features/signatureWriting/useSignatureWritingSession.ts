import { useCallback, useEffect, useReducer } from 'react';

import type { SignatureWritingOptions } from '@/core/exercises/signatureWriting';
import {
  createWritingSession,
  fastWritingMs,
  pickWritingQuestion,
  writingSessionReducer,
} from '@/core/exercises/signatureWriting';
import type { KeySignature, Spelling } from '@/core/music';
import { defaultRandom } from '@/core/random';
import { useNextQuestion } from '@/features/keyPractice';

import { useWritingProgressStore } from './progressStore';

function nextQuestion(options: SignatureWritingOptions, previous?: KeySignature) {
  const { progress } = useWritingProgressStore.getState();
  return pickWritingQuestion(options, progress, defaultRandom, previous);
}

/**
 * Runs a signature-writing session: owns the reducer state and the side effects around it
 * (random questions, the pause between them, the persisted results).
 */
export function useSignatureWritingSession(options: SignatureWritingOptions) {
  const [state, dispatch] = useReducer(writingSessionReducer, null, () =>
    createWritingSession(nextQuestion(options), performance.now()),
  );
  const record = useWritingProgressStore((store) => store.record);
  const { result } = state;
  const { signature, mode } = state.question;

  /** Asks a new question, optionally with options that are not committed to state yet. */
  const ask = useCallback(
    (nextOptions: SignatureWritingOptions = options) => {
      dispatch({
        type: 'ask',
        question: nextQuestion(nextOptions, signature),
        at: performance.now(),
      });
    },
    [options, signature],
  );

  useEffect(() => {
    if (result) record(mode, signature, result, fastWritingMs(signature));
  }, [result, mode, signature, record]);

  useNextQuestion(result, ask);

  const toggle = useCallback((accidental: Spelling) => {
    dispatch({ type: 'toggle', accidental });
  }, []);
  const clear = useCallback(() => {
    dispatch({ type: 'clear' });
  }, []);
  const confirm = useCallback(() => {
    dispatch({ type: 'confirm', at: performance.now() });
  }, []);

  return { state, ask, toggle, clear, confirm };
}
