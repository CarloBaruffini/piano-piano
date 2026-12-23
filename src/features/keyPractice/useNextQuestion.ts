import { useEffect } from 'react';

import type { KeyResult } from '@/core/exercises/keyPractice';

/** Pause on a solved question before the next one, in milliseconds. */
const NEXT_QUESTION_DELAY_MS = 800;
/** Longer pause after a mistake, to look at the signature and its key together. */
const NEXT_QUESTION_AFTER_MISTAKE_MS = 1800;

/** Calls `ask` after a pause once the current question has a result. */
export function useNextQuestion(result: KeyResult | null, ask: () => void): void {
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(
      ask,
      result.firstTry ? NEXT_QUESTION_DELAY_MS : NEXT_QUESTION_AFTER_MISTAKE_MS,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [result, ask]);
}
