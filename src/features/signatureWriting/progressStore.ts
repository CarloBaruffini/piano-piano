import { createKeyProgressStore } from '@/features/keyPractice';

/** Latest results of each key (`localStorage` key `piano-piano:writing-progress`). */
export const useWritingProgressStore = createKeyProgressStore('piano-piano:writing-progress', [
  'major',
  'minor',
]);
