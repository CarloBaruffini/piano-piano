import { describe, expect, it } from 'vitest';

import type { KeyResult } from './progress';
import {
  FAST_ANSWER_MS,
  MAX_SLOWNESS,
  RECENT_RESULTS,
  keyWeight,
  summarizeKey,
  withResult,
} from './progress';

const right = (ms: number): KeyResult => ({ firstTry: true, ms });
const fast = FAST_ANSWER_MS;
const wrong: KeyResult = { firstTry: false, ms: 9000 };

describe('withResult', () => {
  it('keeps the latest results of each signature', () => {
    let progress = withResult({}, 1, right(100), fast);
    for (let i = 0; i < RECENT_RESULTS; i++) progress = withResult(progress, 2, right(i), fast);
    progress = withResult(progress, 2, right(999), fast);
    expect(progress[1]).toEqual([right(100)]);
    expect(progress[2]?.map((result) => result.ms)).toEqual([1, 2, 3, 4, 999]);
  });

  it('caps the time, so a break does not count as slowness', () => {
    expect(withResult({}, 0, right(600_000), fast)[0]).toEqual([right(MAX_SLOWNESS * fast)]);
  });
});

describe('summarizeKey', () => {
  it('knows nothing about a signature never answered', () => {
    expect(summarizeKey(undefined, fast)).toEqual({
      accuracy: null,
      averageMs: null,
      level: 'new',
    });
  });

  it('averages the time of the answers right at the first attempt', () => {
    expect(summarizeKey([right(1000), wrong, right(2000), wrong], fast)).toEqual({
      accuracy: 0.5,
      averageMs: 1500,
      level: 'learning',
    });
    expect(summarizeKey([wrong], fast)).toMatchObject({ accuracy: 0, averageMs: null });
  });

  it('calls a signature automatic after three right and fast answers', () => {
    const quick = right(fast);
    expect(summarizeKey([quick, quick], fast).level).toBe('learning');
    expect(summarizeKey([quick, quick, quick], fast).level).toBe('automatic');
    expect(summarizeKey([quick, quick, quick, wrong], fast).level).toBe('learning');
    expect(summarizeKey([quick, quick, right(5000)], fast).level).toBe('learning');
  });

  it('can ask for more results where answers can be guessed', () => {
    const quick = Array.from({ length: 4 }, () => right(1000));
    expect(summarizeKey(quick, fast, 5).level).toBe('learning');
    expect(summarizeKey([...quick, right(1000)], fast, 5).level).toBe('automatic');
  });

  it('judges speed against the time of the question', () => {
    const results = [right(5000), right(5000), right(5000)];
    expect(summarizeKey(results, fast).level).toBe('learning');
    expect(summarizeKey(results, 2 * fast).level).toBe('automatic');
  });
});

describe('keyWeight', () => {
  it('ranks missed signatures over new ones, slow ones and automatic ones', () => {
    const missed = keyWeight([wrong, wrong, right(1000)], fast);
    const unseen = keyWeight(undefined, fast);
    const slow = keyWeight([right(6000)], fast);
    const automatic = keyWeight([right(1000), right(1000), right(1000)], fast);
    expect(automatic).toBe(1);
    expect(slow).toBe(2);
    expect(unseen).toBeGreaterThan(slow);
    expect(missed).toBeGreaterThan(unseen);
  });
});
