import type { KeyMode, KeySignature, NamingSystem } from '@/core/music';
import { spellingName, tonicOf } from '@/core/music';
import { t } from '@/i18n';

/** Name of the tonic of a key, e.g. `Re`. */
export function tonicName(signature: KeySignature, mode: KeyMode, naming: NamingSystem): string {
  return spellingName(tonicOf(signature, mode), naming);
}

/** Name of the major or minor key of a signature, e.g. `Re maggiore`. */
export function keyName(signature: KeySignature, mode: KeyMode, naming: NamingSystem): string {
  return t.keyPractice.keyName(tonicName(signature, mode, naming), mode);
}
