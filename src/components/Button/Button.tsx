import type { ReactNode } from 'react';

import styles from './Button.module.css';

export interface ButtonProps {
  /** `primary` for the main action of a screen; there should be only one. */
  readonly variant?: 'primary' | 'secondary';
  readonly onClick: () => void;
  readonly children: ReactNode;
}

/** A text button, e.g. "Azzera statistiche". */
export function Button({ variant = 'secondary', onClick, children }: ButtonProps) {
  return (
    <button type="button" className={styles.button} data-variant={variant} onClick={onClick}>
      {children}
    </button>
  );
}
