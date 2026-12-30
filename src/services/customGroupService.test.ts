import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  MAX_CUSTOM_GROUPS,
  MAX_TAB_ASSIGNMENTS,
  STORAGE_KEYS,
} from '../constants';
import type { CustomGroupLayout } from '../types';
import {
  assignTabToGroup,
  createGroupWithTab,
  disbandCustomGroup,
  getCustomGroupLayout,
  normalizeCustomGroupLayout,
  renameCustomGroup,
  toggleGroupPin,
} from './customGroupService';

describe('custom group layout normalization', () => {
  it('returns an empty layout for invalid values', () => {
    const empty = {
      groups: [],
      assignments: {},
      pinned: [],
      rules: {},
      cardOrder: [],
    };
    expect(normalizeCustomGroupLayout(undefined)).toEqual(empty);
    expect(normalizeCustomGroupLayout('broken')).toEqual(empty);
    expect(normalizeCustomGroupLayout({ groups: 'no', assignments: 4 })).toEqual(
      empty,
    );
  });

  it('filters malformed groups and assignments', () => {
    const layout = normalizeCustomGroupLayout({
      groups: [
        { id: ' a ', title: ' Work ' },
        { id: '', title: 'Missing id' },
        { id: 'no-title' },
        42,
      ],
      assignments: {
        'https://example.com/a': 'custom:a',
        'https://example.com/b': '',
        'javascript:alert(1)': 'custom:a',
        'not-a-url': 'custom:a',
      },
    });

    expect(layout.groups).toEqual([{ id: 'a', title: 'Work' }]);
    expect(layout.assignments).toEqual({
      'https://example.com/a': 'custom:a',
    });
  });

  it('drops assignments whose custom group no longer exists', () => {
    const layout = normalizeCustomGroupLayout({
      groups: [{ id: 'kept', title: 'Kept' }],
      assignments: {
        'https://example.com/a': 'custom:kept',
        'https://example.com/b': 'custom:gone',
        'https://example.com/c': 'example.com',
      },
    });

    expect(layout.assignments).toEqual({
      'https://example.com/a': 'custom:kept',
      'https://example.com/c': 'example.com',
    });
  });

  it('caps the number of assignments', () => {
    const assignments: Record<string, string> = {};
    for (let index = 0; index < MAX_TAB_ASSIGNMENTS + 20; index += 1) {
      assignments[`https://example.com/${index}`] = 'custom:a';
    }
    const layout = normalizeCustomGroupLayout({
      groups: [{ id: 'a', title: 'A' }],
      assignments,
    });

    expect(Object.keys(layout.assignments)).toHaveLength(MAX_TAB_ASSIGNMENTS);
    // The oldest entries (first inserted) are dropped first.
    expect(layout.assignments['https://example.com/0']).toBeUndefined();
    expect(
      layout.assignments[`https://example.com/${MAX_TAB_ASSIGNMENTS + 19}`],
    ).toBe('custom:a');
  });
});

function stubSync(initial: unknown = undefined): {
  set: ReturnType<typeof vi.fn>;
} {
  const stored: Record<string, unknown> =
    initial === undefined ? {} : { [STORAGE_KEYS.customGroups]: initial };
  const set = vi.fn((patch: Record<string, unknown>) => {
    Object.assign(stored, patch);
  });
  vi.stubGlobal('chrome', {
    storage: {
      sync: {
        get: vi.fn((keys: string | string[]) => {
          const requested = Array.isArray(keys) ? keys : [keys];
          const result: Record<string, unknown> = {};
          for (const key of requested) {
            if (key in stored) result[key] = stored[key];
          }
          return Promise.resolve(result);
        }),
        set,
      },
    },
  });
  return { set };
}

