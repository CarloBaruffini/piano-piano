import { describe, expect, it } from 'vitest';

import { createScaleSession, scaleSessionReducer } from '@/core/exercises/scales';
import type { KeySignature, ScaleType } from '@/core/music';
import { midiNumber, parsePitch, writeScale } from '@/core/music';

import { feedbackFor } from './feedback';

/** Feedback after playing some notes of a scale. */
function after(signature: KeySignature, type: ScaleType, played = '') {
  const question = {
    signature,
    type,
    clef: 'treble',
    notes: writeScale(signature, type, 'treble'),
  } as const;
  const state = played
    .split(' ')
    .filter(Boolean)
    .reduce(
      (current, note) =>
        scaleSessionReducer(current, { type: 'play', midi: midiNumber(parsePitch(note)), at: 0 }),
      createScaleSession(question, 0),
    );
  return feedbackFor(state, 'solfege').text;
}

describe('feedbackFor', () => {
  it('says where to start, and that the melodic scale comes down too', () => {
    expect(after(2, 'major')).toBe('Parti dalla tonica e sali fino all’ottava.');
    expect(after(2, 'melodic')).toContain('poi scendi');
  });

  it('names the degree of each right note', () => {
    expect(after(2, 'major', 'D4 E4 F#4')).toBe('✓ III grado: Fa♯');
    expect(after(5, 'harmonic', 'G#4 A#4 B4 C#5 D#5 E5 G4')).toBe('✓ VII grado: Fa doppio diesis');
    expect(after(-3, 'harmonic', 'C4 D4 Eb4 F4 G4 Ab4 B4')).toBe('✓ VII grado: Si♮');
  });

  it('gives the distance after the first mistake, without the note', () => {
    expect(after(2, 'major', 'C4')).toBe(
      '✗ Hai suonato Do. La scala parte dalla nota che le dà il nome.',
    );
    expect(after(2, 'major', 'D4 E4 F4')).toBe(
      '✗ Hai suonato Fa. Tra il II e il III grado c’è un tono.',
    );
    expect(after(0, 'major', 'C4 D4 E4 F4 G4 A4 B4 C#5')).toContain(
      'Tra il VII e l’VIII grado c’è un semitono.',
    );
  });

  it('adds what each form of the minor scale changes', () => {
    expect(after(0, 'harmonic', 'A4 B4 C5 D5 E5 F5 G5')).toBe(
      '✗ Hai suonato Sol. Tra il VI e il VII grado c’è un tono e mezzo. L’armonica alza il VII grado.',
    );
    expect(after(0, 'melodic', 'A4 B4 C5 D5 E5 F5')).toContain('Salendo, la melodica alza');
    expect(after(0, 'melodic', 'A4 B4 C5 D5 E5 F#5 G#5 A5 G#5')).toBe(
      '✗ Hai suonato Sol♯/La♭. Tra l’VIII e il VII grado c’è un tono. Scendendo, la melodica torna come la naturale.',
    );
    expect(after(0, 'natural', 'A4 B4 C5 D5 E5 F#5')).toBe(
      '✗ Hai suonato Fa♯/Sol♭. Tra il V e il VI grado c’è un semitono.',
    );
  });

  it('names the note after the second mistake', () => {
    expect(after(2, 'major', 'D4 E4 F4 F4')).toBe('✗ Hai suonato Fa. Il III grado è Fa♯.');
    expect(after(2, 'major', 'C4 C4')).toBe('✗ Hai suonato Do. La tonica è Re.');
  });

  it('turns at the top of the melodic scale', () => {
    expect(after(0, 'melodic', 'A4 B4 C5 D5 E5 F#5 G#5 A5')).toBe('✓ Sei in cima: ora scendi.');
  });

  it('sums up the accidentals at the end', () => {
    expect(after(2, 'major', 'D4 E4 F#4 G4 A4 B4 C#5 D5')).toBe('✓ Re maggiore: Fa♯, Do♯.');
    expect(after(0, 'natural', 'A4 B4 C5 D5 E5 F5 G5 A5')).toBe(
      '✓ La minore naturale: nessuna alterazione.',
    );
    expect(after(0, 'harmonic', 'A4 B4 C5 D5 E5 F5 G#5 A5')).toBe(
      '✓ La minore armonica: solo il VII grado alzato, Sol♯.',
    );
    expect(after(1, 'harmonic', 'E4 F#4 G4 A4 B4 C5 D#5 E5')).toBe(
      '✓ Mi minore armonica: Fa♯ e il VII grado alzato, Re♯.',
    );
    expect(after(-1, 'melodic', 'D4 E4 F4 G4 A4 B4 C#5 D5 C5 Bb4 A4 G4 F4 E4 D4')).toBe(
      '✓ Re minore melodica: Si♭ e, solo salendo, Si♮ e Do♯.',
    );
  });
});
