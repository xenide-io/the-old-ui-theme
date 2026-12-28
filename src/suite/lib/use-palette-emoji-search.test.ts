import { renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { fetchPaletteEmojis } from './palette-api';
import { usePaletteEmojiSearch } from './use-palette-emoji-search';

vi.mock('./palette-api', () => ({ fetchPaletteEmojis: vi.fn() }));
afterEach(() => {
  vi.resetAllMocks();
  vi.useRealTimers();
});

it('searches only the final term in a burst of typing', async () => {
  vi.useFakeTimers();
  const fetch = vi.mocked(fetchPaletteEmojis);
  fetch.mockResolvedValue({ results: [], page: 1, page_size: 60, total: 0 });
  const { result } = renderHook(usePaletteEmojiSearch);

  const earlier = result.current('ca', 'animals-nature');
  const final = result.current('cat', 'animals-nature');
  expect(fetch).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(150);
  await Promise.all([earlier, final]);

  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ q: 'cat', group: 'animals-nature' }));
});

it('returns the latest category even if the previous request completes later', async () => {
  const fetch = vi.mocked(fetchPaletteEmojis);
  type Response = Awaited<ReturnType<typeof fetchPaletteEmojis>>;
  let completeFirst!: (response: Response) => void;
  const newer: Response = { results: [{
    id: 'cat', name: 'Cat', tags: [], url: '/cat.svg', emoji: '🐈',
    hexcode: '1f408', group: 'animals-nature', subgroup: 'animal-mammal', variation: false,
  }], page: 1, page_size: 60, total: 1 };
  fetch.mockImplementationOnce(() => new Promise((resolve) => { completeFirst = resolve; }))
    .mockResolvedValueOnce(newer);
  const { result } = renderHook(usePaletteEmojiSearch);

  const previous = result.current('', 'smileys-emotion');
  await Promise.resolve();
  expect(fetch).toHaveBeenCalledTimes(1);
  await expect(result.current('', 'animals-nature')).resolves.toEqual(newer.results);
  completeFirst({ results: [], page: 1, page_size: 60, total: 0 });
  await expect(previous).resolves.toEqual(newer.results);
});
