import { describe, expect, it } from 'vitest';

import { sanitizeSettings } from './settings';

describe('sanitizeSettings', () => {
  it('keeps valid values', () => {
    expect(
      sanitizeSettings({
        clef: 'alto',
        ledgerLines: 2,
        maxReadingSignature: 5,
        naming: 'letter',
        sound: false,
        microphone: true,
        keyMode: 'relative',
        maxSignatureAccidentals: 5,
        signatureClef: 'bass',
        writingMode: 'both',
        maxWrittenAccidentals: 7,
        barMode: 'mixed',
        maxBarAccidentals: 5,
        scaleMode: 'melodic',
        maxScaleAccidentals: 7,
      }),
    ).toEqual({
      clef: 'alto',
      ledgerLines: 2,
      maxReadingSignature: 5,
      naming: 'letter',
      sound: false,
      microphone: true,
      keyMode: 'relative',
      maxSignatureAccidentals: 5,
      signatureClef: 'bass',
      writingMode: 'both',
      maxWrittenAccidentals: 7,
      barMode: 'mixed',
      maxBarAccidentals: 5,
      scaleMode: 'melodic',
      maxScaleAccidentals: 7,
    });
  });

  it('drops invalid or unknown values', () => {
    expect(
      sanitizeSettings({
        clef: 'tenor',
        ledgerLines: 5,
        accidentals: 'yes',
        maxReadingSignature: 1,
        microphone: 1,
        keyMode: 'dorian',
        maxSignatureAccidentals: 4,
        signatureClef: 'alto',
        writingMode: 'relative',
        maxWrittenAccidentals: 2,
        barMode: 'major',
        maxBarAccidentals: '3',
        scaleMode: 'minor',
        maxScaleAccidentals: 0,
        foo: 1,
      }),
    ).toEqual({});
  });

  it('ignores non-object data', () => {
    expect(sanitizeSettings(null)).toEqual({});
    expect(sanitizeSettings('treble')).toEqual({});
  });
});
