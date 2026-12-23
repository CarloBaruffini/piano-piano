import type { Accidental, KeyMode, KeySignature, Letter, NamingSystem } from '@/core/music';
import { KEY_SIGNATURES, spellingName, tonicOf } from '@/core/music';

import styles from './KeyPicker.module.css';

/** How a key is highlighted: picked by mistake, the right one to show, just picked right. */
export type KeyMark = 'wrong' | 'hint' | 'correct';

export interface KeyPickerProps {
  /** Accessible name of the group of keys. */
  readonly label: string;
  /** Whether the keys are major or minor. */
  readonly mode: KeyMode;
  readonly naming: NamingSystem;
  /** Full name of a key from its tonic, e.g. `Re maggiore`. */
  readonly keyName: (tonic: string) => string;
  readonly marks: Partial<Record<KeySignature, KeyMark>>;
  /** Called with the signature of the picked key, which identifies it within its mode. */
  readonly onPick: (signature: KeySignature) => void;
}

/** Sharps on top and flats at the bottom, like the pitch they produce. */
const ROWS: readonly Accidental[] = [1, 0, -1];
const COLUMNS: readonly Letter[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * The fifteen major or minor keys in a grid: one column per note, one row per accidental.
 * Keys never move and are not in circle-of-fifths order, where counting the accidentals of
 * the signature would be enough to find the answer.
 */
export function KeyPicker({ label, mode, naming, keyName, marks, onPick }: KeyPickerProps) {
  const cells = ROWS.flatMap((accidental, row) =>
    COLUMNS.flatMap((letter) => {
      const signature = KEY_SIGNATURES.find((candidate) => {
        const tonic = tonicOf(candidate, mode);
        return tonic.letter === letter && tonic.accidental === accidental;
      });
      if (signature === undefined) return [];
      const tonic = spellingName({ letter, accidental }, naming);
      return [{ signature, tonic, row: row + 1, column: letter + 1 }];
    }),
  );

  return (
    <div className={styles.grid} role="group" aria-label={label}>
      {cells.map(({ signature, tonic, row, column }) => (
        <button
          key={signature}
          type="button"
          className={styles.key}
          style={{ gridRow: row, gridColumn: column }}
          aria-label={keyName(tonic)}
          data-mark={marks[signature]}
          onClick={() => {
            onPick(signature);
          }}
        >
          {tonic}
        </button>
      ))}
    </div>
  );
}
