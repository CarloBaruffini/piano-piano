import { MoreSettings } from '@/components/MoreSettings';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Toggle } from '@/components/Toggle';
import { MAX_SIGNATURE_OPTIONS } from '@/core/exercises/noteReading';
import { CLEFS, LEDGER_LINE_OPTIONS, NAMING_SYSTEMS } from '@/core/music';
import type { MicrophoneInput } from '@/features/microphone';
import { PlayingToggles } from '@/features/playing';
import type { Settings } from '@/features/settings';
import { t } from '@/i18n';

import styles from './NoteReadingPage.module.css';

export interface NoteReadingSettingsProps {
  readonly settings: Settings;
  readonly microphone: MicrophoneInput;
  readonly onChange: (patch: Partial<Settings>) => void;
}

const clefOptions = CLEFS.map((value) => ({ value, label: t.settings.clefs[value] }));
const ledgerLineOptions = LEDGER_LINE_OPTIONS.map((value) => ({
  value,
  label: t.settings.ledgerLineOptions[value],
}));
const signatureOptions = MAX_SIGNATURE_OPTIONS.map((value) => ({
  value,
  label: t.settings.signatureOptions[value],
}));
const namingOptions = NAMING_SYSTEMS.map((value) => ({
  value,
  label: t.settings.namingOptions[value],
}));

/** The settings bar above the staff. */
export function NoteReadingSettings({ settings, microphone, onChange }: NoteReadingSettingsProps) {
  return (
    <section className={styles.settings} aria-label={t.settings.label}>
      <SegmentedControl
        label={t.settings.clef}
        options={clefOptions}
        value={settings.clef}
        onChange={(clef) => {
          onChange({ clef });
        }}
      />
      <SegmentedControl
        label={t.settings.signature}
        options={signatureOptions}
        value={settings.maxReadingSignature}
        onChange={(maxReadingSignature) => {
          onChange({ maxReadingSignature });
        }}
      />
      <MoreSettings label={t.settings.more}>
        <SegmentedControl
          label={t.settings.ledgerLines}
          options={ledgerLineOptions}
          value={settings.ledgerLines}
          onChange={(ledgerLines) => {
            onChange({ ledgerLines });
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
        <PlayingToggles settings={settings} microphone={microphone} onChange={onChange}>
          <Toggle
            label={t.settings.accidentals}
            checked={settings.accidentals}
            onChange={(accidentals) => {
              onChange({ accidentals });
            }}
          />
        </PlayingToggles>
      </MoreSettings>
    </section>
  );
}
