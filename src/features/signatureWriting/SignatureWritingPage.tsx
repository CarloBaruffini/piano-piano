import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { AccidentalPicker } from '@/components/AccidentalPicker';
import { Button } from '@/components/Button';
import { ExerciseLayout } from '@/components/ExerciseLayout';
import { SegmentedControl } from '@/components/SegmentedControl';
import { signaturesInRange, summarizeKey } from '@/core/exercises/keyPractice';
import type { SignatureWritingOptions } from '@/core/exercises/signatureWriting';
import {
  WRITING_MODES,
  fastWritingMs,
  hintedAccidental,
  keyModesOf,
} from '@/core/exercises/signatureWriting';
import {
  KeyStats,
  PracticeSettings,
  PracticeStaff,
  accidentalList,
  keyName,
  tonicName,
} from '@/features/keyPractice';
import { PATHS } from '@/features/navigation';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { RelatedTopics } from '@/features/topicLinks';
import { t } from '@/i18n';

import { feedbackFor } from './feedback';
import { useWritingProgressStore } from './progressStore';
import styles from './SignatureWritingPage.module.css';
import { useSignatureWritingSession } from './useSignatureWritingSession';

const texts = t.signatureWriting;
const modeOptions = WRITING_MODES.map((value) => ({ value, label: texts.modes[value] }));

function optionsOf(settings: Settings): SignatureWritingOptions {
  return {
    mode: settings.writingMode,
    maxAccidentals: settings.maxWrittenAccidentals,
    clef: settings.signatureClef,
  };
}

/** The signature-writing exercise: settings, key, staff, accidentals to enter and statistics. */
export function SignatureWritingPage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const progress = useWritingProgressStore((store) => store.progress);
  const resetProgress = useWritingProgressStore((store) => store.reset);

  const options = useMemo(() => optionsOf(settings), [settings]);
  const { state, ask, toggle, clear, confirm } = useSignatureWritingSession(options);
  const { signature, mode, clef } = state.question;
  const { naming } = settings;

  const changeSettings = (patch: Partial<Settings>) => {
    updateSettings(patch);
    // Note names only change the labels: the question stays.
    if (!('naming' in patch)) ask(optionsOf({ ...settings, ...patch }));
  };

  return (
    <ExerciseLayout
      title={texts.title}
      subtitle={texts.subtitle}
      back={{ to: PATHS.home, label: t.home.back }}
    >
      <PracticeSettings
        mode={
          <SegmentedControl
            label={t.keyPractice.mode}
            options={modeOptions}
            value={settings.writingMode}
            onChange={(writingMode) => {
              changeSettings({ writingMode });
            }}
          />
        }
        maxAccidentals={settings.maxWrittenAccidentals}
        onMaxAccidentalsChange={(maxWrittenAccidentals) => {
          changeSettings({ maxWrittenAccidentals });
        }}
        settings={settings}
        onChange={changeSettings}
      />

      <p className={styles.key} role="status" data-testid="asked-key">
        {keyName(signature, mode, naming)}
      </p>

      <PracticeStaff
        clef={clef}
        accidentals={state.entered}
        label={texts.staffLabel(clef, accidentalList(state.entered, naming))}
        feedback={feedbackFor(state, naming)}
      />

      <AccidentalPicker
        label={texts.keys}
        naming={naming}
        entered={state.entered}
        solved={state.result !== null}
        hint={hintedAccidental(state)}
        onToggle={toggle}
      />

      <div className={styles.actions}>
        <Button onClick={clear}>{texts.clear}</Button>
        <Button variant="primary" onClick={confirm}>
          {texts.confirm}
        </Button>
      </div>

      <KeyStats
        title={texts.stats}
        groups={keyModesOf(settings.writingMode).map((keyMode) => ({
          name: texts.statGroups[keyMode],
          items: signaturesInRange(settings.maxWrittenAccidentals).map((item) => ({
            label: tonicName(item, keyMode, naming),
            summary: summarizeKey(progress[keyMode][item], fastWritingMs(item)),
          })),
        }))}
        onReset={() => {
          resetProgress(keyModesOf(settings.writingMode));
        }}
      />

      <RelatedTopics exercise="signatureWriting" />
    </ExerciseLayout>
  );
}
