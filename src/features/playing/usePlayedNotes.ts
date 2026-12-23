import { useEffect } from 'react';

import type { MicrophoneInput } from '@/features/microphone';
import { useMicrophoneInput } from '@/features/microphone';
import type { NoteInputListener } from '@/input';
import { createComputerKeyboardSource } from '@/input';

export interface PlayedNotesArgs {
  /** The user's setting: whether the microphone should be listening. */
  readonly microphone: boolean;
  /** Called for every note. Keep the same function between renders when possible. */
  readonly onNote: NoteInputListener;
}

/**
 * Listens to the devices that play notes, besides the piano on screen: the computer keyboard, always, and
 * the microphone, when it is on. Returns the microphone, for its panel and its switch.
 */
export function usePlayedNotes({ microphone, onNote }: PlayedNotesArgs): MicrophoneInput {
  useEffect(() => {
    const keyboard = createComputerKeyboardSource();
    keyboard.start(onNote);
    return () => {
      keyboard.stop();
    };
  }, [onNote]);

  return useMicrophoneInput({ enabled: microphone, onNote });
}
