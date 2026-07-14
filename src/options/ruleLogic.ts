import type { CustomRule } from '../types';

/** Normalizes a hostname or URL into a lowercase domain rule. */
export function normalizeDomainInput(value: string): string | null {
  const trimmed = value.trim().replace(/^\./, '');
  if (trimmed.length === 0) return null;

  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;

    const hostname = url.hostname
      .toLowerCase()
      .replace(/^\[/, '')
      .replace(/\]$/, '')
      .replace(/\.$/, '');
    return isValidHostname(hostname) ? hostname : null;
  } catch {
    return null;
  }
}

/** Returns whether a normalized domain already exists in a rule list. */
export function hasDuplicateDomain(
  domains: readonly string[],
  candidate: string,
): boolean {
  const normalizedCandidate = normalizeDomainInput(candidate);
  if (normalizedCandidate === null) return false;
  return domains.some(
    (domain) => normalizeDomainInput(domain) === normalizedCandidate,
  );
}

/** Builds a normalized custom rule when both domain and group name are valid. */
export function normalizeCustomRule(
  domain: string,
  groupName: string,
): CustomRule | null {
  const normalizedDomain = normalizeDomainInput(domain);
  const normalizedGroupName = groupName.trim();
  if (normalizedDomain === null || normalizedGroupName.length === 0) {
    return null;
  }
  return { domain: normalizedDomain, groupName: normalizedGroupName };
}

function isValidHostname(hostname: string): boolean {
  if (hostname === 'localhost') return true;
  if (hostname.includes(':')) return /^[\da-f:]+$/i.test(hostname);

  const ipv4Parts = hostname.split('.');
  if (
    ipv4Parts.length === 4 &&
    ipv4Parts.every((part) => /^\d{1,3}$/.test(part))
  ) {
    return ipv4Parts.every((part) => Number(part) <= 255);
  }

  return hostname
    .split('.')
    .every(
      (label) =>
        label.length > 0 &&
        label.length <= 63 &&
        /^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(label),
    );
}
