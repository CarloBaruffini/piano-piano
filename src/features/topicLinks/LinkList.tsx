import { Link } from 'react-router';

import styles from './LinkList.module.css';

export interface LinkListProps {
  readonly title: string;
  readonly links: readonly { readonly to: string; readonly label: string }[];
}

/** A titled row of links to other screens. */
export function LinkList({ title, links }: LinkListProps) {
  return (
    <nav className={styles.nav} aria-label={title}>
      <p className={styles.title}>{title}</p>
      <ul className={styles.list}>
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link className={styles.link} to={to}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
