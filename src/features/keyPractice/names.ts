import type { KeyMode, KeySignature, NamingSystem, Spelling } from '@/core/music';
import { letterName, signatureAccidentals, spellingName, tonicOf } from '@/core/music';
import { t } from '@/i18n';

/** Name of the tonic of a key, e.g. `Re`. */
export function tonicName(signature: KeySignature, mode: KeyMode, naming: NamingSystem): string {
  return spellingName(tonicOf(signature, mode), naming);
}

/** Name of the major or minor key of a signature, e.g. `Re maggiore`. */
export function keyName(signature: KeySignature, mode: KeyMode, naming: NamingSystem): string {
  return t.keyPractice.keyName(tonicName(signature, mode, naming), mode);
}

/** `2♯`, `3♭` or `0`: the signature without its key, which would be the answer. */
export function signatureShortName(signature: KeySignature): string {
  if (signature === 0) return '0';
  return `${Math.abs(signature)}${signature > 0 ? '♯' : '♭'}`;
}

/** Name of the last accidental of a signature, or nothing without accidentals. */
export function lastAccidentalName(signature: KeySignature, naming: NamingSystem): string {
  const last = signatureAccidentals(signature).at(-1);
  return last ? spellingName(last, naming) : '';
}

/** Name of a note to read in a text, where the sign of the double sharp is hard to tell. */
export function noteName(note: Spelling, naming: NamingSystem): string {
  if (note.accidental !== 2) return spellingName(note, naming);
  return t.keyPractice.doubleSharp(letterName(note.letter, naming));
}

/** Name of a raised note as it is written on the staff: a natural sign is part of it. */
export function raisedName(note: Spelling, naming: NamingSystem): string {
  if (note.accidental !== 0) return noteName(note, naming);
  return t.keyPractice.natural(letterName(note.letter, naming));
}

/** `Fa♯, Do♯`, or "nessuna alterazione". */
export function accidentalList(accidentals: readonly Spelling[], naming: NamingSystem): string {
  if (accidentals.length === 0) return t.keyPractice.none;
  return accidentals.map((accidental) => spellingName(accidental, naming)).join(', ');
}

/** How to find the major key of a signature, without naming it. */
export function majorRule(signature: KeySignature, naming: NamingSystem): string {
  const rules = t.keyPractice.majorRule;
  if (signature === 0) return rules.none;
  if (signature > 0) return rules.sharps;
  if (signature === -1) return rules.oneFlat(lastAccidentalName(signature, naming));
  return rules.flats;
}
