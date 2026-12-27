"use client";

import { ArrowRight, RefreshCw } from 'lucide-react';
import type { ReactNode } from "react";
import { Tooltip } from "../../components/ui/Tooltip";
import { cn } from "../lib/cn";
import { date as suiteDate } from "../lib/dates";
import { SuiteAppIcon } from "../icons/suite-app-icon";
import { SuiteIcon } from "../icons/suite-icon";
type LucideIcon = import("react").ComponentType<
  import("react").SVGProps<SVGSVGElement>
>;

export type SuiteAppSlug =
  "shellstack" | "tides" | "turtletime" | "kraken" | "shelly";

const APP_META: Record<SuiteAppSlug, { name: string }> = {
  shellstack: { name: "ShellStack" },
  tides: { name: "Tides" },
  turtletime: { name: "TurtleTime" },
  kraken: { name: "Kraken" },
  shelly: { name: "ShellHub" },
};

const SUITE_APPS: SuiteAppSlug[] = [
  "shellstack",
  "tides",
  "turtletime",
  "kraken",
  "shelly",
];

export function sourceToSuiteApp(source: string): SuiteAppSlug {
  const normalised = source.trim().toLowerCase();
  if (
    normalised === "tides" ||
    normalised === "turtletime" ||
    normalised === "kraken" ||
    normalised === "shelly"
  ) {
    return normalised;
  }
  return "shellstack";
}

export function suiteAppLabel(source: string): string {
  return APP_META[sourceToSuiteApp(source)].name;
}

const SOURCE_APP_LOGOS: Record<SuiteAppSlug, string> = {
  shellstack: "/icon-shellstack.svg",
  tides: "/tides-icon.svg",
  turtletime: "/turtletime-icon.svg",
  kraken: "/kraken-icon.svg",
  shelly: "/shellhub-icon.svg",
};

/** Actual product favicon/logo for suite notification rows. */
export function SourceAppGlyph({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  const app = sourceToSuiteApp(source);
  return (
    // These assets are copied into each product's public directory.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={SOURCE_APP_LOGOS[app]}
      alt=""
      className={cn("h-7 w-7 shrink-0 rounded-[var(--ph-radius-control)] object-contain", className)}
    />
  );
}

function formatLongDate(date = new Date()): string {
  return suiteDate(date).format("D MMMM");
}

export function SuiteAppStrip({
  className,
  icons,
}: {
  className?: string;
  icons?: Partial<Record<SuiteAppSlug, ReactNode>>;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-2.5",
        className,
      )}
      aria-label="ShellStack suite apps"
    >
      {SUITE_APPS.map((app) => (
        <div
          key={app}
          className="flex items-center gap-2 rounded-full border border-ph-border bg-ph-surface px-2.5 py-1.5 shadow-xs"
        >
          {icons?.[app] ?? <SuiteAppIcon app={app} size="sm" />}
          <span className="text-xs font-medium text-ph-subtle">
            {APP_META[app].name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AnimatedSun({ className }: { className?: string }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="animatedSunCenter" x1="0" y1="0" x2="40" y2="40">
          <stop stopColor="#f59e0b" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
      </defs>
      {/* ponytail: static rays + soft opacity pulse; spin was too busy for a sticky header */}
      <g className="origin-center opacity-80 motion-safe:animate-[pulse_8s_ease-in-out_infinite] motion-reduce:animate-none">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <line
            key={angle}
            x1="20"
            y1="5"
            x2="20"
            y2="9"
            stroke="#fbbf24"
            strokeWidth="1.75"
            strokeLinecap="round"
            transform={`rotate(${angle} 20 20)`}
          />
        ))}
      </g>
      <circle cx="20" cy="20" r="9" fill="url(#animatedSunCenter)" />
    </svg>
  );
}

export function AnimatedMoon({ className }: { className?: string }) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="animatedMoonBody" x1="0" y1="0" x2="40" y2="40">
          <stop stopColor="#a5b4fc" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <path
        d="M34 21.3A15 15 0 1 1 18.7 6a12 12 0 0 0 15.3 15.3Z"
        fill="url(#animatedMoonBody)"
      />
      <g className="opacity-70 motion-safe:animate-[pulse_10s_ease-in-out_infinite] motion-reduce:animate-none">
        <circle cx="29" cy="10" r="1.2" fill="#c7d2fe" />
        <circle cx="34" cy="16" r="0.9" fill="#c7d2fe" />
      </g>
    </svg>
  );
}

