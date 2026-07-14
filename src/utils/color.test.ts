import { describe, expect, it } from 'vitest';

import { TAB_GROUP_COLORS } from '../constants';
import { getStableGroupColor } from './color';
import { stableHash } from './hash';

describe('stable group colors', () => {
  it('returns the same hash and color for the same domain', () => {
    expect(stableHash('google.com')).toBe(stableHash('google.com'));
    expect(getStableGroupColor('google.com')).toBe(
      getStableGroupColor('google.com'),
    );
  });

  it('normalizes domain casing', () => {
    expect(getStableGroupColor('GitHub.com')).toBe(
      getStableGroupColor('github.com'),
    );
  });

  it('only returns supported Chrome colors', () => {
    expect(TAB_GROUP_COLORS).toContain(getStableGroupColor('example.com'));
  });
});
