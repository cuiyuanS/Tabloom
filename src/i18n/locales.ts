export type TextDirection = 'ltr' | 'rtl';

interface AppLocale {
  language: string;
  chromeLocale: string;
  nativeName: string;
  englishName: string;
  shortLabel: string;
  direction: TextDirection;
}

/** Chrome Web Store locales, kept in the official Chrome order. */
export const APP_LOCALES = [
  {
    language: 'ar',
    chromeLocale: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    shortLabel: 'AR',
    direction: 'rtl',
  },
  {
    language: 'am',
    chromeLocale: 'am',
    nativeName: 'አማርኛ',
    englishName: 'Amharic',
    shortLabel: 'AM',
    direction: 'ltr',
  },
  {
    language: 'bg',
    chromeLocale: 'bg',
    nativeName: 'Български',
    englishName: 'Bulgarian',
    shortLabel: 'BG',
    direction: 'ltr',
  },
  {
    language: 'bn',
    chromeLocale: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    shortLabel: 'BN',
    direction: 'ltr',
  },
  {
    language: 'ca',
    chromeLocale: 'ca',
    nativeName: 'Català',
    englishName: 'Catalan',
    shortLabel: 'CA',
    direction: 'ltr',
  },
  {
    language: 'cs',
    chromeLocale: 'cs',
    nativeName: 'Čeština',
    englishName: 'Czech',
    shortLabel: 'CS',
    direction: 'ltr',
  },
  {
    language: 'da',
    chromeLocale: 'da',
    nativeName: 'Dansk',
    englishName: 'Danish',
    shortLabel: 'DA',
    direction: 'ltr',
  },
  {
    language: 'de',
    chromeLocale: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    shortLabel: 'DE',
    direction: 'ltr',
  },
  {
    language: 'el',
    chromeLocale: 'el',
    nativeName: 'Ελληνικά',
    englishName: 'Greek',
    shortLabel: 'EL',
    direction: 'ltr',
  },
  {
    language: 'en',
    chromeLocale: 'en',
    nativeName: 'English',
    englishName: 'English',
    shortLabel: 'EN',
    direction: 'ltr',
  },
  {
    language: 'en-AU',
    chromeLocale: 'en_AU',
    nativeName: 'English (Australia)',
    englishName: 'English (Australia)',
    shortLabel: 'AU',
    direction: 'ltr',
  },
  {
    language: 'en-GB',
    chromeLocale: 'en_GB',
    nativeName: 'English (UK)',
    englishName: 'English (Great Britain)',
    shortLabel: 'GB',
    direction: 'ltr',
  },
  {
    language: 'en-US',
    chromeLocale: 'en_US',
    nativeName: 'English (US)',
    englishName: 'English (USA)',
    shortLabel: 'US',
    direction: 'ltr',
  },
  {
    language: 'es',
    chromeLocale: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    shortLabel: 'ES',
    direction: 'ltr',
  },
  {
    language: 'es-419',
    chromeLocale: 'es_419',
    nativeName: 'Español (Latinoamérica)',
    englishName: 'Spanish (Latin America)',
    shortLabel: '419',
    direction: 'ltr',
  },
  {
    language: 'et',
    chromeLocale: 'et',
    nativeName: 'Eesti',
    englishName: 'Estonian',
    shortLabel: 'ET',
    direction: 'ltr',
  },
  {
    language: 'fa',
    chromeLocale: 'fa',
    nativeName: 'فارسی',
    englishName: 'Persian',
    shortLabel: 'FA',
    direction: 'rtl',
  },
  {
    language: 'fi',
    chromeLocale: 'fi',
    nativeName: 'Suomi',
    englishName: 'Finnish',
    shortLabel: 'FI',
    direction: 'ltr',
  },
  {
    language: 'fil',
    chromeLocale: 'fil',
    nativeName: 'Filipino',
    englishName: 'Filipino',
    shortLabel: 'FIL',
    direction: 'ltr',
  },
  {
    language: 'fr',
    chromeLocale: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    shortLabel: 'FR',
    direction: 'ltr',
  },
  {
    language: 'gu',
    chromeLocale: 'gu',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    shortLabel: 'GU',
    direction: 'ltr',
  },
  {
    language: 'he',
    chromeLocale: 'he',
    nativeName: 'עברית',
    englishName: 'Hebrew',
    shortLabel: 'HE',
    direction: 'rtl',
  },
  {
    language: 'hi',
    chromeLocale: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    shortLabel: 'HI',
    direction: 'ltr',
  },
  {
    language: 'hr',
    chromeLocale: 'hr',
    nativeName: 'Hrvatski',
    englishName: 'Croatian',
    shortLabel: 'HR',
    direction: 'ltr',
  },
  {
    language: 'hu',
    chromeLocale: 'hu',
    nativeName: 'Magyar',
    englishName: 'Hungarian',
    shortLabel: 'HU',
    direction: 'ltr',
  },
  {
    language: 'id',
    chromeLocale: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    shortLabel: 'ID',
    direction: 'ltr',
  },
  {
    language: 'it',
    chromeLocale: 'it',
    nativeName: 'Italiano',
    englishName: 'Italian',
    shortLabel: 'IT',
    direction: 'ltr',
  },
  {
    language: 'ja',
    chromeLocale: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    shortLabel: 'JA',
    direction: 'ltr',
  },
  {
    language: 'kn',
    chromeLocale: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    shortLabel: 'KN',
    direction: 'ltr',
  },
  {
    language: 'ko',
    chromeLocale: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    shortLabel: 'KO',
    direction: 'ltr',
  },
  {
    language: 'lt',
    chromeLocale: 'lt',
    nativeName: 'Lietuvių',
    englishName: 'Lithuanian',
    shortLabel: 'LT',
    direction: 'ltr',
  },
  {
    language: 'lv',
    chromeLocale: 'lv',
    nativeName: 'Latviešu',
    englishName: 'Latvian',
    shortLabel: 'LV',
    direction: 'ltr',
  },
  {
    language: 'ml',
    chromeLocale: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    shortLabel: 'ML',
    direction: 'ltr',
  },
  {
    language: 'mr',
    chromeLocale: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    shortLabel: 'MR',
    direction: 'ltr',
  },
  {
    language: 'ms',
    chromeLocale: 'ms',
    nativeName: 'Bahasa Melayu',
    englishName: 'Malay',
    shortLabel: 'MS',
    direction: 'ltr',
  },
  {
    language: 'nl',
    chromeLocale: 'nl',
    nativeName: 'Nederlands',
    englishName: 'Dutch',
    shortLabel: 'NL',
    direction: 'ltr',
  },
  {
    language: 'no',
    chromeLocale: 'no',
    nativeName: 'Norsk',
    englishName: 'Norwegian',
    shortLabel: 'NO',
    direction: 'ltr',
  },
  {
    language: 'pl',
    chromeLocale: 'pl',
    nativeName: 'Polski',
    englishName: 'Polish',
    shortLabel: 'PL',
    direction: 'ltr',
  },
  {
    language: 'pt-BR',
    chromeLocale: 'pt_BR',
    nativeName: 'Português (Brasil)',
    englishName: 'Portuguese (Brazil)',
    shortLabel: 'BR',
    direction: 'ltr',
  },
  {
    language: 'pt-PT',
    chromeLocale: 'pt_PT',
    nativeName: 'Português (Portugal)',
    englishName: 'Portuguese (Portugal)',
    shortLabel: 'PT',
    direction: 'ltr',
  },
  {
    language: 'ro',
    chromeLocale: 'ro',
    nativeName: 'Română',
    englishName: 'Romanian',
    shortLabel: 'RO',
    direction: 'ltr',
  },
  {
    language: 'ru',
    chromeLocale: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    shortLabel: 'RU',
    direction: 'ltr',
  },
  {
    language: 'sk',
    chromeLocale: 'sk',
    nativeName: 'Slovenčina',
    englishName: 'Slovak',
    shortLabel: 'SK',
    direction: 'ltr',
  },
  {
    language: 'sl',
    chromeLocale: 'sl',
    nativeName: 'Slovenščina',
    englishName: 'Slovenian',
    shortLabel: 'SL',
    direction: 'ltr',
  },
  {
    language: 'sr',
    chromeLocale: 'sr',
    nativeName: 'Српски',
    englishName: 'Serbian',
    shortLabel: 'SR',
    direction: 'ltr',
  },
  {
    language: 'sv',
    chromeLocale: 'sv',
    nativeName: 'Svenska',
    englishName: 'Swedish',
    shortLabel: 'SV',
    direction: 'ltr',
  },
  {
    language: 'sw',
    chromeLocale: 'sw',
    nativeName: 'Kiswahili',
    englishName: 'Swahili',
    shortLabel: 'SW',
    direction: 'ltr',
  },
  {
    language: 'ta',
    chromeLocale: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    shortLabel: 'TA',
    direction: 'ltr',
  },
  {
    language: 'te',
    chromeLocale: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    shortLabel: 'TE',
    direction: 'ltr',
  },
  {
    language: 'th',
    chromeLocale: 'th',
    nativeName: 'ไทย',
    englishName: 'Thai',
    shortLabel: 'TH',
    direction: 'ltr',
  },
  {
    language: 'tr',
    chromeLocale: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    shortLabel: 'TR',
    direction: 'ltr',
  },
  {
    language: 'uk',
    chromeLocale: 'uk',
    nativeName: 'Українська',
    englishName: 'Ukrainian',
    shortLabel: 'UK',
    direction: 'ltr',
  },
  {
    language: 'vi',
    chromeLocale: 'vi',
    nativeName: 'Tiếng Việt',
    englishName: 'Vietnamese',
    shortLabel: 'VI',
    direction: 'ltr',
  },
  {
    language: 'zh-CN',
    chromeLocale: 'zh_CN',
    nativeName: '简体中文',
    englishName: 'Chinese (China)',
    shortLabel: '中',
    direction: 'ltr',
  },
  {
    language: 'zh-TW',
    chromeLocale: 'zh_TW',
    nativeName: '繁體中文',
    englishName: 'Chinese (Taiwan)',
    shortLabel: '繁',
    direction: 'ltr',
  },
] as const satisfies readonly AppLocale[];