/** Sun through the day, moon from 18:00 to 06:00. */
export function TodayTimeIcon({ className }: { className?: string }) {
  const hour = new Date().getHours();
  const isNight = hour >= 18 || hour < 6;
  return isNight ? (
    <AnimatedMoon className={className} />
  ) : (
    <AnimatedSun className={className} />
  );
}
export function TodayTopBar({
  refreshing,
  loading,
  onRefresh,
  appIcon,
  appName,
}: {
  refreshing?: boolean;
  loading?: boolean;
  onRefresh: () => void;
  appIcon?: ReactNode;
  appName?: string;
}) {
  const icon = appIcon ?? (
    <TodayTimeIcon className="h-6 w-6 sm:h-7 sm:w-7 text-amber-500" />
  );
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="hidden shrink-0 sm:block" aria-hidden="true">
          {icon}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="ph-page-title font-display font-semibold text-ph-ink">
            Today
          </h1>
          {appName ? (
            <span className="rounded-[var(--ph-radius-control)] bg-ph-muted px-2 py-0.5 text-[length:var(--ph-type-overline)] font-semibold uppercase tracking-wide text-ph-subtle">
              {appName}
            </span>
          ) : null}
          <span className="text-sm text-ph-subtle">{formatLongDate()}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center">
        <Tooltip
          content={refreshing ? "Refreshing today" : "Refresh today"}
          side="bottom"
        >
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing || loading}
            className="ph-btn ph-btn-ghost ph-btn-square press-subtle h-10 w-10 text-ph-subtle"
            data-test="today-refresh"
            aria-label={refreshing ? "Refreshing today" : "Refresh today"}
          >
            <RefreshCw
              className={cn("suite-icon-motion suite-icon-rotate h-4 w-4", refreshing && "animate-spin")}
              aria-hidden
            />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

export function getTodayGreeting(
  user?: { first_name?: string; name?: string; email?: string },
  stats?: { taskCount?: number; overdueCount?: number; hours?: number },
): string {
  const hour = new Date().getHours();
  let period = "morning";
  if (hour >= 12 && hour < 17) period = "afternoon";
  else if (hour >= 17 && hour < 21) period = "evening";
  else if (hour >= 21 || hour < 5) period = "night";

  const name =
    user?.first_name ||
    user?.name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    null;

  let greeting = `Good ${period}`;
  if (name) greeting += `, ${name}`;

  const taskCount = stats?.taskCount ?? 0;
  const overdueCount = stats?.overdueCount ?? 0;
  const hours = stats?.hours ?? 0;

  if (overdueCount > 0) {
    return `${greeting}. ${taskCount} task${taskCount === 1 ? "" : "s"} due today, ${overdueCount} overdue.`;
  }
  if (taskCount > 0) {
    return `${greeting}. ${taskCount} task${taskCount === 1 ? "" : "s"} due today.`;
  }
  if (hours > 0) {
    return `${greeting}. ${hours} hour${hours === 1 ? "" : "s"} logged today.`;
  }
  if (period === "evening" || period === "night") {
    return `${greeting}. Nice work — time to wrap up.`;
  }
  return `${greeting}. Clear queue — take a nice, deep breath.`;
}

