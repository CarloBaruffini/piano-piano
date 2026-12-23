import type { Letter, NamingSystem, Spelling } from '@/core/music';
import { formatSpelling, isSameSpelling, spellingName } from '@/core/music';

import styles from './AccidentalPicker.module.css';

export interface AccidentalPickerProps {
  /** Accessible name of the group. */
  readonly label: string;
  readonly naming: NamingSystem;
  /** Accidentals already entered: their buttons look pressed. */
  readonly entered: readonly Spelling[];
  /** Whether what was entered is right. */
  readonly solved?: boolean;
  /** Accidental to point at as the next one. */
  readonly hint?: Spelling | null;
  /** Called with an accidental to add, or to remove when it is already entered. */
  readonly onToggle: (accidental: Spelling) => void;
}

const LETTERS: readonly Letter[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * The seven sharps and the seven flats a key signature can have, sharps on top. They are in
 * the order of the notes, not in the order of a signature, which is what the user must recall.
 */
const ACCIDENTALS: readonly Spelling[] = ([1, -1] as const).flatMap((accidental) =>
  LETTERS.map((letter) => ({ letter, accidental })),
);

/** Buttons to write a key signature one accidental at a time. */
export function AccidentalPicker({
  label,
  naming,
  entered,
  solved = false,
  hint = null,
  onToggle,
}: AccidentalPickerProps) {
  return (
    <div className={styles.grid} role="group" aria-label={label}>
      {ACCIDENTALS.map((accidental) => {
        const pressed = entered.some((other) => isSameSpelling(other, accidental));
        const hinted = hint !== null && isSameSpelling(hint, accidental);
        return (
          <button
            key={formatSpelling(accidental)}
            type="button"
            className={styles.key}
            aria-pressed={pressed}
            data-mark={pressed && solved ? 'correct' : hinted ? 'hint' : undefined}
            onClick={() => {
              onToggle(accidental);
            }}
          >
            {spellingName(accidental, naming)}
          </button>
        );
      })}
    </div>
  );
}
