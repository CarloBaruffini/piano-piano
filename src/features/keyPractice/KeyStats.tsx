import { Fragment, useId } from 'react';

import { Button } from '@/components/Button';
import type { KeySummary } from '@/core/exercises/keyPractice';
import { LOCALE, t } from '@/i18n';

import styles from './KeyStats.module.css';

const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 });
const seconds = new Intl.NumberFormat(LOCALE, {
  style: 'unit',
  unit: 'second',
  unitDisplay: 'short',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export interface KeyStatsItem {
  /** Short name of the key or signature, chosen so that it does not give the answer away. */
  readonly label: string;
  readonly summary: KeySummary;
}

export interface KeyStatsProps {
  readonly title: string;
  /** Lists of tiles; their names are shown when there is more than one. */
  readonly groups: readonly { readonly name: string; readonly items: readonly KeyStatsItem[] }[];
  readonly onReset: () => void;
}

/** Speed and accuracy of each key, to see which ones are already automatic. */
export function KeyStats({ title, groups, onReset }: KeyStatsProps) {
  const titleId = useId();
  const texts = t.keyPractice.stats;
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 className={styles.title} id={titleId}>
        {title}
      </h2>
      {groups.map(({ name, items }) => (
        <Fragment key={name}>
          {groups.length > 1 && <h3 className={styles.groupName}>{name}</h3>}
          <ul className={styles.list} aria-label={name}>
            {items.map(({ label, summary: { accuracy, averageMs, level } }) => (
              <li key={label} className={styles.item} data-level={level}>
                <span className={styles.name}>
                  {label}
                  {level === 'automatic' && <span className={styles.check}> ✓</span>}
                </span>
                <span>{averageMs === null ? texts.empty : seconds.format(averageMs / 1000)}</span>
                <span className={styles.accuracy}>
                  {accuracy === null ? texts.empty : percent.format(accuracy)}
                </span>
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
      <p className={styles.legend}>
        {texts.legend} {texts.automatic}
      </p>
      <Button onClick={onReset}>{texts.reset}</Button>
    </section>
  );
}
