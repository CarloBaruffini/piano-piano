import { Button } from '@/components/Button';
import type { KeyExerciseMode, KeyProgress, MaxAccidentals } from '@/core/exercises/keySignature';
import { signaturesInRange, summarizeKey } from '@/core/exercises/keySignature';
import type { KeySignature } from '@/core/music';
import { LOCALE, t } from '@/i18n';

import styles from './SignatureStats.module.css';

const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 });
const seconds = new Intl.NumberFormat(LOCALE, {
  style: 'unit',
  unit: 'second',
  unitDisplay: 'short',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export interface SignatureStatsProps {
  readonly mode: KeyExerciseMode;
  readonly maxAccidentals: MaxAccidentals;
  readonly progress: KeyProgress;
  readonly onReset: () => void;
}

/** `2♯`, `3♭` or `0`: the signature without its key, which would be the answer. */
function shortName(signature: KeySignature): string {
  if (signature === 0) return '0';
  return `${Math.abs(signature)}${signature > 0 ? '♯' : '♭'}`;
}

/** Speed and accuracy of each signature in range, to see which ones are already automatic. */
export function SignatureStats({ mode, maxAccidentals, progress, onReset }: SignatureStatsProps) {
  const texts = t.keySignature.progress;
  return (
    <section className={styles.section} aria-labelledby="signature-stats">
      <h2 className={styles.title} id="signature-stats">
        {texts.title}
      </h2>
      <ul className={styles.list}>
        {signaturesInRange(maxAccidentals).map((signature) => {
          const { accuracy, averageMs, level } = summarizeKey(progress[signature], mode);
          return (
            <li key={signature} className={styles.item} data-level={level}>
              <span className={styles.name}>
                {shortName(signature)}
                {level === 'automatic' && <span className={styles.check}> ✓</span>}
              </span>
              <span className={styles.time}>
                {averageMs === null ? texts.empty : seconds.format(averageMs / 1000)}
              </span>
              <span className={styles.accuracy}>
                {accuracy === null ? texts.empty : percent.format(accuracy)}
              </span>
            </li>
          );
        })}
      </ul>
      <p className={styles.legend}>
        {texts.legend} {texts.automatic}
      </p>
      <Button onClick={onReset}>{texts.reset}</Button>
    </section>
  );
}
