import { use, useLayoutEffect, useRef } from 'react';

import type { Clef, Pitch } from '@/core/music';
import { pitchClass } from '@/core/music';

import { loadNotationFonts } from './fonts';
import { renderScale } from './renderScale';
import styles from './ScaleView.module.css';
import { placeCursor } from './staffCursor';
import type { StaffNoteState } from './StaffView';
import { STAFF_NOTE_COLORS } from './StaffView';
import { useElementWidth } from './useElementWidth';

export interface ScaleViewNote {
  readonly pitch: Pitch;
  /** The note is drawn once it is `correct` or `missed`: before, it would give the answer. */
  readonly state: StaffNoteState;
  /** Whether to write the natural sign of a note without accidentals. */
  readonly natural: boolean;
  /** Text under the note, e.g. `VII`. */
  readonly degree: string;
  /** Distance from the previous note, written between the two, e.g. `T`. */
  readonly step: string | null;
}

export interface ScaleViewProps {
  readonly clef: Clef;
  /** Notes in playing order; at most one should be `current`. Keep the same array between renders. */
  readonly notes: readonly ScaleViewNote[];
  /** Accessible description of the staff. */
  readonly label: string;
}

/**
 * A staff that fills up with the notes of a scale, over their degrees and with the steps between them.
 * Suspends until the music font is loaded, so render it inside a `<Suspense>` boundary.
 */
export function ScaleView({ clef, notes, label }: ScaleViewProps) {
  use(loadNotationFonts());
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const targetRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const previousIndex = useRef(-1);

  const currentIndex = notes.findIndex((note) => note.state === 'current');
  const current = notes[currentIndex];

  useLayoutEffect(() => {
    if (!targetRef.current || !cursorRef.current || width === 0) return;
    const { slotCenters } = renderScale(targetRef.current, {
      width,
      clef,
      slots: notes.map(({ pitch, state, natural, degree, step }) => ({
        degree,
        step,
        note:
          state === 'correct' || state === 'missed'
            ? { pitch, natural, color: STAFF_NOTE_COLORS[state] }
            : null,
      })),
    });
    placeCursor(cursorRef.current, slotCenters[currentIndex], currentIndex > previousIndex.current);
    previousIndex.current = currentIndex;
  }, [width, clef, notes, currentIndex]);

  return (
    <div
      ref={containerRef}
      className={styles.card}
      role="img"
      aria-label={label}
      data-testid="scale"
      data-current-pitch-class={current ? pitchClass(current.pitch) : undefined}
    >
      <div ref={cursorRef} className={styles.cursor} hidden aria-hidden="true" />
      <div ref={targetRef} className={styles.target} />
    </div>
  );
}
