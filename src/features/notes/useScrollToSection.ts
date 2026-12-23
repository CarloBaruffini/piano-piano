import { useLayoutEffect } from 'react';

/** What a reader does to move on the page. */
const READER_MOVES = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/**
 * Brings the heading with an id to the top of the screen. The pictures above it push it down when they
 * load, so it is followed until they are all there or the reader takes over.
 */
export function useScrollToSection(id: string | null): void {
  useLayoutEffect(() => {
    const heading = id === null ? null : document.getElementById(id);
    if (!heading) return;
    const align = () => {
      heading.scrollIntoView();
    };
    align();

    const following = new AbortController();
    const { signal } = following;
    for (const picture of document.images) {
      if (!picture.complete) picture.addEventListener('load', align, { signal });
    }
    for (const move of READER_MOVES) {
      window.addEventListener(
        move,
        () => {
          following.abort();
        },
        { signal, passive: true },
      );
    }
    return () => {
      following.abort();
    };
  }, [id]);
}
