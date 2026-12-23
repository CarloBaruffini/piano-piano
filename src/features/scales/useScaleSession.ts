import { useCallback, useEffect, useMemo, useReducer } from 'react';

import { audioEngine } from '@/audio';
import type { PianoFlash } from '@/components/Piano';
import type { ScaleOptions, ScaleSessionState } from '@/core/exercises/scales';
import {
  createScaleSession,
  fastScaleMs,
  keyboardRange,
  pickScaleQuestion,
  playedKey,
  revealedNote,
  scaleSessionReducer,
} from '@/core/exercises/scales';
import type { KeySignature } from '@/core/music';
import { midiNumber } from '@/core/music';
import { defaultRandom } from '@/core/random';
import { useNextQuestion } from '@/features/keyPractice';
import type { NoteInputEvent } from '@/input';

import { useScaleProgressStore } from './progressStore';

/** Longer than in the exercises about keys: the last note has to ring, and there is a scale to look at. */
const DELAYS = { firstTry: 1800, afterMistake: 3500 };

function nextQuestion(options: ScaleOptions, previous?: KeySignature) {
  const { progress } = useScaleProgressStore.getState();
  return pickScaleQuestion(options, progress, defaultRandom, previous);
}

/** The key to light up after the last event. */
function flashFor({
  lastEvent: event,
  question: { notes },
}: Pick<ScaleSessionState, 'lastEvent' | 'question'>): PianoFlash | null {
  switch (event.kind) {
    case 'asked':
      return null;
    case 'wrong':
      return { key: playedKey(notes, event.index, event.played), result: 'wrong' };
    case 'correct':
    case 'solved': {
      const note = event.kind === 'solved' ? notes.at(-1) : notes[event.index];
      return note ? { key: midiNumber(note.pitch), result: 'correct' } : null;
    }
  }
}

export interface ScaleSessionArgs {
  readonly options: ScaleOptions;
  readonly sound: boolean;
}

/**
 * Runs a scale session: owns the reducer state and the side effects around it (random scales, sound, the
 * pause between scales, the persisted results).
 */
export function useScaleSession({ options, sound }: ScaleSessionArgs) {
  const [state, dispatch] = useReducer(scaleSessionReducer, null, () =>
    createScaleSession(nextQuestion(options), performance.now()),
  );
  const record = useScaleProgressStore((store) => store.record);
  const { question, currentIndex, lastEvent, result } = state;
  const { signature, type, notes } = question;

  /** Asks a new scale, optionally with options that are not committed to state yet. */
  const ask = useCallback(
    (nextOptions: ScaleOptions = options) => {
      dispatch({
        type: 'ask',
        question: nextQuestion(nextOptions, signature),
        at: performance.now(),
      });
    },
    [options, signature],
  );

  useEffect(() => {
    if (result) record(type, signature, result, fastScaleMs(type));
  }, [result, type, signature, record]);

  useNextQuestion(result, ask, DELAYS);

  /** Handles a note from any input: plays it next to the note expected, then answers. */
  const play = useCallback(
    ({ midi, time }: NoteInputEvent) => {
      if (sound) audioEngine.playNote(playedKey(notes, currentIndex, midi));
      dispatch({ type: 'play', midi, at: time });
    },
    [notes, currentIndex, sound],
  );

  const flash = useMemo(() => flashFor({ lastEvent, question }), [lastEvent, question]);
  const range = useMemo(() => keyboardRange(notes), [notes]);
  const revealed = revealedNote(state);

  return {
    state,
    ask,
    play,
    flash,
    range,
    hint: revealed && midiNumber(revealed.pitch),
  };
}
