import type { ReactNode } from 'react';

import { MoreSettings } from '@/components/MoreSettings';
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
  return (
    <section className={styles.settings} aria-label={t.settings.label}>
      {mode}
      <MoreSettings label={t.settings.more}>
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
      </MoreSettings>
    </section>
  );
}
