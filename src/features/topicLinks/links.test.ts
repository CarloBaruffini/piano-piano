import { describe, expect, it } from 'vitest';

import { allHeadings, parseNotes, slugify } from '@/core/notes';

import markdown from '/content/appunti/appunti.md?raw';

import { TOPICS_BY_EXERCISE, exercisesAbout } from './links';

const headings = allHeadings(parseNotes(markdown));

describe('links between exercises and notes', () => {
  // When this fails after updating the notes, a heading was renamed or removed:
  // change its title in links.ts, not in the notes.
  it.each(
    Object.entries(TOPICS_BY_EXERCISE).flatMap(([exercise, titles]) =>
      titles.map((title) => ({ exercise, title })),
    ),
  )('$exercise: "$title" is a heading of the notes, only once', ({ title }) => {
    // The address is computed from the title alone, so it must be the one in the notes.
    const matches = headings.filter((heading) => heading.title === title);
    expect(matches.map(({ slug }) => slug)).toEqual([slugify(title)]);
  });

  it('finds the exercises about a topic', () => {
    expect(exercisesAbout('Tonalità e armatura di chiave')).toEqual([
      'noteReading',
      'keySignature',
      'signatureWriting',
    ]);
    expect(exercisesAbout('Agogica')).toEqual([]);
  });
});
