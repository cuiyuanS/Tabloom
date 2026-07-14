import { getDomain } from 'tldts';

/** Extracts the registrable eTLD+1 domain from a URL or hostname. */
export function extractRegistrableDomain(value: string): string | null {
  const domain = getDomain(value, { allowPrivateDomains: true });
  return domain?.toLowerCase() ?? null;
}

/** Extracts a normalized hostname from a URL, returning an empty string for unsupported URLs. */
export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

/** Converts a registrable domain into a readable fallback group name. */
export function domainToTitle(domain: string): string {
  const label = domain.split('.')[0] ?? domain;
  return label.length === 0
    ? domain
    : `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
}

/** Checks whether a hostname is equal to, or a subdomain of, a domain rule. */
export function matchesDomain(hostname: string, domain: string): boolean {
  const normalizedHostname = hostname.toLowerCase().replace(/\.$/, '');
  const normalizedDomain = domain
    .toLowerCase()
    .replace(/^\./, '')
    .replace(/\.$/, '');
  return (
    normalizedDomain.length > 0 &&
    (normalizedHostname === normalizedDomain ||
      normalizedHostname.endsWith(`.${normalizedDomain}`))
  );
}
