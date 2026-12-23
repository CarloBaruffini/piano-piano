import type { ExerciseId } from '@/features/navigation';

/**
 * Topics of the notes to review for each exercise, by title.
 *
 * The notes come from another document and are replaced after every lesson: the titles must match its
 * `##` and `###` headings exactly. `links.test.ts` fails when one no longer exists.
 */
export const TOPICS_BY_EXERCISE: Record<ExerciseId, readonly string[]> = {
  noteReading: [
    'Le chiavi musicali',
    'Il grande pentagramma',
    'Le alterazioni',
    'Tonalità e armatura di chiave',
  ],
  scales: [
    'Toni e semitoni',
    'Le scale maggiori',
    'La scala minore naturale',
    'La scala minore armonica e la scala minore melodica',
  ],
  keySignature: ['Tonalità e armatura di chiave', 'Tonalità maggiori e relative minori'],
  signatureWriting: [
    'Tonalità e armatura di chiave',
    'La quinta giusta e il circolo delle quinte',
    'Il circolo delle quinte delle tonalità minori',
  ],
  majorOrMinor: [
    'La scala minore armonica e la scala minore melodica',
    'Tonalità maggiori e relative minori',
  ],
};

const EXERCISES = Object.keys(TOPICS_BY_EXERCISE) as ExerciseId[];

/** The exercises that practise a topic, by its title in the notes. */
export function exercisesAbout(title: string): readonly ExerciseId[] {
  return EXERCISES.filter((exercise) => TOPICS_BY_EXERCISE[exercise].includes(title));
}
