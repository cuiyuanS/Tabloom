import { describe, expect, it } from 'vitest';

import {
  domainToTitle,
  extractHostname,
  extractRegistrableDomain,
  matchesDomain,
} from './domain';

describe('domain utilities', () => {
  it('merges subdomains under the same registrable domain', () => {
    expect(extractRegistrableDomain('https://mail.google.com/inbox')).toBe(
      'google.com',
    );
    expect(extractRegistrableDomain('docs.google.com')).toBe('google.com');
  });

  it('uses the public suffix list for multi-part suffixes', () => {
    expect(extractRegistrableDomain('https://news.bbc.co.uk')).toBe(
      'bbc.co.uk',
    );
  });

  it('rejects browser and malformed URLs', () => {
    expect(extractHostname('chrome://extensions')).toBe('extensions');
    expect(extractRegistrableDomain('localhost')).toBeNull();
    expect(extractHostname('not a url')).toBe('');
  });

  it('matches exact domains and their subdomains only', () => {
    expect(matchesDomain('mail.google.com', 'google.com')).toBe(true);
    expect(matchesDomain('notgoogle.com', 'google.com')).toBe(false);
  });

  it('creates a readable fallback title', () => {
    expect(domainToTitle('example.com')).toBe('Example');
  });
});
