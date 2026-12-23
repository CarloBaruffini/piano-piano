import { Link, Navigate, useParams } from 'react-router';

import { ExerciseLayout } from '@/components/ExerciseLayout';
import type { NotesTopic } from '@/core/notes';
import { findPlace } from '@/core/notes';
import { PATHS, notesPath } from '@/features/navigation';
import { RelatedExercises } from '@/features/topicLinks';
import { t } from '@/i18n';

import { NOTES } from './content';
import { NotesMarkdown } from './NotesMarkdown';
import styles from './NotesTopicPage.module.css';
import { useScrollToSection } from './useScrollToSection';

/** A topic of the notes, scrolled to one of its sections when the address is the section's. */
export function NotesTopicPage() {
  const { slug = '' } = useParams();
  const place = findPlace(NOTES, slug);
  useScrollToSection(place?.section?.slug ?? null);

  // The address comes from a title: an old link may point to one that has changed.
  if (!place) return <Navigate to={PATHS.notes} replace />;

  const { topic } = place;
  const position = NOTES.topics.indexOf(topic);
  return (
    <ExerciseLayout title={topic.title} back={{ to: PATHS.notes, label: t.notes.title }}>
      <article className={styles.article}>
        <NotesMarkdown>{topic.body}</NotesMarkdown>
        <RelatedExercises title={topic.title} />
        {topic.sections.map(({ title, slug: sectionSlug, body }) => (
          <section key={sectionSlug} aria-labelledby={sectionSlug}>
            <h2 className={styles.heading} id={sectionSlug}>
              {title}
            </h2>
            <NotesMarkdown>{body}</NotesMarkdown>
            <RelatedExercises title={title} />
          </section>
        ))}
      </article>
      <nav className={styles.pager} aria-label={t.notes.pager}>
        <PagerLink topic={NOTES.topics[position - 1]} label={t.notes.previous} />
        <PagerLink topic={NOTES.topics[position + 1]} label={t.notes.next} />
      </nav>
    </ExerciseLayout>
  );
}

interface PagerLinkProps {
  readonly topic: NotesTopic | undefined;
  readonly label: string;
}

function PagerLink({ topic, label }: PagerLinkProps) {
  // The empty cell keeps the other link on its side.
  if (!topic) return <span />;
  return (
    <Link className={styles.pagerLink} to={notesPath(topic.slug)}>
      <span className={styles.pagerLabel}>{label}</span> {topic.title}
    </Link>
  );
}
