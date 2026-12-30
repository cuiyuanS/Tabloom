import { describe, expect, it } from 'vitest';

import { DomainClassifier } from './domainClassifier';
import type { BrowserTab, CustomRule } from '../../types';

function tab(hostname: string): BrowserTab {
  return { id: 1, title: 'Tab', url: `https://${hostname}/`, hostname };
}

describe('DomainClassifier', () => {
  it('groups a normal registrable domain', () => {
    const classifier = new DomainClassifier();
    expect(classifier.classify(tab('example.com'))).toMatchObject({
      domain: 'example.com',
    });
  });

  it('applies a custom rule for a normal domain', () => {
    const rule: CustomRule = { domain: 'example.com', groupName: 'My Group' };
    const classifier = new DomainClassifier({ customRules: [rule] });
    expect(classifier.classify(tab('example.com'))).toMatchObject({
      domain: 'example.com',
      title: 'My Group',
    });
  });

  it('groups localhost via a matching custom rule', () => {
    const rule: CustomRule = { domain: 'localhost', groupName: 'Dev Server' };
    const classifier = new DomainClassifier({ customRules: [rule] });
    expect(classifier.classify(tab('localhost'))).toEqual({
      domain: 'localhost',
      title: 'Dev Server',
    });
  });

  it('returns null for localhost without a matching custom rule', () => {
    const classifier = new DomainClassifier();
    expect(classifier.classify(tab('localhost'))).toBeNull();
  });

  it('excludes both ignored and blocked domains', () => {
    const classifier = new DomainClassifier({
      ignoredDomains: ['ignored.com'],
      blockedDomains: ['blocked.com'],
    });
    expect(classifier.classify(tab('ignored.com'))).toBeNull();
    expect(classifier.classify(tab('blocked.com'))).toBeNull();
  });
});
