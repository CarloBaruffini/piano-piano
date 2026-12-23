import { createKeyProgressStore } from '@/features/keyPractice';

/** Latest results of each signature, for major and minor bars (`localStorage` key `piano-piano:bar-progress`). */
export const useBarProgressStore = createKeyProgressStore('piano-piano:bar-progress', [
  'major',
  'minor',
]);
