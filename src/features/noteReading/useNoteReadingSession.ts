import { useCallback, useEffect, useMemo, useReducer } from 'react';

import { audioEngine } from '@/audio';
import type { PianoFlash } from '@/components/Piano';
import type { NoteReadingOptions, SessionEvent } from '@/core/exercises/noteReading';
import {
  createSession,
  currentNote,
  generateRound,
  hintPitchClass,
  noteDisplayStates,
  sessionReducer,
} from '@/core/exercises/noteReading';
import type { PitchClass } from '@/core/music';
import { midiInOctave, pitchClass, pitchClassOfMidi, soundingOctave } from '@/core/music';
import { defaultRandom } from '@/core/random';
import type { NoteInputEvent } from '@/input';
import type { StaffViewNote } from '@/notation';

import { useRecordsStore } from './recordsStore';

/** Pause between a completed round and the next one, in milliseconds. */
export const NEXT_ROUND_DELAY_MS = 1100;

/** Octave of the piano on screen, which has only one. Also used for sound without a note to read. */
const PIANO_OCTAVE = 4;

/** The key on screen of a pitch class. */
const pianoKey = (played: PitchClass) => midiInOctave(played, PIANO_OCTAVE);

export interface NoteReadingSessionArgs {
  readonly options: NoteReadingOptions;
  readonly sound: boolean;
  /** How many notes the next round should have (depends on the available width). */
  readonly getNoteCount: () => number;
}

function flashFor(event: SessionEvent): PianoFlash | null {
  switch (event.kind) {
    case 'correct':
    case 'roundComplete':
      return { key: pianoKey(pitchClass(event.pitch)), result: 'correct' };
    case 'wrong':
      return { key: pianoKey(event.played), result: 'wrong' };
    case 'roundStarted':
      return null;
  }
}

/**
 * Runs a note-reading session: owns the reducer state and the side effects around it
 * (random rounds, sound, the pause between rounds, the persisted best streak).
 */
export function useNoteReadingSession({ options, sound, getNoteCount }: NoteReadingSessionArgs) {
  const [state, dispatch] = useReducer(sessionReducer, null, () =>
    createSession(generateRound(options, getNoteCount(), defaultRandom), performance.now()),
  );
  const recordStreak = useRecordsStore((records) => records.recordStreak);
  const resetRecords = useRecordsStore((records) => records.reset);

  const { signature } = state;

  /** Starts a new round, optionally with options that are not committed to state yet. */
  const startRound = useCallback(
    (roundOptions: NoteReadingOptions = options) => {
      dispatch({
        type: 'startRound',
        round: generateRound(roundOptions, getNoteCount(), defaultRandom, signature),
        at: performance.now(),
      });
    },
    [options, getNoteCount, signature],
  );

  useEffect(() => {
    if (state.lastEvent.kind !== 'roundComplete') return;
    const timer = setTimeout(() => {
      startRound();
    }, NEXT_ROUND_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [state.lastEvent, startRound]);

  useEffect(() => {
    recordStreak(state.stats.streak);
  }, [state.stats.streak, recordStreak]);

  /** Handles a note from any input: plays it in the octave of the note to read, then answers. */
  const play = useCallback(
    (event: NoteInputEvent) => {
      if (sound) {
        const note = currentNote(state);
        const octave = note ? soundingOctave(note.pitch) : PIANO_OCTAVE;
        audioEngine.playNote(midiInOctave(pitchClassOfMidi(event.midi), octave));
      }
      dispatch({ type: 'answer', midi: event.midi, at: event.time });
    },
    [state, sound],
  );

  const resetStats = useCallback(() => {
    dispatch({ type: 'resetStats' });
    resetRecords();
  }, [resetRecords]);

  // Recompute only when the round or the position changes, not on every stats update.
  const { notes: roundNotes, currentIndex } = state;
  const notes = useMemo<StaffViewNote[]>(() => {
    const states = noteDisplayStates({ notes: roundNotes, currentIndex });
    return roundNotes.map((note, index) => ({
      pitch: note.pitch,
      sign: note.sign,
      state: states[index] ?? 'pending',
    }));
  }, [roundNotes, currentIndex]);

  const flash = useMemo(() => flashFor(state.lastEvent), [state.lastEvent]);
  const hint = hintPitchClass(state);

  return {
    state,
    notes,
    flash,
    hint: hint === null ? null : pianoKey(hint),
    play,
    startRound,
    resetStats,
  };
}
