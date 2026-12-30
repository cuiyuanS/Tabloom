import { describe, expect, it } from 'vitest';

import enCatalogJson from './catalogs/en.json';
import {
  createMessages,
  interpolate,
  mergeCatalog,
  type MessageCatalog,
} from './catalog';
import { ensureMessages, getMessages } from './index';

const enCatalog = enCatalogJson as MessageCatalog;

describe('catalog interpolation', () => {
  it('interpolates every named placeholder', () => {
    expect(
      interpolate('Close {count} tabs in {title}', {
        count: 3,
        title: 'Docs',
      }),
    ).toBe('Close 3 tabs in Docs');
  });

  it('rejects missing placeholder values', () => {
    expect(() =>
      interpolate('Close {count} tabs in {title}', { count: 3 }),
    ).toThrowError('Missing interpolation value: title');
  });
});

describe('catalog merging', () => {
  it('deeply falls back to English without mutating either input', () => {
    const english = {
      languageControl: 'Language',
      popup: {
        ready: 'Extension is ready',
        clipboard: { today: 'Today' },
      },
    };
    const translated = {
      languageControl: '语言',
      popup: { clipboard: { today: '今天' } },
    };
    const englishSnapshot = structuredClone(english);
    const translatedSnapshot = structuredClone(translated);

    const merged = mergeCatalog(english, translated);

    expect(merged).toEqual({
      languageControl: '语言',
      popup: {
        ready: 'Extension is ready',
        clipboard: { today: '今天' },
      },
    });
    expect(merged).not.toBe(english);
    expect(merged.popup).not.toBe(english.popup);
    expect(merged.popup.clipboard).not.toBe(english.popup.clipboard);
    expect(english).toEqual(englishSnapshot);
    expect(translated).toEqual(translatedSnapshot);
  });
});

