import { STORAGE_KEYS } from '../constants';
import { normalizeError } from '../utils/error';

/** Marks the onboarding tour as pending for fresh installs. */
export async function markOnboardingPending(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.onboarding]: 'pending' });
  } catch (error: unknown) {
    throw normalizeError(error, 'ONBOARDING_MARK_FAILED');
  }
}

/** Returns true only when a first-run onboarding tour has not finished. */
export async function shouldShowOnboarding(): Promise<boolean> {
  try {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.onboarding);
    return stored[STORAGE_KEYS.onboarding] === 'pending';
  } catch {
    return false;
  }
}

/** Marks onboarding complete so it never appears again. */
export async function completeOnboarding(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.onboarding]: 'done' });
  } catch {
    // Onboarding completion is best-effort; a blocked write must not break the page.
  }
}