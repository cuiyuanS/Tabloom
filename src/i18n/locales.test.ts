import { describe, expect, it } from 'vitest';

import {
  APP_LOCALES,
  getTextDirection,
  isLanguagePreference,
  resolveLanguage,
  toChromeLocale,
} from './locales';

describe('Chrome locale registry', () => {
  it('contains each official Chrome locale exactly once', () => {
    expect(APP_LOCALES).toHaveLength(55);
    expect(new Set(APP_LOCALES.map((locale) => locale.language)).size).toBe(55);
    expect(new Set(APP_LOCALES.map((locale) => locale.chromeLocale)).size).toBe(
      55,
    );
  });

  it.each([
    ['pt_BR', 'pt-BR'],
    ['ES-419', 'es-419'],
    ['zh-Hant-TW', 'zh-TW'],
    ['zh-Hans-CN', 'zh-CN'],
    ['en-CA', 'en'],
    ['fr-CA', 'fr'],
    ['unsupported', 'en'],
    [undefined, 'en'],
  ])('resolves %s to %s', (value, expected) => {
    expect(resolveLanguage(value)).toBe(expected);
  });

  it('converts application tags to Chrome locale identifiers', () => {
    expect(toChromeLocale('pt-BR')).toBe('pt_BR');
    expect(toChromeLocale('zh-TW')).toBe('zh_TW');
  });

  it('identifies right-to-left locales', () => {
    expect(getTextDirection('ar')).toBe('rtl');
    expect(getTextDirection('fa')).toBe('rtl');
    expect(getTextDirection('he')).toBe('rtl');
    expect(getTextDirection('en')).toBe('ltr');
  });

  it('recognizes stored language preferences', () => {
    expect(isLanguagePreference('system')).toBe(true);
    for (const { language } of APP_LOCALES) {
      expect(isLanguagePreference(language)).toBe(true);
    }
    expect(isLanguagePreference('pt_BR')).toBe(false);
    expect(isLanguagePreference('not-a-language')).toBe(false);
  });
});