describe('custom group storage mutations', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('creates a group with the dropped tab assigned to it', async () => {
    stubSync();
    const group = await createGroupWithTab(
      'work-1',
      'Work',
      'https://example.com/a',
    );

    expect(group).toEqual({ id: 'work-1', title: 'Work' });
    const layout = await getCustomGroupLayout();
    expect(layout.groups).toEqual([{ id: 'work-1', title: 'Work' }]);
    expect(layout.assignments['https://example.com/a']).toBe('custom:work-1');
  });

  it('rejects creating a group beyond the custom-group limit', async () => {
    const { set } = stubSync({
      groups: Array.from({ length: MAX_CUSTOM_GROUPS }, (_, index) => ({
        id: `g-${index}`,
        title: `Group ${index}`,
      })),
      assignments: {
        'https://example.com/a': 'custom:g-0',
      },
    });

    await expect(
      createGroupWithTab('overflow', 'Overflow', 'https://example.com/b'),
    ).rejects.toThrow('limit');
    expect(set).not.toHaveBeenCalled();
    const layout = await getCustomGroupLayout();
    expect(layout.groups).toHaveLength(MAX_CUSTOM_GROUPS);
    expect(layout.assignments['https://example.com/b']).toBeUndefined();
  });

  it('keeps an assignment no-op when the target matches the natural group', async () => {
    const { set } = stubSync();
    await assignTabToGroup('https://example.com/a', 'example.com');
    expect(set).not.toHaveBeenCalled();
  });

  it('moves a tab between domain groups via assignment', async () => {
    stubSync();
    await assignTabToGroup('https://docs.google.com/doc', 'github.com');
    const layout = await getCustomGroupLayout();
    expect(layout.assignments['https://docs.google.com/doc']).toBe('github.com');
  });

  it('rejects assignments to missing custom groups', async () => {
    stubSync({
      groups: [],
      assignments: {},
    });
    await expect(
      assignTabToGroup('https://example.com/a', 'custom:missing'),
    ).rejects.toThrow();
  });

  it('renames only existing custom groups', async () => {
    stubSync({
      groups: [{ id: 'work-1', title: 'Work' }],
      assignments: { 'https://example.com/a': 'custom:work-1' },
    });

    await renameCustomGroup('custom:work-1', 'Deep Work');
    const layout = await getCustomGroupLayout();
    expect(layout.groups[0]?.title).toBe('Deep Work');

    await expect(
      renameCustomGroup('custom:missing', 'Ghost'),
    ).rejects.toThrow();
    await expect(renameCustomGroup('example.com', 'Nope')).rejects.toThrow();
  });

  it('disbands a custom group and releases its tabs', async () => {
    stubSync({
      groups: [{ id: 'work-1', title: 'Work' }],
      assignments: {
        'https://example.com/a': 'custom:work-1',
        'https://example.com/b': 'custom:work-1',
        'https://example.com/c': 'github.com',
      },
    });

    const released = await disbandCustomGroup('custom:work-1');
    expect(released).toBe(2);
    const layout = await getCustomGroupLayout();
    expect(layout.groups).toEqual([]);
    expect(layout.assignments).toEqual({
      'https://example.com/c': 'github.com',
    });
  });

  it('disbanding an unknown group is a counted no-op', async () => {
    const { set } = stubSync({ groups: [], assignments: {} });
    await expect(disbandCustomGroup('custom:gone')).resolves.toBe(0);
    expect(set).not.toHaveBeenCalled();
  });
});

describe('layout pruning', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('removes custom groups without any assignments after moving away', async () => {
    const initial: CustomGroupLayout = {
      groups: [
        { id: 'work-1', title: 'Work' },
        { id: 'keep-1', title: 'Keep' },
      ],
      assignments: {
        'https://example.com/a': 'custom:work-1',
        'https://example.com/b': 'custom:keep-1',
      },
    };
    const { set } = stubSync(initial);

    // Move the only Work tab into a plain domain group: Work must disappear.
    await assignTabToGroup('https://example.com/a', 'github.com');
    expect(set).toHaveBeenCalledOnce();
    const written = set.mock.calls[0]?.[0] as Record<string, unknown>;
    const layout = written[STORAGE_KEYS.customGroups] as CustomGroupLayout;
    expect(layout.groups.map((group) => group.id)).toEqual(['keep-1']);
    expect(layout.assignments['https://example.com/a']).toBe('github.com');
    expect(layout.assignments['https://example.com/b']).toBe('custom:keep-1');
  });
});

describe('group pinning', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('pins and unpins a group key in order', async () => {
    stubSync({ groups: [], assignments: {}, pinned: [] });

    await toggleGroupPin('github.com');
    await toggleGroupPin('custom:a');
    let layout = await getCustomGroupLayout();
    expect(layout.pinned).toEqual(['github.com', 'custom:a']);

    await toggleGroupPin('github.com');
    layout = await getCustomGroupLayout();
    expect(layout.pinned).toEqual(['custom:a']);
  });

  it('rejects pinning beyond the limit', async () => {
    const pinned = Array.from({ length: 12 }, (_, index) => `g-${index}`);
    stubSync({ groups: [], assignments: {}, pinned });

    await expect(toggleGroupPin('one-more')).rejects.toThrow('limit');
  });
});

describe('drag-back cancels auto rules', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('removes the rule even when a redundant assignment already exists', async () => {
    stubSync({
      groups: [{ id: 'work', title: 'Work' }],
      assignments: {
        // Legacy redundant entry: assignment equals the natural domain.
        'https://example.com/a': 'example.com',
      },
      rules: { 'example.com': 'custom:work' },
      cardOrder: [],
    });

    const result = await assignTabToGroup('https://example.com/a', 'example.com');
    expect(result).toEqual({ ruleRemoved: true });
    const layout = await getCustomGroupLayout();
    expect(layout.rules).toEqual({});
    expect(layout.assignments['https://example.com/a']).toBeUndefined();
  });

  it('keeps the no-op silent when nothing exists to cancel', async () => {
    const { set } = stubSync({ groups: [], assignments: {}, rules: {}, cardOrder: [] });
    const result = await assignTabToGroup('https://example.com/a', 'example.com');
    expect(result).toEqual({ ruleRemoved: false });
    expect(set).not.toHaveBeenCalled();
  });
});
