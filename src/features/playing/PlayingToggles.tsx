import type { ReactNode } from 'react';

import { Toggle } from '@/components/Toggle';
import type { MicrophoneInput } from '@/features/microphone';
import type { Settings } from '@/features/settings';
import { t } from '@/i18n';

import styles from './PlayingToggles.module.css';

type PlayingSettings = Pick<Settings, 'showKeyNames' | 'sound' | 'microphone'>;

export interface PlayingTogglesProps {
  readonly settings: PlayingSettings;
  readonly microphone: MicrophoneInput;
  readonly onChange: (patch: Partial<PlayingSettings>) => void;
  /** Switches of a single exercise, before the shared ones. */
  readonly children?: ReactNode;
}

/** The switches shared by the exercises answered by playing. */
export function PlayingToggles({ settings, microphone, onChange, children }: PlayingTogglesProps) {
  return (
    <div className={styles.toggles}>
      {children}
      <Toggle
        label={t.settings.showKeyNames}
        checked={settings.showKeyNames}
        onChange={(showKeyNames) => {
          onChange({ showKeyNames });
        }}
      />
      <Toggle
        label={t.settings.sound}
        checked={settings.sound}
        onChange={(sound) => {
          onChange({ sound });
        }}
      />
      <Toggle
        label={t.settings.microphone}
        checked={settings.microphone}
        onChange={(enabled) => {
          onChange({ microphone: enabled });
          // Still inside the user's tap: browsers only start audio from a gesture.
          if (enabled) microphone.start();
          else microphone.stop();
        }}
      />
    </div>
  );
}
