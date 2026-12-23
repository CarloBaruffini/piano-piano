import { useRef } from 'react';

import styles from './ZoomableImage.module.css';

export interface ZoomableImageProps {
  /** A picture drawn at twice its reading size, on a white background. */
  readonly src: string;
  readonly alt: string;
  /** Accessible name of the picture as a button. */
  readonly zoomLabel: string;
  readonly closeLabel: string;
}

/**
 * A picture that fits the width of the page and opens on the whole screen, where its text is large
 * enough to read on a phone. It is printed on the same light paper as the staves in both themes.
 */
export function ZoomableImage({ src, alt, zoomLabel, closeLabel }: ZoomableImageProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Declared as a 2x picture, its natural size on the page is the reading size.
  const srcSet = `${src} 2x`;
  return (
    <>
      <button
        type="button"
        className={styles.figure}
        aria-label={zoomLabel}
        onClick={() => dialog.current?.showModal()}
      >
        <img className={styles.image} src={src} srcSet={srcSet} alt={alt} />
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={alt}>
        <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
          {closeLabel}
        </button>
        <div className={styles.scroller}>
          <div className={styles.canvas}>
            <img className={styles.zoomed} src={src} srcSet={srcSet} alt={alt} />
          </div>
        </div>
      </dialog>
    </>
  );
}
