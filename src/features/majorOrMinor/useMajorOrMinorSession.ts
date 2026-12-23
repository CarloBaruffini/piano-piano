import { useCallback, useEffect, useReducer } from 'react';

import type { MajorOrMinorOptions, NamedKey } from '@/core/exercises/majorOrMinor';
import {
  FAST_BAR_ANSWER_MS,
  barSessionReducer,
  createBarSession,
  pickBarQuestion,
} from '@/core/exercises/majorOrMinor';
import type { KeySignature } from '@/core/music';
import { defaultRandom } from '@/core/random';
import { useNextQuestion } from '@/features/keyPractice';

import { useBarProgressStore } from './progressStore';

/** Longer than in the other key exercises: there is a bar to look at again. */
const DELAYS = { firstTry: 1200, afterMistake: 3000 };

function nextQuestion(options: MajorOrMinorOptions, previous?: KeySignature) {
  const { progress } = useBarProgressStore.getState();
  return pickBarQuestion(options, progress, defaultRandom, previous);
}

/**
 * Runs a "major or minor?" session: owns the reducer state and the side effects around it (random
 * bars, the pause between them, the persisted results).
 */
export function useMajorOrMinorSession(options: MajorOrMinorOptions) {
  const [state, dispatch] = useReducer(barSessionReducer, null, () =>
    createBarSession(nextQuestion(options), performance.now()),
  );
  const record = useBarProgressStore((store) => store.record);
  const { result } = state;
  const { signature, mode } = state.question;

  /** Asks a new question, optionally with options that are not committed to state yet. */
  const ask = useCallback(
    (nextOptions: MajorOrMinorOptions = options) => {
      dispatch({
        type: 'ask',
        question: nextQuestion(nextOptions, signature),
        at: performance.now(),
      });
    },
    [options, signature],
  );

  useEffect(() => {
    if (result) record(mode, signature, result, FAST_BAR_ANSWER_MS);
  }, [result, mode, signature, record]);

  useNextQuestion(result, ask, DELAYS);

  const pick = useCallback((part: Partial<NamedKey>) => {
    dispatch({ type: 'pick', part, at: performance.now() });
  }, []);

  return { state, ask, pick };
}
