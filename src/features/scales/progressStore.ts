import { SCALE_TYPES } from '@/core/music';
import { createKeyProgressStore } from '@/features/keyPractice';

/** Latest results of each scale (`localStorage` key `piano-piano:scale-progress`). */
export const useScaleProgressStore = createKeyProgressStore(
  'piano-piano:scale-progress',
  SCALE_TYPES,
);
