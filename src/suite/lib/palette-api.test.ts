import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPaletteEmojis, fetchPaletteIcons, findPaletteIcons, hasMonoIcon, knownIconMono, loadIconMono, monoIconUrl, paletteIconBase, paletteIconIdentity, paletteIconSrc, paletteMaskSrc, resetIconMonoCache, setPaletteUrl } from './palette-api';

afterEach(() => { vi.unstubAllGlobals(); setPaletteUrl(null); resetIconMonoCache(); });

describe('Palette client', () => {
  it('uses separate icon and emoji endpoints', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetch);
    setPaletteUrl('https://api.example.test/api/palette');
    await fetchPaletteIcons();
    await fetchPaletteEmojis({ q: 'party popper', page: 2 });
    await findPaletteIcons({ q: 'rocket', offset: 60 });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'https://api.example.test/api/palette/icons',
      'https://api.example.test/api/palette/emojis?q=party+popper&page=2',
      'https://api.example.test/api/palette/icons/search?q=rocket&offset=60',
    ]);
  });

  it('never recolours Fluent emoji or uploaded images', () => {
    const emoji = 'https://media.xenide.io/svgrepo/fluent-emoji/1f389.svg';
    expect(paletteIconSrc(emoji, '#ef4444')).toBe(emoji);
    expect(paletteIconSrc('/uploads/icon.png', '#ef4444')).toBe('/uploads/icon.png');
    expect(paletteIconSrc('https://media.xenide.io/svgrepo/office/folder.svg', '#ef4444')).toContain('/render?');
  });

  it('shares concurrent icon searches and caches successes, but retries failures', async () => {
    const results = { results: [], total: 0, query: 'test', limit: 60 };
    const fetch = vi.fn()
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValue({ ok: true, json: async () => results });
    vi.stubGlobal('fetch', fetch);
    setPaletteUrl('https://cache.example.test/api/palette');

    await expect(findPaletteIcons({ q: 'test' })).rejects.toThrow('Offline');
    const first = findPaletteIcons({ q: 'test' });
    const second = findPaletteIcons({ q: 'test' });
    expect(first).toBe(second);
    await expect(first).resolves.toBe(results);
    await expect(findPaletteIcons({ q: 'test' })).resolves.toBe(results);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('monochrome icon hints', () => {
  it('marks single-colour Palette SVGs and leaves emoji alone', () => {
    const icon = 'https://media.xenide.io/svgrepo/office/folder.svg';
    expect(monoIconUrl(icon)).toBe(`${icon}?mono=1`);
    expect(hasMonoIcon(monoIconUrl(icon))).toBe(true);
    expect(paletteIconBase(`${icon}?mono=1`)).toBe(icon);
    const emoji = 'https://media.xenide.io/svgrepo/fluent-emoji/1f389.svg';
    expect(monoIconUrl(emoji)).toBe(emoji);
    expect(hasMonoIcon(emoji)).toBe(false);
  });

  it('masks through Palette, which is the only origin with CORS', () => {
    setPaletteUrl('https://palette.example.test');
    const icon = 'https://media.xenide.io/svgrepo/office/folder.svg';
    expect(paletteMaskSrc(`${icon}?mono=1`)).toBe(
      `https://palette.example.test/render?src=${encodeURIComponent(icon)}`,
    );
  });

  it('keeps existing query strings and never doubles the hint', () => {
    expect(monoIconUrl('https://media.xenide.io/svgrepo/a/b.svg?v=2')).toBe(
      'https://media.xenide.io/svgrepo/a/b.svg?v=2&mono=1',
    );
    const marked = 'https://media.xenide.io/svgrepo/a/b.svg?mono=1';
    expect(monoIconUrl(marked)).toBe(marked);
    expect(hasMonoIcon('https://media.xenide.io/svgrepo/a/b.svg?mono=10')).toBe(false);
  });

  it('reads Palette mono for a saved icon that has no hint', async () => {
    const icon = 'https://media.xenide.io/svgrepo/akar-interface-icons/378698-shield.svg';
    expect(paletteIconIdentity(icon)).toEqual({
      collection: 'akar-interface-icons',
      id: '378698-shield',
    });
    expect(knownIconMono(icon)).toBeNull();
    expect(knownIconMono('https://media.xenide.io/svgrepo/fluent-emoji/1f389.svg')).toBe(false);
    expect(knownIconMono('/uploads/logo.png')).toBe(false);
    setPaletteUrl('https://palette.example.test');
    const fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ mono: true }),
    });
    vi.stubGlobal('fetch', fetch);
    await expect(loadIconMono(icon)).resolves.toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      'https://palette.example.test/icons/akar-interface-icons/378698-shield',
      { headers: { Accept: 'application/json' } },
    );
    expect(knownIconMono(icon)).toBe(true);
  });
});
