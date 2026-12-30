import { describe, expect, it } from 'vitest';

import { getNextModalFocusIndex } from './useModalFocusTrap';

describe('modal focus wrapping', () => {
  it('wraps forward and backward at the dialog boundaries', () => {
    expect(getNextModalFocusIndex(2, 3, false)).toBe(0);
    expect(getNextModalFocusIndex(0, 3, true)).toBe(2);
  });

  it('enters the dialog from the correct edge', () => {
    expect(getNextModalFocusIndex(-1, 3, false)).toBe(0);
    expect(getNextModalFocusIndex(-1, 3, true)).toBe(2);
    expect(getNextModalFocusIndex(-1, 0, false)).toBe(-1);
  });
});
