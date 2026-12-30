import { describe, expect, it } from 'vitest';

import {
  buildStatsTrend,
  normalizeDailyStats,
  normalizeStatsHistory,
} from './statsService';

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

  it('normalizes day-keyed history and drops malformed entries', () => {
    const history = normalizeStatsHistory({
      '2026-12-29': { day: '2026-12-29', closed: 2, saved: 1, opened: 0 },
      'bad-key': { closed: 5 },
      '2026-12-28': 'broken',
      '2026-12-30': { closed: -1, saved: 3.8, opened: 0 },
    });
    expect(Object.keys(history)).toEqual(['2026-12-29', '2026-12-30']);
    expect(history['2026-12-30']).toEqual({
      day: '2026-12-30',
      closed: 0,
      saved: 3,
      opened: 0,
    });
  });

  it('keeps only the newest fourteen days of history', () => {
    const raw = Object.fromEntries(
      Array.from({ length: 20 }, (_, index) => {
        const day = `2026-12-${String(index + 1).padStart(2, '0')}`;
        return [day, { closed: index, saved: 0, opened: 0 }];
      }),
    );
    const history = normalizeStatsHistory(raw);
    const keys = Object.keys(history);
    expect(keys).toHaveLength(14);
    expect(keys[0]).toBe('2026-12-07');
    expect(keys.at(-1)).toBe('2026-12-20');
  });

  it('builds a zero-filled seven-day trend ending with today', () => {
    const now = new Date(2026, 11, 30, 12);
    const trend = buildStatsTrend(
      {
        '2026-12-25': { day: '2026-12-25', closed: 4, saved: 2, opened: 1 },
        '2026-12-30': { day: '2026-12-30', closed: 99, saved: 99, opened: 99 },
      },
      { day: '2026-12-30', closed: 3, saved: 1, opened: 2 },
      7,
      now,
    );

    expect(trend.map((day) => day.day)).toEqual([
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
    ]);
    expect(trend[1]).toEqual({
      day: '2026-12-25',
      closed: 4,
      saved: 2,
      opened: 1,
    });
    expect(trend[0]).toEqual({
      day: '2026-12-24',
      closed: 0,
      saved: 0,
      opened: 0,
    });
    expect(trend[6]).toEqual({
      day: '2026-12-30',
      closed: 3,
      saved: 1,
      opened: 2,
    });
  });
});