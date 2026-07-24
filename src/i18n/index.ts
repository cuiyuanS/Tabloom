import { APP_LOCALES } from './locales';
import type { AppLanguage } from './locales';

export {
  APP_LOCALES,
  getTextDirection,
  isAppLanguage,
  isLanguagePreference,
  resolveLanguage,
  toChromeLocale,
} from './locales';
export type {
  AppLanguage,
  ChromeLocale,
  LanguagePreference,
  TextDirection,
} from './locales';

export interface ClipboardMessages {
  workspaceTab: string;
  clipboardTab: string;
  clipboardCount: (count: number) => string;
  enabledLabel: string;
  enabledDescription: string;
  disabledDescription: string;
  recentTitle: string;
  viewAll: string;
  historyTitle: string;
  recordCount: (count: number) => string;
  today: string;
  yesterday: string;
  empty: string;
  deleteRecord: (title: string) => string;
  openRecord: (title: string) => string;
  deleted: string;
  restored: string;
  undo: string;
  historyLoadError: string;
  openError: string;
  copied: string;
  copyFailed: string;
  pinnedTitle: string;
  copyRecord: (title: string) => string;
  copyWithSource: (title: string) => string;
  pinRecord: (title: string) => string;
  unpinRecord: (title: string) => string;
  editNote: (title: string) => string;
  addNote: (title: string) => string;
  noteLabel: string;
  notePlaceholder: string;
  saveNote: string;
  cancelNote: string;
  clearNote: string;
  noteSaved: string;
  noteError: string;
  sourceCopied: string;
  exportTitle: string;
  exportMarkdown: string;
  exportJson: string;
  exportSuccess: string;
  exportError: string;
}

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
  collapseGroups: string;
  collapseGroupsDescription: string;
  autoGroupNewTabs: string;
  autoGroupDescription: string;
  autoFreezeTabs: string;
  autoFreezeDescription: string;
  manageRules: string;
  readWindowError: string;
  loadError: string;
  saveSettingError: string;
  groupError: string;
  grouped: (tabs: number, groups: number) => string;
  noMatchingTabs: string;
  clipboard: ClipboardMessages;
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
  quickLaunch: string;
  manageQuickLinks: string;
  quickLinksTitle: string;
  quickLinksDescription: string;
  quickLinkName: string;
  quickLinkUrl: string;
  addQuickLink: string;
  removeQuickLink: (title: string) => string;
  invalidQuickLink: string;
  duplicateQuickLink: string;
  noQuickLinks: string;
  quickLinksSaved: string;
  closeQuickLinks: string;
  openSettings: string;
  clipboard: {
    title: string;
    count: (count: number) => string;
    today: string;
    yesterday: string;
    empty: string;
    loading: string;
    openRecord: (title: string) => string;
    deleteRecord: (title: string) => string;
    deleted: string;
    restored: string;
    undo: string;
    copied: string;
    copyFailed: string;
    pinnedTitle: string;
    copyRecord: (title: string) => string;
    copyWithSource: (title: string) => string;
    pinRecord: (title: string) => string;
    unpinRecord: (title: string) => string;
    editNote: (title: string) => string;
    addNote: (title: string) => string;
    noteLabel: string;
    notePlaceholder: string;
    saveNote: string;
    cancelNote: string;
    clearNote: string;
    noteSaved: string;
    noteError: string;
    sourceCopied: string;
    exportTitle: string;
    exportMarkdown: string;
    exportJson: string;
    exportSuccess: string;
    exportError: string;
    loadError: string;
  };
}

export interface OptionsMessages {
  eyebrow: string;
  title: string;
  description: string;
  loading: string;
  loadError: string;
  saveError: string;
  saved: string;
  unsaved: string;
  appearanceTitle: string;
  appearanceDescription: string;
  themeModeLabel: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  accentLabel: string;
  accentTeal: string;
  accentBlue: string;
  accentCoral: string;
  accentViolet: string;
  clipboardTitle: string;
  clipboardDescription: string;
  behaviorTitle: string;
  behaviorDescription: string;
  collapseGroups: string;
  collapseGroupsDescription: string;
  autoGroupNewTabs: string;
  autoGroupDescription: string;
  autoFreezeTabs: string;
  autoFreezeDescription: string;
  ignoredTitle: string;
  ignoredDescription: string;
  blockedTitle: string;
  blockedDescription: string;
  customTitle: string;
  customDescription: string;
  domainPlaceholder: string;
  groupNamePlaceholder: string;
  addDomain: string;
  addRule: string;
  removeDomain: (domain: string) => string;
  removeRule: (domain: string) => string;
  invalidDomain: string;
  duplicateDomain: string;
  invalidRule: string;
  emptyIgnored: string;
  emptyBlocked: string;
  emptyRules: string;
  saveChanges: string;
  resetChanges: string;
  ruleCount: (count: number) => string;
}

