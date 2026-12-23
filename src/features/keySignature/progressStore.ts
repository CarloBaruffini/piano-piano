import { KEY_EXERCISE_MODES } from '@/core/exercises/keySignature';
import { createKeyProgressStore } from '@/features/keyPractice';

/** Latest results of each signature (`localStorage` key `piano-piano:key-progress`). */
export const useKeyProgressStore = createKeyProgressStore(
  'piano-piano:key-progress',
  KEY_EXERCISE_MODES,
);
