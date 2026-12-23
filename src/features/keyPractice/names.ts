import type { KeyMode, KeySignature, NamingSystem } from '@/core/music';
import { signatureAccidentals, spellingName, tonicOf } from '@/core/music';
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

/** How to find the major key of a signature, without naming it. */
export function majorRule(signature: KeySignature, naming: NamingSystem): string {
  const rules = t.keyPractice.majorRule;
  if (signature === 0) return rules.none;
  if (signature > 0) return rules.sharps;
  if (signature === -1) return rules.oneFlat(lastAccidentalName(signature, naming));
  return rules.flats;
}
