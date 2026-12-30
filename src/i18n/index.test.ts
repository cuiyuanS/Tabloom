import { describe, expect, it } from 'vitest';
import englishManifest from '../../public/_locales/en/messages.json';
import { CATALOG_LOADERS } from './generated/catalogLoaders';
import { APP_LOCALES } from './locales';

import {
  ensureMessages,
  getCachedMessageLanguagesForTest,
  getLocalizedGroupTitle,
  getMessages,
  MESSAGES,
  resetMessageCacheForTest,
  resolveLanguage,
} from './index';

describe('interface localization', () => {
  it('registers a lazy loader for every Chrome locale', () => {
    expect(Object.keys(CATALOG_LOADERS)).toEqual(
      APP_LOCALES.map(({ language }) => language),
    );

    for (const { language } of APP_LOCALES) {
      expect(MESSAGES[language].newTab.closeTab('Docs')).toContain('Docs');
      expect(MESSAGES[language].popup.grouped(2, 1)).toContain('2');
      expect(MESSAGES[language].popup.grouped(2, 1)).toContain('1');
    }
  });

  it('uses the current multilingual manifest description', () => {
    expect(englishManifest.extensionName.message).toBe('Tabloom | Tab Organizer');
    expect(englishManifest.extensionDescription.message).toBe(
      'Organize tabs by website, manage multi-window tabs, remove duplicates, save pages, and capture selected text with highlights.',
    );
    expect(englishManifest.extensionFullDescription.message.length).toBeGreaterThan(500);
  });

  it('instantiates compatibility messages only when a locale is accessed', () => {
    resetMessageCacheForTest();
    expect(getCachedMessageLanguagesForTest()).toEqual([]);

    expect(MESSAGES.en.newTab.appName).toBe('Tabloom');

    expect(getCachedMessageLanguagesForTest()).toEqual(['en']);
    expect(getCachedMessageLanguagesForTest()).not.toContain('fr');
  });

  it('falls back to English until a locale catalog is ensured', async () => {
    resetMessageCacheForTest();
    expect(MESSAGES['zh-CN'].newTab.appName).toBe('Tabloom');

    await ensureMessages('zh-CN');
    expect(MESSAGES['zh-CN'].newTab.appName).toBe('页序');
    expect(getCachedMessageLanguagesForTest()).toContain('zh-CN');
  });

  it('uses the Tabloom and 页序 product names', async () => {
    await ensureMessages('zh-CN');
    expect(MESSAGES.en.newTab.appName).toBe('Tabloom');
    expect(MESSAGES.en.popup.appName).toBe('Tabloom');
    expect(MESSAGES['zh-CN'].newTab.appName).toBe('页序');
    expect(MESSAGES['zh-CN'].popup.appName).toBe('页序');
  });

  it('gets English and Chinese messages through the catalog adapter', async () => {
    await ensureMessages('zh-CN');
    expect(getMessages('en').newTab.appName).toBe('Tabloom');
    expect(getMessages('zh-CN').newTab.appName).toBe('页序');
    expect(getMessages('en').newTab.closeTab('Docs')).toBe('Close Docs');
    expect(getMessages('zh-CN').options.ruleCount(2)).toBe('2 条规则');
  });

  it('maps Chinese locale variants to their supported script locale', () => {
    expect(resolveLanguage('zh-CN')).toBe('zh-CN');
    expect(resolveLanguage('zh-TW')).toBe('zh-TW');
  });

  it('falls back to English for unsupported languages', () => {
    expect(resolveLanguage('eo-EO')).toBe('en');
    expect(resolveLanguage(undefined)).toBe('en');
  });

  it('localizes special and known Chinese domain groups', async () => {
    await ensureMessages('zh-CN');
    expect(
      getLocalizedGroupTitle('__launchpads__', 'Launchpads', 'zh-CN'),
    ).toBe('常用入口');
    expect(getLocalizedGroupTitle('zhihu.com', 'Zhihu', 'zh-CN')).toBe('知乎');
    expect(getLocalizedGroupTitle('github.com', 'GitHub', 'zh-CN')).toBe(
      'GitHub',
    );
  });

  it('provides complete clipboard copy in both languages', async () => {
    await ensureMessages('zh-CN');
    expect(MESSAGES.en.popup.clipboard.enabledLabel).toBe(
      'Selection Clipboard',
    );
    expect(MESSAGES['zh-CN'].popup.clipboard.enabledLabel).toBe('划词剪切板');
    expect(MESSAGES.en.popup.clipboard.today).toBe('Today');
    expect(MESSAGES['zh-CN'].popup.clipboard.today).toBe('今天');
    expect(MESSAGES.en.popup.clipboard.recordCount(2)).toContain('2');
    expect(MESSAGES['zh-CN'].popup.clipboard.recordCount(2)).toContain('2');
    expect(MESSAGES.en.popup.clipboard.workspaceTab).toBe('Workspace');
    expect(MESSAGES.en.popup.clipboard.clipboardTab).toBe('Clipboard');
    expect(MESSAGES['zh-CN'].popup.clipboard.workspaceTab).toBe('工作区');
    expect(MESSAGES['zh-CN'].popup.clipboard.clipboardTab).toBe('剪切板');
    expect(MESSAGES.en.popup.clipboard.disabledDescription).toContain('Enable');
    expect(MESSAGES['zh-CN'].popup.clipboard.disabledDescription).toContain(
      '开启',
    );
    expect(MESSAGES.en.popup.clipboard.copyWithSource('Example')).toContain(
      'source',
    );
    expect(MESSAGES['zh-CN'].newTab.clipboard.copyWithSource('示例')).toContain(
      '来源',
    );
    expect(MESSAGES.en.newTab.clipboard.exportMarkdown).toContain('Markdown');
    expect(MESSAGES['zh-CN'].popup.clipboard.noteLabel).toBe('备注');
  });
});
