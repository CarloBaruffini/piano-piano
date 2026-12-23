import { Suspense, lazy, useCallback, useMemo, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { Button } from '@/components/Button';
import { ExerciseLayout } from '@/components/ExerciseLayout';
import { FeedbackLine } from '@/components/FeedbackLine';
import { Piano } from '@/components/Piano';
import type { NoteReadingOptions } from '@/core/exercises/noteReading';
import { MicrophonePanel } from '@/features/microphone';
import { PATHS } from '@/features/navigation';
import { ComputerKeyboardHint, usePlayedNotes } from '@/features/playing';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { RelatedTopics } from '@/features/topicLinks';
import { t } from '@/i18n';
import { computerKeyLabel } from '@/input';

import { feedbackFor } from './feedback';
import styles from './NoteReadingPage.module.css';
import { NoteReadingSettings } from './NoteReadingSettings';
import { notesPerRound } from './noteCount';
import { useRecordsStore } from './recordsStore';
import { SessionStats } from './SessionStats';
import { useNoteReadingSession } from './useNoteReadingSession';

// VexFlow and its embedded music font are large: load them in their own chunk while the
// rest of the page renders.
const StaffView = lazy(() =>
  import('@/notation').then((module) => ({ default: module.StaffView })),
);

/** The note-reading exercise: settings, staff, feedback, piano and statistics. */
export function NoteReadingPage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const bestStreak = useRecordsStore((records) => records.bestStreak);

  const staffSlot = useRef<HTMLDivElement>(null);
  const getNoteCount = useCallback(
    () => notesPerRound(staffSlot.current?.clientWidth ?? document.documentElement.clientWidth),
    [],
  );

  const { clef, ledgerLines, accidentals, maxReadingSignature: maxSignature } = settings;
  const options = useMemo<NoteReadingOptions>(
    () => ({ clef, ledgerLines, accidentals, maxSignature }),
    [clef, ledgerLines, accidentals, maxSignature],
  );

  // The app stays silent while the microphone listens, or it would hear itself.
  const session = useNoteReadingSession({
    options,
    sound: settings.sound && !settings.microphone,
    getNoteCount,
  });
  const { play, startRound } = session;
  const microphone = usePlayedNotes({ microphone: settings.microphone, onNote: play });

  const changeSettings = (patch: Partial<Settings>) => {
    updateSettings(patch);
    const next: NoteReadingOptions = { ...options, ...pickRoundOptions(patch) };
    if (
      next.clef !== clef ||
      next.ledgerLines !== ledgerLines ||
      next.accidentals !== accidentals ||
      next.maxSignature !== maxSignature
    ) {
      startRound(next);
    }
  };

  const { state, notes } = session;
  const feedback = feedbackFor(state.lastEvent, settings.naming);
  const position = Math.min(state.currentIndex + 1, state.notes.length);

  return (
    <ExerciseLayout
      title={t.noteReading.title}
      subtitle={t.noteReading.subtitle}
      back={{ to: PATHS.home, label: t.home.back }}
    >
      <NoteReadingSettings settings={settings} microphone={microphone} onChange={changeSettings} />

      <div ref={staffSlot}>
        <Suspense fallback={<div className={styles.staffPlaceholder} />}>
          <StaffView
            clef={clef}
            signature={state.signature}
            notes={notes}
            barLength={state.barLength}
            label={t.staff.label(clef, state.signature, position, state.notes.length)}
          />
        </Suspense>
      </div>

      <div className={maxSignature === 0 ? undefined : styles.ruleSlot}>
        <FeedbackLine feedback={feedback} />
      </div>

      <MicrophonePanel microphone={microphone} naming={settings.naming} />

      <Piano
        label={t.piano.label}
        naming={settings.naming}
        showNames={settings.showKeyNames}
        keyHint={computerKeyLabel}
        hint={session.hint}
        flash={session.flash}
        onPress={(midi) => {
          play({ midi, source: 'screen', time: performance.now() });
        }}
      />

      <SessionStats stats={state.stats} bestStreak={bestStreak} />

      <div className={styles.actions}>
        <Button
          onClick={() => {
            startRound();
          }}
        >
          {t.actions.newRound}
        </Button>
        <Button onClick={session.resetStats}>{t.actions.resetStats}</Button>
      </div>

      <ComputerKeyboardHint />

      <RelatedTopics exercise="noteReading" />
    </ExerciseLayout>
  );
}

function pickRoundOptions(patch: Partial<Settings>): Partial<NoteReadingOptions> {
  const { clef, ledgerLines, accidentals, maxReadingSignature: maxSignature } = patch;
  return {
    ...(clef !== undefined && { clef }),
    ...(ledgerLines !== undefined && { ledgerLines }),
    ...(accidentals !== undefined && { accidentals }),
    ...(maxSignature !== undefined && { maxSignature }),
  };
}
