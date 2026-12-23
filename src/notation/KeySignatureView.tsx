import { use, useLayoutEffect, useRef } from 'react';

import type { Clef, Spelling } from '@/core/music';
import { formatSpelling } from '@/core/music';

import { loadNotationFonts } from './fonts';
import styles from './KeySignatureView.module.css';
import { renderKeySignature } from './renderKeySignature';
import { useElementWidth } from './useElementWidth';

export interface KeySignatureViewProps {
  readonly clef: Clef;
  /** Accidentals to write, in order. Keep the same array between renders: a new one redraws. */
  readonly accidentals: readonly Spelling[];
  /** Accessible description of the staff. */
  readonly label: string;
}

/**
 * A short staff with a clef and a key signature, complete or still being written. Suspends until the music font is loaded,
 * so render it inside a `<Suspense>` boundary.
 */
export function KeySignatureView({ clef, accidentals, label }: KeySignatureViewProps) {
  use(loadNotationFonts());
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const targetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!targetRef.current || width === 0) return;
    renderKeySignature(targetRef.current, { width, clef, accidentals });
  }, [width, clef, accidentals]);

  return (
    <div
      ref={containerRef}
      className={styles.card}
      role="img"
      aria-label={label}
      data-testid="key-signature"
      data-accidentals={accidentals.map(formatSpelling).join(' ')}
    >
      <div ref={targetRef} className={styles.target} />
    </div>
  );
}
