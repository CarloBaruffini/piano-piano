import type { ReactNode } from 'react';

import styles from './Button.module.css';

export interface ButtonProps {
  readonly onClick: () => void;
  readonly children: ReactNode;
}

/** A secondary action, e.g. "Azzera statistiche". */
export function Button({ onClick, children }: ButtonProps) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      {children}
    </button>
  );
}
