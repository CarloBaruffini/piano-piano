import { Suspense, lazy, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import { FeedbackLine } from '@/components/FeedbackLine';
import type { KeyMark } from '@/components/KeyPicker';
import { KeyPicker } from '@/components/KeyPicker';
import type { KeySessionState, KeySignatureOptions } from '@/core/exercises/keySignature';
import { currentKeyMode, isKeyRevealed } from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';
import { PATHS } from '@/features/navigation';
import type { Settings } from '@/features/settings';
import { useSettingsStore } from '@/features/settings';
import { t } from '@/i18n';

import { feedbackFor } from './feedback';
import styles from './KeySignaturePage.module.css';
import { KeySignatureSettings } from './KeySignatureSettings';
import { useKeyProgressStore } from './progressStore';
import { SignatureStats } from './SignatureStats';
import { useKeySignatureSession } from './useKeySignatureSession';

// VexFlow and its embedded music font are large: load them in their own chunk while the
// rest of the page renders.
const KeySignatureView = lazy(() =>
  import('@/notation').then((module) => ({ default: module.KeySignatureView })),
);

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

/** The key-signature exercise: settings, signature, feedback, keys to pick and statistics. */
export function KeySignaturePage() {
  const settings = useSettingsStore(useShallow(({ update, ...current }): Settings => current));
  const updateSettings = useSettingsStore((store) => store.update);
  const progress = useKeyProgressStore((store) => store.progress[settings.keyMode]);
  const resetProgress = useKeyProgressStore((store) => store.reset);

  const options = useMemo(() => optionsOf(settings), [settings]);
  const { state, ask, answer } = useKeySignatureSession(options);
  const { signature, clef } = state.question;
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
      <KeySignatureSettings settings={settings} onChange={changeSettings} />

      <Suspense fallback={<div className={styles.staffPlaceholder} />}>
        <KeySignatureView
          clef={clef}
          signature={signature}
          label={t.keySignature.staffLabel(clef, signature)}
        />
      </Suspense>

      <div className={styles.feedbackSlot}>
        <FeedbackLine feedback={feedbackFor(state, settings.naming)} />
      </div>

      <KeyPicker
        label={t.keySignature.answers[mode]}
        mode={mode}
        naming={settings.naming}
        keyName={(tonic) => t.keySignature.keyName(tonic, mode)}
        marks={marksFor(state)}
        onPick={answer}
      />

      <SignatureStats
        mode={settings.keyMode}
        maxAccidentals={settings.maxSignatureAccidentals}
        progress={progress}
        onReset={() => {
          resetProgress(settings.keyMode);
        }}
      />
    </ExerciseLayout>
  );
}
