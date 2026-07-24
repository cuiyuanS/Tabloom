import { describe, expect, it } from 'vitest';

import {
  APP_LOCALES,
  getTextDirection,
  isLanguagePreference,
  resolveLanguage,
  toChromeLocale,
} from './locales';

const APPROVED_LOCALES = {
  ar: ['ar', 'العربية', 'Arabic', 'AR', 'rtl'],
  am: ['am', 'አማርኛ', 'Amharic', 'AM', 'ltr'],
  bg: ['bg', 'Български', 'Bulgarian', 'BG', 'ltr'],
  bn: ['bn', 'বাংলা', 'Bengali', 'BN', 'ltr'],
  ca: ['ca', 'Català', 'Catalan', 'CA', 'ltr'],
  cs: ['cs', 'Čeština', 'Czech', 'CS', 'ltr'],
  da: ['da', 'Dansk', 'Danish', 'DA', 'ltr'],
  de: ['de', 'Deutsch', 'German', 'DE', 'ltr'],
  el: ['el', 'Ελληνικά', 'Greek', 'EL', 'ltr'],
  en: ['en', 'English', 'English', 'EN', 'ltr'],
  'en-AU': ['en_AU', 'English (Australia)', 'English (Australia)', 'AU', 'ltr'],
  'en-GB': ['en_GB', 'English (UK)', 'English (Great Britain)', 'GB', 'ltr'],
  'en-US': ['en_US', 'English (US)', 'English (USA)', 'US', 'ltr'],
  es: ['es', 'Español', 'Spanish', 'ES', 'ltr'],
  'es-419': [
    'es_419',
    'Español (Latinoamérica)',
    'Spanish (Latin America)',
    '419',
    'ltr',
  ],
  et: ['et', 'Eesti', 'Estonian', 'ET', 'ltr'],
  fa: ['fa', 'فارسی', 'Persian', 'FA', 'rtl'],
  fi: ['fi', 'Suomi', 'Finnish', 'FI', 'ltr'],
  fil: ['fil', 'Filipino', 'Filipino', 'FIL', 'ltr'],
  fr: ['fr', 'Français', 'French', 'FR', 'ltr'],
  gu: ['gu', 'ગુજરાતી', 'Gujarati', 'GU', 'ltr'],
  he: ['he', 'עברית', 'Hebrew', 'HE', 'rtl'],
  hi: ['hi', 'हिन्दी', 'Hindi', 'HI', 'ltr'],
  hr: ['hr', 'Hrvatski', 'Croatian', 'HR', 'ltr'],
  hu: ['hu', 'Magyar', 'Hungarian', 'HU', 'ltr'],
  id: ['id', 'Bahasa Indonesia', 'Indonesian', 'ID', 'ltr'],
  it: ['it', 'Italiano', 'Italian', 'IT', 'ltr'],
  ja: ['ja', '日本語', 'Japanese', 'JA', 'ltr'],
  kn: ['kn', 'ಕನ್ನಡ', 'Kannada', 'KN', 'ltr'],
  ko: ['ko', '한국어', 'Korean', 'KO', 'ltr'],
  lt: ['lt', 'Lietuvių', 'Lithuanian', 'LT', 'ltr'],
  lv: ['lv', 'Latviešu', 'Latvian', 'LV', 'ltr'],
  ml: ['ml', 'മലയാളം', 'Malayalam', 'ML', 'ltr'],
  mr: ['mr', 'मराठी', 'Marathi', 'MR', 'ltr'],
  ms: ['ms', 'Bahasa Melayu', 'Malay', 'MS', 'ltr'],
  nl: ['nl', 'Nederlands', 'Dutch', 'NL', 'ltr'],
  no: ['no', 'Norsk', 'Norwegian', 'NO', 'ltr'],
  pl: ['pl', 'Polski', 'Polish', 'PL', 'ltr'],
  'pt-BR': ['pt_BR', 'Português (Brasil)', 'Portuguese (Brazil)', 'BR', 'ltr'],
  'pt-PT': [
    'pt_PT',
    'Português (Portugal)',
    'Portuguese (Portugal)',
    'PT',
    'ltr',
  ],
  ro: ['ro', 'Română', 'Romanian', 'RO', 'ltr'],
  ru: ['ru', 'Русский', 'Russian', 'RU', 'ltr'],
  sk: ['sk', 'Slovenčina', 'Slovak', 'SK', 'ltr'],
  sl: ['sl', 'Slovenščina', 'Slovenian', 'SL', 'ltr'],
  sr: ['sr', 'Српски', 'Serbian', 'SR', 'ltr'],
  sv: ['sv', 'Svenska', 'Swedish', 'SV', 'ltr'],
  sw: ['sw', 'Kiswahili', 'Swahili', 'SW', 'ltr'],
  ta: ['ta', 'தமிழ்', 'Tamil', 'TA', 'ltr'],
  te: ['te', 'తెలుగు', 'Telugu', 'TE', 'ltr'],
  th: ['th', 'ไทย', 'Thai', 'TH', 'ltr'],
  tr: ['tr', 'Türkçe', 'Turkish', 'TR', 'ltr'],
  uk: ['uk', 'Українська', 'Ukrainian', 'UK', 'ltr'],
  vi: ['vi', 'Tiếng Việt', 'Vietnamese', 'VI', 'ltr'],
  'zh-CN': ['zh_CN', '简体中文', 'Chinese (China)', '中', 'ltr'],
  'zh-TW': ['zh_TW', '繁體中文', 'Chinese (Taiwan)', '繁', 'ltr'],
} as const;

