import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import { KeyNamePicker } from '@/components/KeyNamePicker';
import { SegmentedControl } from '@/components/SegmentedControl';
import { signaturesInRange, summarizeKey } from '@/core/exercises/keyPractice';
import type { MajorOrMinorOptions } from '@/core/exercises/majorOrMinor';
import {
  BAR_MODES,
  FAST_BAR_ANSWER_MS,
  MIN_BAR_RESULTS_FOR_AUTOMATIC,
  isKeyRevealed,
  rightKey,
} from '@/core/exercises/majorOrMinor';
import type { KeyMode } from '@/core/music';
import {
  KeyStats,
  PracticeFeedback,
  PracticeSettings,
  signatureShortName,
} from '@/features/keyPractice';
import { PATHS } from '@/features/navigation';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { RelatedTopics } from '@/features/topicLinks';
import { t } from '@/i18n';

import { BarStaff } from './BarStaff';
import { feedbackFor } from './feedback';
import { useBarProgressStore } from './progressStore';
import { useMajorOrMinorSession } from './useMajorOrMinorSession';

const texts = t.majorOrMinor;
const modeOptions = BAR_MODES.map((value) => ({ value, label: texts.modes[value] }));
const pickerLabels = { key: texts.key, tonic: texts.tonic, mode: texts.mode };
const KEY_MODES: readonly KeyMode[] = ['major', 'minor'];

function optionsOf(settings: Settings): MajorOrMinorOptions {
  return {
    mode: settings.barMode,
    maxAccidentals: settings.maxBarAccidentals,
    clef: settings.signatureClef,
  };
}

/** The "major or minor?" exercise: settings, bar, feedback, key to name and statistics. */
export function MajorOrMinorPage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const progress = useBarProgressStore((store) => store.progress);
  const resetProgress = useBarProgressStore((store) => store.reset);

  const options = useMemo(() => optionsOf(settings), [settings]);
  const { state, ask, pick } = useMajorOrMinorSession(options);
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
            value={settings.barMode}
            onChange={(barMode) => {
              changeSettings({ barMode });
            }}
          />
        }
        maxAccidentals={settings.maxBarAccidentals}
        onMaxAccidentalsChange={(maxBarAccidentals) => {
          changeSettings({ maxBarAccidentals });
        }}
        settings={settings}
        onChange={changeSettings}
      />

      <BarStaff state={state} naming={naming} />
      <PracticeFeedback feedback={feedbackFor(state, naming)} />

      <KeyNamePicker
        labels={pickerLabels}
        modeNames={texts.modeNames}
        naming={naming}
        picked={state.picked}
        solved={state.result !== null}
        hint={isKeyRevealed(state) ? rightKey(state.question) : null}
        onPick={pick}
      />

      <KeyStats
        title={texts.stats}
        groups={KEY_MODES.map((mode) => ({
          name: texts.statGroups[mode],
          items: signaturesInRange(settings.maxBarAccidentals).map((signature) => ({
            label: signatureShortName(signature),
            summary: summarizeKey(
              progress[mode][signature],
              FAST_BAR_ANSWER_MS,
              MIN_BAR_RESULTS_FOR_AUTOMATIC,
            ),
          })),
        }))}
        onReset={() => {
          resetProgress(KEY_MODES);
        }}
      />

      <RelatedTopics exercise="majorOrMinor" />
    </ExerciseLayout>
  );
}
