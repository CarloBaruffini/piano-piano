import { useEffect } from 'react';

import type { KeyResult } from '@/core/exercises/keyPractice';

/** Pauses on a solved question before the next one, in milliseconds. */
export interface NextQuestionDelays {
  readonly firstTry: number;
  /** Longer, to look at the staff and its key together. */
  readonly afterMistake: number;
}

const DEFAULT_DELAYS: NextQuestionDelays = { firstTry: 800, afterMistake: 1800 };

/**
 * Calls `ask` after a pause once the current question has a result. Keep the same `delays` object
 * between renders: a new one restarts the pause.
 */
export function useNextQuestion(
  result: KeyResult | null,
  ask: () => void,
  delays = DEFAULT_DELAYS,
): void {
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(ask, result.firstTry ? delays.firstTry : delays.afterMistake);
    return () => {
      clearTimeout(timer);
    };
  }, [result, ask, delays]);
}
