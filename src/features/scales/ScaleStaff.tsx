import { Suspense, lazy, useMemo } from 'react';

import type { ScaleSessionState } from '@/core/exercises/scales';
import { staffNotes } from '@/core/exercises/scales';
import type { NamingSystem } from '@/core/music';
import { DEGREE_NUMERALS } from '@/core/music';
import { noteName } from '@/features/keyPractice';
import { t } from '@/i18n';

import styles from './ScaleStaff.module.css';

// VexFlow and its embedded music font are large: load them in their own chunk while the
// rest of the page renders.
const ScaleView = lazy(() =>
  import('@/notation').then((module) => ({ default: module.ScaleView })),
);

export interface ScaleStaffProps {
  readonly state: ScaleSessionState;
  readonly naming: NamingSystem;
}

/** The staff that fills up with the scale while it is played. */
export function ScaleStaff({ state, naming }: ScaleStaffProps) {
  const { question, currentIndex, wrongAttempts, missed } = state;

  const notes = useMemo(
    () =>
      staffNotes({ question, currentIndex, wrongAttempts, missed }).map(
        ({ pitch, state: noteState, change, degree, step }) => ({
          pitch,
          state: noteState,
          // As in a score, where the signature would otherwise change the note.
          natural: change !== null,
          degree: DEGREE_NUMERALS[degree],
          step: step === null ? null : t.scales.steps[step],
        }),
      ),
    [question, currentIndex, wrongAttempts, missed],
  );

  const played = question.notes
    .slice(0, currentIndex)
    .map(({ pitch }) => noteName(pitch, naming))
    .join(', ');
  return (
    <Suspense fallback={<div className={styles.placeholder} />}>
      <ScaleView
        clef={question.clef}
        notes={notes}
        label={t.scales.staffLabel(question.clef, played)}
      />
    </Suspense>
  );
}
