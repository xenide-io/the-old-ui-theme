import { useCallback, useRef } from 'react';
import { fetchPaletteEmojis, type PaletteEmoji } from './palette-api';

/** Browse immediately and wait for a pause before searching from an editor. */
export function usePaletteEmojiSearch() {
  const latest = useRef<Promise<PaletteEmoji[]> | null>(null);

  return useCallback((query: string, group: string) => {
    const term = query.trim().toLowerCase();
    const wait = term && !query.startsWith(' ')
      ? new Promise<void>((resolve) => setTimeout(resolve, 150))
      : Promise.resolve();

    const request = wait.then(async (): Promise<PaletteEmoji[]> => {
      if (latest.current !== request) return latest.current ?? [];
      if (query.startsWith(' ') || term.length > 80) return [];

      let items: PaletteEmoji[];
      try {
        const { results } = await fetchPaletteEmojis({
          q: term || undefined, group: group || undefined,
          include_variations: false, page: 1, size: 60,
        });
        items = results;
      } catch {
        items = [];
      }
      // BlockNote ignores a stale query string, but a category change can keep
      // that string unchanged. Resolve superseded calls to the latest results.
      return latest.current === request ? items : latest.current ?? [];
    });
    latest.current = request;
    return request;
  }, []);
}
