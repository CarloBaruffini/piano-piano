import type { ReactNode } from 'react';
import { Link } from 'react-router';

import styles from './ExerciseLayout.module.css';

export interface ExerciseLayoutProps {
  readonly title: string;
  readonly subtitle?: string;
  /** Link above the title, back to the screen this one was opened from. */
  readonly back?: { readonly to: string; readonly label: string };
  readonly children: ReactNode;
}

/** Page frame shared by the home page, the exercises and the notes: width, title and way back. */
export function ExerciseLayout({ title, subtitle, back, children }: ExerciseLayoutProps) {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        {back && (
          <Link className={styles.back} to={back.to}>
            <span aria-hidden="true">‹ </span>
            {back.label}
          </Link>
        )}
        <h1 className={styles.title}>{title}</h1>
        {subtitle !== undefined && <p className={styles.subtitle}>{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}
