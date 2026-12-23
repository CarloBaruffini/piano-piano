import { t } from '@/i18n';
import { COMPUTER_KEY_LAYOUT } from '@/input';

import styles from './ComputerKeyboardHint.module.css';

const KEYS = COMPUTER_KEY_LAYOUT.map((key) => key.label).join(' ');

/** Tells which computer keys play the piano. Hidden on touch devices. */
export function ComputerKeyboardHint() {
  return (
    <p className={styles.hint}>
      {t.keyboardHint} {KEYS}
    </p>
  );
}