describe('Chrome locale registry', () => {
  it('contains the exact Chrome Web Store locale set and approved metadata', () => {
    expect(APP_LOCALES).toHaveLength(55);
    expect(new Set(APP_LOCALES.map((locale) => locale.language)).size).toBe(55);
    expect(new Set(APP_LOCALES.map((locale) => locale.chromeLocale)).size).toBe(
      55,
    );
    expect(APP_LOCALES.map((locale) => locale.chromeLocale)).toEqual([
      'ar',
      'am',
      'bg',
      'bn',
      'ca',
      'cs',
      'da',
      'de',
      'el',
      'en',
      'en_AU',
      'en_GB',
      'en_US',
      'es',
      'es_419',
      'et',
      'fa',
      'fi',
      'fil',
      'fr',
      'gu',
      'he',
      'hi',
      'hr',
      'hu',
      'id',
      'it',
      'ja',
      'kn',
      'ko',
      'lt',
      'lv',
      'ml',
      'mr',
      'ms',
      'nl',
      'no',
      'pl',
      'pt_BR',
      'pt_PT',
      'ro',
      'ru',
      'sk',
      'sl',
      'sr',
      'sv',
      'sw',
      'ta',
      'te',
      'th',
      'tr',
      'uk',
      'vi',
      'zh_CN',
      'zh_TW',
    ]);
    expect(
      Object.fromEntries(
        APP_LOCALES.map((locale) => [
          locale.language,
          [
            locale.chromeLocale,
            locale.nativeName,
            locale.englishName,
            locale.shortLabel,
            locale.direction,
          ],
        ]),
      ),
    ).toEqual(APPROVED_LOCALES);
  });

  it.each([
    ['pt_BR', 'pt-BR'],
    ['ES-419', 'es-419'],
    ['zh-Hant-TW', 'zh-TW'],
    ['zh-Hans-CN', 'zh-CN'],
    ['en-CA', 'en'],
    ['fr-CA', 'fr'],
    ['xx-ZZ', 'en'],
    [undefined, 'en'],
  ])('resolves %s to %s', (value, expected) => {
    expect(resolveLanguage(value)).toBe(expected);
  });

  it('converts application tags to Chrome locale identifiers', () => {
    expect(toChromeLocale('pt-BR')).toBe('pt_BR');
    expect(toChromeLocale('zh-TW')).toBe('zh_TW');
  });

  it('marks only Arabic, Persian, and Hebrew as right-to-left', () => {
    expect(getTextDirection('ar')).toBe('rtl');
    expect(getTextDirection('fa')).toBe('rtl');
    expect(getTextDirection('he')).toBe('rtl');
    for (const { language } of APP_LOCALES) {
      if (!['ar', 'fa', 'he'].includes(language)) {
        expect(getTextDirection(language)).toBe('ltr');
      }
    }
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
