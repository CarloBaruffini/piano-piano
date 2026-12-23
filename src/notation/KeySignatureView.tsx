import { use, useLayoutEffect, useRef } from 'react';

import type { Clef, KeySignature } from '@/core/music';

import { loadNotationFonts } from './fonts';
import styles from './KeySignatureView.module.css';
import { renderKeySignature } from './renderKeySignature';
import { useElementWidth } from './useElementWidth';

export interface KeySignatureViewProps {
  readonly clef: Clef;
  readonly signature: KeySignature;
  /** Accessible description of the staff. */
  readonly label: string;
}

/**
 * A short staff with a clef and a key signature. Suspends until the music font is loaded,
 * so render it inside a `<Suspense>` boundary.
 */
export function KeySignatureView({ clef, signature, label }: KeySignatureViewProps) {
  use(loadNotationFonts());
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const targetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!targetRef.current || width === 0) return;
    renderKeySignature(targetRef.current, { width, clef, signature });
  }, [width, clef, signature]);

  return (
    <div
      ref={containerRef}
      className={styles.card}
      role="img"
      aria-label={label}
      data-testid="key-signature"
      data-signature={signature}
    >
      <div ref={targetRef} className={styles.target} />
    </div>
  );
}
