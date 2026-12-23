import { describe, expect, it } from 'vitest';

import type { Clef, LedgerLines } from '@/core/music';
import {
  CLEFS,
  LEDGER_LINE_OPTIONS,
  accidentalInSignature,
  diatonicIndex,
  isSamePitch,
  readingRange,
} from '@/core/music';
import { createSeededRandom } from '@/core/random';

import type { NoteReadingOptions } from './generator';
import { allowedAccidentals, generatePitches, generateRound, randomPitch } from './generator';
import type { AccidentalRule } from './round';

const SAMPLES = 2000;

function sample(options: NoteReadingOptions, seed = 1) {
  return generatePitches(options, SAMPLES, createSeededRandom(seed));
}

describe('allowedAccidentals', () => {
  it('excludes E♯, B♯, C♭ and F♭', () => {
    expect(allowedAccidentals(0)).toEqual([1]); // C: sharp only
    expect(allowedAccidentals(2)).toEqual([-1]); // E: flat only
    expect(allowedAccidentals(3)).toEqual([1]); // F: sharp only
    expect(allowedAccidentals(6)).toEqual([-1]); // B: flat only
    expect(allowedAccidentals(4)).toEqual([1, -1]); // G: both
  });
});

describe('generatePitches', () => {
  const combinations = CLEFS.flatMap((clef) =>
    LEDGER_LINE_OPTIONS.map((ledgerLines) => [clef, ledgerLines] as [Clef, LedgerLines]),
  );

  it.each(combinations)(
    '%s clef, %i ledger lines: stays in range and covers it',
    (clef, ledgerLines) => {
      const range = readingRange(clef, ledgerLines);
      const positions = new Set(
        sample({ clef, ledgerLines, accidentals: false, maxSignature: 0 }).map(diatonicIndex),
      );
      expect(Math.min(...positions)).toBe(range.low);
      expect(Math.max(...positions)).toBe(range.high);
      expect(positions.size).toBe(range.high - range.low + 1);
    },
  );

  it('never repeats the same pitch twice in a row', () => {
    const pitches = sample({ clef: 'treble', ledgerLines: 0, accidentals: true, maxSignature: 0 });
    pitches.slice(1).forEach((pitch, i) => {
      const previous = pitches[i];
      expect(previous && isSamePitch(pitch, previous)).toBe(false);
    });
  });

  it('only writes naturals when accidentals are disabled', () => {
    const pitches = sample({ clef: 'bass', ledgerLines: 2, accidentals: false, maxSignature: 0 });
    expect(pitches.every((pitch) => pitch.accidental === 0)).toBe(true);
  });

  it('writes about 40% accidentals, never E♯, B♯, C♭ or F♭', () => {
    const pitches = sample({ clef: 'alto', ledgerLines: 1, accidentals: true, maxSignature: 0 });
    const altered = pitches.filter((pitch) => pitch.accidental !== 0);
    expect(altered.length / pitches.length).toBeGreaterThan(0.35);
    expect(altered.length / pitches.length).toBeLessThan(0.45);
    for (const pitch of altered) {
      expect(allowedAccidentals(pitch.letter)).toContain(pitch.accidental);
    }
  });

  it('is deterministic for a given seed', () => {
    const options = { clef: 'treble', ledgerLines: 1, accidentals: true, maxSignature: 0 } as const;
    expect(generatePitches(options, 8, createSeededRandom(9))).toEqual(
      generatePitches(options, 8, createSeededRandom(9)),
    );
  });
});

describe('randomPitch', () => {
  it('avoids the previous pitch', () => {
    const random = createSeededRandom(5);
    const options = {
      clef: 'treble',
      ledgerLines: 0,
      accidentals: false,
      maxSignature: 0,
    } as const;
    const previous = randomPitch(options, random);
    for (let i = 0; i < 200; i++) {
      expect(isSamePitch(randomPitch(options, random, previous), previous)).toBe(false);
    }
  });
});

describe('generateRound', () => {
  const base = { clef: 'treble', ledgerLines: 1, accidentals: false, maxSignature: 3 } as const;

  function rounds(options: NoteReadingOptions, count = 8) {
    const random = createSeededRandom(3);
    return Array.from({ length: 400 }, () => generateRound(options, count, random));
  }

  it('is a plain row of notes without a signature', () => {
    const round = generateRound({ ...base, maxSignature: 0 }, 5, createSeededRandom(1));
    expect(round).toMatchObject({ signature: 0, barLength: null });
    expect(round.notes).toHaveLength(5);
  });

  it('fills two bars', () => {
    expect(rounds(base, 8).every((r) => r.barLength === 4 && r.notes.length === 8)).toBe(true);
    expect(rounds(base, 5).every((r) => r.barLength === 3 && r.notes.length === 6)).toBe(true);
  });

  it('uses every signature in range but the empty one, never twice in a row', () => {
    const signatures = new Set(rounds(base).map((round) => round.signature));
    expect([...signatures].sort((a, b) => a - b)).toEqual([-3, -2, -1, 1, 2, 3]);

    const random = createSeededRandom(4);
    for (let i = 0; i < 200; i++) {
      expect(generateRound(base, 8, random, 2).signature).not.toBe(2);
    }
  });

  it('follows the signature when accidentals are disabled', () => {
    for (const { signature, notes } of rounds({ ...base, maxSignature: 7 })) {
      expect(notes.every((note) => note.sign === null)).toBe(true);
      for (const { pitch } of notes) {
        expect(pitch.accidental).toBe(accidentalInSignature(signature, pitch.letter));
      }
      expect(notes.some((note) => note.pitch.accidental !== 0)).toBe(true);
    }
  });

  it('stays in range and never repeats a pitch', () => {
    const range = readingRange('bass', 2);
    const options = { ...base, clef: 'bass', ledgerLines: 2, accidentals: true } as const;
    for (const { notes } of rounds(options)) {
      notes.forEach(({ pitch }, index) => {
        expect(diatonicIndex(pitch)).toBeGreaterThanOrEqual(range.low);
        expect(diatonicIndex(pitch)).toBeLessThanOrEqual(range.high);
        const next = notes[index + 1];
        expect(next && isSamePitch(pitch, next.pitch)).not.toBe(true);
      });
    }
  });

  it.each([5, 8])('practises every rule about accidentals with %i notes', (count) => {
    const found = rounds({ ...base, accidentals: true }, count).map(
      ({ notes }) => new Set(notes.flatMap((note) => note.slips.map((slip) => slip.rule))),
    );
    const share = (rule: AccidentalRule) =>
      found.filter((rules) => rules.has(rule)).length / found.length;
    expect(share('signature')).toBe(1);
    expect(share('sign')).toBeGreaterThan(0.8);
    expect(share('bar')).toBeGreaterThan(0.15);
    expect(share('barline')).toBeGreaterThan(0.2);
    expect(share('octave')).toBeGreaterThan(0.02);
  });

  it('writes sharps, flats and naturals, never two accidentals away', () => {
    const notes = rounds({ ...base, accidentals: true, maxSignature: 7 }).flatMap((r) => r.notes);
    expect(new Set(notes.map((note) => note.sign))).toEqual(new Set([null, -1, 0, 1]));
    expect(notes.every(({ pitch }) => Math.abs(pitch.accidental) <= 1)).toBe(true);
  });
});
