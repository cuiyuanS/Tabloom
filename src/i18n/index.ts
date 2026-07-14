export type AppLanguage = 'en' | 'zh-CN';

export interface PopupMessages {
  appName: string;
  currentWindow: string;
  ready: string;
  windowStats: string;
  tabs: string;
  groups: string;
  noTabs: string;
  openPage: string;
  groupingTabs: string;
  organizing: string;
  groupTabs: string;
  preferences: string;
  rememberColors: string;
  rememberColorsDescription: string;
  collapseGroups: string;
  collapseGroupsDescription: string;
  autoGroupNewTabs: string;
  autoGroupDescription: string;
  readWindowError: string;
  loadError: string;
  saveSettingError: string;
  groupError: string;
  grouped: (tabs: number, groups: number) => string;
  noMatchingTabs: string;
}

export interface NewTabMessages {
  appName: string;
  searchOpenTabs: string;
  clearSearch: string;
  refreshDashboard: string;
  browserOverview: string;
  openTabs: string;
  domains: string;
  windows: string;
  duplicates: string;
  saved: string;
  removeDuplicates: string;
  exactDuplicatesClosed: string;
  closeExtraTabs: (count: number) => string;
  extraTabsClosed: string;
  acrossWindows: string;
  liveWorkspace: string;
  openTabsByDomain: string;
  loadingOpenTabs: string;
  noMatchingTabs: string;
  noWebTabs: string;
  tryAnotherSearch: string;
  nextPageHint: string;
  tabFocused: string;
  tabClosed: string;
  savedForLater: string;
  tabsClosed: (count: number) => string;
  groupDuplicatesClosed: (title: string) => string;
  movedToArchive: string;
  restoredAndOpened: string;
  openedInNewTab: string;
  savedItemDeleted: string;
  working: string;
  duplicateBadge: (count: number) => string;
  removeGroupDuplicates: (title: string) => string;
  closeAllGroupTabs: (title: string) => string;
  saveTabForLater: (title: string) => string;
  closeTab: (title: string) => string;
  showLess: string;
  showMore: (count: number) => string;
  readingQueue: string;
  savedForLaterTitle: string;
  savedTabStatus: string;
  queue: string;
  archive: string;
  searchQueue: string;
  searchArchive: string;
  noResults: string;
  queueClear: string;
  archiveEmpty: string;
  savedSyncHint: string;
  markComplete: (title: string) => string;
  restoreAndOpen: (title: string) => string;
  openInNewTab: (title: string) => string;
  deleteSavedItem: (title: string) => string;
  loadError: string;
  actionError: string;
  launchpads: string;
  launchpadsDescription: string;
  localFiles: string;
  supportAuthor: string;
  donationTitle: string;
  donationDescription: string;
  wechatPay: string;
  alipay: string;
  scanToSupport: string;
  donationThanks: string;
  donationQrMissing: string;
  closeDonation: string;
}

export interface Messages {
  languageControl: string;
  popup: PopupMessages;
  newTab: NewTabMessages;
}

