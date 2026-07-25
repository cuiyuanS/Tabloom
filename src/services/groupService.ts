import type {
  BrowserTab,
  Classifier,
  DomainGroup,
  ExtensionSettings,
  GroupingSummary,
  PopupState,
} from '../types';
import { getStableGroupColor } from '../utils/color';
import { normalizeError } from '../utils/error';
import { createTabGroup, getCurrentWindowTabs } from './chromeService';
import { DomainClassifier } from './classifiers';
import {
  getSettings,
  normalizeSettings,
  saveLastSummary,
} from './storageService';

/** Aggregates tabs into deterministic groups using the supplied classifier. */
export async function aggregateTabs(
  tabs: readonly BrowserTab[],
  classifier: Classifier,
): Promise<DomainGroup[]> {
  const classifiedTabs = await Promise.all(
    tabs.map(async (tab) => ({
      tab,
      classification: await classifier.classify(tab),
    })),
  );
  const groups = new Map<string, DomainGroup>();

  for (const { tab, classification } of classifiedTabs) {
    if (classification === null) {
      continue;
    }

    const existing = groups.get(classification.domain);
    if (existing !== undefined) {
      existing.tabs.push(tab.id);
      continue;
    }

    groups.set(classification.domain, {
      domain: classification.domain,
      title: classification.title,
      color: getStableGroupColor(classification.domain),
      tabs: [tab.id],
    });
  }

  return [...groups.values()];
}

/** Builds the default classifier from persisted extension settings. */
export function createDefaultClassifier(
  settings: ExtensionSettings,
): Classifier {
  return new DomainClassifier({
    ignoredDomains: settings.ignoredDomains,
    blockedDomains: settings.blockedDomains,
    customRules: settings.customRules,
  });
}

/** Scans the current window without mutating any existing Chrome tab groups. */
export async function getPopupState(): Promise<PopupState> {
  try {
    const [tabs, settings] = await Promise.all([
      getCurrentWindowTabs(),
      getSettings(),
    ]);
    const groups = await aggregateTabs(tabs, createDefaultClassifier(settings));
    return {
      settings,
      tabCount: tabs.length,
      groupCount: groups.length,
      groupedTabCount: groups.reduce(
        (count, group) => count + group.tabs.length,
        0,
      ),
    };
  } catch (error: unknown) {
    throw normalizeError(error, 'POPUP_STATE_FAILED');
  }
}

/** Returns current-window statistics without changing tab groups. */
export async function getWindowStats(): Promise<GroupingSummary> {
  const { tabCount, groupCount, groupedTabCount } = await getPopupState();
  return { tabCount, groupCount, groupedTabCount };
}

/** Groups all classifiable tabs in the current window and returns operation statistics. */
export async function groupCurrentWindow(
  settingsOverride?: Partial<ExtensionSettings>,
): Promise<GroupingSummary> {
  try {
    const [tabs, storedSettings] = await Promise.all([
      getCurrentWindowTabs(),
      getSettings(),
    ]);
    // Re-normalize after merging the override: callers (message senders) can
    // supply arbitrary partial settings, and an unsanitized value such as a
    // non-array customRules would make the DomainClassifier throw at .find().
    const settings: ExtensionSettings = normalizeSettings({
      ...storedSettings,
      ...settingsOverride,
    });
    const groups = await aggregateTabs(tabs, createDefaultClassifier(settings));

    await Promise.all(
      groups.map(async (group) =>
        createTabGroup(group, settings.collapseGroups),
      ),
    );

    const summary: GroupingSummary = {
      tabCount: tabs.length,
      groupCount: groups.length,
      groupedTabCount: groups.reduce(
        (count, group) => count + group.tabs.length,
        0,
      ),
    };
    await saveLastSummary(summary);
    return summary;
  } catch (error: unknown) {
    throw normalizeError(error, 'GROUPING_FAILED');
  }
}
