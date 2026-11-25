"use client";

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Pencil as EditPencil,
  Eraser as Erase,
  ChevronDown as NavArrowDown,
  Sparkles as Sparks,
  Square,
  TriangleAlert as WarningTriangle,
} from "lucide-react";

import { Button } from "../../components/ui/Button";
import { trackSuiteEvent } from "../../lib/suite-analytics";
import { SuiteAiDraftEditor, suiteAiDraftFields } from "./ai-draft-editor";
import { classifySuiteHref, type SuiteAppSlug } from "../lib/apps";

const SuiteAiMarkdownMessage = lazy(() => import("./ai-message-markdown"));

export const SUITE_OPEN_ASK_AI_EVENT = "shellstack:open-ask-ai";
export const SUITE_ASK_AI_OPEN_KEY = "shellstack:shelly-open";
export const SUITE_ASK_AI_OPEN_QUERY = "shelly";
export const SUITE_MUTATED_EVENT = "shellstack:suite-mutated";
export const TURTLETIME_TIMER_MUTATED_EVENT = "tt-timer-mutated";

export type SuiteAskAiOpenDetail = {
  prompt?: string;
};

export function persistSuiteAskAiOpen(open: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (open) sessionStorage.setItem(SUITE_ASK_AI_OPEN_KEY, "1");
    else sessionStorage.removeItem(SUITE_ASK_AI_OPEN_KEY);
  } catch {
    // private mode / blocked storage
  }
}

