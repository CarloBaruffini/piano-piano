import { describe, expect, it } from 'vitest';

import type { KeySignature } from '@/core/music';
import { parsePitch } from '@/core/music';

import { plainRound, writeRound } from './round';

const pitches = (text: string) => text.split(' ').map(parsePitch);
const F = 5;
const F_SHARP = 6;

function write(signature: KeySignature, text: string, barLength = 4) {
  return writeRound(signature, pitches(text), barLength).notes;
}

const signs = (signature: KeySignature, text: string, barLength?: number) =>
  write(signature, text, barLength).map((note) => note.sign);

describe('plainRound', () => {
  it('writes every accidental, with no signature nor bar lines', () => {
    const round = plainRound(pitches('C#4 D4 C#4'));
    expect(round).toMatchObject({ signature: 0, barLength: null });
    expect(round.notes.map((note) => note.sign)).toEqual([1, null, 1]);
  });
});

describe('writeRound', () => {
  it('does not write the accidentals of the signature, in any octave', () => {
    expect(signs(2, 'F#4 C#5 F#5 G4')).toEqual([null, null, null, null]);
  });

  it('writes an accidental once per bar on the same line', () => {
    expect(signs(0, 'G#4 A4 G#4 B4 G#4 A4 G4 B4')).toEqual([1, null, null, null, 1, null, 0, null]);
  });

  it('writes a natural sign against the signature, valid until the bar line', () => {
    expect(signs(1, 'F4 G4 F4 A4 F#4 G4 A4 B4')).toEqual([
      0,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it('writes the accidental of the signature again after a natural in the same bar', () => {
    expect(signs(1, 'F4 G4 F#4 A4')).toEqual([0, null, 1, null]);
  });

  it('keeps an accidental on its own line: other octaves follow the signature', () => {
    expect(signs(0, 'G#4 G5 A4 B4')).toEqual([1, null, null, null]);
  });
});

describe('slips', () => {
  it('has none on a natural note that nothing alters', () => {
    expect(write(1, 'G4 A4 B4 C5').every((note) => note.slips.length === 0)).toBe(true);
  });

  it('knows a forgotten signature', () => {
    expect(write(1, 'F#4')[0]?.slips).toEqual([{ played: F, rule: 'signature' }]);
  });

  it('knows a sign that was not read', () => {
    expect(write(1, 'F4')[0]?.slips).toEqual([{ played: F_SHARP, rule: 'sign' }]);
    expect(write(0, 'F#4')[0]?.slips).toEqual([{ played: F, rule: 'sign' }]);
  });

  it('knows an accidental forgotten later in the bar', () => {
    expect(write(1, 'F4 G4 F4')[2]?.slips).toEqual([{ played: F_SHARP, rule: 'bar' }]);
    expect(write(0, 'F#4 G4 F#4')[2]?.slips).toEqual([{ played: F, rule: 'bar' }]);
  });

  it('knows an accidental carried over the bar line', () => {
    expect(write(0, 'F#4 G4 F4 A4', 2)[2]?.slips).toEqual([{ played: F_SHARP, rule: 'barline' }]);
    expect(write(1, 'F4 G4 F#4 A4', 2)[2]?.slips).toEqual([{ played: F, rule: 'barline' }]);
  });

  it('knows an accidental carried to another octave', () => {
    expect(write(0, 'F#4 F5')[1]?.slips).toEqual([{ played: F_SHARP, rule: 'octave' }]);
  });
});
