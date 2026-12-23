import { Link } from 'react-router';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import { PATHS, notesPath } from '@/features/navigation';
import { t } from '@/i18n';

import { NOTES } from './content';
import styles from './NotesIndexPage.module.css';
import { NotesMarkdown } from './NotesMarkdown';

/** The index of the notes: every topic with its sections. */
export function NotesIndexPage() {
  return (
    <ExerciseLayout
      title={t.notes.title}
      subtitle={t.notes.subtitle}
      back={{ to: PATHS.home, label: t.notes.backToHome }}
    >
      {NOTES.intro !== '' && <NotesMarkdown>{NOTES.intro}</NotesMarkdown>}
      <nav aria-label={t.notes.index}>
        <ul className={styles.topics}>
          {NOTES.topics.map(({ title, slug, sections }) => (
            <li key={slug} className={styles.topic}>
              <Link className={styles.link} to={notesPath(slug)}>
                {title}
              </Link>
              {sections.length > 0 && (
                <ul className={styles.sections}>
                  {sections.map((section) => (
                    <li key={section.slug}>
                      <Link className={styles.link} to={notesPath(section.slug)}>
                        {section.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </ExerciseLayout>
  );
}
