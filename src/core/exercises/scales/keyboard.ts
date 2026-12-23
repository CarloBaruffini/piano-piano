import type { ScaleNote } from '@/core/music';
import { isBlackKey, midiNumber, nearestMidi, pitchClassOfMidi } from '@/core/music';

/** The first and last key of a keyboard, both white, as MIDI numbers. */
export interface KeyboardRange {
  readonly lowest: number;
  readonly highest: number;
}

/**
 * The keys needed to play a scale without jumps: from its tonic to the octave above, plus a white key on
 * each side when the tonic is a black one.
 */
export function keyboardRange(notes: readonly ScaleNote[]): KeyboardRange {
  const keys = notes.map(({ pitch }) => midiNumber(pitch));
  const [low, high] = [Math.min(...keys), Math.max(...keys)];
  return {
    lowest: isBlackKey(pitchClassOfMidi(low)) ? low - 1 : low,
    highest: isBlackKey(pitchClassOfMidi(high)) ? high + 1 : high,
  };
}

/**
 * The key of {@link keyboardRange} that stands for a note played on any device, in whatever octave: the
 * closest to the note to play, so that a scale always sounds as it is written.
 */
export function playedKey(notes: readonly ScaleNote[], currentIndex: number, midi: number): number {
  const expected = notes[currentIndex] ?? notes.at(-1);
  if (!expected) return midi;
  const key = nearestMidi(pitchClassOfMidi(midi), midiNumber(expected.pitch));
  const { lowest, highest } = keyboardRange(notes);
  if (key < lowest) return key + 12;
  return key > highest ? key - 12 : key;
}
