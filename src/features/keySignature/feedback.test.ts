import { describe, expect, it } from 'vitest';

import type { KeyExerciseMode } from '@/core/exercises/keySignature';
import { createKeySession, keySessionReducer } from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';

import { feedbackFor } from './feedback';

/** Feedback after picking keys, identified by their signature, for a question. */
function after(mode: KeyExerciseMode, signature: KeySignature, ...picks: KeySignature[]) {
  const state = picks.reduce(
    (current, pick) => keySessionReducer(current, { type: 'answer', signature: pick, at: 0 }),
    createKeySession(mode, { signature, clef: 'treble' }, 0),
  );
  return feedbackFor(state, 'solfege').text;
}

describe('feedbackFor', () => {
  it('asks for the key of the mode', () => {
    expect(after('major', 2)).toBe('Qual è la tonalità maggiore?');
    expect(after('minor', 2)).toBe('Qual è la tonalità minore?');
    expect(after('relative', 2)).toBe('Prima la tonalità maggiore…');
  });

  it('confirms the key, or both in relative mode', () => {
    expect(after('major', 2, 2)).toBe('✓ Re maggiore');
    expect(after('minor', 2, 2)).toBe('✓ Si minore');
    expect(after('relative', 2, 2)).toBe('✓ Re maggiore. E la sua relativa minore?');
    expect(after('relative', 2, 2, 2)).toBe('✓ Re maggiore, Si minore');
  });

  it('gives the rule, but not the answer, after the first mistake', () => {
    expect(after('major', 2, 1)).toBe(
      '✗ Non è Sol maggiore. La tonica maggiore è un semitono sopra l’ultimo diesis.',
    );
    expect(after('major', -3, 1)).toContain('è il penultimo bemolle');
    expect(after('major', -1, 1)).toContain('il Si♭ è il IV grado');
    expect(after('major', 0, 1)).toContain('solo i tasti bianchi');
    expect(after('minor', 2, 1)).toBe(
      '✗ Non è Mi minore. La tonica maggiore è un semitono sopra l’ultimo diesis. La relativa minore è tre semitoni sotto.',
    );
    expect(after('relative', 2, 2, 1)).toBe(
      '✗ Non è Mi minore. La relativa minore è tre semitoni sotto Re.',
    );
  });

  it('explains the answer after the second mistake', () => {
    expect(after('major', 2, 1, 3)).toBe(
      'L’ultimo diesis è Do♯, un semitono sopra c’è Re maggiore.',
    );
    expect(after('major', -3, 1, 2)).toBe('Il penultimo bemolle dà il nome a Mi♭ maggiore.');
    expect(after('major', -1, 1, 2)).toBe('Un solo bemolle: Fa maggiore.');
    expect(after('minor', 0, 1, 2)).toBe(
      'Nessuna alterazione: Do maggiore. Tre semitoni sotto Do c’è La minore.',
    );
    expect(after('relative', 2, 2, 1, 3)).toBe('Tre semitoni sotto Re c’è Si minore.');
  });
});