const EN_MESSAGES: Messages = {
  languageControl: 'Language',
  popup: {
    appName: 'Tabloom',
    currentWindow: 'Current window',
    ready: 'Extension is ready',
    windowStats: 'Current window statistics',
    tabs: 'Tabs',
    groups: 'Groups',
    noTabs: 'No tabs to organize',
    openPage: 'Open a page and try again.',
    groupingTabs: 'Grouping tabs',
    organizing: 'Organizing...',
    groupTabs: 'Group Tabs',
    preferences: 'Preferences',
    rememberColors: 'Remember Colors',
    rememberColorsDescription: 'Keep site colors consistent',
    collapseGroups: 'Collapse Groups',
    collapseGroupsDescription: 'Fold groups after organizing',
    autoGroupNewTabs: 'Auto Group New Tabs',
    autoGroupDescription: 'Reserved for the next release',
    readWindowError: 'Unable to read this window.',
    loadError: 'Unable to load the extension.',
    saveSettingError: 'Unable to save this setting.',
    groupError: 'Unable to group these tabs.',
    grouped: (tabs, groups) => `Organized ${tabs} tabs into ${groups} groups.`,
    noMatchingTabs: 'No matching tabs to group.',
  },
  newTab: {
    appName: 'Tabloom',
    searchOpenTabs: 'Search open tabs',
    clearSearch: 'Clear search',
    refreshDashboard: 'Refresh dashboard',
    browserOverview: 'Browser overview',
    openTabs: 'Open tabs',
    domains: 'Domains',
    windows: 'Windows',
    duplicates: 'Duplicates',
    saved: 'Saved',
    removeDuplicates: 'Remove duplicates',
    exactDuplicatesClosed: 'Exact duplicates closed',
    closeExtraTabs: (count) =>
      `Close ${count} extra new ${count === 1 ? 'tab' : 'tabs'}`,
    extraTabsClosed: 'Extra dashboard tabs closed',
    acrossWindows: 'Across every Chrome window',
    liveWorkspace: 'Live workspace',
    openTabsByDomain: 'Open tabs by domain',
    loadingOpenTabs: 'Loading open tabs',
    noMatchingTabs: 'No matching tabs',
    noWebTabs: 'No web tabs open',
    tryAnotherSearch: 'Try another title or domain.',
    nextPageHint: 'Your next page will appear here.',
    tabFocused: 'Tab focused',
    tabClosed: 'Tab closed',
    savedForLater: 'Saved for later',
    tabsClosed: (count) => `${count} tabs closed`,
    groupDuplicatesClosed: (title) => `${title} duplicates closed`,
    movedToArchive: 'Moved to archive',
    restoredAndOpened: 'Restored and opened',
    openedInNewTab: 'Opened in a new tab',
    savedItemDeleted: 'Saved item deleted',
    working: 'Working',
    duplicateBadge: (count) => `+${count} dupe`,
    removeGroupDuplicates: (title) => `Remove exact duplicates in ${title}`,
    closeAllGroupTabs: (title) => `Close all ${title} tabs`,
    saveTabForLater: (title) => `Save ${title} for later`,
    closeTab: (title) => `Close ${title}`,
    showLess: 'Show less',
    showMore: (count) => `Show ${count} more`,
    readingQueue: 'Reading queue',
    savedForLaterTitle: 'Saved for later',
    savedTabStatus: 'Saved tab status',
    queue: 'Queue',
    archive: 'Archive',
    searchQueue: 'Search queue',
    searchArchive: 'Search archive',
    noResults: 'No results',
    queueClear: 'Queue is clear',
    archiveEmpty: 'Archive is empty',
    savedSyncHint: 'Saved pages stay synced with Chrome.',
    markComplete: (title) => `Mark ${title} complete`,
    restoreAndOpen: (title) => `Restore ${title}`,
    openInNewTab: (title) => `Open ${title}`,
    deleteSavedItem: (title) => `Delete ${title}`,
    loadError: 'Unable to load the tab dashboard.',
    actionError: 'The browser action could not be completed.',
    launchpads: 'Launchpads',
    launchpadsDescription: 'Home and inbox pages',
    localFiles: 'Local files',
    supportAuthor: 'Buy the author a cappuccino',
    donationTitle: 'Buy the author a cappuccino',
    donationDescription: 'A small tip keeps this project polished and growing.',
    wechatPay: 'WeChat Pay',
    alipay: 'Alipay',
    scanToSupport: 'Scan with your phone to support the author',
    donationThanks: 'Thank you for supporting independent software.',
    donationQrMissing: 'The payment QR code has not been configured yet.',
    closeDonation: 'Close support panel',
  },
};

