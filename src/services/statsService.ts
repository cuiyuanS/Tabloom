import { STORAGE_KEYS } from '../constants';
import type { DailyStats } from '../types';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function todayKey(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Converts untrusted local-storage data into bounded daily counters. */
export function normalizeDailyStats(value: unknown): DailyStats {
  const raw = isObject(value) ? value : {};
  const counter = (input: unknown): number =>
    typeof input === 'number' && Number.isFinite(input) && input > 0
      ? Math.floor(input)
      : 0;
  return {
    day: typeof raw.day === 'string' && raw.day.length <= 10 ? raw.day : '',
    closed: counter(raw.closed),
    saved: counter(raw.saved),
    opened: counter(raw.opened),
  };
}

/**
 * Reads today's counters, rolling over to zero on a new day. Never throws:
 * statistics are cosmetic and must not fail the dashboard or a close action.
 */
export async function getTodayStats(): Promise<DailyStats> {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.dailyStats);
    const stats = normalizeDailyStats(stored[STORAGE_KEYS.dailyStats]);
    const day = todayKey();
    return stats.day === day ? stats : { day, closed: 0, saved: 0, opened: 0 };
  } catch {
    return { day: todayKey(), closed: 0, saved: 0, opened: 0 };
  }
}

/** Increments today's counters by the given deltas; failures are silent. */
export async function bumpTodayStats(
  deltas: Partial<Pick<DailyStats, 'closed' | 'saved' | 'opened'>>,
): Promise<DailyStats> {
  try {
    const current = await getTodayStats();
    const next: DailyStats = {
      day: todayKey(),
      closed: current.closed + (deltas.closed ?? 0),
      saved: current.saved + (deltas.saved ?? 0),
      opened: current.opened + (deltas.opened ?? 0),
    };
    await chrome.storage.local.set({ [STORAGE_KEYS.dailyStats]: next });
    return next;
  } catch {
    return getTodayStats();
  }
}

export const statsService = {
  bumpTodayStats,
  getTodayStats,
  normalizeDailyStats,
};
