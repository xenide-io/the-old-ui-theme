/**
 * The single source of truth for the ShellStack app family — used by the
 * app switcher, mobile bottom nav, launchpad, and cross-app navigation.
 * Slugs double as accent keys (see icons/app-accents.ts) and data-test
 * suffixes (`switch-app-${slug}`, `suite-nav-${slug}`).
 */

export type SuiteAppSlug =
  | 'shellstack'
  | 'tides'
  | 'turtletime'
  | 'kraken'
  | 'shelly';

export interface SuiteAppDefinition {
  slug: SuiteAppSlug;
  name: string;
  description: string;
  /** Public asset path — every app hosts its suite icon. */
  icon: string;
  /** Landing route used after cross-app SSO redirect. */
  landing: string;
  /** Env var carrying the app's base URL (dev fallback included). */
  baseUrlEnv: string;
  baseUrlFallback: string;
}

/** Display order — launchpad first, then by daily workflow. */
export const SUITE_APPS: readonly SuiteAppDefinition[] = [
  {
    slug: 'shellstack',
    name: 'ShellStack',
    description: 'Organisation and billing',
    icon: '/icon-shellstack.svg',
    landing: '/home',
    baseUrlEnv: 'NEXT_PUBLIC_PORTAL_URL',
    baseUrlFallback: 'http://localhost:3002',
  },
  {
    slug: 'tides',
    name: 'Tides',
    description: 'Projects and tasks',
    icon: '/tides-icon.svg',
    landing: '/today',
    baseUrlEnv: 'NEXT_PUBLIC_TIDES_URL',
    baseUrlFallback: 'http://localhost:3001',
  },
  {
    slug: 'turtletime',
    name: 'TurtleTime',
    description: 'Time tracking',
    icon: '/turtletime-icon.svg',
    landing: '/tracker',
    baseUrlEnv: 'NEXT_PUBLIC_TURTLETIME_URL',
    baseUrlFallback: 'http://localhost:3000',
  },
  {
    slug: 'kraken',
    name: 'Kraken',
    description: 'Documents and knowledge',
    icon: '/kraken-icon.svg',
    landing: '/ask',
    baseUrlEnv: 'NEXT_PUBLIC_KRAKEN_URL',
    baseUrlFallback: 'http://localhost:3003',
  },
  {
    slug: 'shelly',
    name: 'ShellHub',
    description: 'AI teammates',
    icon: '/shellhub-icon.svg',
    landing: '/today',
    baseUrlEnv: 'NEXT_PUBLIC_SHELLY_URL',
    baseUrlFallback: 'http://localhost:3004',
  },
] as const;

export const SUITE_APP_MAP: Readonly<Record<SuiteAppSlug, SuiteAppDefinition>> =
  Object.fromEntries(SUITE_APPS.map((app) => [app.slug, app])) as Record<
    SuiteAppSlug,
    SuiteAppDefinition
  >;

/**
 * Host-injected base URLs. Vite apps cannot read `process.env` at runtime, so
 * they call `setSuiteAppBaseUrls()` at boot; env vars remain the Next fallback.
 */
let suiteAppBaseUrlOverrides: Partial<Record<SuiteAppSlug, string>> = {};

export function setSuiteAppBaseUrls(
  overrides: Partial<Record<SuiteAppSlug, string>>,
): void {
  suiteAppBaseUrlOverrides = { ...suiteAppBaseUrlOverrides, ...overrides };
}

/** Resolve an app's base URL: host override, then env var, then dev fallback. */
export function suiteAppBaseUrl(slug: SuiteAppSlug): string {
  const def = SUITE_APP_MAP[slug];
  const fromEnv =
    typeof process !== 'undefined' && process.env
      ? process.env[def.baseUrlEnv]
      : undefined;
  return (suiteAppBaseUrlOverrides[slug] || fromEnv || def.baseUrlFallback).replace(
    /\/$/,
    '',
  );
}

const SOURCE_APP_SLUG: Record<string, SuiteAppSlug> = {
  turtletime: 'turtletime',
  tides: 'tides',
  kraken: 'kraken',
  shelly: 'shelly',
  portal: 'shellstack',
  shellstack: 'shellstack',
};

export function suiteAppSlugForNotificationSource(
  sourceApp: string | null | undefined,
): SuiteAppSlug | null {
  return SOURCE_APP_SLUG[(sourceApp || '').toLowerCase()] ?? null;
}

/**
 * Suite notification links are often stored as `/dashboard/...` relative to the
 * *source* app. Resolving them with the current product origin opens the wrong
 * app — prefix with that app's base URL instead.
 */
export function resolveSuiteNotificationHref(
  href: string | null | undefined,
  sourceApp: string | null | undefined,
): string {
  const value = (href || '').trim();
  if (!value) return '';
  if (/^(https?:|mailto:|\/\/)/i.test(value)) return value;
  const path = value.startsWith('/') ? value : `/${value}`;
  const slug = suiteAppSlugForNotificationSource(sourceApp);
  if (!slug) return path;
  return `${suiteAppBaseUrl(slug)}${path}`;
}

export interface SuiteHrefTarget {
  slug: SuiteAppSlug;
  path: string;
  sameApp: boolean;
}

/** Match a URL to a suite app origin so Ask AI links can switch apps. */
export function classifySuiteHref(
  href: string,
  bases: Partial<Record<SuiteAppSlug, string>>,
  currentOrigin = '',
): SuiteHrefTarget | null {
  let url: URL;
  try {
    url = new URL(href, currentOrigin || 'http://local.invalid');
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  for (const slug of Object.keys(bases) as SuiteAppSlug[]) {
    const base = bases[slug];
    if (!base) continue;
    try {
      if (new URL(base).origin !== url.origin) continue;
    } catch {
      continue;
    }
    const path = `${url.pathname}${url.search}${url.hash}` || '/';
    return {
      slug,
      path,
      sameApp: Boolean(currentOrigin && url.origin === currentOrigin),
    };
  }
  return null;
}
