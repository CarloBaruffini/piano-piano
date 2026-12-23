import { describe, expect, it } from 'vitest';

import type { KeySignature, ScaleType } from '@/core/music';
import {
  KEY_SIGNATURES,
  SCALE_TYPES,
  midiNumber,
  parsePitch,
  pitchClassOfMidi,
  writeScale,
} from '@/core/music';

import { keyboardRange, playedKey } from './keyboard';

const midi = (pitch: string) => midiNumber(parsePitch(pitch));
const scale = (signature: KeySignature, type: ScaleType = 'major') =>
  writeScale(signature, type, 'treble');

describe('keyboardRange', () => {
  it('goes from the tonic to its octave', () => {
    expect(keyboardRange(scale(2))).toEqual({ lowest: midi('D4'), highest: midi('D5') });
  });

  it('adds a white key on each side of a black tonic', () => {
    expect(keyboardRange(scale(-2))).toEqual({ lowest: midi('A4'), highest: midi('B5') });
  });

  it('starts from B for C flat major', () => {
    expect(keyboardRange(scale(-7))).toEqual({ lowest: midi('B3'), highest: midi('B4') });
  });
});

describe('playedKey', () => {
  it('is the written note when it is right, whatever the octave played', () => {
    for (const signature of KEY_SIGNATURES) {
      for (const type of SCALE_TYPES) {
        const notes = scale(signature, type);
        notes.forEach(({ pitch }, index) => {
          const written = midiNumber(pitch);
          expect(playedKey(notes, index, written)).toBe(written);
          expect(playedKey(notes, index, written - 24)).toBe(written);
        });
      }
    }
  });

  it('is always one of the keys shown', () => {
    for (const signature of KEY_SIGNATURES) {
      const notes = scale(signature);
      const { lowest, highest } = keyboardRange(notes);
      for (let index = 0; index <= notes.length; index++) {
        for (let played = 60; played < 72; played++) {
          const key = playedKey(notes, index, played);
          expect(key).toBeGreaterThanOrEqual(lowest);
          expect(key).toBeLessThanOrEqual(highest);
          expect(pitchClassOfMidi(key)).toBe(pitchClassOfMidi(played));
        }
      }
    }
  });
});