export function TodayHero({
  message = "Take a nice, deep breath.",
  brief,
  briefMeta,
  action,
  illustration,
}: {
  message?: ReactNode;
  /** AI / local focus brief under the greeting. */
  brief?: ReactNode;
  briefMeta?: ReactNode;
  action?: ReactNode;
  illustration?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-5 border-b border-ph-border-subtle pb-6 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {illustration}
        <div className="min-w-0">
          <p
            key={typeof message === "string" ? message : "hero"}
            className="today-hero max-w-2xl font-display text-lg font-semibold tracking-tight text-ph-ink sm:text-xl"
          >
            {message}
          </p>
          {brief ? (
            <div className="mt-2 max-w-xl" data-test="today-focus-brief">
              <p className="text-sm leading-relaxed text-ph-subtle">{brief}</p>
              {briefMeta ? (
                <p className="mt-1.5 text-xs text-ph-mutedtext">{briefMeta}</p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      {action ? <div className="w-full shrink-0 sm:w-72">{action}</div> : null}
    </div>
  );
}

export type TodayPrimaryAccent =
  "tides" | "turtletime" | "kraken" | "shellstack" | "neutral";

/**
 * Compact primary CTA for Today — one action per app.
 * Colours live in suite-skin (.today-primary-action); no idle animation.
 */
export function TodayPrimaryAction({
  label,
  description,
  icon,
  accent = "neutral",
  onClick,
  href,
  loading = false,
  active = false,
  className,
  dataTest = "today-primary-action",
}: {
  label: string;
  description?: string;
  icon?: ReactNode;
  accent?: TodayPrimaryAccent;
  onClick?: () => void;
  href?: string;
  loading?: boolean;
  /** e.g. timer already running */
  active?: boolean;
  className?: string;
  dataTest?: string;
}) {
  const classes = cn(
    "today-primary-action group relative flex w-full max-w-md items-center gap-3 overflow-hidden rounded-[var(--ph-radius-surface)] px-3.5 py-2.5 text-left transition-colors focus-visible:outline-hidden focus-visible:shadow-[var(--ph-focus-halo)] sm:px-4 sm:py-3",
    `today-primary-action--${accent}`,
    active && "today-primary-action--active",
    loading && "pointer-events-none opacity-70",
    className,
  );

  const body = (
    <>
      <span className="today-primary-action__icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--ph-radius-control)] sm:h-10 sm:w-10">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold tracking-tight sm:text-base">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-xs opacity-80 sm:text-sm">
            {description}
          </span>
        ) : null}
      </span>
      <span
        className="today-primary-action__chevron shrink-0 text-base opacity-60 transition-[transform,opacity] group-hover:translate-x-0.5 group-hover:opacity-100"
        aria-hidden
      >
        →
      </span>
    </>
  );

  if (href && !onClick) {
    return (
      <a
        href={href}
        className={classes}
        data-test={dataTest}
        aria-busy={loading}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={classes}
      data-test={dataTest}
      aria-busy={loading}
    >
      {body}
    </button>
  );
}

export function TodayEmptyAction({
  illustration,
  title,
  description,
  actionLabel,
  actionIcon,
  href,
  onClick,
  dataTest,
}: {
  illustration?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionIcon?: ReactNode;
  href?: string;
  onClick?: () => void;
  dataTest?: string;
}) {
  return (
    <div
      className="rounded-[var(--ph-radius-surface)] border border-ph-border-subtle bg-ph-surface px-5 py-6 text-left"
      data-test={dataTest}
    >
      {illustration ? (
        <div className="mb-3 flex justify-center">{illustration}</div>
      ) : null}
      <p className="text-sm font-semibold text-ph-ink">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ph-subtle">
          {description}
        </p>
      ) : null}
      {actionLabel && (href || onClick) ? (
        href ? (
          <a
            href={href}
            className="ph-btn ph-btn-link mt-3 text-sm"
          >
            {actionIcon ? (
              <span className="ph-btn-icon suite-icon-motion suite-icon-nudge">
                {actionIcon}
              </span>
            ) : null}
            {actionLabel}
          </a>
        ) : (
          <button
            type="button"
            onClick={onClick}
            className="ph-btn ph-btn-link mt-3 text-sm"
          >
            {actionIcon ? (
              <span className="ph-btn-icon suite-icon-motion suite-icon-nudge">
                {actionIcon}
              </span>
            ) : null}
            {actionLabel}
          </button>
        )
      ) : null}
    </div>
  );
}

/** Daily work queue and contextual rail; both stay in the page's scroll flow. */
export function TodayLayout({
  primary,
  main,
  aside,
  className,
}: {
  primary?: ReactNode;
  main: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("mt-5 space-y-6 sm:mt-6", className)}
      data-test="today-layout"
    >
      {primary ? <div className="max-w-md">{primary}</div> : null}
      <div className={cn("grid gap-8 lg:items-start", aside && "lg:grid-cols-[minmax(0,1fr)_minmax(15rem,19rem)]")}>
        <div className="min-w-0 space-y-8">{main}</div>
        {aside ? (
          <aside className="min-w-0 space-y-5">
            {aside}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Today Ask AI CTA — opens the suite assistant (not Kraken Deep Research).
 * Prefer onClick → openSuiteAskAi(); href is a fallback only.
 */
export function TodayAskAiCard({
  title = "Shelly AI",
  description = "Ask about your workspace, draft something, or look a fact up online.",
  cta = "Ask",
  className,
  onClick,
  href,
}: {
  title?: string;
  description?: string;
  cta?: string;
  className?: string;
  onClick?: () => void;
  href?: string;
}) {
  const classes = cn(
    "suite-press group flex w-full items-start rounded-[var(--ph-radius-surface)] border border-ph-border/70 bg-ph-surface px-4 py-3.5 text-left transition-[background-color,border-color,box-shadow] hover:border-ph-brand/35 hover:bg-[var(--ph-surface-hover)] hover:shadow-[var(--ph-shadow-raised)] focus-visible:outline-hidden focus-visible:shadow-[var(--ph-focus-halo)] sm:px-5",
    className,
  );

  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="font-display text-sm font-bold tracking-tight text-ph-ink">
            {title}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-ph-brand transition group-hover:underline">
            {cta}
            <ArrowRight
              className="suite-icon-motion suite-icon-nudge h-3.5 w-3.5"
              aria-hidden
            />
          </span>
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-ph-subtle">
          {description}
        </span>
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={classes}
        data-test="today-ask-ai"
      >
        {body}
      </button>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} data-test="today-ask-ai">
        {body}
      </a>
    );
  }

  return (
    <div className={classes} data-test="today-ask-ai">
      {body}
    </div>
  );
}

export function TodaySection({
  icon: Icon,
  iconClassName,
  title,
  description,
  action,
  testId,
  children,
}: {
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <section data-test={testId} className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--ph-radius-control)]",
              iconClassName ?? "bg-ph-muted text-ph-ink",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 className="font-display text-lg font-semibold tracking-tight text-ph-ink">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-ph-subtle">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {action ? <div className="pl-11 sm:shrink-0 sm:pl-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function TodayPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "today-panel rounded-[var(--ph-radius-surface)] border border-ph-border-subtle bg-ph-surface p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TodayEmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-[var(--ph-radius-surface)] border border-dashed border-ph-border/80 bg-[var(--ph-surface-inset)] px-5 py-8 text-center">
      <p className="text-sm font-semibold text-ph-ink">{title}</p>
      {description ? (
        <p className="mt-1.5 text-sm leading-relaxed text-ph-subtle">
          {description}
        </p>
      ) : null}
    </div>
  );
}
