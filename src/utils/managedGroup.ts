const MANAGED_GROUP_MARKER = '\u2063';

/** Adds Tabloom's invisible ownership marker to a Chrome group title. */
export function getManagedGroupTitle(title: string): string {
  return isManagedGroupTitle(title) ? title : `${title}${MANAGED_GROUP_MARKER}`;
}

/** Returns whether a Chrome group title carries Tabloom's ownership marker. */
export function isManagedGroupTitle(title?: string): boolean {
  return title?.endsWith(MANAGED_GROUP_MARKER) === true;
}
