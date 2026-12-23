import { describe, expect, it } from 'vitest';

import markdown from '/content/appunti/appunti.md?raw';

import { NOTES, pictureUrl } from './content';

describe('the study notes', () => {
  it('have topics, with text or sections in each one', () => {
    expect(NOTES.topics.length).toBeGreaterThan(0);
    for (const { title, body, sections } of NOTES.topics) {
      expect(body !== '' || sections.length > 0, title).toBe(true);
    }
  });

  it('come with every picture they show', () => {
    const paths = [...markdown.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)].map(([, path]) => path);
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.filter((path) => path === undefined || !pictureUrl(path))).toEqual([]);
  });
});
