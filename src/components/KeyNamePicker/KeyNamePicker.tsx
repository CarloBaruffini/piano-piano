import type { Accidental, KeyMode, Letter, NamingSystem, Spelling } from '@/core/music';
import {
  KEY_SIGNATURES,
  formatSpelling,
  isSameSpelling,
  spellingName,
  tonicOf,
} from '@/core/music';

import styles from './KeyNamePicker.module.css';

/** The tonic, the mode or both of a key. */
export interface KeyNamePart {
  readonly tonic?: Spelling;
  readonly mode?: KeyMode;
}

export interface KeyNamePickerProps {
  /** Accessible names of the whole group and of its two parts. */
  readonly labels: { readonly key: string; readonly tonic: string; readonly mode: string };
  readonly modeNames: Readonly<Record<KeyMode, string>>;
  readonly naming: NamingSystem;
  /** What is picked so far: its buttons look pressed. */
  readonly picked: KeyNamePart;
  /** Whether the picked key is right. */
  readonly solved?: boolean;
  /** Key to point at as the right one. */
  readonly hint?: KeyNamePart | null;
  /** Called with the tonic or the mode that was picked. */
  readonly onPick: (part: KeyNamePart) => void;
}

const MODES: readonly KeyMode[] = ['major', 'minor'];
/** Sharps on top and flats at the bottom, like the pitch they produce. */
const ROWS: readonly Accidental[] = [1, 0, -1];
const COLUMNS: readonly Letter[] = [0, 1, 2, 3, 4, 5, 6];

const ALL_TONICS = KEY_SIGNATURES.flatMap((signature) =>
  MODES.map((mode) => tonicOf(signature, mode)),
);
/** The eighteen tonics of the major and minor keys, with their place in the grid. */
const CELLS = ROWS.flatMap((accidental, row) =>
  COLUMNS.map((letter) => ({ tonic: { letter, accidental }, row: row + 1, column: letter + 1 })),
).filter(({ tonic }) => ALL_TONICS.some((other) => isSameSpelling(other, tonic)));

/**
 * Names one of the thirty keys in two presses, its tonic and its mode in any order: thirty buttons
 * would not fit on a phone next to a staff. Every tonic is offered with both modes, even for the few
 * keys that do not exist, so that the buttons never change.
 */
export function KeyNamePicker({
  labels,
  modeNames,
  naming,
  picked,
  solved = false,
  hint = null,
  onPick,
}: KeyNamePickerProps) {
  const markOf = (pressed: boolean, hinted: boolean) => {
    if (pressed) return solved ? 'correct' : undefined;
    return hinted ? 'hint' : undefined;
  };

  return (
    <div role="group" aria-label={labels.key}>
      <div className={styles.tonics} role="group" aria-label={labels.tonic}>
        {CELLS.map(({ tonic, row, column }) => {
          const is = (other?: Spelling) => other !== undefined && isSameSpelling(other, tonic);
          return (
            <button
              key={formatSpelling(tonic)}
              type="button"
              className={styles.key}
              style={{ gridRow: row, gridColumn: column }}
              aria-pressed={is(picked.tonic)}
              data-mark={markOf(is(picked.tonic), is(hint?.tonic))}
              onClick={() => {
                onPick({ tonic });
              }}
            >
              {spellingName(tonic, naming)}
            </button>
          );
        })}
      </div>
      <div className={styles.modes} role="group" aria-label={labels.mode}>
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            className={styles.key}
            aria-pressed={picked.mode === mode}
            data-mark={markOf(picked.mode === mode, hint?.mode === mode)}
            onClick={() => {
              onPick({ mode });
            }}
          >
            {modeNames[mode]}
          </button>
        ))}
      </div>
    </div>
  );
}
