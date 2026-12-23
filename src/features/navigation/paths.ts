/** Address of each screen, after the `#` of the hash router. */
export const PATHS = {
  home: '/',
  notes: '/appunti',
  noteReading: '/lettura-note',
  scales: '/scale',
  keySignature: '/tonalita',
  signatureWriting: '/armatura',
  majorOrMinor: '/maggiore-minore',
} as const;

/** The screens where the user practises. */
export type ExerciseId = Exclude<keyof typeof PATHS, 'home' | 'notes'>;

/** Address of a topic or section of the notes, from its slug. */
export function notesPath(slug: string): string {
  return `${PATHS.notes}/${slug}`;
}
