import { afterEach, describe, expect, it, vi } from 'vitest';

import { getManagedGroupTitle } from '../utils/managedGroup';
import { createTabGroup } from './chromeService';

describe('Chrome tab group service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('marks manually created groups as owned by Tabloom', async () => {
    const group = vi.fn(() => Promise.resolve(7));
    const update = vi.fn(() => Promise.resolve());
    vi.stubGlobal('chrome', {
      tabs: { group },
      tabGroups: { update },
    });

    await createTabGroup(
      {
        domain: 'google.com',
        title: 'Google',
        color: 'cyan',
        tabs: [1, 2],
      },
      false,
    );

    expect(update).toHaveBeenCalledWith(7, {
      title: getManagedGroupTitle('Google'),
      color: 'cyan',
      collapsed: false,
    });
  });
});
