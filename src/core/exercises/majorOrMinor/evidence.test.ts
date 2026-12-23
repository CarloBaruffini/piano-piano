import { describe, expect, it } from 'vitest';

import type { KeySignature } from '@/core/music';
import { formatSpelling, parsePitch } from '@/core/music';

import { evidenceOf } from './evidence';

const read = (signature: KeySignature, bar: string) => {
  const evidence = evidenceOf(signature, bar.split(' ').map(parsePitch));
  return {
    kind: evidence.kind,
    mode: evidence.mode,
    noteIndexes: evidence.noteIndexes,
    ...('raised' in evidence && { raised: evidence.raised.map(formatSpelling).join(' ') }),
  };
};

describe('evidenceOf', () => {
  it('reads the raised seventh degree and the tonic it rises to as minor', () => {
    expect(read(1, 'E4 G4 B4 G4 F#4 D#4 E4')).toEqual({
      kind: 'leadingNote',
      mode: 'minor',
      raised: 'D#',
      noteIndexes: [5, 6],
    });
  });

  it('includes the raised sixth degree of the melodic scale', () => {
    expect(read(0, 'C5 A4 E4 F#4 G#4 B4 A4')).toEqual({
      kind: 'leadingNote',
      mode: 'minor',
      raised: 'F# G#',
      noteIndexes: [3, 4, 6],
    });
  });

  it('lists a raised degree once, and every note that shows it', () => {
    expect(read(0, 'C5 E5 F#5 G#5 A5 G#5 A5')).toMatchObject({
      raised: 'F# G#',
      noteIndexes: [2, 3, 4, 5, 6],
    });
  });

  it('sees naturals as raised when the signature has flats', () => {
    expect(read(-3, 'Eb4 C4 G3 A3 B3 D4 C4')).toMatchObject({ kind: 'leadingNote', raised: 'A B' });
  });

  it('is not fooled by an accidental that is not the leading note of the minor', () => {
    expect(read(0, 'E5 C5 G4 F#4 G4 B4 C5')).toEqual({
      kind: 'passingNote',
      mode: 'major',
      raised: 'F#',
      noteIndexes: [3, 4],
    });
  });

  it('looks at the first and last note when there are no accidentals', () => {
    expect(read(-1, 'F2 C3 D3 C3 A2 G2 F2')).toEqual({
      kind: 'frame',
      mode: 'major',
      noteIndexes: [0, 6],
    });
    expect(read(-1, 'D3 A3 Bb3 A3 F3 E3 D3')).toEqual({
      kind: 'frame',
      mode: 'minor',
      noteIndexes: [0, 6],
    });
  });

  it('points at the seventh degree that is not raised when the bar is not framed', () => {
    expect(read(1, 'D5 B4 A4 G4 D4 F#4 G4')).toEqual({
      kind: 'noLeadingNote',
      mode: 'major',
      noteIndexes: [0, 4],
    });
  });
});
