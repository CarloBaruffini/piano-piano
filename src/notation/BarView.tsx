import { use, useLayoutEffect, useRef } from 'react';

import type { Clef, KeySignature, Pitch } from '@/core/music';
import { formatPitch } from '@/core/music';

import styles from './BarView.module.css';
import { loadNotationFonts } from './fonts';
import { renderBar } from './renderBar';
import type { StaffNoteState } from './StaffView';
import { STAFF_NOTE_COLORS } from './StaffView';
import { useElementWidth } from './useElementWidth';

export interface BarViewNote {
  readonly pitch: Pitch;
  readonly duration: 'eighth' | 'quarter';
  readonly state: StaffNoteState;
}

export interface BarViewProps {
  readonly clef: Clef;
  readonly signature: KeySignature;
  /** Notes that fill a 4/4. Keep the same array between renders: a new one redraws. */
  readonly notes: readonly BarViewNote[];
  /** Accessible description of the staff. */
  readonly label: string;
}

/**
 * One bar of music with its clef and key signature. Suspends until the music font is loaded,
 * so render it inside a `<Suspense>` boundary.
 */
export function BarView({ clef, signature, notes, label }: BarViewProps) {
  use(loadNotationFonts());
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const targetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!targetRef.current || width === 0) return;
    renderBar(targetRef.current, {
      width,
      clef,
      signature,
      notes: notes.map(({ pitch, duration, state }) => ({
        pitch,
        duration,
        color: STAFF_NOTE_COLORS[state],
      })),
    });
  }, [width, clef, signature, notes]);

  return (
    <div
      ref={containerRef}
      className={styles.card}
      role="img"
      aria-label={label}
      data-testid="bar"
      data-signature={signature}
      data-notes={notes.map(({ pitch }) => formatPitch(pitch)).join(' ')}
    >
      <div ref={targetRef} className={styles.target} />
    </div>
  );
}