export interface Messages {
  languageControl: string;
  popup: PopupMessages;
  newTab: NewTabMessages;
  options: OptionsMessages;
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
    collapseGroups: 'Collapse Groups',
    collapseGroupsDescription: 'Fold groups after manual organizing',
    autoGroupNewTabs: 'Automatic Grouping',
    autoGroupDescription: 'Organize this window now and keep new tabs grouped',
    autoFreezeTabs: 'Automatic Tab Freezing',
    autoFreezeDescription: 'Release memory after 30 minutes of inactivity',
    manageRules: 'Manage domain rules',
    readWindowError: 'Unable to read this window.',
    loadError: 'Unable to load the extension.',
    saveSettingError: 'Unable to save this setting.',
    groupError: 'Unable to group these tabs.',
    grouped: (tabs, groups) => `Organized ${tabs} tabs into ${groups} groups.`,
    noMatchingTabs: 'No matching tabs to group.',
    clipboard: {
      workspaceTab: 'Workspace',
      clipboardTab: 'Clipboard',
      clipboardCount: (count) => `${count}`,
      enabledLabel: 'Selection Clipboard',
      enabledDescription:
        'Select text on a webpage, choose a color to highlight it, then copy and save it locally.',
      disabledDescription:
        'Enable to show the Clipboard tab and save selections',
      recentTitle: 'Recent copies',
      viewAll: 'View all',
      historyTitle: 'Clipboard history',
      recordCount: (count) => `${count} ${count === 1 ? 'item' : 'items'}`,
      today: 'Today',
      yesterday: 'Yesterday',
      empty: 'Your saved selections will appear here.',
      deleteRecord: (title) => `Delete selection from ${title}`,
      openRecord: (title) => `Open source page ${title}`,
      deleted: 'Selection deleted',
      restored: 'Selection restored',
      undo: 'Undo',
      copied: 'Copied to clipboard',
      copyFailed: 'Unable to copy this selection.',
      pinnedTitle: 'Pinned selections',
      copyRecord: (title) => `Copy selection from ${title}`,
      copyWithSource: (title) => `Copy selection with source from ${title}`,
      pinRecord: (title) => `Pin selection from ${title}`,
      unpinRecord: (title) => `Unpin selection from ${title}`,
      editNote: (title) => `Edit note for selection from ${title}`,
      addNote: (title) => `Add note to selection from ${title}`,
      noteLabel: 'Note',
      notePlaceholder: 'Add a private note (optional)',
      saveNote: 'Save note',
      cancelNote: 'Cancel editing note',
      clearNote: 'Clear note',
      noteSaved: 'Note saved',
      noteError: 'Unable to save this note.',
      sourceCopied: 'Selection and source copied',
      exportTitle: 'Export clipboard',
      exportMarkdown: 'Download Markdown',
      exportJson: 'Download JSON backup',
      exportSuccess: 'Clipboard export downloaded',
      exportError: 'Unable to export clipboard history.',
      historyLoadError: 'Unable to load clipboard history.',
      openError: 'Unable to open the source page.',
    },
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
    quickLaunch: 'Quick launch',
    manageQuickLinks: 'Manage quick links',
    quickLinksTitle: 'Quick links',
    quickLinksDescription: 'Add the search engines and sites you open most.',
    quickLinkName: 'Name',
    quickLinkUrl: 'Website or URL',
    addQuickLink: 'Add quick link',
    removeQuickLink: (title) => `Remove ${title}`,
    invalidQuickLink: 'Enter both a name and a valid HTTP or HTTPS URL.',
    duplicateQuickLink: 'This website is already in Quick launch.',
    noQuickLinks: 'No quick links yet.',
    quickLinksSaved: 'Quick links updated',
    closeQuickLinks: 'Close quick-link manager',
    openSettings: 'Open settings',
    clipboard: {
      title: 'Clipboard',
      count: (count) => `${count} ${count === 1 ? 'item' : 'items'}`,
      today: 'Today',
      yesterday: 'Yesterday',
      empty: 'Your saved selections will appear here.',
      loading: 'Loading clipboard history...',
      openRecord: (title) => `Open source page ${title}`,
      deleteRecord: (title) => `Delete selection from ${title}`,
      deleted: 'Selection deleted',
      restored: 'Selection restored',
      undo: 'Undo',
      copied: 'Copied to clipboard',
      copyFailed: 'Unable to copy this selection.',
      pinnedTitle: 'Pinned selections',
      copyRecord: (title) => `Copy selection from ${title}`,
      copyWithSource: (title) => `Copy selection with source from ${title}`,
      pinRecord: (title) => `Pin selection from ${title}`,
      unpinRecord: (title) => `Unpin selection from ${title}`,
      editNote: (title) => `Edit note for selection from ${title}`,
      addNote: (title) => `Add note to selection from ${title}`,
      noteLabel: 'Note',
      notePlaceholder: 'Add a private note (optional)',
      saveNote: 'Save note',
      cancelNote: 'Cancel editing note',
      clearNote: 'Clear note',
      noteSaved: 'Note saved',
      noteError: 'Unable to save this note.',
      sourceCopied: 'Selection and source copied',
      exportTitle: 'Export clipboard',
      exportMarkdown: 'Download Markdown',
      exportJson: 'Download JSON backup',
      exportSuccess: 'Clipboard export downloaded',
      exportError: 'Unable to export clipboard history.',
      loadError: 'Unable to load clipboard history.',
    },
  },
  options: {
    eyebrow: 'Rules and exceptions',
    title: 'Domain grouping rules',
    description:
      'Control which sites stay untouched and give important domains a clearer group name.',
    loading: 'Loading domain rules',
    loadError: 'Unable to load domain rules.',
    saveError: 'Unable to save these rules.',
    saved: 'All changes saved',
    unsaved: 'Unsaved changes',
    appearanceTitle: 'Appearance',
    appearanceDescription:
      'Follow the browser color scheme or choose a fixed mode and accent.',
    themeModeLabel: 'Color mode',
    themeAuto: 'Browser',
    themeLight: 'Light',
    themeDark: 'Dark',
    accentLabel: 'Accent color',
    accentTeal: 'Teal',
    accentBlue: 'Blue',
    accentCoral: 'Coral',
    accentViolet: 'Violet',
    clipboardTitle: 'Selection Clipboard',
    clipboardDescription:
      'Select webpage text, choose a color to highlight it, and Tabloom will copy and save it locally.',
    behaviorTitle: 'Workspace behavior',
    behaviorDescription: 'Choose how Tabloom organizes and manages your tabs.',
    collapseGroups: 'Collapse Groups',
    collapseGroupsDescription: 'Fold groups after manual organizing',
    autoGroupNewTabs: 'Automatic Grouping',
    autoGroupDescription: 'Organize this window and keep new tabs grouped',
    autoFreezeTabs: 'Automatic Tab Freezing',
    autoFreezeDescription: 'Release memory after 30 minutes of inactivity',
    ignoredTitle: 'Ignored domains',
    ignoredDescription:
      'Utility and local sites that should stay outside automatic grouping.',
    blockedTitle: 'Blocked domains',
    blockedDescription:
      'Sites you explicitly never want Tabloom to place in a group.',
    customTitle: 'Custom group names',
    customDescription:
      'Rename a domain group without changing its registrable-domain boundary.',
    domainPlaceholder: 'docs.example.com or full URL',
    groupNamePlaceholder: 'Group name',
    addDomain: 'Add domain',
    addRule: 'Add rule',
    removeDomain: (domain) => `Remove ${domain}`,
    removeRule: (domain) => `Remove rule for ${domain}`,
    invalidDomain: 'Enter a valid hostname or web URL.',
    duplicateDomain: 'This domain is already in the list.',
    invalidRule: 'Enter both a valid domain and a group name.',
    emptyIgnored: 'No ignored domains.',
    emptyBlocked: 'No blocked domains.',
    emptyRules: 'No custom group names.',
    saveChanges: 'Save changes',
    resetChanges: 'Reset changes',
    ruleCount: (count) => `${count} ${count === 1 ? 'rule' : 'rules'}`,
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
    collapseGroups: '折叠分组',
    collapseGroupsDescription: '手动整理完成后自动折叠',
    autoGroupNewTabs: '自动整理标签页',
    autoGroupDescription: '立即整理当前窗口，并持续整理新标签页',
    autoFreezeTabs: '自动冻结标签页',
    autoFreezeDescription: '标签页闲置 30 分钟后释放内存',
    manageRules: '管理域名规则',
    readWindowError: '无法读取当前窗口。',
    loadError: '无法加载扩展。',
    saveSettingError: '无法保存此设置。',
    groupError: '无法整理这些标签页。',
    grouped: (tabs, groups) => `已将 ${tabs} 个标签页整理为 ${groups} 个分组。`,
    noMatchingTabs: '没有可分组的标签页。',
    clipboard: {
      workspaceTab: '工作区',
      clipboardTab: '剪切板',
      clipboardCount: (count) => `${count}`,
      enabledLabel: '划词剪切板',
      enabledDescription:
        '选中网页文字后选择颜色，页序会高亮、复制并在本地保存划词。',
      disabledDescription: '开启后显示剪切板标签并保存划词',
      recentTitle: '最近复制',
      viewAll: '查看全部',
      historyTitle: '剪切板历史',
      recordCount: (count) => `${count} 条记录`,
      today: '今天',
      yesterday: '昨天',
      empty: '保存过的划词会显示在这里。',
      deleteRecord: (title) => `删除来自 ${title} 的划词`,
      openRecord: (title) => `打开来源网页 ${title}`,
      deleted: '已删除划词',
      restored: '已恢复划词',
      undo: '撤销',
      copied: '已复制到剪切板',
      copyFailed: '复制失败，请重试。',
      pinnedTitle: '置顶划词',
      copyRecord: (title) => `复制来自 ${title} 的划词`,
      copyWithSource: (title) => `复制来自 ${title} 的划词和来源`,
      pinRecord: (title) => `置顶来自 ${title} 的划词`,
      unpinRecord: (title) => `取消置顶来自 ${title} 的划词`,
      editNote: (title) => `编辑来自 ${title} 的划词备注`,
      addNote: (title) => `给来自 ${title} 的划词添加备注`,
      noteLabel: '备注',
      notePlaceholder: '添加私密备注（可选）',
      saveNote: '保存备注',
      cancelNote: '取消编辑备注',
      clearNote: '清除备注',
      noteSaved: '备注已保存',
      noteError: '无法保存备注，请重试。',
      sourceCopied: '划词和来源已复制',
      exportTitle: '导出剪切板',
      exportMarkdown: '下载 Markdown',
      exportJson: '下载 JSON 备份',
      exportSuccess: '剪切板导出已下载',
      exportError: '无法导出剪切板历史。',
      historyLoadError: '无法加载剪切板历史。',
      openError: '无法打开来源网页。',
    },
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
    quickLaunch: '快捷跳转',
    manageQuickLinks: '管理快捷跳转',
    quickLinksTitle: '快捷跳转',
    quickLinksDescription: '添加常用搜索引擎和经常访问的网站。',
    quickLinkName: '名称',
    quickLinkUrl: '网站或网址',
    addQuickLink: '添加快捷跳转',
    removeQuickLink: (title) => `移除 ${title}`,
    invalidQuickLink: '请输入名称以及有效的 HTTP 或 HTTPS 网址。',
    duplicateQuickLink: '该网站已存在于快捷跳转中。',
    noQuickLinks: '暂无快捷跳转。',
    quickLinksSaved: '快捷跳转已更新',
    closeQuickLinks: '关闭快捷跳转管理',
    openSettings: '打开设置',
    clipboard: {
      title: '剪切板',
      count: (count) => `${count} 条记录`,
      today: '今天',
      yesterday: '昨天',
      empty: '保存过的划词会显示在这里。',
      loading: '正在加载剪切板历史...',
      openRecord: (title) => `打开来源网页 ${title}`,
      deleteRecord: (title) => `删除来自 ${title} 的划词`,
      deleted: '已删除划词',
      restored: '已恢复划词',
      undo: '撤销',
      copied: '已复制到剪切板',
      copyFailed: '复制失败，请重试。',
      pinnedTitle: '置顶划词',
      copyRecord: (title) => `复制来自 ${title} 的划词`,
      copyWithSource: (title) => `复制来自 ${title} 的划词和来源`,
      pinRecord: (title) => `置顶来自 ${title} 的划词`,
      unpinRecord: (title) => `取消置顶来自 ${title} 的划词`,
      editNote: (title) => `编辑来自 ${title} 的划词备注`,
      addNote: (title) => `给来自 ${title} 的划词添加备注`,
      noteLabel: '备注',
      notePlaceholder: '添加私密备注（可选）',
      saveNote: '保存备注',
      cancelNote: '取消编辑备注',
      clearNote: '清除备注',
      noteSaved: '备注已保存',
      noteError: '无法保存备注，请重试。',
      sourceCopied: '划词和来源已复制',
      exportTitle: '导出剪切板',
      exportMarkdown: '下载 Markdown',
      exportJson: '下载 JSON 备份',
      exportSuccess: '剪切板导出已下载',
      exportError: '无法导出剪切板历史。',
      loadError: '无法加载剪切板历史。',
    },
  },
  options: {
    eyebrow: '规则与例外',
    title: '域名分组规则',
    description: '控制哪些网站保持原样，并为重要域名设置更清晰的分组名称。',
    loading: '正在加载域名规则',
    loadError: '无法加载域名规则。',
    saveError: '无法保存这些规则。',
    saved: '所有更改已保存',
    unsaved: '有未保存的更改',
    appearanceTitle: '外观',
    appearanceDescription: '跟随浏览器明暗模式，或选择固定模式与强调色。',
    themeModeLabel: '明暗模式',
    themeAuto: '跟随浏览器',
    themeLight: '浅色',
    themeDark: '深色',
    accentLabel: '强调色',
    accentTeal: '青绿',
    accentBlue: '蓝色',
    accentCoral: '珊瑚',
    accentViolet: '紫色',
    clipboardTitle: '划词剪切板',
    clipboardDescription:
      '选中网页文字后选择颜色，页序会高亮、复制并在本地保存划词。',
    behaviorTitle: '工作区行为',
    behaviorDescription: '配置页序如何整理和管理你的标签页。',
    collapseGroups: '折叠分组',
    collapseGroupsDescription: '手动整理完成后自动折叠',
    autoGroupNewTabs: '自动整理标签页',
    autoGroupDescription: '整理当前窗口，并持续整理新标签页',
    autoFreezeTabs: '自动冻结标签页',
    autoFreezeDescription: '标签页闲置 30 分钟后释放内存',
    ignoredTitle: '忽略域名',
    ignoredDescription: '不应参与自动分组的工具站点和本地站点。',
    blockedTitle: '禁止分组域名',
    blockedDescription: '明确不希望页序放入任何分组的网站。',
    customTitle: '自定义分组名称',
    customDescription: '修改域名分组的显示名称，但不跨主域名合并。',
    domainPlaceholder: 'docs.example.com 或完整网址',
    groupNamePlaceholder: '分组名称',
    addDomain: '添加域名',
    addRule: '添加规则',
    removeDomain: (domain) => `移除 ${domain}`,
    removeRule: (domain) => `移除 ${domain} 的规则`,
    invalidDomain: '请输入有效的域名或网页网址。',
    duplicateDomain: '该域名已在列表中。',
    invalidRule: '请输入有效域名和分组名称。',
    emptyIgnored: '暂无忽略域名。',
    emptyBlocked: '暂无禁止分组域名。',
    emptyRules: '暂无自定义分组名称。',
    saveChanges: '保存更改',
    resetChanges: '重置更改',
    ruleCount: (count) => `${count} 条规则`,
  },
};

export const MESSAGES: Readonly<Record<AppLanguage, Messages>> =
  Object.fromEntries(
    APP_LOCALES.map((locale) => [
      locale.language,
      locale.language === 'zh-CN' ? ZH_MESSAGES : EN_MESSAGES,
    ]),
  ) as Record<AppLanguage, Messages>;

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
