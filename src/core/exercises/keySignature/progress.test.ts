import { describe, expect, it } from 'vitest';

import type { KeyResult } from './progress';
import {
  FAST_ANSWER_MS,
  MAX_RESPONSE_MS,
  RECENT_RESULTS,
  keyWeight,
  summarizeKey,
  withResult,
} from './progress';

const right = (ms: number): KeyResult => ({ firstTry: true, ms });
const wrong: KeyResult = { firstTry: false, ms: 9000 };

describe('withResult', () => {
  it('keeps the latest results of each signature', () => {
    let progress = withResult({}, 1, right(100));
    for (let i = 0; i < RECENT_RESULTS; i++) progress = withResult(progress, 2, right(i));
    progress = withResult(progress, 2, right(999));
    expect(progress[1]).toEqual([right(100)]);
    expect(progress[2]?.map((result) => result.ms)).toEqual([1, 2, 3, 4, 999]);
  });

  it('caps the time, so a break does not count as slowness', () => {
    expect(withResult({}, 0, right(600_000))[0]).toEqual([right(MAX_RESPONSE_MS)]);
  });
});

describe('summarizeKey', () => {
  it('knows nothing about a signature never answered', () => {
    expect(summarizeKey(undefined, 'major')).toEqual({
      accuracy: null,
      averageMs: null,
      level: 'new',
    });
  });

  it('averages the time of the answers right at the first attempt', () => {
    expect(summarizeKey([right(1000), wrong, right(2000), wrong], 'major')).toEqual({
      accuracy: 0.5,
      averageMs: 1500,
      level: 'learning',
    });
    expect(summarizeKey([wrong], 'major')).toMatchObject({ accuracy: 0, averageMs: null });
  });

  it('calls a signature automatic after three right and fast answers', () => {
    const fast = right(FAST_ANSWER_MS);
    expect(summarizeKey([fast, fast], 'major').level).toBe('learning');
    expect(summarizeKey([fast, fast, fast], 'major').level).toBe('automatic');
    expect(summarizeKey([fast, fast, fast, wrong], 'major').level).toBe('learning');
    expect(summarizeKey([fast, fast, right(5000)], 'major').level).toBe('learning');
  });

  it('allows twice the time when two keys are asked', () => {
    const results = [right(5000), right(5000), right(5000)];
    expect(summarizeKey(results, 'minor').level).toBe('learning');
    expect(summarizeKey(results, 'relative').level).toBe('automatic');
  });
});

describe('keyWeight', () => {
  it('ranks missed signatures over new ones, slow ones and automatic ones', () => {
    const missed = keyWeight([wrong, wrong, right(1000)], 'major');
    const unseen = keyWeight(undefined, 'major');
    const slow = keyWeight([right(6000)], 'major');
    const automatic = keyWeight([right(1000), right(1000), right(1000)], 'major');
    expect(automatic).toBe(1);
    expect(slow).toBe(2);
    expect(unseen).toBeGreaterThan(slow);
    expect(missed).toBeGreaterThan(unseen);
  });
});
