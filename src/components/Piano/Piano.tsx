import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';

import type { NamingSystem, PitchClass } from '@/core/music';
import { isBlackKey, pitchClassNames, pitchClassOfMidi } from '@/core/music';

import styles from './Piano.module.css';

export type PianoKeyResult = 'correct' | 'wrong';

/** A brief colour feedback on one key. */
export interface PianoFlash {
  /** The key, as a MIDI number. */
  readonly key: number;
  readonly result: PianoKeyResult;
}

/** The first and last key of a keyboard, both white, as MIDI numbers. */
export interface PianoRange {
  readonly lowest: number;
  readonly highest: number;
}

export interface PianoProps {
  /** Accessible name of the keyboard. */
  readonly label: string;
  /** Keys to show: the octave from middle C by default. */
  readonly range?: PianoRange;
  readonly naming: NamingSystem;
  /** Whether note names are printed on the keys. */
  readonly showNames: boolean;
  /** Optional short hint printed on each key, e.g. the computer key that plays it. */
  readonly keyHint?: (pitchClass: PitchClass) => string | undefined;
  /** Key that pulses to suggest the answer, as a MIDI number. */
  readonly hint?: number | null;
  /** Colours a key for a moment; pass a new object to show it again. */
  readonly flash?: PianoFlash | null;
  /** Called with the MIDI number of the key. */
  readonly onPress: (key: number) => void;
}

const FLASH_MS = 260;
const OCTAVE_FROM_MIDDLE_C: PianoRange = { lowest: 60, highest: 71 };

const isBlack = (key: number) => isBlackKey(pitchClassOfMidi(key));

/** Piano keys, one octave unless told otherwise. They respond on pointer down for low latency. */
export function Piano({
  label,
  range: { lowest, highest } = OCTAVE_FROM_MIDDLE_C,
  naming,
  showNames,
  keyHint,
  hint = null,
  flash = null,
  onPress,
}: PianoProps) {
  const buttons = useRef(new Map<number, HTMLButtonElement>());

  useEffect(() => {
    if (!flash) return;
    const button = buttons.current.get(flash.key);
    if (!button) return;
    button.setAttribute('data-flash', flash.result);
    const timer = setTimeout(() => {
      button.removeAttribute('data-flash');
    }, FLASH_MS);
    return () => {
      clearTimeout(timer);
      button.removeAttribute('data-flash');
    };
  }, [flash]);

  const keys = Array.from({ length: highest - lowest + 1 }, (_, index) => lowest + index);
  const whiteKeyCount = keys.filter((key) => !isBlack(key)).length;
  let whiteKeysBefore = 0;
  return (
    <div
      className={styles.piano}
      style={{ '--white-keys': whiteKeyCount } as CSSProperties}
      role="group"
      aria-label={label}
      data-show-names={showNames}
    >
      {keys.map((key) => {
        const pitchClass = pitchClassOfMidi(key);
        const black = isBlack(key);
        if (!black) whiteKeysBefore++;
        const names = pitchClassNames(pitchClass, naming);
        const computerKey = keyHint?.(pitchClass);
        return (
          <button
            key={key}
            ref={(element) => {
              if (element) buttons.current.set(key, element);
              return () => {
                buttons.current.delete(key);
              };
            }}
            type="button"
            className={black ? styles.blackKey : styles.whiteKey}
            style={
              black
                ? { left: `calc(100% / ${whiteKeyCount} * (${whiteKeysBefore} - 0.3))` }
                : undefined
            }
            aria-label={names.join(' / ')}
            data-hint={key === hint ? true : undefined}
            onPointerDown={(event) => {
              event.preventDefault();
              onPress(key);
            }}
            onClick={(event) => {
              // Keyboard activation (Enter / Space) produces a click with detail 0.
              if (event.detail === 0) onPress(key);
            }}
          >
            <span className={styles.name} aria-hidden="true">
              {names.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </span>
            {computerKey && (
              <span className={styles.keyHint} aria-hidden="true">
                {computerKey}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
