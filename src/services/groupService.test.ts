import { describe, expect, it } from 'vitest';

import type { BrowserTab } from '../types';
import { DomainClassifier } from './classifiers';
import { aggregateTabs } from './groupService';

const tabs: BrowserTab[] = [
  {
    id: 1,
    title: 'Mail',
    url: 'https://mail.google.com',
    hostname: 'mail.google.com',
  },
  {
    id: 2,
    title: 'Docs',
    url: 'https://docs.google.com',
    hostname: 'docs.google.com',
  },
  {
    id: 3,
    title: 'GitHub',
    url: 'https://github.com',
    hostname: 'github.com',
  },
];

describe('tab aggregation', () => {
  it('groups tabs by eTLD+1 with known titles', async () => {
    const groups = await aggregateTabs(tabs, new DomainClassifier());

    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({
      domain: 'google.com',
      title: 'Google',
      tabs: [1, 2],
    });
    expect(groups[1]).toMatchObject({
      domain: 'github.com',
      title: 'GitHub',
      tabs: [3],
    });
  });

  it('supports exclusions and future custom naming rules', async () => {
    const classifier = new DomainClassifier({
      ignoredDomains: ['github.com'],
      customRules: [{ domain: 'google.com', groupName: 'Workspace' }],
    });
    const groups = await aggregateTabs(tabs, classifier);

    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ title: 'Workspace', tabs: [1, 2] });
  });
});
