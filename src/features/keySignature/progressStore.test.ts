import { describe, expect, it } from 'vitest';

import { sanitizeProgress } from './progressStore';

const result = { firstTry: true, ms: 1200 };

describe('sanitizeProgress', () => {
  it('keeps valid results', () => {
    const stored = { major: { '-3': [result], 2: [result, result] }, relative: { 0: [result] } };
    expect(sanitizeProgress(stored)).toEqual({ ...stored, minor: {} });
  });

  it('drops invalid results, signatures and modes', () => {
    expect(
      sanitizeProgress({
        major: { 9: [result], 1: 'fast', 2: [result, null, { firstTry: 1, ms: 5 }, { ms: 5 }] },
        minor: null,
        dorian: { 1: [result] },
      }),
    ).toEqual({ major: { 2: [result] }, minor: {}, relative: {} });
    expect(sanitizeProgress(undefined)).toEqual({ major: {}, minor: {}, relative: {} });
  });
});
