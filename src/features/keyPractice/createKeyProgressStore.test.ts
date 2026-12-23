import { beforeEach, describe, expect, it } from 'vitest';

import { createKeyProgressStore, sanitizeProgress } from './createKeyProgressStore';

const MODES = ['major', 'minor', 'relative'] as const;
const result = { firstTry: true, ms: 1200 };

describe('sanitizeProgress', () => {
  it('keeps valid results', () => {
    const stored = { major: { '-3': [result], 2: [result, result] }, relative: { 0: [result] } };
    expect(sanitizeProgress(stored, MODES)).toEqual({ ...stored, minor: {} });
  });

  it('drops invalid results, signatures and modes', () => {
    expect(
      sanitizeProgress(
        {
          major: { 9: [result], 1: 'fast', 2: [result, null, { firstTry: 1, ms: 5 }, { ms: 5 }] },
          minor: null,
          dorian: { 1: [result] },
        },
        MODES,
      ),
    ).toEqual({ major: { 2: [result] }, minor: {}, relative: {} });
    expect(sanitizeProgress(undefined, MODES)).toEqual({ major: {}, minor: {}, relative: {} });
  });
});

describe('createKeyProgressStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records results, keeps them for the next visit and resets the chosen modes', () => {
    const store = createKeyProgressStore('test:progress', MODES);
    store.getState().record('major', 2, result, 3000);
    store.getState().record('minor', -1, result, 3000);

    const reopened = createKeyProgressStore('test:progress', MODES);
    expect(reopened.getState().progress).toEqual({
      major: { 2: [result] },
      minor: { '-1': [result] },
      relative: {},
    });

    reopened.getState().reset(['major']);
    expect(reopened.getState().progress).toEqual({
      major: {},
      minor: { '-1': [result] },
      relative: {},
    });
  });
});
