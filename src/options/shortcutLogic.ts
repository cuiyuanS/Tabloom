export interface ShortcutCommandInfo {
  name?: string;
  shortcut?: string;
}

export interface ShortcutDefinition {
  name: string;
  label: string;
}

export interface ShortcutRow extends ShortcutDefinition {
  shortcut: string;
}

/** Maps Chrome's registered commands to display rows with fallback labels. */
export function buildShortcutRows(
  commands: readonly ShortcutCommandInfo[],
  definitions: readonly ShortcutDefinition[],
  notSetLabel: string,
): ShortcutRow[] {
  const shortcuts = new Map<string, string>();
  for (const command of commands) {
    if (typeof command.name !== 'string' || command.name.length === 0) continue;
    const shortcut = (command.shortcut ?? '').trim();
    if (shortcut.length > 0) shortcuts.set(command.name, shortcut);
  }
  return definitions.map(({ name, label }) => ({
    name,
    label,
    shortcut: shortcuts.get(name) ?? notSetLabel,
  }));
}