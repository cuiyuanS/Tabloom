import { describe, expect, it } from 'vitest';

import { normalizeNamedSessions } from './sessionService';

describe('named session normalization', () => {
  it('accepts well-formed sessions and trims fields', () => {
    const sessions = normalizeNamedSessions([
      {
        id: ' s1 ',
        name: ' Research ',
        savedAt: '2026-11-04T00:00:00.000Z',
        windows: [
          {
            tabs: [
              { title: 'Docs', url: 'https://example.com/docs' },
              { title: '', url: 'https://example.com/blank' },
            ],
          },
        ],
      },
    ]);
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.id).toBe('s1');
    expect(sessions[0]?.name).toBe('Research');
    expect(sessions[0]?.windows[0]?.tabs[0]?.title).toBe('Docs');
  });

  it('rejects broken sessions, windows, and URLs', () => {
    expect(
      normalizeNamedSessions([
        { id: '', name: 'No id', savedAt: 'x', windows: [] },
        { id: 's2', name: '', savedAt: 'x', windows: [] },
        { id: 's3', name: 'No windows', savedAt: 'x', windows: [] },
        {
          id: 's4',
          name: 'Bad urls',
          savedAt: 'x',
          windows: [{ tabs: [{ title: 't', url: 'javascript:alert(1)' }] }],
        },
      ]),
    ).toEqual([]);
  });

  it('accepts file URLs for local work', () => {
    const sessions = normalizeNamedSessions([
      {
        id: 'local',
        name: 'Local',
        savedAt: '2026-11-04T00:00:00.000Z',
        windows: [{ tabs: [{ title: 'File', url: 'file:///C:/notes.md' }] }],
      },
    ]);
    expect(sessions).toHaveLength(1);
  });
});
