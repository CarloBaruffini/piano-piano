import { slugify } from '@/core/notes';
import type { ExerciseId } from '@/features/navigation';
import { notesPath } from '@/features/navigation';
import { t } from '@/i18n';

import { LinkList } from './LinkList';
import { TOPICS_BY_EXERCISE } from './links';
import styles from './RelatedTopics.module.css';

/** The topics of the notes to review for an exercise, at the bottom of its page. */
export function RelatedTopics({ exercise }: { readonly exercise: ExerciseId }) {
  return (
    <div className={styles.footer}>
      <LinkList
        title={t.notes.review}
        links={TOPICS_BY_EXERCISE[exercise].map((title) => ({
          to: notesPath(slugify(title)),
          label: title,
        }))}
      />
    </div>
  );
}
