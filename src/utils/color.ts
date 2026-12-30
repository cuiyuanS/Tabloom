import { TAB_GROUP_COLORS } from '../constants';
import type { TabGroupColor } from '../types';
import { stableHash } from './hash';

/** Maps a domain to the same supported Chrome tab-group color on every machine. */
export function getStableGroupColor(domain: string): TabGroupColor {
  return (
    TAB_GROUP_COLORS[
      stableHash(domain.toLowerCase()) % TAB_GROUP_COLORS.length
    ] ?? 'grey'
  );
}
