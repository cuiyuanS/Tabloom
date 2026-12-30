import { STORAGE_KEYS } from '../constants';
import type { DailyStats } from '../types';

const MAX_STATS_HISTORY_DAYS = 14;
const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Returns a local-time YYYY-MM-DD key for daily statistics. */
export function getStatsDayKey(date = new Date()): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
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

/** Normalizes stored day-keyed counters and keeps only the newest entries. */
export function normalizeStatsHistory(
  value: unknown,
): Record<string, DailyStats> {
  if (!isObject(value)) return {};
  const entries: [string, DailyStats][] = [];
  for (const [day, raw] of Object.entries(value)) {
    if (!DAY_KEY_PATTERN.test(day) || !isObject(raw)) continue;
    const normalized = normalizeDailyStats(raw);
    entries.push([
      day,
      {
        day,
        closed: normalized.closed,
        saved: normalized.saved,
        opened: normalized.opened,
      },
    ]);
  }
  entries.sort((left, right) => left[0].localeCompare(right[0]));
  return Object.fromEntries(entries.slice(-MAX_STATS_HISTORY_DAYS));
}

/** Builds an oldest-to-newest trend ending today, filling missing days with zeros. */
export function buildStatsTrend(
  history: Readonly<Record<string, DailyStats>>,
  todayStats: DailyStats,
  days = 7,
  now = new Date(),
): DailyStats[] {
  const count = Math.max(1, Math.floor(days));
  const todayKey = getStatsDayKey(now);
  const trend: DailyStats[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - offset,
    );
    const day = getStatsDayKey(date);
    const source = day === todayKey ? todayStats : history[day];
    const normalized = normalizeDailyStats(source);
    trend.push({
      day,
      closed: normalized.closed,
      saved: normalized.saved,
      opened: normalized.opened,
    });
  }
  return trend;
}

/**
 * Reads today's counters, rolling over to zero on a new day. Never throws:
 * statistics are cosmetic and must not fail the dashboard or a close action.
 */
export async function getTodayStats(): Promise<DailyStats> {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.dailyStats);
    const stats = normalizeDailyStats(stored[STORAGE_KEYS.dailyStats]);
    const day = getStatsDayKey();
    return stats.day === day ? stats : { day, closed: 0, saved: 0, opened: 0 };
  } catch {
    return { day: getStatsDayKey(), closed: 0, saved: 0, opened: 0 };
  }
}

/** Increments today's counters and records them in the local trend history. */
export async function bumpTodayStats(
  deltas: Partial<Pick<DailyStats, 'closed' | 'saved' | 'opened'>>,
): Promise<DailyStats> {
  try {
    const [storedToday, storedHistory] = await Promise.all([
      chrome.storage.local.get(STORAGE_KEYS.dailyStats),
      chrome.storage.local.get(STORAGE_KEYS.statsHistory),
    ]);
    const day = getStatsDayKey();
    const rawToday = normalizeDailyStats(storedToday[STORAGE_KEYS.dailyStats]);
    const current: DailyStats =
      rawToday.day === day ? rawToday : { day, closed: 0, saved: 0, opened: 0 };
    const next: DailyStats = {
      day,
      closed: current.closed + (deltas.closed ?? 0),
      saved: current.saved + (deltas.saved ?? 0),
      opened: current.opened + (deltas.opened ?? 0),
    };
    const history = normalizeStatsHistory(
      storedHistory[STORAGE_KEYS.statsHistory],
    );
    history[day] = next;
    await chrome.storage.local.set({
      [STORAGE_KEYS.dailyStats]: next,
      [STORAGE_KEYS.statsHistory]: normalizeStatsHistory(history),
    });
    return next;
  } catch {
    return getTodayStats();
  }
}

/** Returns the last `days` daily counters, oldest first, without throwing. */
export async function getStatsTrend(days = 7): Promise<DailyStats[]> {
  const fallbackNow = new Date();
  try {
    const [todayStats, storedHistory] = await Promise.all([
      getTodayStats(),
      chrome.storage.local.get(STORAGE_KEYS.statsHistory),
    ]);
    return buildStatsTrend(
      normalizeStatsHistory(storedHistory[STORAGE_KEYS.statsHistory]),
      todayStats,
      days,
      fallbackNow,
    );
  } catch {
    return buildStatsTrend(
      {},
      { day: getStatsDayKey(fallbackNow), closed: 0, saved: 0, opened: 0 },
      days,
      fallbackNow,
    );
  }
}

export const statsService = {
  bumpTodayStats,
  getTodayStats,
  getStatsTrend,
  normalizeDailyStats,
  normalizeStatsHistory,
  buildStatsTrend,
};