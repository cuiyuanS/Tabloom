import { describe, expect, it } from 'vitest';

import {
  clampPalettePosition,
  isEditableElement,
  normalizeSelectedText,
} from './contentLogic';

describe('selection content logic', () => {
  it('normalizes readable selection whitespace', () => {
    expect(normalizeSelectedText('  First\n\n second\tword  ')).toBe(
      'First second word',
    );
  });

  it('rejects empty and oversized selections', () => {
    expect(normalizeSelectedText(' \n ')).toBeNull();
    expect(normalizeSelectedText('a'.repeat(5001))).toBeNull();
  });

  it('recognizes editable element descriptors', () => {
    expect(isEditableElement('input', false)).toBe(true);
    expect(isEditableElement('TEXTAREA', false)).toBe(true);
    expect(isEditableElement('div', true)).toBe(true);
    expect(isEditableElement('p', false)).toBe(false);
  });

  it('places the palette below a selection when space is available', () => {
    expect(
      clampPalettePosition(
        { left: 100, right: 220, top: 80, bottom: 105 },
        { width: 210, height: 48 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 55, top: 115 });
  });

  it('flips and clamps the palette at viewport edges', () => {
    expect(
      clampPalettePosition(
        { left: 760, right: 795, top: 560, bottom: 590 },
        { width: 210, height: 48 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 582, top: 502 });
  });
});
