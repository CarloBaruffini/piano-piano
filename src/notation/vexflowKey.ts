import type { Pitch } from '@/core/music';
import { formatSpelling } from '@/core/music';

/** VexFlow's name of a pitch: `c#/4`, `bb/3`, `f##/5`. */
export function vexflowKey(pitch: Pitch): string {
  return `${formatSpelling(pitch)}/${pitch.octave}`;
}
