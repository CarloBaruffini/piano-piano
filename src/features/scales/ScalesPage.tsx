import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import { Piano } from '@/components/Piano';
import { SegmentedControl } from '@/components/SegmentedControl';
import { signaturesInRange, summarizeKey } from '@/core/exercises/keyPractice';
import type { ScaleOptions } from '@/core/exercises/scales';
import { SCALE_MODES, fastScaleMs, scaleTypesOf } from '@/core/exercises/scales';
import { modeOfScale } from '@/core/music';
import { KeyStats, PracticeFeedback, PracticeSettings, tonicName } from '@/features/keyPractice';
import { MicrophonePanel } from '@/features/microphone';
import { PATHS } from '@/features/navigation';
import { ComputerKeyboardHint, PlayingToggles, usePlayedNotes } from '@/features/playing';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { RelatedTopics } from '@/features/topicLinks';
import { t } from '@/i18n';
import { computerKeyLabel } from '@/input';

import { feedbackFor, scaleName } from './feedback';
import { useScaleProgressStore } from './progressStore';
import styles from './ScalesPage.module.css';
import { ScaleStaff } from './ScaleStaff';
import { useScaleSession } from './useScaleSession';

const texts = t.scales;
const modeOptions = SCALE_MODES.map((value) => ({ value, label: texts.modes[value] }));

/** The exercise: settings, scale to play, staff, feedback, piano and statistics. */
export function ScalesPage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const progress = useScaleProgressStore((store) => store.progress);
  const resetProgress = useScaleProgressStore((store) => store.reset);

  const { scaleMode, maxScaleAccidentals, signatureClef, naming } = settings;
  const options = useMemo<ScaleOptions>(
    () => ({ mode: scaleMode, maxAccidentals: maxScaleAccidentals, clef: signatureClef }),
    [scaleMode, maxScaleAccidentals, signatureClef],
  );

  // The app stays silent while the microphone listens, or it would hear itself.
  const sound = settings.sound && !settings.microphone;
  const { state, ask, play, flash, range, hint } = useScaleSession({ options, sound });
  const microphone = usePlayedNotes({ microphone: settings.microphone, onNote: play });
  const types = scaleTypesOf(scaleMode);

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
            value={scaleMode}
            onChange={(mode) => {
              updateSettings({ scaleMode: mode });
              ask({ ...options, mode });
            }}
          />
        }
        maxAccidentals={maxScaleAccidentals}
        onMaxAccidentalsChange={(maxAccidentals) => {
          updateSettings({ maxScaleAccidentals: maxAccidentals });
          ask({ ...options, maxAccidentals });
        }}
        settings={settings}
        onChange={(patch) => {
          updateSettings(patch);
          // Note names only change the labels: the scale stays.
          if (patch.signatureClef) ask({ ...options, clef: patch.signatureClef });
        }}
      >
        <PlayingToggles settings={settings} microphone={microphone} onChange={updateSettings} />
      </PracticeSettings>

      <p className={styles.scale} role="status" data-testid="asked-scale">
        {scaleName(state.question, naming)}
      </p>

      <ScaleStaff state={state} naming={naming} />
      <PracticeFeedback feedback={feedbackFor(state, naming)} />

      <MicrophonePanel microphone={microphone} naming={naming} />

      <Piano
        label={t.piano.label}
        range={range}
        naming={naming}
        showNames={settings.showKeyNames}
        keyHint={computerKeyLabel}
        hint={hint}
        flash={flash}
        onPress={(midi) => {
          play({ midi, source: 'screen', time: performance.now() });
        }}
      />

      <ComputerKeyboardHint />

      <KeyStats
        title={texts.stats}
        groups={types.map((type) => ({
          name: texts.statGroups[type],
          items: signaturesInRange(maxScaleAccidentals).map((signature) => ({
            label: tonicName(signature, modeOfScale(type), naming),
            summary: summarizeKey(progress[type][signature], fastScaleMs(type)),
          })),
        }))}
        onReset={() => {
          resetProgress(types);
        }}
      />

      <RelatedTopics exercise="scales" />
    </ExerciseLayout>
  );
}
