import { describe, expect, it } from 'vitest';

import type { WritingMistake } from '@/core/exercises/signatureWriting';
import type { KeyMode, KeySignature } from '@/core/music';

import { feedbackFor } from './feedback';

const question = (signature: KeySignature, mode: KeyMode = 'major') =>
  ({ signature, mode, clef: 'treble' }) as const;

const afterMistake = (
  mistake: WritingMistake,
  signature: KeySignature,
  mode?: KeyMode,
  reveal = false,
) =>
  feedbackFor(
    { question: question(signature, mode), lastEvent: { kind: 'wrong', mistake, reveal } },
    'solfege',
  ).text;

describe('feedbackFor', () => {
  it('confirms the signature', () => {
    const solved = (signature: KeySignature, mode?: KeyMode) =>
      feedbackFor({ question: question(signature, mode), lastEvent: { kind: 'solved' } }, 'solfege')
        .text;
    expect(solved(2)).toBe('✓ Re maggiore: Fa♯, Do♯');
    expect(solved(0, 'minor')).toBe('✓ La minore: nessuna alterazione');
  });

  it('explains the first mistake without giving the signature away', () => {
    expect(afterMistake({ kind: 'mixed' }, 2)).toContain('mai insieme');
    expect(afterMistake({ kind: 'wrongKind' }, 2)).toBe(
      '✗ Re maggiore ha i diesis, non i bemolli.',
    );
    expect(afterMistake({ kind: 'wrongKind' }, -1)).toBe(
      '✗ Fa maggiore ha i bemolli, non i diesis.',
    );
    expect(
      afterMistake({ kind: 'order', index: 2, entered: { letter: 1, accidental: 1 } }, 4),
    ).toBe('✗ Re♯ non è il 3º diesis: partono da Fa♯ e salgono di quinta in quinta.');
    expect(
      afterMistake({ kind: 'order', index: 0, entered: { letter: 2, accidental: -1 } }, -2),
    ).toBe('✗ Mi♭ non è il 1º bemolle: partono da Si♭ e scendono di quinta in quinta.');
  });

  it('gives the rule to count the accidentals of each kind of key', () => {
    const count = { kind: 'count' } as const;
    expect(afterMistake(count, 3)).toContain('un semitono sotto la tonica');
    expect(afterMistake(count, -3)).toContain('Il penultimo bemolle è la tonica');
    expect(afterMistake(count, -1)).toContain('a memoria');
    expect(afterMistake(count, 0)).toContain('solo i tasti bianchi');
    expect(afterMistake(count, 2, 'minor')).toContain('tre semitoni sopra Si');
  });

  it('shows the signature after the second mistake', () => {
    expect(afterMistake({ kind: 'count' }, -3, 'major', true)).toBe('Mi♭ maggiore: Si♭, Mi♭, La♭.');
    expect(afterMistake({ kind: 'count' }, 2, 'minor', true)).toBe(
      'Si minore ha l’armatura di Re maggiore: Fa♯, Do♯.',
    );
  });
});
