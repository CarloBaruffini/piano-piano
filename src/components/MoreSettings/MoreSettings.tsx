import type { ReactNode } from 'react';
import { useState } from 'react';

import styles from './MoreSettings.module.css';

export interface MoreSettingsProps {
  /** What opens the settings on narrow screens. */
  readonly label: string;
  readonly children: ReactNode;
}

/** From this width the settings leave room for the staff and the answers on one screen. */
const WIDE_SCREEN = '(min-width: 640px)';

/**
 * The less used settings of an exercise. On narrow screens they are folded, so that the staff and the
 * answers can be seen together.
 */
export function MoreSettings({ label, children }: MoreSettingsProps) {
  const [wide] = useState(() => window.matchMedia(WIDE_SCREEN).matches);
  if (wide) return children;
  return (
    <details className={styles.more}>
      <summary className={styles.summary}>{label}</summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
