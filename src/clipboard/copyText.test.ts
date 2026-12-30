import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyClipboardText } from './copyText';

describe('extension page clipboard copy', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('falls back when the modern clipboard API rejects', async () => {
    const { document, execCommand } = createDocumentStub(true);
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn(() => Promise.reject(new Error('denied'))) },
    });
    vi.stubGlobal('document', document);

    await expect(copyClipboardText('Fallback text')).resolves.toBeUndefined();
    expect(execCommand).toHaveBeenCalledWith('copy');
  });

  it('removes the temporary textarea when the fallback throws', async () => {
    const { document, textarea } = createDocumentStub(new Error('copy failed'));
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('document', document);

    await expect(copyClipboardText('Cleanup text')).rejects.toThrow('copy failed');
    expect(textarea.remove).toHaveBeenCalledOnce();
  });
});

function createDocumentStub(copyResult: boolean | Error) {
  const textarea = {
    value: '',
    style: {} as CSSStyleDeclaration,
    focus: vi.fn(),
    select: vi.fn(),
    remove: vi.fn(),
    setAttribute: vi.fn(),
    tabIndex: 0,
  };
  const execCommand = vi.fn(() => {
    if (copyResult instanceof Error) throw copyResult;
    return copyResult;
  });
  return {
    textarea,
    execCommand,
    document: {
      createElement: vi.fn(() => textarea),
      body: { append: vi.fn() },
      execCommand,
    },
  };
}
