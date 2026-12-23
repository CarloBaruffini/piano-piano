import { parseNotes } from '@/core/notes';

// Written by hand in another document and replaced after every lesson (see docs/features/notes.md).
import markdown from '/content/appunti/appunti.md?raw';

const FOLDER = '/content/appunti/';

const pictures = import.meta.glob<string>('/content/appunti/immagini/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** The study notes, split by heading. */
export const NOTES = parseNotes(markdown);

/** Address of a picture from the path written in the notes, e.g. `immagini/alterazioni.png`. */
export function pictureUrl(path: string): string | undefined {
  return pictures[FOLDER + decodeURI(path)];
}
