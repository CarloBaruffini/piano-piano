import type { MaxAccidentals, SignatureClef } from '@/core/exercises/keyPractice';
import { MAX_ACCIDENTALS_OPTIONS, SIGNATURE_CLEFS } from '@/core/exercises/keyPractice';
import type { KeyExerciseMode } from '@/core/exercises/keySignature';
import { KEY_EXERCISE_MODES } from '@/core/exercises/keySignature';
import type { BarMode } from '@/core/exercises/majorOrMinor';
import { BAR_MODES } from '@/core/exercises/majorOrMinor';
import type { MaxSignature } from '@/core/exercises/noteReading';
import { MAX_SIGNATURE_OPTIONS } from '@/core/exercises/noteReading';
import type { ScaleMode } from '@/core/exercises/scales';
import { SCALE_MODES } from '@/core/exercises/scales';
import type { WritingMode } from '@/core/exercises/signatureWriting';
import { WRITING_MODES } from '@/core/exercises/signatureWriting';
import type { Clef, LedgerLines, NamingSystem } from '@/core/music';
import { CLEFS, LEDGER_LINE_OPTIONS, NAMING_SYSTEMS } from '@/core/music';

/** User preferences of every exercise. Documented in the pages of docs/features/. */
export interface Settings {
  readonly clef: Clef;
  readonly ledgerLines: LedgerLines;
  readonly accidentals: boolean;
  /** Note reading: largest number of sharps or flats in the key signature, 0 for no signature. */
  readonly maxReadingSignature: MaxSignature;
  readonly naming: NamingSystem;
  readonly showKeyNames: boolean;
  readonly sound: boolean;
  /** Answer by playing an instrument into the microphone (see docs/features/microphone-input.md). */
  readonly microphone: boolean;
  /** Key-signature exercise: which key to name. */
  readonly keyMode: KeyExerciseMode;
  /** Key-signature exercise: largest number of sharps or flats. */
  readonly maxSignatureAccidentals: MaxAccidentals;
  /** Exercises about keys: their clef, separate from the one of note reading. */
  readonly signatureClef: SignatureClef;
  /** Signature-writing exercise: which keys are asked. */
  readonly writingMode: WritingMode;
  /** Signature-writing exercise: largest number of sharps or flats. */
  readonly maxWrittenAccidentals: MaxAccidentals;
  /** "Major or minor?" exercise: which bars are asked. */
  readonly barMode: BarMode;
  /** "Major or minor?" exercise: largest number of sharps or flats in the signature. */
  readonly maxBarAccidentals: MaxAccidentals;
  /** Scale exercise: which scales are asked. */
  readonly scaleMode: ScaleMode;
  /** Scale exercise: largest number of sharps or flats in the signature. */
  readonly maxScaleAccidentals: MaxAccidentals;
}

export const DEFAULT_SETTINGS: Settings = {
  clef: 'treble',
  ledgerLines: 1,
  accidentals: false,
  maxReadingSignature: 0,
  naming: 'solfege',
  showKeyNames: true,
  sound: true,
  microphone: false,
  keyMode: 'major',
  maxSignatureAccidentals: 3,
  signatureClef: 'both',
  writingMode: 'major',
  maxWrittenAccidentals: 3,
  barMode: 'accidentals',
  maxBarAccidentals: 3,
  scaleMode: 'major',
  maxScaleAccidentals: 3,
};

const isOneOf = <T>(options: readonly T[], value: unknown): value is T =>
  options.includes(value as T);

/**
 * Keeps only the valid fields of persisted data, so a corrupted or outdated
 * `localStorage` entry can never put the app in an invalid state.
 */
export function sanitizeSettings(stored: unknown): Partial<Settings> {
  if (typeof stored !== 'object' || stored === null) return {};
  const data = stored as Record<string, unknown>;
  const result: { -readonly [K in keyof Settings]?: Settings[K] } = {};
  if (isOneOf(CLEFS, data.clef)) result.clef = data.clef;
  if (isOneOf(LEDGER_LINE_OPTIONS, data.ledgerLines)) result.ledgerLines = data.ledgerLines;
  if (isOneOf(NAMING_SYSTEMS, data.naming)) result.naming = data.naming;
  if (typeof data.accidentals === 'boolean') result.accidentals = data.accidentals;
  if (isOneOf(MAX_SIGNATURE_OPTIONS, data.maxReadingSignature)) {
    result.maxReadingSignature = data.maxReadingSignature;
  }
  if (typeof data.showKeyNames === 'boolean') result.showKeyNames = data.showKeyNames;
  if (typeof data.sound === 'boolean') result.sound = data.sound;
  if (typeof data.microphone === 'boolean') result.microphone = data.microphone;
  if (isOneOf(KEY_EXERCISE_MODES, data.keyMode)) result.keyMode = data.keyMode;
  if (isOneOf(MAX_ACCIDENTALS_OPTIONS, data.maxSignatureAccidentals)) {
    result.maxSignatureAccidentals = data.maxSignatureAccidentals;
  }
  if (isOneOf(SIGNATURE_CLEFS, data.signatureClef)) result.signatureClef = data.signatureClef;
  if (isOneOf(WRITING_MODES, data.writingMode)) result.writingMode = data.writingMode;
  if (isOneOf(MAX_ACCIDENTALS_OPTIONS, data.maxWrittenAccidentals)) {
    result.maxWrittenAccidentals = data.maxWrittenAccidentals;
  }
  if (isOneOf(BAR_MODES, data.barMode)) result.barMode = data.barMode;
  if (isOneOf(MAX_ACCIDENTALS_OPTIONS, data.maxBarAccidentals)) {
    result.maxBarAccidentals = data.maxBarAccidentals;
  }
  if (isOneOf(SCALE_MODES, data.scaleMode)) result.scaleMode = data.scaleMode;
  if (isOneOf(MAX_ACCIDENTALS_OPTIONS, data.maxScaleAccidentals)) {
    result.maxScaleAccidentals = data.maxScaleAccidentals;
  }
  return result;
}