describe('catalog adapter', () => {
  it('adapts representative templates to the public Messages API', () => {
    const messages = createMessages(enCatalog);

    expect(messages.popup.grouped(2, 3)).toBe(
      'Organized 2 tabs into 3 groups.',
    );
    expect(messages.newTab.closeTab('Docs')).toBe('Close Docs');
    expect(messages.popup.clipboard.recordCount(2)).toBe('2 items');
    expect(messages.newTab.clipboard.count(2)).toBe('2 items');
    expect(messages.options.removeDomain('example.com')).toBe(
      'Remove example.com',
    );
    expect(messages.options.removeRule('example.com')).toBe(
      'Remove rule for example.com',
    );
    expect(messages.options.ruleCount(2)).toBe('2 rules');
  });

  it('adapts every function-valued path with its named parameters', () => {
    const messages = createMessages(enCatalog);
    const title = 'SENTINEL_TITLE';
    const domain = 'SENTINEL_DOMAIN';
    const count = 47;
    const tabs = 47;
    const groups = 53;

    const calls: Array<[string, string, Array<string | number>]> = [
      ['popup.grouped', messages.popup.grouped(tabs, groups), [tabs, groups]],
      [
        'popup.clipboard.clipboardCount',
        messages.popup.clipboard.clipboardCount(count),
        [count],
      ],
      [
        'popup.clipboard.recordCount',
        messages.popup.clipboard.recordCount(count),
        [count],
      ],
      [
        'popup.clipboard.deleteRecord',
        messages.popup.clipboard.deleteRecord(title),
        [title],
      ],
      [
        'popup.clipboard.openRecord',
        messages.popup.clipboard.openRecord(title),
        [title],
      ],
      [
        'popup.clipboard.copyRecord',
        messages.popup.clipboard.copyRecord(title),
        [title],
      ],
      [
        'popup.clipboard.copyWithSource',
        messages.popup.clipboard.copyWithSource(title),
        [title],
      ],
      [
        'popup.clipboard.pinRecord',
        messages.popup.clipboard.pinRecord(title),
        [title],
      ],
      [
        'popup.clipboard.unpinRecord',
        messages.popup.clipboard.unpinRecord(title),
        [title],
      ],
      [
        'popup.clipboard.editNote',
        messages.popup.clipboard.editNote(title),
        [title],
      ],
      [
        'popup.clipboard.addNote',
        messages.popup.clipboard.addNote(title),
        [title],
      ],
      ['newTab.closeExtraTabs', messages.newTab.closeExtraTabs(count), [count]],
      ['newTab.tabsClosed', messages.newTab.tabsClosed(count), [count]],
      [
        'newTab.groupDuplicatesClosed',
        messages.newTab.groupDuplicatesClosed(title),
        [title],
      ],
      ['newTab.duplicateBadge', messages.newTab.duplicateBadge(count), [count]],
      [
        'newTab.removeGroupDuplicates',
        messages.newTab.removeGroupDuplicates(title),
        [title],
      ],
      [
        'newTab.closeAllGroupTabs',
        messages.newTab.closeAllGroupTabs(title),
        [title],
      ],
      [
        'newTab.saveTabForLater',
        messages.newTab.saveTabForLater(title),
        [title],
      ],
      ['newTab.closeTab', messages.newTab.closeTab(title), [title]],
      ['newTab.showMore', messages.newTab.showMore(count), [count]],
      ['newTab.markComplete', messages.newTab.markComplete(title), [title]],
      ['newTab.restoreAndOpen', messages.newTab.restoreAndOpen(title), [title]],
      ['newTab.openInNewTab', messages.newTab.openInNewTab(title), [title]],
      [
        'newTab.deleteSavedItem',
        messages.newTab.deleteSavedItem(title),
        [title],
      ],
      [
        'newTab.selectedSavedCount',
        messages.newTab.selectedSavedCount(count),
        [count],
      ],
      [
        'newTab.selectSavedItem',
        messages.newTab.selectSavedItem(title),
        [title],
      ],
      [
        'newTab.confirmDeleteSelected',
        messages.newTab.confirmDeleteSelected(count),
        [count],
      ],
      [
        'newTab.savedBulkArchived',
        messages.newTab.savedBulkArchived(count),
        [count],
      ],
      [
        'newTab.savedBulkRestored',
        messages.newTab.savedBulkRestored(count),
        [count],
      ],
      [
        'newTab.savedBulkDeleted',
        messages.newTab.savedBulkDeleted(count),
        [count],
      ],
      [
        'newTab.removeQuickLink',
        messages.newTab.removeQuickLink(title),
        [title],
      ],
      [
        'newTab.editQuickLink',
        messages.newTab.editQuickLink(title),
        [title],
      ],
      [
        'newTab.moveQuickLinkUp',
        messages.newTab.moveQuickLinkUp(title),
        [title],
      ],
      [
        'newTab.moveQuickLinkDown',
        messages.newTab.moveQuickLinkDown(title),
        [title],
      ],
      [
        'newTab.clipboard.count',
        messages.newTab.clipboard.count(count),
        [count],
      ],
      [
        'newTab.clipboard.openRecord',
        messages.newTab.clipboard.openRecord(title),
        [title],
      ],
      [
        'newTab.clipboard.deleteRecord',
        messages.newTab.clipboard.deleteRecord(title),
        [title],
      ],
      [
        'newTab.clipboard.copyRecord',
        messages.newTab.clipboard.copyRecord(title),
        [title],
      ],
      [
        'newTab.clipboard.copyWithSource',
        messages.newTab.clipboard.copyWithSource(title),
        [title],
      ],
      [
        'newTab.clipboard.pinRecord',
        messages.newTab.clipboard.pinRecord(title),
        [title],
      ],
      [
        'newTab.clipboard.unpinRecord',
        messages.newTab.clipboard.unpinRecord(title),
        [title],
      ],
      [
        'newTab.clipboard.editNote',
        messages.newTab.clipboard.editNote(title),
        [title],
      ],
      [
        'newTab.clipboard.addNote',
        messages.newTab.clipboard.addNote(title),
        [title],
      ],
      ['options.removeDomain', messages.options.removeDomain(domain), [domain]],
      ['options.removeRule', messages.options.removeRule(domain), [domain]],
      ['options.ruleCount', messages.options.ruleCount(count), [count]],
    ];

    expect(calls).toHaveLength(46);
    for (const [path, output, expectedValues] of calls) {
      for (const expectedValue of expectedValues) {
        expect(output, path).toContain(String(expectedValue));
      }
    }
  });
});

describe('catalog lookup', () => {
  it('preserves reviewed English and Chinese product copy', async () => {
    await ensureMessages('zh-CN');
    const english = getMessages('en');
    const chinese = getMessages('zh-CN');

    expect(english.popup.appName).toBe('Tabloom');
    expect(english.newTab.appName).toBe('Tabloom');
    expect(english.popup.clipboard.enabledLabel).toBe('Selection Clipboard');
    expect(chinese.popup.appName).toBe('页序');
    expect(chinese.newTab.appName).toBe('页序');
    expect(chinese.popup.clipboard.enabledLabel).toBe('划词剪切板');
    expect(chinese.options.ruleCount(2)).toBe('2 条规则');
  });

  it('deeply freezes cached messages so callers cannot corrupt later lookups', () => {
    const messages = getMessages('en');

    expect(Object.isFrozen(messages)).toBe(true);
    expect(Object.isFrozen(messages.popup)).toBe(true);
    expect(Object.isFrozen(messages.popup.clipboard)).toBe(true);
    expect(Object.isFrozen(messages.newTab.clipboard)).toBe(true);
    expect(Object.isFrozen(messages.options)).toBe(true);
    expect(() => {
      messages.popup.clipboard.today = 'Corrupted';
    }).toThrow(TypeError);
    expect(getMessages('en').popup.clipboard.today).toBe('Today');
  });
});