export type AppLanguage = (typeof APP_LOCALES)[number]['language'];
export type LanguagePreference = 'system' | AppLanguage;
export type ChromeLocale = (typeof APP_LOCALES)[number]['chromeLocale'];

const normalizedLanguageMap = new Map(
  APP_LOCALES.map((locale) => [normalizeLocale(locale.language), locale]),
);
const languageMap = new Map(
  APP_LOCALES.map((locale) => [locale.language, locale]),
);

function normalizeLocale(value: string): string {
  return value.replaceAll('_', '-').toLowerCase();
}

/** Resolves browser or stored locale strings to a supported application language. */
export function resolveLanguage(value: string | undefined): AppLanguage {
  if (typeof value !== 'string') return 'en';

  const normalized = normalizeLocale(value);
  if (normalized.startsWith('zh-hant')) return 'zh-TW';
  if (normalized.startsWith('zh-hans')) return 'zh-CN';

  const exact = normalizedLanguageMap.get(normalized);
  if (exact) return exact.language;

  const [base] = normalized.split('-', 1);
  if (!base) return 'en';
  return normalizedLanguageMap.get(base)?.language ?? 'en';
}

/** Checks whether an untrusted value is a supported interface language. */
export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && languageMap.has(value as AppLanguage);
}

/** Checks whether an untrusted value is a supported stored preference. */
export function isLanguagePreference(
  value: unknown,
): value is LanguagePreference {
  return value === 'system' || isAppLanguage(value);
}

/** Converts an application language tag to Chrome's underscore locale identifier. */
export function toChromeLocale(language: AppLanguage): ChromeLocale {
  const locale = languageMap.get(language);
  if (!locale)
    throw new TypeError(`Unsupported application language: ${language}`);
  return locale.chromeLocale;
}

/** Gets the document text direction for an application language. */
export function getTextDirection(language: AppLanguage): TextDirection {
  const locale = languageMap.get(language);
  if (!locale)
    throw new TypeError(`Unsupported application language: ${language}`);
  return locale.direction;
}
