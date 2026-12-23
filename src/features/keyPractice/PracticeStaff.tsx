import { Suspense, lazy } from 'react';

import type { Feedback } from '@/components/FeedbackLine';
import type { Clef, Spelling } from '@/core/music';

import { PracticeFeedback } from './PracticeFeedback';
import styles from './PracticeStaff.module.css';

// VexFlow and its embedded music font are large: load them in their own chunk while the
// rest of the page renders.
const KeySignatureView = lazy(() =>
  import('@/notation').then((module) => ({ default: module.KeySignatureView })),
);

export interface PracticeStaffProps {
  readonly clef: Clef;
  readonly accidentals: readonly Spelling[];
  /** Accessible description of the staff. */
  readonly label: string;
  readonly feedback: Feedback;
}

/**
 * The staff of an exercise about signatures, with the feedback under it.
 */
export function PracticeStaff({ clef, accidentals, label, feedback }: PracticeStaffProps) {
  return (
    <>
      <Suspense fallback={<div className={styles.placeholder} />}>
        <KeySignatureView clef={clef} accidentals={accidentals} label={label} />
      </Suspense>
      <PracticeFeedback feedback={feedback} />
    </>
  );
}
