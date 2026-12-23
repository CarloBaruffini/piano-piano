import { describe, expect, it } from 'vitest';

import { allHeadings, findPlace, parseNotes, slugify } from './outline';

const NOTES = `# Appunti

## Le alterazioni

Alzano o abbassano una nota.

### Alterazione fissa

In armatura.

### Il bequadro

Annulla.

## Agogica

Variazioni di velocità.
`;

describe('slugify', () => {
  it('drops accents, punctuation and capitals', () => {
    expect(slugify('Tonalità e armatura di chiave')).toBe('tonalita-e-armatura-di-chiave');
    expect(slugify('L’unità di tempo, di battuta (U.T.)')).toBe('l-unita-di-tempo-di-battuta-u-t');
  });
});

describe('parseNotes', () => {
  it('nests the sections in their topic and keeps the text of each one', () => {
    const { topics } = parseNotes(NOTES);
    expect(topics).toEqual([
      {
        title: 'Le alterazioni',
        slug: 'le-alterazioni',
        body: 'Alzano o abbassano una nota.',
        sections: [
          { title: 'Alterazione fissa', slug: 'alterazione-fissa', body: 'In armatura.' },
          { title: 'Il bequadro', slug: 'il-bequadro', body: 'Annulla.' },
        ],
      },
      { title: 'Agogica', slug: 'agogica', body: 'Variazioni di velocità.', sections: [] },
    ]);
  });

  it('keeps the text before the first topic', () => {
    expect(parseNotes(NOTES).intro).toBe('');
    expect(parseNotes('# Appunti\n\nPremessa.\n\n## Agogica').intro).toBe('Premessa.');
  });

  it('gives repeated titles different addresses', () => {
    const outline = parseNotes('## Scale\n### Esempi\n## Accordi\n### Esempi');
    expect(allHeadings(outline).map(({ slug }) => slug)).toEqual([
      'scale',
      'esempi',
      'accordi',
      'esempi-2',
    ]);
  });

  it('leaves deeper headings and code in the text', () => {
    const { topics } = parseNotes('## Scale\n#### Nota\n```\n## codice\n```\n## Accordi');
    expect(topics.map(({ title }) => title)).toEqual(['Scale', 'Accordi']);
    expect(topics[0]?.body).toBe('#### Nota\n```\n## codice\n```');
  });

  it('reads Windows line endings and drops the markup of a title', () => {
    const { topics } = parseNotes('## Le **scale**\r\n\r\nTesto.\r\n');
    expect(topics).toEqual([{ title: 'Le scale', slug: 'le-scale', body: 'Testo.', sections: [] }]);
  });
});

describe('findPlace', () => {
  const outline = parseNotes(NOTES);

  it('finds a topic', () => {
    expect(findPlace(outline, 'agogica')).toMatchObject({
      topic: { title: 'Agogica' },
      section: null,
    });
  });

  it('finds a section with its topic', () => {
    expect(findPlace(outline, 'il-bequadro')).toMatchObject({
      topic: { title: 'Le alterazioni' },
      section: { title: 'Il bequadro' },
    });
  });

  it('finds nothing for an unknown address', () => {
    expect(findPlace(outline, 'pedali')).toBeUndefined();
  });
});
