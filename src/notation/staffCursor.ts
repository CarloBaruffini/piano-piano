/**
 * Moves the band that marks the note to play, or hides it without a `center`. It slides forward between
 * notes and jumps in the other cases: a new round, a resize.
 */
export function placeCursor(
  cursor: HTMLElement,
  center: number | undefined,
  isForward: boolean,
): void {
  cursor.hidden = center === undefined;
  if (center === undefined) return;
  cursor.style.transition = isForward ? '' : 'none';
  cursor.style.left = `${center}px`;
}
