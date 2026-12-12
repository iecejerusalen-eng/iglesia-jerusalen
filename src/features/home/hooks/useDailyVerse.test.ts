import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDailyVerse } from './useDailyVerse';

vi.mock('../data/dailyVerses', () => ({
  getVerseForDay: () => ({ bookId: 'juan', chapter: 3, verses: '16', reference: 'Juan 3:16' }),
  getYearlyShuffledVerses: () => [{ bookId: 'juan', chapter: 3, verses: '16', reference: 'Juan 3:16' }],
}));
const chapter = [{ verse: 16, text: '<b>Porque de tal manera amó Dios al mundo.</b>' }];
const response = (data: unknown) => ({ ok: true, json: async () => data });

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(chapter)));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('useDailyVerse resilience', () => {
  it('ignores malformed cached JSON and still loads the verse', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('{broken');
    const { result } = renderHook(useDailyVerse);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.verseData?.text).toBe('Porque de tal manera amó Dios al mundo.');
    expect(result.current.error).toBeNull();
  });
  it('does not let blocked cache reads or writes turn a successful request into an error', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const { result } = renderHook(useDailyVerse);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.verseData?.text).toContain('Dios');
    expect(result.current.error).toBeNull();
  });
  it.each([{}, [{ verse: 16, text: null }], [{ verse: 1, text: 'Other verse' }]])(
    'preserves the readable Bible reference when the API returns invalid data %j', async data => {
      vi.mocked(fetch).mockResolvedValue(response(data) as Response);
      const { result } = renderHook(useDailyVerse);
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.error).toBeTruthy();
      expect(result.current.verseData).toMatchObject({ text: '', reference: 'Juan 3:16' });
    },
  );
  it('rejects incomplete cached verse objects', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(JSON.stringify({ text: 'wrong', reference: 'Other' }));
    const { result } = renderHook(useDailyVerse);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetch).toHaveBeenCalledOnce();
    expect(result.current.verseData?.text).toContain('Dios');
  });
  it('prevents overlapping random requests and aborts a pending request on unmount', async () => {
    let signal: AbortSignal | undefined;
    vi.mocked(fetch).mockImplementation((_url, options) => {
      signal = options?.signal as AbortSignal;
      return new Promise(() => undefined);
    });
    const { result, unmount } = renderHook(useDailyVerse);
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    act(() => { result.current.fetchRandomVerse(); result.current.fetchRandomVerse(); });
    expect(fetch).toHaveBeenCalledOnce();
    unmount();
    expect(signal?.aborted).toBe(true);
  });
  it('ends loading with a reference after a request timeout', async () => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    const { result } = renderHook(useDailyVerse);
    await act(async () => { await Promise.resolve(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(12_000); });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeTruthy();
    expect(result.current.verseData?.reference).toBe('Juan 3:16');
  });
});
