import { describe, expect, it } from 'vitest';

import { signaturesInRange } from './options';

describe('signaturesInRange', () => {
  it('includes sharps, flats and the empty signature', () => {
    expect(signaturesInRange(3)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
    expect(signaturesInRange(7)).toHaveLength(15);
  });
});
