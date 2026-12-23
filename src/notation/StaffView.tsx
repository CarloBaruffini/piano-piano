import { use, useLayoutEffect, useRef } from 'react';

import type { Accidental, Clef, KeySignature, Pitch } from '@/core/music';
import { pitchClass } from '@/core/music';

import { loadNotationFonts } from './fonts';
import { renderStaff } from './renderStaff';
import { placeCursor } from './staffCursor';
import styles from './StaffView.module.css';
import { useElementWidth } from './useElementWidth';

/** How a note is drawn: still to play, to play now, played right, played after mistakes. */
export type StaffNoteState = 'pending' | 'current' | 'correct' | 'missed';

export interface StaffViewNote {
  readonly pitch: Pitch;
  /** Accidental written before the note: 0 is a natural sign, `null` nothing. */
  readonly sign: Accidental | null;
  readonly state: StaffNoteState;
}

/** Note colours. The staff is always drawn on light paper, so they do not follow the theme. */
export const STAFF_NOTE_COLORS: Record<StaffNoteState, string> = {
  pending: '#1f1c18',
  current: '#2d5b8c',
  correct: '#2e7d4f',
  missed: '#c2412d',
};

export interface StaffViewProps {
  readonly clef: Clef;
  readonly signature: KeySignature;
  /** Notes in reading order; at most one should be `current`. */
  readonly notes: readonly StaffViewNote[];
  /** Notes between two bar lines, or `null` for a row of notes without bars. */
  readonly barLength: number | null;
  /** Accessible description of the staff. */
  readonly label: string;
}

/**
 * A staff with a highlighted current note. Suspends until the music font is loaded,
 * so render it inside a `<Suspense>` boundary.
 */
export function StaffView({ clef, signature, notes, barLength, label }: StaffViewProps) {
  use(loadNotationFonts());
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const targetRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const previousIndex = useRef(-1);

  const currentIndex = notes.findIndex((note) => note.state === 'current');
  const current = notes[currentIndex];

  useLayoutEffect(() => {
    const target = targetRef.current;
    const cursor = cursorRef.current;
    if (!target || !cursor || width === 0) return;

    const layout = renderStaff(target, {
      width,
      clef,
      signature,
      barLength,
      notes: notes.map(({ pitch, sign, state }) => ({
        pitch,
        sign,
        color: STAFF_NOTE_COLORS[state],
      })),
    });

    placeCursor(cursor, layout.noteCenters[currentIndex], currentIndex > previousIndex.current);
    previousIndex.current = currentIndex;
  }, [width, clef, signature, barLength, notes, currentIndex]);

  return (
    <div
      ref={containerRef}
      className={styles.card}
      role="img"
      aria-label={label}
      data-testid="staff"
      data-signature={signature}
      data-current-pitch-class={current ? pitchClass(current.pitch) : undefined}
    >
      <div
        ref={cursorRef}
        className={styles.cursor}
        data-bars={barLength !== null}
        hidden
        aria-hidden="true"
      />
      <div ref={targetRef} className={styles.target} />
    </div>
  );
}
