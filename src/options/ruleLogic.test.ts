import { describe, expect, it } from 'vitest';

import {
  hasDuplicateDomain,
  normalizeCustomRule,
  normalizeDomainInput,
} from './ruleLogic';

describe('domain rule input', () => {
  it.each([
    ['HTTPS://Docs.Google.com/path?q=1', 'docs.google.com'],
    ['github.com/openai/codex', 'github.com'],
    ['.YouTube.com.', 'youtube.com'],
    ['localhost:5173', 'localhost'],
    ['127.0.0.1:3000', '127.0.0.1'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizeDomainInput(input)).toBe(expected);
  });

  it.each(['', '   ', 'not a domain', 'https://', '-invalid.com'])(
    'rejects invalid input %s',
    (input) => {
      expect(normalizeDomainInput(input)).toBeNull();
    },
  );

  it('detects duplicate domains case-insensitively', () => {
    expect(hasDuplicateDomain(['github.com'], 'GitHub.com')).toBe(true);
    expect(hasDuplicateDomain(['github.com'], 'gitlab.com')).toBe(false);
  });

  it('normalizes complete custom rules and rejects blank names', () => {
    expect(
      normalizeCustomRule('https://chat.openai.com/', '  OpenAI  '),
    ).toEqual({
      domain: 'chat.openai.com',
      groupName: 'OpenAI',
    });
    expect(normalizeCustomRule('claude.ai', '   ')).toBeNull();
  });
});
