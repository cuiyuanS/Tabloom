import type { Messages } from './index';

export type MessageCatalog<T = Messages> = {
  [Key in keyof T]: T[Key] extends (...args: never[]) => unknown
    ? string
    : T[Key] extends object
      ? MessageCatalog<T[Key]>
      : T[Key];
};

export type PartialCatalog<T> = {
  [Key in keyof T]?: T[Key] extends object ? PartialCatalog<T[Key]> : T[Key];
};

type InterpolationValue = string | number;

/** Replaces named placeholders and rejects templates with missing values. */
export function interpolate(
  template: string,
  values: Readonly<Record<string, InterpolationValue>>,
): string {
  return template.replace(
    /\{([A-Za-z][A-Za-z0-9]*)\}/g,
    (_placeholder, name: string) => {
      if (!Object.prototype.hasOwnProperty.call(values, name)) {
        throw new Error(`Missing interpolation value: ${name}`);
      }
      return String(values[name]);
    },
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/** Deeply overlays a partial translation onto an English fallback catalog. */
export function mergeCatalog<T>(english: T, translated: PartialCatalog<T>): T {
  if (!isPlainObject(english)) {
    return (translated === undefined ? english : translated) as T;
  }

  const translatedObject: Record<string, unknown> = isPlainObject(translated)
    ? translated
    : {};
  return Object.fromEntries(
    Object.entries(english).map(([key, englishValue]) => {
      const hasTranslation = Object.prototype.hasOwnProperty.call(
        translatedObject,
        key,
      );
      const translatedValue = translatedObject[key];

      if (isPlainObject(englishValue)) {
        return [
          key,
          mergeCatalog(
            englishValue,
            isPlainObject(translatedValue) ? translatedValue : {},
          ),
        ];
      }
      return [key, hasTranslation ? translatedValue : englishValue];
    }),
  ) as T;
}

/** Adapts serializable templates to the callable public message API. */
export function createMessages(catalog: MessageCatalog): Messages {
  const popupClipboard = {
    ...catalog.popup.clipboard,
    clipboardCount: (count: number) =>
      interpolate(catalog.popup.clipboard.clipboardCount, { count }),
    recordCount: (count: number) =>
      interpolate(catalog.popup.clipboard.recordCount, { count }),
    deleteRecord: (title: string) =>
      interpolate(catalog.popup.clipboard.deleteRecord, { title }),
    openRecord: (title: string) =>
      interpolate(catalog.popup.clipboard.openRecord, { title }),
    copyRecord: (title: string) =>
      interpolate(catalog.popup.clipboard.copyRecord, { title }),
    copyWithSource: (title: string) =>
      interpolate(catalog.popup.clipboard.copyWithSource, { title }),
    pinRecord: (title: string) =>
      interpolate(catalog.popup.clipboard.pinRecord, { title }),
    unpinRecord: (title: string) =>
      interpolate(catalog.popup.clipboard.unpinRecord, { title }),
    editNote: (title: string) =>
      interpolate(catalog.popup.clipboard.editNote, { title }),
    addNote: (title: string) =>
      interpolate(catalog.popup.clipboard.addNote, { title }),
  };

  const newTabClipboard = {
    ...catalog.newTab.clipboard,
    count: (count: number) =>
      interpolate(catalog.newTab.clipboard.count, { count }),
    openRecord: (title: string) =>
      interpolate(catalog.newTab.clipboard.openRecord, { title }),
    deleteRecord: (title: string) =>
      interpolate(catalog.newTab.clipboard.deleteRecord, { title }),
    copyRecord: (title: string) =>
      interpolate(catalog.newTab.clipboard.copyRecord, { title }),
    copyWithSource: (title: string) =>
      interpolate(catalog.newTab.clipboard.copyWithSource, { title }),
    pinRecord: (title: string) =>
      interpolate(catalog.newTab.clipboard.pinRecord, { title }),
    unpinRecord: (title: string) =>
      interpolate(catalog.newTab.clipboard.unpinRecord, { title }),
    editNote: (title: string) =>
      interpolate(catalog.newTab.clipboard.editNote, { title }),
    addNote: (title: string) =>
      interpolate(catalog.newTab.clipboard.addNote, { title }),
  };

  return {
    ...catalog,
    popup: {
      ...catalog.popup,
      grouped: (tabs: number, groups: number) =>
        interpolate(catalog.popup.grouped, { tabs, groups }),
      freezeDone: (count: number) =>
        interpolate(catalog.popup.freezeDone, { count }),
      clipboard: popupClipboard,
    },
    newTab: {
      ...catalog.newTab,
      closeExtraTabs: (count: number) =>
        interpolate(catalog.newTab.closeExtraTabs, { count }),
      tabsClosed: (count: number) =>
        interpolate(catalog.newTab.tabsClosed, { count }),
      groupDuplicatesClosed: (title: string) =>
        interpolate(catalog.newTab.groupDuplicatesClosed, { title }),
      duplicateBadge: (count: number) =>
        interpolate(catalog.newTab.duplicateBadge, { count }),
      removeGroupDuplicates: (title: string) =>
        interpolate(catalog.newTab.removeGroupDuplicates, { title }),
      closeAllGroupTabs: (title: string) =>
        interpolate(catalog.newTab.closeAllGroupTabs, { title }),
      saveTabForLater: (title: string) =>
        interpolate(catalog.newTab.saveTabForLater, { title }),
      closeTab: (title: string) =>
        interpolate(catalog.newTab.closeTab, { title }),
      showMore: (count: number) =>
        interpolate(catalog.newTab.showMore, { count }),
      markComplete: (title: string) =>
        interpolate(catalog.newTab.markComplete, { title }),
      restoreAndOpen: (title: string) =>
        interpolate(catalog.newTab.restoreAndOpen, { title }),
      openInNewTab: (title: string) =>
        interpolate(catalog.newTab.openInNewTab, { title }),
      deleteSavedItem: (title: string) =>
        interpolate(catalog.newTab.deleteSavedItem, { title }),
      selectedSavedCount: (count: number) =>
        interpolate(catalog.newTab.selectedSavedCount, { count }),
      selectSavedItem: (title: string) =>
        interpolate(catalog.newTab.selectSavedItem, { title }),
      confirmDeleteSelected: (count: number) =>
        interpolate(catalog.newTab.confirmDeleteSelected, { count }),
      savedBulkArchived: (count: number) =>
        interpolate(catalog.newTab.savedBulkArchived, { count }),
      savedBulkRestored: (count: number) =>
        interpolate(catalog.newTab.savedBulkRestored, { count }),
      savedBulkDeleted: (count: number) =>
        interpolate(catalog.newTab.savedBulkDeleted, { count }),
      removeQuickLink: (title: string) =>
        interpolate(catalog.newTab.removeQuickLink, { title }),
      editQuickLink: (title: string) =>
        interpolate(catalog.newTab.editQuickLink, { title }),
      moveQuickLinkUp: (title: string) =>
        interpolate(catalog.newTab.moveQuickLinkUp, { title }),
      moveQuickLinkDown: (title: string) =>
        interpolate(catalog.newTab.moveQuickLinkDown, { title }),
      tabMovedToGroup: (title: string) =>
        interpolate(catalog.newTab.tabMovedToGroup, { title }),
      newGroupCreated: (title: string) =>
        interpolate(catalog.newTab.newGroupCreated, { title }),
      renameGroup: (title: string) =>
        interpolate(catalog.newTab.renameGroup, { title }),
      disbandGroup: (title: string) =>
        interpolate(catalog.newTab.disbandGroup, { title }),
      pinGroup: (title: string) =>
        interpolate(catalog.newTab.pinGroup, { title }),
      unpinGroup: (title: string) =>
        interpolate(catalog.newTab.unpinGroup, { title }),
      windowN: (n: number) => interpolate(catalog.newTab.windowN, { n }),
      exportGroupToBookmarks: (title: string) =>
        interpolate(catalog.newTab.exportGroupToBookmarks, { title }),
      groupExportedToBookmarks: (count: number) =>
        interpolate(catalog.newTab.groupExportedToBookmarks, { count }),
      matchingTabsCount: (count: number) =>
        interpolate(catalog.newTab.matchingTabsCount, { count }),
      savedAgeShort: (days: number) =>
        interpolate(catalog.newTab.savedAgeShort, { days }),
      archiveStaleItems: (count: number) =>
        interpolate(catalog.newTab.archiveStaleItems, { count }),
      staleArchived: (count: number) =>
        interpolate(catalog.newTab.staleArchived, { count }),
      sessionRestored: (count: number) =>
        interpolate(catalog.newTab.sessionRestored, { count }),
      restoreSession: (name: string) =>
        interpolate(catalog.newTab.restoreSession, { name }),
      deleteSession: (name: string) =>
        interpolate(catalog.newTab.deleteSession, { name }),
      ruleSuggested: (count: number) =>
        interpolate(catalog.newTab.ruleSuggested, { count }),
      todayClosed: (count: number) =>
        interpolate(catalog.newTab.todayClosed, { count }),
      todaySaved: (count: number) =>
        interpolate(catalog.newTab.todaySaved, { count }),
      freezeIdleDone: (count: number) =>
        interpolate(catalog.newTab.freezeIdleDone, { count }),
      recentlyClosedRestored: (count: number) =>
        interpolate(catalog.newTab.recentlyClosedRestored, { count }),
      recentlyClosedSaved: (count: number) =>
        interpolate(catalog.newTab.recentlyClosedSaved, { count }),
      bookmarksImported: (count: number) =>
        interpolate(catalog.newTab.bookmarksImported, { count }),
      clipboard: newTabClipboard,
    },
    options: {
      ...catalog.options,
      removeDomain: (domain: string) =>
        interpolate(catalog.options.removeDomain, { domain }),
      removeRule: (domain: string) =>
        interpolate(catalog.options.removeRule, { domain }),
      ruleCount: (count: number) =>
        interpolate(catalog.options.ruleCount, { count }),
      freezeDelayOption: (minutes: number) =>
        interpolate(catalog.options.freezeDelayOption, { minutes }),
    },
  };
}
