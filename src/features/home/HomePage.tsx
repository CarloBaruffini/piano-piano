import { Link } from 'react-router';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import { PATHS } from '@/features/navigation';
import { t } from '@/i18n';

import styles from './HomePage.module.css';

/** `symbol` is decorative: text glyphs available in every system font. */
const SCREENS = [
  { path: PATHS.notes, symbol: '¶', text: t.notes },
  { path: PATHS.noteReading, symbol: '♪', text: t.noteReading },
  { path: PATHS.scales, symbol: '♫', text: t.scales },
  { path: PATHS.keySignature, symbol: '♯♭', text: t.keySignature },
  { path: PATHS.signatureWriting, symbol: '♯♯', text: t.signatureWriting },
  { path: PATHS.majorOrMinor, symbol: '♪♯', text: t.majorOrMinor },
] as const;

/** The first screen: a card for the notes, then one per exercise. */
export function HomePage() {
  return (
    <ExerciseLayout title={t.home.title} subtitle={t.home.subtitle}>
      <nav aria-label={t.home.label}>
        <ul className={styles.list}>
          {SCREENS.map(({ path, symbol, text }) => (
            <li key={path}>
              <Link className={styles.card} to={path}>
                <span className={styles.symbol} aria-hidden="true">
                  {symbol}
                </span>
                <span>
                  <span className={styles.name}>{text.title}</span>
                  <span className={styles.description}>{text.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </ExerciseLayout>
  );
}
