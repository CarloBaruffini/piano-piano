import { PATHS } from '@/features/navigation';
import { t } from '@/i18n';

import { LinkList } from './LinkList';
import { exercisesAbout } from './links';

/** The exercises about a heading of the notes, or nothing when there are none. */
export function RelatedExercises({ title }: { readonly title: string }) {
  const exercises = exercisesAbout(title);
  if (exercises.length === 0) return null;
  return (
    <LinkList
      title={t.notes.practise}
      links={exercises.map((exercise) => ({ to: PATHS[exercise], label: t[exercise].title }))}
    />
  );
}
