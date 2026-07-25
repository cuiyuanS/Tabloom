import { Globe2 } from 'lucide-react';

import { APP_LOCALES } from '../i18n';
import type { LanguagePreference } from '../i18n';

interface LanguageSwitcherProps {
  label: string;
  followBrowserLabel: string;
  preference: LanguagePreference;
  onChange: (language: LanguagePreference) => void;
}

/** Renders the shared browser-language and explicit-language selector. */
export function LanguageSwitcher({
  label,
  followBrowserLabel,
  preference,
  onChange,
}: LanguageSwitcherProps) {
  return (
    <label className="language-switcher" title={label}>
      <Globe2 aria-hidden="true" />
      <select
        value={preference}
        aria-label={label}
        onChange={(event) =>
          onChange(event.target.value as LanguagePreference)
        }
      >
        <option value="system">{followBrowserLabel}</option>
        {APP_LOCALES.map((locale) => (
          <option key={locale.language} value={locale.language}>
            {locale.nativeName} - {locale.englishName}
          </option>
        ))}
      </select>
    </label>
  );
}
