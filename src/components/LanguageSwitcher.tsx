import type { AppLanguage } from '../i18n';

interface LanguageSwitcherProps {
  label: string;
  language: AppLanguage;
  onChange: (language: AppLanguage) => void;
}

/** Renders a compact, accessible Chinese-English segmented control. */
export function LanguageSwitcher({
  label,
  language,
  onChange,
}: LanguageSwitcherProps) {
  return (
    <div className="language-switcher" role="group" aria-label={label}>
      <button
        type="button"
        lang="zh-CN"
        className={language === 'zh-CN' ? 'active' : ''}
        aria-pressed={language === 'zh-CN'}
        onClick={() => onChange('zh-CN')}
      >
        中
      </button>
      <button
        type="button"
        lang="en"
        className={language === 'en' ? 'active' : ''}
        aria-pressed={language === 'en'}
        onClick={() => onChange('en')}
      >
        EN
      </button>
    </div>
  );
}
