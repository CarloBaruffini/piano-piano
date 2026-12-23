import { Suspense, lazy, useMemo } from 'react';

import type { BarSessionState } from '@/core/exercises/majorOrMinor';
import { BAR_RHYTHM, evidenceOf, isKeyRevealed } from '@/core/exercises/majorOrMinor';
import type { NamingSystem } from '@/core/music';
import { pitchName } from '@/core/music';
import { t } from '@/i18n';
import type { StaffNoteState } from '@/notation';

import styles from './BarStaff.module.css';

// VexFlow and its embedded music font are large: load them in their own chunk while the
// rest of the page renders.
const BarView = lazy(() => import('@/notation').then((module) => ({ default: module.BarView })));

export interface BarStaffProps {
  readonly state: BarSessionState;
  readonly naming: NamingSystem;
}

/** The bar to read. Once the key is known, the notes that prove it are coloured. */
export function BarStaff({ state, naming }: BarStaffProps) {
  const { clef, signature, notes } = state.question;
  const proofState: StaffNoteState = state.result
    ? 'correct'
    : isKeyRevealed(state)
      ? 'current'
      : 'pending';

  const viewNotes = useMemo(() => {
    const { noteIndexes } = evidenceOf(signature, notes);
    return notes.map((pitch, index) => ({
      pitch,
      duration: BAR_RHYTHM[index] ?? 'quarter',
      state: noteIndexes.includes(index) ? proofState : ('pending' as const),
    }));
  }, [signature, notes, proofState]);

  const names = notes.map((note) => pitchName(note, naming)).join(', ');
  return (
    <Suspense fallback={<div className={styles.placeholder} />}>
      <BarView
        clef={clef}
        signature={signature}
        notes={viewNotes}
        label={t.majorOrMinor.staffLabel(clef, signature, names)}
      />
    </Suspense>
  );
}
