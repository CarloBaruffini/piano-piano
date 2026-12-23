import type { ReactNode } from 'react';
import { useState } from 'react';

import { SegmentedControl } from '@/components/SegmentedControl';
import type { MaxAccidentals } from '@/core/exercises/keyPractice';
import { MAX_ACCIDENTALS_OPTIONS, SIGNATURE_CLEFS } from '@/core/exercises/keyPractice';
import { NAMING_SYSTEMS } from '@/core/music';
import type { Settings } from '@/features/settings';
import { t } from '@/i18n';

import styles from './PracticeSettings.module.css';

export interface PracticeSettingsProps {
  /** The control that chooses the mode of the exercise, always visible. */
  readonly mode: ReactNode;
  readonly maxAccidentals: MaxAccidentals;
  readonly onMaxAccidentalsChange: (maxAccidentals: MaxAccidentals) => void;
  /** Settings shared by the key exercises. */
  readonly settings: Pick<Settings, 'signatureClef' | 'naming'>;
  readonly onChange: (patch: Partial<Pick<Settings, 'signatureClef' | 'naming'>>) => void;
  /** Controls that only one exercise has, after the shared ones. */
  readonly children?: ReactNode;
}

const maxAccidentalsOptions = MAX_ACCIDENTALS_OPTIONS.map((value) => ({
  value,
  label: String(value),
}));
const clefOptions = SIGNATURE_CLEFS.map((value) => ({
  value,
  label: t.keyPractice.clefs[value],
}));
const namingOptions = NAMING_SYSTEMS.map((value) => ({
  value,
  label: t.settings.namingOptions[value],
}));

/** From this width the settings leave room for the staff and the answers on one screen. */
const WIDE_SCREEN = '(min-width: 640px)';

/**
 * The settings of a key exercise. On narrow screens only the mode is always visible, so that
 * the staff and the answers can be seen together.
 */
export function PracticeSettings({
  mode,
  maxAccidentals,
  onMaxAccidentalsChange,
  settings,
  onChange,
  children,
}: PracticeSettingsProps) {
  const [wide] = useState(() => window.matchMedia(WIDE_SCREEN).matches);

  const otherSettings = (
    <>
      <SegmentedControl
        label={t.keyPractice.maxAccidentals}
        options={maxAccidentalsOptions}
        value={maxAccidentals}
        onChange={onMaxAccidentalsChange}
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
      {children}
    </>
  );

  return (
    <section className={styles.settings} aria-label={t.settings.label}>
      {mode}
      {wide ? (
        otherSettings
      ) : (
        <details className={styles.more}>
          <summary className={styles.moreSummary}>{t.keyPractice.moreSettings}</summary>
          <div className={styles.moreContent}>{otherSettings}</div>
        </details>
      )}
    </section>
  );
}