export function readSuiteAskAiOpen(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(SUITE_ASK_AI_OPEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Stamp a destination path so the other app opens Shelly after SSO. */
export function pathWithSuiteAskAiOpen(path: string, open = true): string {
  const url = new URL((path || "/").trim() || "/", "http://local.invalid");
  url.searchParams.set(SUITE_ASK_AI_OPEN_QUERY, open ? "1" : "0");
  return `${url.pathname}${url.search}${url.hash}`;
}

/** An explicit app handoff wins over the destination's saved same-tab state. */
export function consumeSuiteAskAiOpenFromLocation(): boolean {
  if (typeof window === "undefined") return false;
  const url = new URL(window.location.href);
  const value = url.searchParams.get(SUITE_ASK_AI_OPEN_QUERY);
  if (value !== "1" && value !== "0") return readSuiteAskAiOpen();
  const open = value === "1";
  persistSuiteAskAiOpen(open);
  url.searchParams.delete(SUITE_ASK_AI_OPEN_QUERY);
  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
  return open;
}

export type SuiteAiActionStatus =
  "proposed" | "applied" | "cancelled" | "failed";

export interface SuiteAiAction {
  id: string;
  kind: string;
  status: SuiteAiActionStatus;
  summary: string;
  href?: string;
  error?: string;
  payload?: Record<string, unknown>;
}

let pendingAskAiPrompt: string | null = null;

/** Open the suite Ask AI panel from anywhere (Today card, command palette, …). */
export function openSuiteAskAi(detail?: SuiteAskAiOpenDetail): void {
  pendingAskAiPrompt = detail?.prompt?.trim() || null;
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SuiteAskAiOpenDetail>(SUITE_OPEN_ASK_AI_EVENT, {
      detail: detail ?? {},
    }),
  );
}

/** Consume a prompt queued before the panel mounted. */
export function consumePendingAskAiPrompt(): string | null {
  const next = pendingAskAiPrompt;
  pendingAskAiPrompt = null;
  return next;
}

export interface SuiteAiPreset {
  label: string;
  prompt: string;
}

/**
 * One-click entry point to Shelly as the guide for the whole suite. Every app ships
 * it first, so "where do I…?" works from anywhere — the answer comes from the
 * access-filtered Suite map in the workspace snapshot.
 */
export const SUITE_GUIDE_PRESET: SuiteAiPreset = {
  label: "How do I…?",
  prompt:
    "Act as my guide to the ShellStack apps. List briefly what each app I can open is for and how they connect, then ask which one I need help with. Do not read out my tasks, time or documents.",
};

export interface SuiteAiChatMessage {
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  actions?: SuiteAiAction[];
}

function notifySuiteMutated(actions?: SuiteAiAction[]): void {
  if (typeof window === "undefined" || !actions?.length) return;
  const kinds = actions.map((action) => action.kind);
  if (
    kinds.some(
      (kind) =>
        kind.includes("timer") ||
        kind.includes("time") ||
        kind.includes("hours"),
    )
  ) {
    window.dispatchEvent(new Event(TURTLETIME_TIMER_MUTATED_EVENT));
  }
  window.dispatchEvent(
    new CustomEvent(SUITE_MUTATED_EVENT, { detail: { kinds } }),
  );
}

/**
 * Suite-wide Ask AI chat — Notion-style continuous thread.
 * Lives in the sidebar (or any parent that mounts it). Not Kraken Deep Research.
 */
export function SuiteAiPanel({
  presets = [],
  emptyState = "Ask when you are ready — overdue work, a running timer, or anything else.",
  title = "Shelly AI",
  fetchChat,
  sendMessage,
  editMessage,
  cancelMessage,
  clearChat,
  brandIcon: BrandIcon,
  activityIcon: ActivityIcon,
  spinner: Spinner,
  open: openProp,
  onOpenChange,
  suiteAppBases,
  onSwitchApp,
  onSameAppNavigate,
  resolveAction,
  isWaitingForReply = false,
  chatRevision = 0,
}: {
  presets?: SuiteAiPreset[];
  emptyState?: ReactNode;
  title?: string;
  fetchChat: () => Promise<{
    messages: SuiteAiChatMessage[];
    configured: boolean;
    jobs?: Array<{ status?: string; error?: string }>;
  }>;
  sendMessage: (params: {
    prompt: string;
    signal?: AbortSignal;
  }) => Promise<{ messages: SuiteAiChatMessage[]; reply: string }>;
  /** Rewrite the thread from a user message. Falls back to sendMessage. */
  editMessage?: (params: {
    index: number;
    prompt: string;
    signal?: AbortSignal;
  }) => Promise<{ messages: SuiteAiChatMessage[]; reply: string }>;
  /** Stop the in-flight reply on the server. */
  cancelMessage?: () => Promise<{ messages?: SuiteAiChatMessage[] }>;
  clearChat: () => Promise<void>;
  brandIcon?: ComponentType<{ className?: string }>;
  activityIcon?: ComponentType<{ className?: string }>;
  spinner: ComponentType<{ className?: string }>;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Origins for each ShellStack app — used to intercept workspace links. */
  suiteAppBases?: Partial<Record<SuiteAppSlug, string>>;
  /** Cross-app SSO. Same-app links just navigate to `path`. */
  onSwitchApp?: (app: SuiteAppSlug, path: string) => void;
  /** Client-side same-app route change — keeps Shelly mounted. */
  onSameAppNavigate?: (path: string) => void;
  resolveAction?: (
    id: string,
    decision: "confirm" | "cancel",
    edits?: Record<string, unknown>,
  ) => Promise<{ messages: SuiteAiChatMessage[] }>;
  /** A durable background job is still preparing the assistant reply. */
  isWaitingForReply?: boolean;
  /** Refresh server messages without remounting the composer and losing its draft. */
  chatRevision?: number;
}) {
  const inputId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [resolvingId, setResolvingId] = useState("");
  const [actionDrafts, setActionDrafts] = useState<
    Record<string, Record<string, unknown>>
  >({});
  const open = openProp ?? uncontrolledOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      persistSuiteAskAiOpen(next);
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<SuiteAiChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(false);
  const [error, setError] = useState("");
  const [atBottom, setAtBottom] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingPromptRef = useRef<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const presetsWrapRef = useRef<HTMLDivElement>(null);
  const waiting = loading || isWaitingForReply;

  useEffect(() => {
    if (!open) {
      setPresetsOpen(false);
      return;
    }
    if (!presetsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !presetsWrapRef.current?.contains(event.target)
      ) {
        setPresetsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setPresetsOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, presetsOpen]);

  useEffect(() => {
    function onOpen(event: Event) {
      const detail = (event as CustomEvent<SuiteAskAiOpenDetail>).detail;
      const queued = detail?.prompt?.trim() || consumePendingAskAiPrompt();
      setOpen(true);
      if (queued) {
        pendingPromptRef.current = queued;
        setPrompt(queued);
      }
    }
    window.addEventListener(SUITE_OPEN_ASK_AI_EVENT, onOpen);
    return () => window.removeEventListener(SUITE_OPEN_ASK_AI_EVENT, onOpen);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    trackSuiteEvent("AI Chat Opened", { origin: "suite_panel" });
  }, [open]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setAtBottom(true);
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    setAtBottom(distance < 64);
  }, []);

  const hydrate = useCallback(async () => {
    setHydrating(true);
    setError("");
    try {
      const data = await fetchChat();
      setMessages(data.messages ?? []);
      if (!data.configured) {
        setError("ShellStack AI is not configured for this workspace yet.");
      } else {
        const latestJob = data.jobs?.[0];
        if (
          latestJob?.status === "failed" &&
          latestJob.error &&
          latestJob.error !== "Chat cleared." &&
          data.messages.at(-1)?.role !== "assistant"
        ) {
          setError(latestJob.error);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load Shelly AI.",
      );
    } finally {
      setHydrating(false);
    }
  }, [fetchChat]);

  useEffect(() => {
    if (!open) return;
    const queued = pendingPromptRef.current ?? consumePendingAskAiPrompt();
    pendingPromptRef.current = queued;
    void hydrate().then(() => {
      const pending = pendingPromptRef.current;
      pendingPromptRef.current = null;
      if (pending) setPrompt(pending);
    });
  }, [open, hydrate, chatRevision]);

  useEffect(() => {
    // A fresh thread opens at the greeting, not scrolled past it to the presets.
    if (open && atBottom && (messages.length > 0 || waiting)) scrollToBottom();
  }, [messages, waiting, open, atBottom, scrollToBottom]);

  useEffect(() => {
    if (!open) return;
    // Touch devices get the keyboard on an explicit tap only. Focusing on open
    // pushed the page out of view under the keyboard before the user asked to type.
    if (
      typeof matchMedia === "function" &&
      matchMedia("(pointer: coarse)").matches
    )
      return;
    textareaRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Warm the lazily-imported Markdown renderer as soon as the panel opens, so a
  // reply never flashes a placeholder while its chunk is still downloading.
  useEffect(() => {
    if (!open) return;
    void import("./ai-message-markdown").catch(() => {});
  }, [open]);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 176)}px`;
  }, [prompt, open]);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || waiting) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    setPrompt("");
    setAtBottom(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    trackSuiteEvent("AI Message Sent", {
      prompt_length: trimmed.length,
      page_path:
        typeof window !== "undefined" ? window.location.pathname : undefined,
      is_preset: presets.some((preset) => preset.prompt === trimmed),
      is_edit: false,
      has_attachment: false,
    });
    try {
      const result = await sendMessage({
        prompt: trimmed,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      const nextMessages = result.messages ?? [];
      setMessages(nextMessages);
      notifySuiteMutated(
        nextMessages.flatMap((message) => message.actions ?? []),
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setMessages((prev) =>
        prev[prev.length - 1]?.role === "user" &&
        prev[prev.length - 1]?.content === trimmed
          ? prev.slice(0, -1)
          : prev,
      );
      setPrompt(trimmed);
      setError(
        err instanceof Error
          ? err.message
          : "The AI request failed. Try again.",
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }

  function stop() {
    trackSuiteEvent("AI Message Cancelled");
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    if (!cancelMessage) return;
    void cancelMessage()
      .then((result) => {
        if (result?.messages) setMessages(result.messages);
      })
      .catch(() => {
        // Best-effort server cancel; the local abort already stopped the UI.
      });
  }

  function retry() {
    const lastUser = [...messages]
      .reverse()
      .find((message) => message.role === "user")?.content;
    setError("");
    if (lastUser) void ask(lastUser);
    else void hydrate();
  }

  async function saveEdit(index: number) {
    const trimmed = editDraft.trim();
    if (!trimmed || waiting) return;
    setEditingIndex(null);
    setEditDraft("");
    setError("");
    setAtBottom(true);
    setMessages((prev) => prev.slice(0, index));
    trackSuiteEvent("AI Message Sent", {
      prompt_length: trimmed.length,
      page_path:
        typeof window !== "undefined" ? window.location.pathname : undefined,
      is_preset: false,
      is_edit: true,
      has_attachment: false,
    });
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const result = editMessage
        ? await editMessage({
            index,
            prompt: trimmed,
            signal: controller.signal,
          })
        : await sendMessage({ prompt: trimmed, signal: controller.signal });
      if (controller.signal.aborted) return;
      const nextMessages = result.messages ?? [];
      setMessages(nextMessages);
      notifySuiteMutated(
        nextMessages.flatMap((message) => message.actions ?? []),
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof Error
          ? err.message
          : "The AI request failed. Try again.",
      );
      void hydrate();
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }

  async function handleCopy(index: number, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      window.setTimeout(
        () => setCopiedIndex((current) => (current === index ? null : current)),
        1500,
      );
    } catch {
      // clipboard unavailable
    }
  }

  async function handleClear() {
    if (loading) return;
    try {
      await clearChat();
      setMessages([]);
      setError("");
      trackSuiteEvent("AI Chat Cleared", {
        page_path:
          typeof window !== "undefined" ? window.location.pathname : undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not clear this chat.",
      );
    }
  }

  async function handleResolve(
    action: SuiteAiAction,
    decision: "confirm" | "cancel",
  ) {
    if (!resolveAction || resolvingId) return;
    const actionId = action.id;
    setResolvingId(actionId);
    setError("");
    try {
      const edits = decision === "confirm" ? actionDrafts[actionId] : undefined;
      const result = edits
        ? await resolveAction(actionId, decision, edits)
        : await resolveAction(actionId, decision);
      const nextMessages = result.messages ?? [];
      setMessages(nextMessages);
      trackSuiteEvent("AI Action Resolved", {
        decision,
        action_kind: action.kind,
        destructive: Boolean(action.payload?.destructive),
      });
      notifySuiteMutated(
        nextMessages.flatMap((message) => message.actions ?? []),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not apply that action.",
      );
    } finally {
      setResolvingId("");
    }
  }

  function onConversationClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const anchor = (event.target as HTMLElement | null)?.closest("a");
    if (!anchor || !suiteAppBases) return;
    const href = anchor.href;
    if (!href) return;
    const match = classifySuiteHref(
      href,
      suiteAppBases,
      window.location.origin,
    );
    if (!match) return;
    event.preventDefault();
    persistSuiteAskAiOpen(true);
    if (match.sameApp) {
      if (onSameAppNavigate) onSameAppNavigate(match.path);
      else window.location.assign(pathWithSuiteAskAiOpen(match.path));
      return;
    }
    const openPath = pathWithSuiteAskAiOpen(match.path);
    if (onSwitchApp) onSwitchApp(match.slug, openPath);
    else window.location.assign(new URL(openPath, href).toString());
  }

  if (!open) return null;

  // Only the newest reply gets the staggered word reveal; animating the whole
  // transcript would replay whenever the panel remounts mid-conversation.
  const lastAssistantIndex = messages.reduce(
    (found, message, index) => (message.role === "assistant" ? index : found),
    -1,
  );

  const Icon = BrandIcon ?? Sparks;

  return (
    <aside
      className="flex h-full min-h-0 flex-1 flex-col bg-ph-surface"
      data-test="suite-ask-ai-panel"
      aria-label={title}
    >
      <h2 className="sr-only">{title}</h2>

      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onClick={onConversationClick}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="suite-scroll-lock flex h-full flex-col gap-5 overflow-y-auto px-5 py-5"
        >
          {hydrating && messages.length === 0 ? (
            <div className="my-auto flex items-center justify-center gap-2 text-sm text-ph-subtle">
              <Spinner className="h-4 w-4 animate-spin" />
              Loading your chat…
            </div>
          ) : null}

          {!hydrating && messages.length === 0 && !error ? (
            <div className="my-auto flex w-full flex-col py-2">
              <p className="font-display text-base font-semibold text-ph-ink">
                How can I help?
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ph-subtle">
                {emptyState}
              </p>
              {presets.length > 0 ? (
                <div className="mt-5 flex w-full flex-col gap-2">
                  <p className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-ph-mutedtext">
                    Suggested
                  </p>
                  {presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => void ask(preset.prompt)}
                      disabled={waiting || hydrating}
                      className="group flex w-full items-center gap-2.5 rounded-xl border border-ph-border bg-ph-surface px-3.5 py-2.5 text-left text-sm text-ph-ink transition-[background-color,border-color,box-shadow] hover:border-[var(--ph-selected-border)] hover:bg-[var(--ph-surface-hover)] focus-visible:outline-hidden focus-visible:shadow-[var(--ph-focus-halo)] disabled:opacity-40"
                    >
                      <Sparks className="h-4 w-4 shrink-0 text-ph-brand" />
                      <span className="min-w-0 flex-1 truncate">
                        {preset.label}
                      </span>
                      <ArrowUp className="h-3.5 w-3.5 shrink-0 rotate-45 text-ph-mutedtext transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {messages.map((message, index) => {
            const isUser = message.role === "user";
            if (isUser) {
              if (editingIndex === index) {
                return (
                  <div
                    key={`user-${index}`}
                    className="suite-msg-in suite-msg-in--user flex justify-end"
                    data-test="ask-ai-user"
                  >
                    <div className="w-full max-w-[90%] space-y-2">
                      <textarea
                        autoFocus
                        value={editDraft}
                        onChange={(event) => setEditDraft(event.target.value)}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                          ) {
                            event.preventDefault();
                            void saveEdit(index);
                          }
                          if (event.key === "Escape") {
                            setEditingIndex(null);
                            setEditDraft("");
                          }
                        }}
                        rows={2}
                        data-test="ask-ai-edit-input"
                        className="w-full resize-none rounded-2xl border border-ph-border bg-ph-muted/60 px-3.5 py-2 text-sm leading-relaxed text-ph-ink outline-hidden focus-visible:border-[var(--ph-selected-border)] focus-visible:bg-ph-surface focus-visible:shadow-[var(--ph-focus-halo)]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIndex(null);
                            setEditDraft("");
                          }}
                          className="ph-btn ph-btn-secondary ph-btn-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          data-test="ask-ai-edit-save"
                          disabled={!editDraft.trim() || waiting}
                          onClick={() => void saveEdit(index)}
                          className="ph-btn ph-btn-primary ph-btn-xs"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div
                  key={`user-${index}`}
                  className="suite-msg-in suite-msg-in--user shrink-0 flex justify-end"
                  data-test="ask-ai-user"
                >
                  <div className="group flex w-full min-w-0 items-end justify-end gap-1.5">
                    <div
                      inert={waiting}
                      style={{ visibility: waiting ? "hidden" : undefined }}
                      className="mb-0.5 flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                    >
                      <button
                        type="button"
                        onClick={() => void handleCopy(index, message.content)}
                        aria-label={
                          copiedIndex === index
                            ? "Copied to clipboard"
                            : "Copy message"
                        }
                        title={
                          copiedIndex === index
                            ? "Copied to clipboard"
                            : "Copy message"
                        }
                        data-test="ask-ai-copy"
                        className="ph-btn ph-btn-ghost ph-btn-square ph-btn-xs h-7 w-7 text-ph-mutedtext"
                      >
                        {copiedIndex === index ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditDraft(message.content);
                          setEditingIndex(index);
                        }}
                        aria-label="Edit this message"
                        title="Edit this message"
                        data-test="ask-ai-edit"
                        className="ph-btn ph-btn-ghost ph-btn-square ph-btn-xs h-7 w-7 text-ph-mutedtext"
                      >
                        <EditPencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div
                      data-test="ask-ai-user-bubble"
                      className="w-fit min-w-0 max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md border border-ph-border/80 bg-ph-muted/70 px-3.5 py-2 text-sm leading-relaxed text-ph-ink [overflow-wrap:anywhere]"
                    >
                      {message.content}
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div
                key={`assistant-${index}`}
                className="flex shrink-0 items-start gap-2.5"
                data-test="ask-ai-assistant"
              >
                <span
                  className="suite-msg-avatar mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center text-ph-brand"
                  aria-hidden
                >
                  <Icon className="h-7 w-7" />
                </span>
                <div className="suite-msg-bubble min-w-0 flex-1 space-y-2.5 pt-0.5">
                  <div className="text-sm leading-relaxed text-ph-ink">
                    <Suspense
                      fallback={
                        // The chunk is pre-warmed above, so this only shows on a
                        // cold cache. Keep it invisible — a skeleton here reads
                        // as if it were part of the answer.
                        <span className="sr-only" role="status">
                          Rendering response…
                        </span>
                      }
                    >
                      <SuiteAiMarkdownMessage
                        markdown={message.content}
                        animate={index === lastAssistantIndex}
                      />
                    </Suspense>
                  </div>
                  {(message.actions ?? []).map((action) => (
                    <div
                      key={action.id}
                      data-test="ask-ai-action"
                      data-status={action.status}
                      className="rounded-[var(--ph-radius-surface)] border border-ph-border bg-ph-surface px-3 py-2 text-sm text-ph-ink"
                    >
                      <p className="font-medium">{action.summary}</p>
                      {action.payload && action.kind.startsWith("propose_") ? (
                        <details
                          className="mt-2"
                          data-test="ask-ai-workflow-preview"
                        >
                          <summary className="cursor-pointer rounded-sm text-xs text-ph-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                            Review proposed content and evidence
                          </summary>
                          {typeof action.payload.before === "string" ? (
                            <div className="mt-2">
                              <p className="text-xs font-medium text-ph-subtle">
                                Current description
                              </p>
                              <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words text-xs">
                                {action.payload.before}
                              </pre>
                            </div>
                          ) : null}
                          <div className="mt-2">
                            <p className="text-xs font-medium text-ph-subtle">
                              Proposed draft
                            </p>
                            <pre className="mt-1 max-h-80 overflow-auto whitespace-pre-wrap break-words text-xs">
                              {String(
                                action.payload.body ??
                                  action.payload.description ??
                                  JSON.stringify(
                                    action.payload.tasks ?? action.payload,
                                    null,
                                    2,
                                  ),
                              )}
                            </pre>
                          </div>
                          <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words text-xs text-ph-subtle">
                            {JSON.stringify(
                              action.kind === "propose_project_handover"
                                ? {
                                    project_id: action.payload.project_id,
                                    sources: action.payload.sources,
                                    task_versions: action.payload.task_versions,
                                  }
                                : action.kind === "propose_requirement_update"
                                  ? {
                                      source_url: action.payload.source_url,
                                      document_revision:
                                        action.payload.document_revision,
                                      task_updated_at:
                                        action.payload.task_updated_at,
                                    }
                                  : Object.fromEntries(
                                      Object.entries(action.payload).filter(
                                        ([key]) =>
                                          ![
                                            "body",
                                            "description",
                                            "before",
                                            "tasks",
                                          ].includes(key),
                                      ),
                                    ),
                              null,
                              2,
                            )}
                          </pre>
                        </details>
                      ) : null}
                      {action.status === "proposed" ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {suiteAiDraftFields(action.kind, action.payload) ? (
                            <button
                              type="button"
                              className="ph-btn ph-btn-secondary ph-btn-xs"
                              onClick={() =>
                                setActionDrafts((drafts) => ({
                                  ...drafts,
                                  [action.id]:
                                    drafts[action.id] ??
                                    suiteAiDraftFields(
                                      action.kind,
                                      action.payload,
                                    )!,
                                }))
                              }
                            >
                              Edit draft
                            </button>
                          ) : null}
                          <button
                            type="button"
                            data-test="ask-ai-action-confirm"
                            disabled={Boolean(resolvingId) || !resolveAction}
                            onClick={() =>
                              void handleResolve(action, "confirm")
                            }
                            className="ph-btn ph-btn-primary ph-btn-xs"
                          >
                            {resolvingId === action.id ? "Working…" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            data-test="ask-ai-action-cancel"
                            disabled={Boolean(resolvingId) || !resolveAction}
                            onClick={() => void handleResolve(action, "cancel")}
                            className="ph-btn ph-btn-secondary ph-btn-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : null}
                      {action.status === "proposed" &&
                      actionDrafts[action.id] ? (
                        <SuiteAiDraftEditor
                          kind={action.kind}
                          draft={actionDrafts[action.id]}
                          canAddTasks={Boolean(action.payload?.project_id)}
                          onChange={(draft) =>
                            setActionDrafts((drafts) => ({
                              ...drafts,
                              [action.id]: draft,
                            }))
                          }
                        />
                      ) : null}
                      {action.status === "applied" ? (
                        <p className="mt-1 text-xs text-ph-subtle">
                          Done
                          {action.href ? (
                            <>
                              {" · "}
                              <a
                                href={action.href}
                                className="text-ph-brand underline-offset-2 hover:underline"
                              >
                                Open
                              </a>
                            </>
                          ) : null}
                        </p>
                      ) : null}
                      {action.status === "cancelled" ? (
                        <p className="mt-1 text-xs text-ph-subtle">Cancelled</p>
                      ) : null}
                      {action.status === "failed" ? (
                        <p className="mt-1 text-xs text-ph-danger">
                          {action.error || "Could not apply that."}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {waiting ? (
            <div className="flex items-center gap-2.5" aria-hidden>
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center text-ph-brand"
                data-test="ask-ai-activity-avatar"
              >
                {ActivityIcon ? (
                  <ActivityIcon className="h-7 w-7" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </span>
              <div className="flex items-center gap-1.5 py-2">
                <span className="suite-think-dot h-1.5 w-1.5 rounded-full bg-ph-mutedtext" />
                <span className="suite-think-dot suite-think-dot--2 h-1.5 w-1.5 rounded-full bg-ph-mutedtext" />
                <span className="suite-think-dot suite-think-dot--3 h-1.5 w-1.5 rounded-full bg-ph-mutedtext" />
              </div>
            </div>
          ) : null}

          {waiting ? (
            <span className="sr-only" aria-live="polite">
              Assistant is responding…
            </span>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--ph-radius-surface)] border border-ph-danger/30 bg-ph-danger/10 px-3 py-2.5 text-sm text-ph-ink"
            >
              <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ph-danger" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ph-danger">
                  Something went wrong
                </p>
                <p className="mt-0.5 text-ph-subtle">{error}</p>
                <button
                  type="button"
                  onClick={retry}
                  disabled={waiting}
                  className="ph-btn ph-btn-secondary ph-btn-xs mt-2 gap-1.5"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {!atBottom ? (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
            <button
              type="button"
              onClick={() => scrollToBottom("smooth")}
              className="ph-btn ph-btn-ghost ph-btn-circle h-9 w-9 border border-ph-border bg-ph-surface text-ph-subtle shadow-[var(--ph-shadow-floating)]"
              aria-label="Scroll to latest"
              title="Scroll to latest"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        ref={presetsWrapRef}
        className="relative shrink-0 border-t border-ph-border bg-ph-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        {presetsOpen && presets.length > 0 ? (
          <div
            role="menu"
            aria-label="Workflows"
            className="absolute right-4 bottom-[calc(100%+0.5rem)] left-4 z-20 max-h-72 overflow-y-auto rounded-xl border border-ph-border bg-ph-surface p-1.5 shadow-[var(--ph-shadow-floating)]"
          >
            <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ph-mutedtext">
              Insert prompt template
            </p>
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                role="menuitem"
                aria-label={preset.label}
                onClick={() => {
                  setPrompt(preset.prompt);
                  setPresetsOpen(false);
                  if (
                    typeof matchMedia === "function" &&
                    matchMedia("(pointer: coarse)").matches
                  )
                    return;
                  window.setTimeout(() =>
                    textareaRef.current?.focus({ preventScroll: true }),
                  );
                }}
                className="flex w-full flex-col items-start gap-0.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--ph-surface-hover)] focus-visible:bg-[var(--ph-surface-hover)] focus-visible:outline-hidden"
              >
                <span className="flex w-full items-center gap-1.5 text-sm font-medium text-ph-ink">
                  <Sparks className="h-3.5 w-3.5 shrink-0 text-ph-brand" aria-hidden />
                  <span className="truncate">{preset.label}</span>
                </span>
                <span className="w-full truncate pl-5 text-xs text-ph-subtle">
                  {preset.prompt}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="suite-ai-composer rounded-2xl border border-ph-border bg-ph-surface px-3 pt-2.5 pb-2 shadow-xs transition-[border-color,box-shadow] focus-within:border-[var(--ph-selected-border)] focus-within:shadow-[var(--ph-focus-halo)]">
          <label htmlFor={inputId} className="sr-only">
            Ask a question
          </label>
          <textarea
            id={inputId}
            ref={textareaRef}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                setPresetsOpen(false);
                void ask(prompt);
              }
            }}
            placeholder="Ask anything…"
            rows={1}
            data-test="ask-ai-input"
            className="max-h-36 min-h-10 w-full resize-none bg-transparent text-sm leading-relaxed text-ph-ink outline-hidden placeholder:text-ph-mutedtext"
          />
          <div className="mt-1 flex h-8 items-center gap-1.5">
            {messages.length > 0 && presets.length > 0 ? (
              <button
                type="button"
                aria-label="Workflows"
                aria-haspopup="menu"
                aria-expanded={presetsOpen}
                disabled={waiting || hydrating}
                data-test="ask-ai-workflows"
                onClick={() => setPresetsOpen((prev) => !prev)}
                className="ph-btn ph-btn-ghost ph-btn-xs h-7 gap-1.5 rounded-lg px-2 text-xs text-ph-subtle hover:text-ph-ink"
              >
                <Sparks className="h-3.5 w-3.5 text-ph-brand" aria-hidden />
                Workflows
                <NavArrowDown
                  className={
                    presetsOpen
                      ? "h-3 w-3 transition-transform"
                      : "h-3 w-3 rotate-180 transition-transform"
                  }
                  aria-hidden
                />
              </button>
            ) : null}
            <div className="ml-auto flex items-center gap-1.5">
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={() => void handleClear()}
                  disabled={waiting}
                  data-test="ask-ai-clear"
                  className="ph-btn ph-btn-ghost ph-btn-xs h-7 gap-1 rounded-lg px-2 text-xs text-ph-subtle hover:text-ph-ink"
                >
                  <Erase className="h-3.5 w-3.5" aria-hidden />
                  Clear
                </button>
              ) : null}
              {waiting ? (
                <Button
                  type="button"
                  variant="neutral"
                  shape="circle"
                  size="sm"
                  onClick={stop}
                  data-test="ask-ai-stop"
                  className="shrink-0"
                  aria-label="Stop generating"
                  title="Stop generating"
                  icon={<Square className="h-3.5 w-3.5 fill-current" />}
                />
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  shape="circle"
                  size="sm"
                  onClick={() => {
                    setPresetsOpen(false);
                    void ask(prompt);
                  }}
                  disabled={!prompt.trim()}
                  data-test="ask-ai-send"
                  className="shrink-0"
                  aria-label="Send message"
                  title={
                    prompt.trim() ? "Send message" : "Write a message to send"
                  }
                  icon={<ArrowUp className="h-4 w-4" />}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
