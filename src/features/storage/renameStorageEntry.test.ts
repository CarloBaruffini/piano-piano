import { beforeEach, describe, expect, it } from 'vitest';

import { renameStorageEntry } from './renameStorageEntry';

describe('renameStorageEntry', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('moves the saved value to the new key', () => {
    localStorage.setItem('old:records', '{"bestStreak":7}');
    renameStorageEntry('old:records', 'new:records');
    expect(localStorage.getItem('new:records')).toBe('{"bestStreak":7}');
    expect(localStorage.getItem('old:records')).toBeNull();
  });

  it('keeps the value already saved under the new key', () => {
    localStorage.setItem('old:records', 'old');
    localStorage.setItem('new:records', 'new');
    renameStorageEntry('old:records', 'new:records');
    expect(localStorage.getItem('new:records')).toBe('new');
    expect(localStorage.getItem('old:records')).toBeNull();
  });

  it('does nothing when there is no old entry', () => {
    renameStorageEntry('old:records', 'new:records');
    expect(localStorage).toHaveLength(0);
  });
});
