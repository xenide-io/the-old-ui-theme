"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Landmark as Bridge3d, PlugZap as Plug, Filter, ChevronDown as NavArrowDown, ChevronUp as NavArrowUp, Search, X as Xmark } from 'lucide-react';
import { Button, Input, Modal, Tooltip } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface SuiteIntegrationPickerItem {
  id: string;
  label: string;
  description: string;
  icon?: ReactNode;
  categories?: string[];
  /** Product apps this toolkit can actually bridge. Empty means Shelly AI only. */
  bridgeTargets?: string[];
  authSchemes?: string[];
  connecting?: boolean;
  unavailableReason?: string;
}

export interface SuiteIntegrationAuthField {
  name: string;
  label: string;
  type?: "password" | "text" | "url";
}

export interface SuiteIntegrationAuthDetails {
  fields: SuiteIntegrationAuthField[];
  auth_scheme: string | null;
  managed: boolean;
}

export interface SuiteIntegrationAuthSelection {
  auth_scheme: string;
  auth_fields?: Record<string, string>;
}

export interface SuiteIntegrationPickerProps {
  open: boolean;
  items: SuiteIntegrationPickerItem[];
  connectedItems?: SuiteIntegrationPickerItem[];
  loading?: boolean;
  catalogLoading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onEndReached?: () => void;
  search?: string;
  onSearchChange?: (value: string) => void;
  category?: string;
  categories?: string[];
  onCategoryChange?: (value: string) => void;
  /**
   * When provided, the "App sync only" filter is controlled by the caller
   * (so it can refetch a bridge-filtered catalogue server-side). When omitted,
   * the picker filters the loaded items locally.
   */
  bridgeOnly?: boolean;
  onBridgeOnlyChange?: (value: boolean) => void;
  onClose: () => void;
  onConnect: (
    item: SuiteIntegrationPickerItem,
    auth?: SuiteIntegrationAuthSelection,
  ) => void | Promise<void>;
  onFetchAuthFields?: (
    item: SuiteIntegrationPickerItem,
    authScheme: string,
  ) => Promise<SuiteIntegrationAuthDetails>;
  onDisconnect?: (item: SuiteIntegrationPickerItem) => void;
  title?: string;
  description?: string;
  dataTest?: string;
  /** Host-specific context, such as the workspace to connect to. */
  headerContent?: ReactNode;
  /** Optional diagnostic notice when upstream Composio catalogue discovery is degraded. */
  catalogWarning?: string | null;
  compact?: boolean;
}

const DESCRIPTION_LIMIT = 90;

function IntegrationSkeletonCard() {
  return (
    <div
      className="flex min-h-36 min-w-0 animate-pulse flex-col justify-between rounded-[var(--ph-radius-surface)] border border-ph-border bg-ph-surface p-4"
      aria-hidden="true"
    >
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 shrink-0 rounded-md bg-ph-muted" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <div className="h-4 w-3/5 rounded-sm bg-ph-muted" />
          <div className="h-3 w-full rounded-sm bg-ph-muted" />
          <div className="h-3 w-4/5 rounded-sm bg-ph-muted" />
        </div>
      </div>
      <div className="mt-3 h-9 w-20 rounded-sm bg-ph-muted" />
    </div>
  );
}

const SKELETON_COUNT = 6;

const AUTH_SCHEME_LABELS: Record<string, string> = {
  API_KEY: "API key",
  BASIC_AUTH: "Basic auth",
  BEARER_TOKEN: "Bearer token",
  OAUTH2: "OAuth 2.0",
};

