import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import type { KeyMark } from '@/components/KeyPicker';
import { KeyPicker } from '@/components/KeyPicker';
import { SegmentedControl } from '@/components/SegmentedControl';
import { signaturesInRange, summarizeKey } from '@/core/exercises/keyPractice';
import type { KeySessionState, KeySignatureOptions } from '@/core/exercises/keySignature';
import {
  KEY_EXERCISE_MODES,
  currentKeyMode,
  fastQuestionMs,
  isKeyRevealed,
} from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';
import { signatureAccidentals } from '@/core/music';
import { KeyStats, PracticeSettings, PracticeStaff } from '@/features/keyPractice';
import { PATHS } from '@/features/navigation';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { t } from '@/i18n';

import { feedbackFor } from './feedback';
import { useKeyProgressStore } from './progressStore';
import { useKeySignatureSession } from './useKeySignatureSession';

const modeOptions = KEY_EXERCISE_MODES.map((value) => ({
  value,
  label: t.keySignature.modes[value],
}));

function optionsOf(settings: Settings): KeySignatureOptions {
  return {
    mode: settings.keyMode,
    maxAccidentals: settings.maxSignatureAccidentals,
    clef: settings.signatureClef,
  };
}

function marksFor(state: KeySessionState): Partial<Record<KeySignature, KeyMark>> {
  const { signature } = state.question;
  return {
    ...Object.fromEntries(state.wrongPicks.map((picked) => [picked, 'wrong' as const])),
    ...(isKeyRevealed(state) && { [signature]: 'hint' as const }),
    ...(state.result && { [signature]: 'correct' as const }),
  };
}

/** `2♯`, `3♭` or `0`: the signature without its key, which would be the answer. */
function shortName(signature: KeySignature): string {
  if (signature === 0) return '0';
  return `${Math.abs(signature)}${signature > 0 ? '♯' : '♭'}`;
}

/** The key-signature exercise: settings, signature, feedback, keys to pick and statistics. */
export function KeySignaturePage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const progress = useKeyProgressStore((store) => store.progress[settings.keyMode]);
  const resetProgress = useKeyProgressStore((store) => store.reset);

  const options = useMemo(() => optionsOf(settings), [settings]);
  const { state, ask, answer } = useKeySignatureSession(options);
  const { signature, clef } = state.question;
  const accidentals = useMemo(() => signatureAccidentals(signature), [signature]);
  const mode = currentKeyMode(state);

  const changeSettings = (patch: Partial<Settings>) => {
    updateSettings(patch);
    // Note names only change the labels: the question stays.
    if (!('naming' in patch)) ask(optionsOf({ ...settings, ...patch }));
  };

  return (
    <ExerciseLayout
      title={t.keySignature.title}
      subtitle={t.keySignature.subtitle}
      back={{ to: PATHS.home, label: t.home.back }}
    >
      <PracticeSettings
        mode={
          <SegmentedControl
            label={t.keyPractice.mode}
            options={modeOptions}
            value={settings.keyMode}
            onChange={(keyMode) => {
              changeSettings({ keyMode });
            }}
          />
        }
        maxAccidentals={settings.maxSignatureAccidentals}
        onMaxAccidentalsChange={(maxSignatureAccidentals) => {
          changeSettings({ maxSignatureAccidentals });
        }}
        settings={settings}
        onChange={changeSettings}
      />

      <PracticeStaff
        clef={clef}
        accidentals={accidentals}
        label={t.keySignature.staffLabel(clef, signature)}
        feedback={feedbackFor(state, settings.naming)}
      />

      <KeyPicker
        label={t.keySignature.answers[mode]}
        mode={mode}
        naming={settings.naming}
        keyName={(tonic) => t.keyPractice.keyName(tonic, mode)}
        marks={marksFor(state)}
        onPick={answer}
      />

      <KeyStats
        title={t.keySignature.stats}
        groups={[
          {
            name: t.keySignature.modes[settings.keyMode],
            items: signaturesInRange(settings.maxSignatureAccidentals).map((item) => ({
              label: shortName(item),
              summary: summarizeKey(progress[item], fastQuestionMs(settings.keyMode)),
            })),
          },
        ]}
        onReset={() => {
          resetProgress([settings.keyMode]);
        }}
      />
    </ExerciseLayout>
  );
}
