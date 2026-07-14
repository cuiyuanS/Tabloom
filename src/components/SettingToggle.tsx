interface SettingToggleProps {
  checked: boolean;
  description: string;
  disabled?: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}

/** Renders an accessible setting row with a native checkbox. */
export function SettingToggle({
  checked,
  description,
  disabled = false,
  label,
  onChange,
}: SettingToggleProps) {
  return (
    <label className="setting-row">
      <span className="setting-copy">
        <span className="setting-label">{label}</span>
        <span className="setting-description">{description}</span>
      </span>
      <span className="toggle">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="toggle-track" aria-hidden="true">
          <span className="toggle-thumb" />
        </span>
      </span>
    </label>
  );
}