const ZH_MESSAGES: Messages = {
  languageControl: '语言',
  popup: {
    appName: '页序',
    currentWindow: '当前窗口',
    ready: '扩展已就绪',
    windowStats: '当前窗口统计',
    tabs: '标签页',
    groups: '分组',
    noTabs: '没有可整理的标签页',
    openPage: '请先打开网页后重试。',
    groupingTabs: '正在整理标签页',
    organizing: '整理中...',
    groupTabs: '整理标签页',
    preferences: '偏好设置',
    rememberColors: '记住颜色',
    rememberColorsDescription: '同一网站始终使用相同颜色',
    collapseGroups: '折叠分组',
    collapseGroupsDescription: '整理完成后自动折叠',
    autoGroupNewTabs: '自动整理新标签页',
    autoGroupDescription: '将在下一版本提供',
    readWindowError: '无法读取当前窗口。',
    loadError: '无法加载扩展。',
    saveSettingError: '无法保存此设置。',
    groupError: '无法整理这些标签页。',
    grouped: (tabs, groups) => `已将 ${tabs} 个标签页整理为 ${groups} 个分组。`,
    noMatchingTabs: '没有可分组的标签页。',
  },
  newTab: {
    appName: '页序',
    searchOpenTabs: '搜索打开的标签页',
    clearSearch: '清除搜索',
    refreshDashboard: '刷新面板',
    browserOverview: '浏览器概览',
    openTabs: '打开的标签页',
    domains: '网站',
    windows: '窗口',
    duplicates: '重复项',
    saved: '稍后阅读',
    removeDuplicates: '清理重复项',
    exactDuplicatesClosed: '已清理完全重复的标签页',
    closeExtraTabs: (count) => `关闭 ${count} 个多余的新标签页`,
    extraTabsClosed: '已关闭多余的面板标签页',
    acrossWindows: '统计所有 Chrome 窗口',
    liveWorkspace: '实时工作区',
    openTabsByDomain: '按网站查看标签页',
    loadingOpenTabs: '正在加载标签页',
    noMatchingTabs: '没有匹配的标签页',
    noWebTabs: '当前没有网页标签页',
    tryAnotherSearch: '请尝试其他标题或网站。',
    nextPageHint: '新打开的网页会显示在这里。',
    tabFocused: '已切换到标签页',
    tabClosed: '已关闭标签页',
    savedForLater: '已保存到稍后阅读',
    tabsClosed: (count) => `已关闭 ${count} 个标签页`,
    groupDuplicatesClosed: (title) => `已清理 ${title} 中的重复项`,
    movedToArchive: '已移至归档',
    restoredAndOpened: '已恢复并打开',
    openedInNewTab: '已在新标签页中打开',
    savedItemDeleted: '已删除稍后阅读项目',
    working: '处理中',
    duplicateBadge: (count) => `重复 ${count}`,
    removeGroupDuplicates: (title) => `清理 ${title} 中完全重复的标签页`,
    closeAllGroupTabs: (title) => `关闭 ${title} 的全部标签页`,
    saveTabForLater: (title) => `将 ${title} 保存到稍后阅读`,
    closeTab: (title) => `关闭 ${title}`,
    showLess: '收起',
    showMore: (count) => `再显示 ${count} 个`,
    readingQueue: '阅读队列',
    savedForLaterTitle: '稍后阅读',
    savedTabStatus: '稍后阅读状态',
    queue: '待处理',
    archive: '归档',
    searchQueue: '搜索待处理项目',
    searchArchive: '搜索归档',
    noResults: '没有搜索结果',
    queueClear: '待处理列表为空',
    archiveEmpty: '归档为空',
    savedSyncHint: '稍后阅读内容会通过 Chrome 同步。',
    markComplete: (title) => `将 ${title} 标记为完成`,
    restoreAndOpen: (title) => `恢复并打开 ${title}`,
    openInNewTab: (title) => `打开 ${title}`,
    deleteSavedItem: (title) => `删除 ${title}`,
    loadError: '无法加载标签页面板。',
    actionError: '浏览器操作未能完成。',
    launchpads: '常用入口',
    launchpadsDescription: '首页与收件箱',
    localFiles: '本地文件',
    supportAuthor: '给作者点一杯卡布奇诺',
    donationTitle: '给作者点一杯卡布奇诺',
    donationDescription: '你的一点心意，会让这个小工具持续变得更好。',
    wechatPay: '微信支付',
    alipay: '支付宝',
    scanToSupport: '请使用手机扫码打赏',
    donationThanks: '感谢你支持独立软件创作。',
    donationQrMissing: '作者尚未配置收款二维码。',
    closeDonation: '关闭打赏面板',
  },
};

export const MESSAGES: Readonly<Record<AppLanguage, Messages>> = {
  en: EN_MESSAGES,
  'zh-CN': ZH_MESSAGES,
};

/** Resolves browser or stored locale strings to a supported language. */
export function resolveLanguage(value: string | undefined): AppLanguage {
  return value?.toLowerCase().startsWith('zh') === true ? 'zh-CN' : 'en';
}

/** Returns a localized title for special and Chinese-language domain groups. */
export function getLocalizedGroupTitle(
  key: string,
  fallback: string,
  language: AppLanguage,
): string {
  if (key === '__launchpads__') return MESSAGES[language].newTab.launchpads;
  if (key === 'local-files') return MESSAGES[language].newTab.localFiles;
  if (language === 'zh-CN' && key === 'zhihu.com') return '知乎';
  if (language === 'zh-CN' && key === 'weibo.com') return '微博';
  return fallback;
}

/** Returns localized supporting text for special dashboard groups. */
export function getLocalizedGroupDomain(
  key: string,
  fallback: string,
  language: AppLanguage,
): string {
  if (key === '__launchpads__') {
    return MESSAGES[language].newTab.launchpadsDescription;
  }
  if (key === 'local-files') return MESSAGES[language].newTab.localFiles;
  return fallback;
}