function authSchemeLabel(scheme: string) {
  const normalised = scheme.trim().toUpperCase();
  return (
    AUTH_SCHEME_LABELS[normalised] ??
    normalised
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function authSchemesFor(item: SuiteIntegrationPickerItem) {
  return Array.from(
    new Set(
      (item.authSchemes ?? [])
        .map((scheme) => scheme.trim().toUpperCase())
        .filter(Boolean),
    ),
  );
}

const BRIDGE_MARK: Record<string, { src: string; name: string }> = {
  turtletime: { src: "/turtletime-icon.svg", name: "TurtleTime" },
  tides: { src: "/tides-icon.svg", name: "Tides" },
  kraken: { src: "/kraken-icon.svg", name: "Kraken" },
  shellstack: { src: "/icon-shellstack.svg", name: "ShellStack" },
};

export function suiteAppsForIntegration(
  itemOrCategories:
    { bridgeTargets?: readonly string[] } | readonly string[] | undefined,
): string[] {
  if (
    !itemOrCategories ||
    Array.isArray(itemOrCategories) ||
    !("bridgeTargets" in itemOrCategories)
  ) {
    return [];
  }
  const explicit = itemOrCategories.bridgeTargets;
  if (!Array.isArray(explicit)) return [];
  return explicit.filter((app): app is string => app in BRIDGE_MARK);
}

export function SuiteIntegrationPicker({
  open,
  items,
  connectedItems = [],
  loading = false,
  catalogLoading = false,
  loadingMore = false,
  hasMore = false,
  onEndReached,
  search: controlledSearch,
  onSearchChange,
  category: controlledCategory,
  categories: controlledCategories,
  onCategoryChange,
  bridgeOnly: controlledBridgeOnly,
  onBridgeOnlyChange,
  onClose,
  onConnect,
  onFetchAuthFields,
  onDisconnect,
  title = "Integrate an app",
  description = "Connect an app to this workspace securely.",
  dataTest = "suite-integration-picker",
  headerContent,
  catalogWarning = null,
  compact = false,
}: SuiteIntegrationPickerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [bridgeOnlyInternal, setBridgeOnlyInternal] = useState(false);
  const categoryMenuRef = useRef<HTMLDivElement>(null);
  const categoryTriggerRef = useRef<HTMLButtonElement>(null);
  const categorySearchRef = useRef<HTMLInputElement>(null);
  const categoryOptionRefs = useRef<Record<string, HTMLButtonElement | null>>(
    {},
  );
  const pendingCategoryFocus = useRef<"trigger" | "search" | string | null>(
    null,
  );
  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const loadMoreInFlightRef = useRef(false);
  const sentinelVisibleRef = useRef(false);
  const authRequestRef = useRef(0);
  const [methodItem, setMethodItem] =
    useState<SuiteIntegrationPickerItem | null>(null);
  const [authItem, setAuthItem] = useState<{
    item: SuiteIntegrationPickerItem;
    scheme: string;
    fields: SuiteIntegrationAuthField[];
  } | null>(null);
  const [authValues, setAuthValues] = useState<Record<string, string>>({});
  const [authLoading, setAuthLoading] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [itemToDisconnect, setItemToDisconnect] =
    useState<SuiteIntegrationPickerItem | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);
  const [disconnectError, setDisconnectError] = useState<string | null>(null);
  const itemCategories = useMemo(
    () =>
      Array.from(
        new Set(items.flatMap((item) => item.categories ?? [])),
      ).sort(),
    [items],
  );
  const categories = controlledCategories ?? itemCategories;
  const activeSearch = controlledSearch ?? query;
  const activeCategory = controlledCategory ?? category;
  const bridgeOnly = controlledBridgeOnly ?? bridgeOnlyInternal;
  const setBridgeOnly = (value: boolean) => {
    setBridgeOnlyInternal(value);
    onBridgeOnlyChange?.(value);
  };
  const categoryLabel = (value: string) =>
    value
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  const catalogItems =
    onSearchChange || onCategoryChange
      ? items
      : items.filter((item) => {
          return (
            item.label
              .toLowerCase()
              .includes(activeSearch.trim().toLowerCase()) &&
            (activeCategory === "all" ||
              (item.categories ?? []).includes(activeCategory))
          );
        });
  const filtered =
    bridgeOnly && controlledBridgeOnly === undefined
      ? catalogItems.filter((item) => (item.bridgeTargets ?? []).length > 0)
      : catalogItems;
  const visibleCategories = categories.filter((value) =>
    categoryLabel(value)
      .toLowerCase()
      .includes(categoryQuery.trim().toLowerCase()),
  );
  const categoryValues = ["all", ...visibleCategories];
  const focusableCategory = categoryValues.includes(activeCategory)
    ? activeCategory
    : "all";

  function focusCategory(value: "trigger" | "search" | string) {
    pendingCategoryFocus.current = value;
  }

  function openCategoryMenu(focus: "search" | string | null = null) {
    setCategoryQuery("");
    if (focus) focusCategory(focus);
    setCategoryMenuOpen(true);
  }

  function closeCategoryMenu(restoreFocus = false) {
    if (restoreFocus) focusCategory("trigger");
    setCategoryMenuOpen(false);
  }

  function selectCategory(value: string) {
    setCategory(value);
    onCategoryChange?.(value);
    closeCategoryMenu(true);
  }

  function moveCategoryFocus(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    value: string,
  ) {
    const index = categoryValues.indexOf(value);
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown")
      nextIndex = (index + 1) % categoryValues.length;
    else if (event.key === "ArrowUp")
      nextIndex = (index - 1 + categoryValues.length) % categoryValues.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = categoryValues.length - 1;

    if (nextIndex === null) return;
    event.preventDefault();
    categoryOptionRefs.current[categoryValues[nextIndex]]?.focus();
  }

  function handleCategoryTriggerKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openCategoryMenu(activeCategory === "all" ? "all" : activeCategory);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openCategoryMenu(categoryValues.at(-1) ?? "all");
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCategoryMenu("search");
    }
  }

  function resetAuthForm() {
    authRequestRef.current += 1;
    setAuthItem(null);
    setAuthValues({});
    setAuthLoading(false);
    setAuthError(null);
  }

  function closeAuthForm() {
    if (authSubmitting) return;
    resetAuthForm();
  }

  async function prepareConnection(
    item: SuiteIntegrationPickerItem,
    scheme: string,
  ) {
    setMethodItem(null);
    setAuthError(null);
    setConnectionError(null);
    setAuthValues({});

    if (!onFetchAuthFields) {
      try {
        await onConnect(item, { auth_scheme: scheme });
      } catch (cause) {
        setConnectionError(
          cause instanceof Error ? cause.message : "Could not connect the app.",
        );
      }
      return;
    }

    const requestId = authRequestRef.current + 1;
    authRequestRef.current = requestId;
    setAuthItem({ item, scheme, fields: [] });
    setAuthLoading(true);
    try {
      const details = await onFetchAuthFields(item, scheme);
      if (requestId !== authRequestRef.current) return;
      const resolvedScheme = details.auth_scheme ?? scheme;
      if (details.managed) {
        setAuthItem(null);
        await onConnect(item, { auth_scheme: resolvedScheme });
      } else if (details.fields.length === 0) {
        setAuthItem(null);
        await onConnect(item, {
          auth_scheme: resolvedScheme,
          auth_fields: {},
        });
      } else {
        setAuthItem({ item, scheme: resolvedScheme, fields: details.fields });
      }
    } catch (cause) {
      if (requestId === authRequestRef.current) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not load authentication details.";
        setAuthError(message);
        setConnectionError(message);
      }
    } finally {
      if (requestId === authRequestRef.current) setAuthLoading(false);
    }
  }

  function connectItem(item: SuiteIntegrationPickerItem) {
    setConnectionError(null);
    const schemes = authSchemesFor(item);
    if (schemes.length > 1) {
      setMethodItem(item);
      return;
    }
    if (schemes.length === 1) {
      void prepareConnection(item, schemes[0]);
      return;
    }
    void (async () => {
      try {
        await onConnect(item);
      } catch (cause) {
        setConnectionError(
          cause instanceof Error ? cause.message : "Could not connect the app.",
        );
      }
    })();
  }

  function requestDisconnect(item: SuiteIntegrationPickerItem) {
    setDisconnectError(null);
    setItemToDisconnect(item);
  }

  async function disconnectItem() {
    if (!onDisconnect || !itemToDisconnect) return;
    setDisconnecting(true);
    setDisconnectError(null);
    try {
      await onDisconnect(itemToDisconnect);
      setItemToDisconnect(null);
    } catch (cause) {
      setDisconnectError(
        cause instanceof Error
          ? cause.message
          : "Could not disconnect the app.",
      );
    } finally {
      setDisconnecting(false);
    }
  }

  async function submitAuthForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authItem) return;
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      await onConnect(authItem.item, {
        auth_scheme: authItem.scheme,
        auth_fields: authValues,
      });
      resetAuthForm();
    } catch (cause) {
      setAuthError(
        cause instanceof Error ? cause.message : "Could not connect the app.",
      );
    } finally {
      setAuthSubmitting(false);
    }
  }

  useEffect(() => {
    if (!categoryMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!categoryMenuRef.current?.contains(event.target as Node)) {
        closeCategoryMenu();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCategoryMenu(true);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
    // closeCategoryMenu only updates stable React setters and refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryMenuOpen]);

  useEffect(() => {
    const target = pendingCategoryFocus.current;
    if (!target) return;
    pendingCategoryFocus.current = null;

    if (target === "trigger") categoryTriggerRef.current?.focus();
    else if (target === "search") categorySearchRef.current?.focus();
    else categoryOptionRefs.current[target]?.focus();
  }, [activeCategory, categoryMenuOpen, categoryQuery, visibleCategories]);

  useEffect(() => {
    if (!loadingMore) loadMoreInFlightRef.current = false;
  }, [loadingMore]);

  useEffect(() => {
    const root = scrollViewportRef.current;
    const sentinel = loadMoreSentinelRef.current;
    if (!open || !root || !sentinel) {
      sentinelVisibleRef.current = false;
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Only auto-load on the rising edge of the sentinel becoming visible.
        // Without this, shrinking the list (search / category / App sync
        // only) leaves the sentinel pinned in view and each re-armed observer
        // fires again, chain-loading the whole catalog page after page.
        if (!entry.isIntersecting) {
          sentinelVisibleRef.current = false;
          return;
        }
        if (sentinelVisibleRef.current) return;
        sentinelVisibleRef.current = true;
        if (
          loadMoreInFlightRef.current ||
          !hasMore ||
          !onEndReached ||
          loading ||
          catalogLoading ||
          loadingMore
        ) {
          return;
        }
        loadMoreInFlightRef.current = true;
        onEndReached();
      },
      { root, rootMargin: "0px 0px 120px", threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [catalogLoading, hasMore, loading, loadingMore, onEndReached, open]);

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={title}
        description={description}
        size={compact ? "lg" : "xl"}
        dataTest={dataTest}
        className={cn(
          "!flex flex-col",
          compact
            ? "!h-[min(42rem,calc(100dvh-2rem))] !max-h-[calc(100dvh-2rem)] p-0 [&>.ph-modal-header]:px-4 [&>.ph-modal-header]:py-3"
            : "!h-[min(46rem,calc(100dvh-2rem))] !max-h-[calc(100dvh-2rem)]",
        )}
        bodyClassName={cn(
          "!flex min-h-0 flex-1 flex-col !overflow-hidden",
          compact && "!m-0 !p-4",
        )}
      >
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            compact ? "gap-2.5" : "gap-3",
          )}
          data-compact={compact || undefined}
        >
          {headerContent ? <div className="shrink-0">{headerContent}</div> : null}
          {connectionError ? (
            <p className="shrink-0 text-sm text-ph-danger" role="alert">
              {connectionError}
            </p>
          ) : null}
          {catalogWarning ? (
            <div
              role="status"
              data-test={`${dataTest}-catalog-warning`}
              className="shrink-0 rounded-[var(--ph-radius-control)] border border-[var(--ph-warning)]/35 bg-[var(--ph-warning-bg)] px-3 py-2 text-xs leading-5 text-[var(--ph-warning-text)]"
            >
              {catalogWarning}
            </div>
          ) : null}
          <div
            className={cn(
              "relative z-20 grid shrink-0 items-center",
              compact
                ? "gap-2 md:grid-cols-[minmax(0,1fr)_12rem_auto]"
                : "gap-2.5 md:grid-cols-[minmax(0,1fr)_13.5rem_auto]",
            )}
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ph-subtle"
                aria-hidden
              />
              <Input
                value={activeSearch}
                onChange={(event) => {
                  setQuery(event.target.value);
                  onSearchChange?.(event.target.value);
                }}
                placeholder="Search apps..."
                aria-label="Search apps"
                className={cn(
                  "pl-10",
                  compact &&
                    "h-9 min-h-9 text-sm [@media(pointer:coarse)]:min-h-11",
                )}
              />
            </div>
            <div ref={categoryMenuRef} className="relative">
              <button
                ref={categoryTriggerRef}
                id={`${dataTest}-category`}
                type="button"
                className={cn(
                  "ph-input flex w-full items-center justify-between text-left",
                  compact &&
                    "h-9 min-h-9 text-sm [@media(pointer:coarse)]:min-h-11",
                )}
                aria-haspopup="listbox"
                aria-expanded={categoryMenuOpen}
                aria-controls={
                  categoryMenuOpen ? `${dataTest}-category-options` : undefined
                }
                aria-label="Filter by category"
                onClick={() => {
                  if (categoryMenuOpen) closeCategoryMenu();
                  else openCategoryMenu();
                }}
                onKeyDown={handleCategoryTriggerKeyDown}
              >
                <span className="flex items-center gap-2">
                  <Filter
                    className="h-4 w-4 shrink-0 text-ph-subtle"
                    aria-hidden
                  />
                  <span>
                    {activeCategory === "all"
                      ? "All apps"
                      : categoryLabel(activeCategory)}
                  </span>
                </span>
                <NavArrowDown
                  className={`h-4 w-4 transition-transform ${categoryMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              {categoryMenuOpen ? (
                <div className="absolute z-20 mt-2 flex max-h-[min(18rem,calc(100dvh-16rem))] w-full max-w-full flex-col overflow-hidden rounded-[var(--ph-radius-overlay)] border border-[var(--ph-border-control)] bg-[var(--ph-surface-overlay)] p-2 shadow-[var(--ph-shadow-floating)]">
                  <Input
                    ref={categorySearchRef}
                    value={categoryQuery}
                    onChange={(event) => setCategoryQuery(event.target.value)}
                    placeholder="Search categories..."
                    aria-label="Search categories"
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        categoryOptionRefs.current[categoryValues[0]]?.focus();
                      } else if (event.key === "Escape") {
                        event.preventDefault();
                        closeCategoryMenu(true);
                      }
                    }}
                  />
                  <div
                    id={`${dataTest}-category-options`}
                    role="listbox"
                    aria-label="Integration categories"
                    className="mt-2 max-h-48 min-h-0 flex-1 overflow-y-auto"
                    data-test="integration-category-options"
                  >
                    {categoryValues.map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="option"
                        aria-selected={activeCategory === value}
                        tabIndex={value === focusableCategory ? 0 : -1}
                        ref={(element) => {
                          categoryOptionRefs.current[value] = element;
                        }}
                        className={`flex w-full min-w-0 items-center rounded-[var(--ph-radius-control)] px-3 py-2 text-left text-sm break-words focus-visible:outline-hidden focus-visible:shadow-[var(--ph-focus-halo)] ${activeCategory === value ? "bg-[var(--ph-selected-bg)] text-[var(--ph-selected-text)] shadow-[inset_0_0_0_1px_var(--ph-selected-border)]" : "text-ph-ink hover:bg-[var(--ph-surface-hover)]"}`}
                        onClick={() => selectCategory(value)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            event.preventDefault();
                            closeCategoryMenu(true);
                          } else if (
                            event.key === "Enter" ||
                            event.key === " "
                          ) {
                            event.preventDefault();
                            selectCategory(value);
                          } else moveCategoryFocus(event, value);
                        }}
                      >
                        {value === "all" ? "All apps" : categoryLabel(value)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <label
              className="inline-flex w-fit shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-medium text-ph-ink md:justify-self-end"
              data-test={`${dataTest}-bridge-only`}
            >
              <input
                type="checkbox"
                role="switch"
                className="ph-toggle"
                checked={bridgeOnly}
                onChange={(event) => setBridgeOnly(event.target.checked)}
                aria-label="App sync only"
              />
              <Bridge3d className="h-3.5 w-3.5 shrink-0 text-ph-subtle" aria-hidden />
              <span>App sync only</span>
            </label>
          </div>

          <div
            ref={scrollViewportRef}
            data-test={`${dataTest}-viewport`}
            className="min-h-0 w-full flex-1 overflow-y-auto px-0.5 pb-2 pt-0.5 pr-1.5"
          >
            {loading || catalogLoading ? (
              <div
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                aria-label="Loading apps"
              >
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <IntegrationSkeletonCard key={index} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="flex min-h-40 flex-col items-center justify-center rounded-[var(--ph-radius-surface)] border border-dashed border-ph-border px-4 py-8 text-center"
                data-test={`${dataTest}-empty`}
              >
                <p className="text-sm font-medium text-ph-ink">
                  No matching apps found
                </p>
                <p className="mt-1 max-w-md text-xs text-ph-subtle">
                  {activeSearch.trim() || activeCategory !== "all" || bridgeOnly
                    ? "Try clearing your search or category filters."
                    : "No apps are currently available in this catalogue."}
                </p>
                {activeSearch.trim() ||
                activeCategory !== "all" ||
                bridgeOnly ? (
                  <Button
                    type="button"
                    variant="tertiary"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      setQuery("");
                      onSearchChange?.("");
                      selectCategory("all");
                      if (bridgeOnly) setBridgeOnly(false);
                    }}
                  >
                    Reset filters
                  </Button>
                ) : null}
              </div>
            ) : (
              <div
                className={
                  compact
                    ? "space-y-2"
                    : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                }
              >
                {filtered.map((item) => {
                  const isExpanded = expanded === item.id;
                  const longDescription =
                    item.description.length > DESCRIPTION_LIMIT;
                  const bridgeApps = suiteAppsForIntegration(item);
                  const schemes = authSchemesFor(item);
                  const text =
                    isExpanded || !longDescription
                      ? item.description
                      : `${item.description.slice(0, DESCRIPTION_LIMIT).trimEnd()}...`;
                  if (compact)
                    return (
                      <div
                        key={item.id}
                        className="flex min-w-0 items-center gap-3 rounded-lg border border-ph-border bg-ph-surface p-3"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ph-muted text-ph-ink">
                          {item.icon ?? (
                            <Plug className="h-4 w-4" aria-hidden />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-semibold text-ph-ink">
                            {item.label}
                          </p>
                          <p className="mt-0.5 hidden text-xs leading-5 text-ph-subtle sm:block">
                            {text}
                          </p>
                          {longDescription ? (
                            <button
                              type="button"
                              className="hidden text-xs font-medium text-ph-brand sm:inline"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpanded(isExpanded ? null : item.id)
                              }
                            >
                              {isExpanded ? "See less" : "See more"}
                            </button>
                          ) : null}
                          {schemes.length || bridgeApps.length ? (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              {schemes.map((scheme) => (
                                <span
                                  key={scheme}
                                  className="rounded border border-ph-border bg-ph-muted/50 px-1.5 py-0.5 text-[0.6875rem] text-ph-mutedtext"
                                  data-test={`${dataTest}-${item.id}-auth-${scheme.toLowerCase()}`}
                                >
                                  {authSchemeLabel(scheme)}
                                </span>
                              ))}
                              {bridgeApps.map((app) => (
                                <Tooltip
                                  key={app}
                                  content={`Also available in ${BRIDGE_MARK[app].name}`}
                                  side="top"
                                >
                                <img
                                  src={BRIDGE_MARK[app].src}
                                  alt=""
                                  className="h-4 w-4"
                                  data-test={`${dataTest}-${item.id}-app-${app}`}
                                />
                                </Tooltip>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="shrink-0"
                          disabled={
                            Boolean(item.unavailableReason) || item.connecting
                          }
                          onClick={() => connectItem(item)}
                          aria-label={`Connect ${item.label}`}
                        >
                          {item.connecting
                            ? "Connecting…"
                            : (item.unavailableReason ?? "Connect")}
                        </Button>
                      </div>
                    );
                  return (
                    <div
                      key={item.id}
                      className="flex min-w-0 flex-col justify-between gap-3 rounded-[var(--ph-radius-surface)] border border-ph-border bg-ph-surface p-3.5"
                    >
                      <button
                        type="button"
                        className="min-w-0 text-left"
                        onClick={() =>
                          longDescription &&
                          setExpanded(isExpanded ? null : item.id)
                        }
                        aria-expanded={longDescription ? isExpanded : undefined}
                      >
                        <span className="flex items-start gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ph-muted text-ph-ink">
                            {item.icon ?? (
                              <Plug className="h-4 w-4" aria-hidden />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-ph-ink">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block text-xs leading-4 text-ph-subtle">
                              {text}
                            </span>
                            {longDescription ? (
                              <span className="mt-1 block text-xs font-medium text-ph-brand">
                                {isExpanded ? "See less" : "See more"}{" "}
                                {isExpanded ? (
                                  <NavArrowUp className="inline h-3 w-3" />
                                ) : (
                                  <NavArrowDown className="inline h-3 w-3" />
                                )}
                              </span>
                            ) : null}
                          </span>
                        </span>
                      </button>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          {bridgeApps.length > 0 ? (
                            <div
                              className="flex flex-wrap items-center gap-1"
                              aria-label="Syncs into ShellStack apps"
                            >
                              {bridgeApps.map((app) => {
                                const mark = BRIDGE_MARK[app];
                                if (!mark) return null;
                                return (
                                  <Tooltip
                                    key={app}
                                    content={`Syncs into ${mark.name}`}
                                    side="top"
                                  >
                                    <img
                                      src={mark.src}
                                      alt=""
                                      className="h-4 w-4"
                                      data-test={`${dataTest}-${item.id}-app-${app}`}
                                    />
                                  </Tooltip>
                                );
                              })}
                            </div>
                          ) : null}
                          {schemes.length > 0 ? (
                            <div
                              className="flex flex-wrap gap-1"
                              aria-label="Connection methods"
                            >
                              {schemes.map((scheme) => (
                                <span
                                  key={scheme}
                                  className="rounded-full border border-ph-border bg-ph-muted px-2 py-0.5 text-[0.6875rem] font-medium text-ph-subtle"
                                  data-test={`${dataTest}-${item.id}-auth-${scheme.toLowerCase()}`}
                                >
                                  {authSchemeLabel(scheme)}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="shrink-0"
                          disabled={
                            Boolean(item.unavailableReason) || item.connecting
                          }
                          onClick={() => connectItem(item)}
                        >
                          <span className="flex items-center gap-1.5">
                            <Plug className="h-3.5 w-3.5" aria-hidden />
                            {item.connecting
                              ? "Connecting..."
                              : (item.unavailableReason ?? "Connect")}
                          </span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {loadingMore
                  ? Array.from({ length: 3 }, (_, index) => (
                      <IntegrationSkeletonCard key={`loading-${index}`} />
                    ))
                  : null}
              </div>
            )}
            <div ref={loadMoreSentinelRef} className="h-1" aria-hidden="true" />
          </div>

          {connectedItems.length > 0 && onDisconnect ? (
            <div className="max-h-40 shrink-0 space-y-2 overflow-y-auto border-t border-ph-border pt-3 pr-1">
              <h3 className="font-medium text-ph-ink">Connected apps</h3>
              {connectedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--ph-radius-surface)] border border-ph-border bg-[var(--ph-surface-inset)] p-3"
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm text-ph-ink">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => requestDisconnect(item)}
                  >
                    <span className="flex items-center gap-1.5">
                      <Xmark className="h-4 w-4" aria-hidden />
                      Disconnect
                    </span>
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={itemToDisconnect !== null}
        onClose={() => {
          if (!disconnecting) setItemToDisconnect(null);
        }}
        title="Disconnect app"
        description="This will stop syncing data from this app."
        size="sm"
        zIndex={220}
        dataTest={`${dataTest}-disconnect-confirmation`}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="tertiary"
              onClick={() => setItemToDisconnect(null)}
              disabled={disconnecting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => void disconnectItem()}
              disabled={disconnecting}
              data-test={`${dataTest}-disconnect-confirm`}
            >
              {disconnecting ? "Disconnecting..." : "Disconnect app"}
            </Button>
          </div>
        }
      >
        {disconnectError ? (
          <p className="text-sm text-ph-danger" role="alert">
            {disconnectError}
          </p>
        ) : null}
        <p className="text-sm text-ph-ink">
          Disconnect {itemToDisconnect?.label}? You can reconnect it later.
        </p>
      </Modal>

      <Modal
        open={Boolean(methodItem)}
        onClose={() => setMethodItem(null)}
        title={
          methodItem
            ? `Connect ${methodItem.label}`
            : "Choose connection method"
        }
        description="Choose how you want to connect this app."
        size="sm"
        zIndex={200}
        dataTest={`${dataTest}-auth-method`}
      >
        {methodItem ? (
          <div className="space-y-2">
            {authSchemesFor(methodItem).map((scheme) => (
              <button
                key={scheme}
                type="button"
                className="flex w-full items-center justify-between rounded-[var(--ph-radius-control)] border border-ph-border bg-ph-surface px-3 py-3 text-left text-sm text-ph-ink transition-[background-color,border-color,box-shadow] hover:border-[var(--ph-selected-border)] hover:bg-[var(--ph-surface-hover)] focus-visible:outline-hidden focus-visible:shadow-[var(--ph-focus-halo)]"
                onClick={() => void prepareConnection(methodItem, scheme)}
                data-test={`${dataTest}-choose-${scheme.toLowerCase()}`}
              >
                <span className="font-medium">{authSchemeLabel(scheme)}</span>
                <span className="text-xs text-ph-subtle">Select</span>
              </button>
            ))}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(authItem)}
        onClose={closeAuthForm}
        title={
          authItem ? `${authItem.item.label} authentication` : "Authentication"
        }
        description="Enter the credentials required by Composio. They are sent securely to the ShellStack API."
        size="md"
        zIndex={210}
        dataTest={`${dataTest}-auth-form`}
      >
        {authLoading ? (
          <p className="text-sm text-ph-subtle">
            Loading authentication fields...
          </p>
        ) : authItem ? (
          <form
            className="space-y-4"
            onSubmit={(event) => void submitAuthForm(event)}
          >
            {authError ? (
              <p className="text-sm text-ph-danger" role="alert">
                {authError}
              </p>
            ) : null}
            {authItem.fields.length === 0 && authError ? (
              <Button
                type="button"
                variant="tertiary"
                onClick={() =>
                  void prepareConnection(authItem.item, authItem.scheme)
                }
              >
                Try again
              </Button>
            ) : null}
            {authItem.fields.map((field) => (
              <Input
                key={field.name}
                label={field.label}
                type={field.type ?? "password"}
                required
                value={authValues[field.name] ?? ""}
                onChange={(event) =>
                  setAuthValues((current) => ({
                    ...current,
                    [field.name]: event.target.value,
                  }))
                }
                autoComplete="off"
                data-test={`${dataTest}-auth-field-${field.name}`}
              />
            ))}
            <div className="flex justify-end gap-2 border-t border-ph-border pt-4">
              <Button
                type="button"
                variant="tertiary"
                onClick={closeAuthForm}
                disabled={authSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={authSubmitting}>
                {authSubmitting ? "Connecting..." : "Connect"}
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </>
  );
}
