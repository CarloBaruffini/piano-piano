import { useState } from 'react';

import { SegmentedControl } from '@/components/SegmentedControl';
import {
  KEY_EXERCISE_MODES,
  MAX_ACCIDENTALS_OPTIONS,
  SIGNATURE_CLEFS,
} from '@/core/exercises/keySignature';
import { NAMING_SYSTEMS } from '@/core/music';
import type { Settings } from '@/features/settings';
import { t } from '@/i18n';

import styles from './KeySignaturePage.module.css';

export interface KeySignatureSettingsProps {
  readonly settings: Settings;
  readonly onChange: (patch: Partial<Settings>) => void;
}

const modeOptions = KEY_EXERCISE_MODES.map((value) => ({
  value,
  label: t.keySignature.modes[value],
}));
const maxAccidentalsOptions = MAX_ACCIDENTALS_OPTIONS.map((value) => ({
  value,
  label: String(value),
}));
const clefOptions = SIGNATURE_CLEFS.map((value) => ({
  value,
  label: t.keySignature.clefs[value],
}));
const namingOptions = NAMING_SYSTEMS.map((value) => ({
  value,
  label: t.settings.namingOptions[value],
}));

/** From this width the settings leave room for the staff and the keys on one screen. */
const WIDE_SCREEN = '(min-width: 640px)';

/**
 * The settings above the staff. On narrow screens only the mode is always visible, so that
 * the signature and the keys to pick can be seen together.
 */
export function KeySignatureSettings({ settings, onChange }: KeySignatureSettingsProps) {
  const [wide] = useState(() => window.matchMedia(WIDE_SCREEN).matches);

  const otherSettings = (
    <>
      <SegmentedControl
        label={t.keySignature.maxAccidentals}
        options={maxAccidentalsOptions}
        value={settings.maxSignatureAccidentals}
        onChange={(maxSignatureAccidentals) => {
          onChange({ maxSignatureAccidentals });
        }}
      />
      <SegmentedControl
        label={t.settings.clef}
        options={clefOptions}
        value={settings.signatureClef}
        onChange={(signatureClef) => {
          onChange({ signatureClef });
        }}
      />
      <SegmentedControl
        label={t.settings.naming}
        options={namingOptions}
        value={settings.naming}
        onChange={(naming) => {
          onChange({ naming });
        }}
      />
    </>
  );

  return (
    <section className={styles.settings} aria-label={t.settings.label}>
      <SegmentedControl
        label={t.keySignature.mode}
        options={modeOptions}
        value={settings.keyMode}
        onChange={(keyMode) => {
          onChange({ keyMode });
        }}
      />
      {wide ? (
        otherSettings
      ) : (
        <details className={styles.more}>
          <summary className={styles.moreSummary}>{t.keySignature.moreSettings}</summary>
          <div className={styles.moreContent}>{otherSettings}</div>
        </details>
      )}
    </section>
  );
}
