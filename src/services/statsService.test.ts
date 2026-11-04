import { describe, expect, it } from 'vitest';

import { normalizeDailyStats } from './statsService';

describe('daily stats normalization', () => {
  it('bounds untrusted counters', () => {
    expect(
      normalizeDailyStats({
        day: '2026-11-04',
        closed: 3.9,
        saved: -4,
        opened: '2',
        extra: true,
      }),
    ).toEqual({ day: '2026-11-04', closed: 3, saved: 0, opened: 0 });
    expect(normalizeDailyStats('broken')).toEqual({
      day: '',
      closed: 0,
      saved: 0,
      opened: 0,
    });
  });
});
