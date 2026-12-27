import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  act,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SuiteFloatingAssistant } from "./floating-assistant";
import type { CompanionCue } from "./companion-provider";
import { Modal } from "../../components/ui/Modal";

let main: HTMLElement, anchor: HTMLButtonElement;
const props = {
  open: false,
  onOpenChange: vi.fn(),
  avatar: <span>Kiki</span>,
  chatAvatar: <span>Kiki</span>,
  title: "Kiki",
  status: "Ready",
  motion: false,
  children: <p>Chat</p>,
};
beforeEach(() => {
  vi.stubGlobal("innerWidth", 1280);
  vi.stubGlobal("innerHeight", 900);
  // jsdom lacks PointerEvent; fireEvent.pointer* also drops clientX without it.
  class TestPointerEvent extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  vi.stubGlobal("PointerEvent", TestPointerEvent);
  main = document.createElement("main");
  main.id = "main-content";
  document.body.append(main);
  anchor = document.createElement("button");
  main.append(anchor);
  main.getBoundingClientRect = () => ({
    left: 280,
    top: 56,
    right: 1280,
    bottom: 900,
    width: 1000,
    height: 844,
    x: 280,
    y: 56,
    toJSON() {},
  });
  anchor.getBoundingClientRect = () => ({
    left: 600,
    top: 300,
    right: 700,
    bottom: 340,
    width: 100,
    height: 40,
    x: 600,
    y: 300,
    toJSON() {},
  });
});
afterEach(() => {
  cleanup();
  main.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("drags the friend across the content area and remembers the home", () => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  });
  const view = render(<SuiteFloatingAssistant {...props} />);
  const friend = screen.getByRole("button", { name: "Open assistant: Kiki" });
  expect(friend).toHaveStyle({ left: "1212px", top: "832px" });
  fireEvent.pointerDown(friend, {
    button: 0,
    pointerId: 1,
    clientX: 1240,
    clientY: 860,
  });
  fireEvent.pointerMove(window, {
    pointerId: 1,
    clientX: 1040,
    clientY: 740,
  });
  fireEvent.pointerUp(window, {
    pointerId: 1,
    clientX: 1040,
    clientY: 740,
  });
  const moved = screen.getByRole("button", { name: "Open assistant: Kiki" });
  // Released near the bottom, so it sticks to that edge instead of the middle.
  expect(moved).toHaveStyle({ left: "1012px", top: "832px" });
  expect(store.get("suite:companion-home")).toBe(
    JSON.stringify({ ox: 720, oy: 764 }),
  );
  expect(props.onOpenChange).not.toHaveBeenCalled();
  view.unmount();
  render(<SuiteFloatingAssistant {...props} />);
  expect(
    screen.getByRole("button", { name: "Open assistant: Kiki" }),
  ).toHaveStyle({ left: "1012px", top: "832px" });
});

it("opens a full-height right drawer instead of a floating chat card", () => {
  const view = render(<SuiteFloatingAssistant {...props} open />);
  const friend = screen.getByRole("button", { name: "Open assistant: Kiki" });
  const drawer = screen.getByRole("dialog", { name: "Kiki AI teammate" });
  expect(drawer.tagName).toBe("ASIDE");
  expect(drawer).toHaveStyle({
    top: "0px",
    right: "0px",
    bottom: "0px",
    width: "420px",
    height: "100%",
  });
  expect(friend).toHaveStyle({ opacity: "0", pointerEvents: "none" });
  expect(view.container).not.toContainElement(friend);
  expect(friend.closest(".suite-companion-stage")).toHaveStyle({
    zIndex: "2147483647",
  });
});

it("docks the open panel inside the content card on a wide window", () => {
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(min-width: 64rem)",
    media: query,
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener);
    },
    addListener: (listener: () => void) => listeners.add(listener),
    removeListener: (listener: () => void) => listeners.delete(listener),
    dispatchEvent: () => true,
  }));
  const view = render(<SuiteFloatingAssistant {...props} open />);
  const drawer = screen.getByRole("dialog", { name: "Kiki AI teammate" });
  expect(drawer).toHaveAttribute("data-docked", "true");
  expect(drawer.className).toContain("suite-docked-panel");
  expect(drawer.style.top).toBe("calc(var(--suite-window-gap, 0.5rem) + 1px)");
  expect(drawer.style.right).toBe("calc(var(--suite-window-gap, 0.5rem) + 1px)");
  expect(drawer.style.bottom).toBe(
    "calc(var(--suite-window-gap, 0.5rem) + 1px)",
  );
  expect(drawer.style.height).toBe("auto");
  expect(drawer.style.width).toBe("420px");
  expect(drawer.style.borderRadius).toContain("0.75rem");
  expect(document.documentElement.style.getPropertyValue("--suite-assistant-dock")).toBe(
    "420px",
  );
  view.unmount();
  expect(
    document.documentElement.style.getPropertyValue("--suite-assistant-dock"),
  ).toBe("");
});

it("keeps chat interactive inside modal focus boundaries without losing its draft", async () => {
  const onClose = vi.fn();
  const onOpenChange = vi.fn();
  const content = (open: boolean) => (
    <>
      <SuiteFloatingAssistant {...props} open onOpenChange={onOpenChange}>
        <input aria-label="Draft" />
      </SuiteFloatingAssistant>
      <Modal open={open} onClose={onClose} title="Review">
        <input aria-label="Modal field" />
      </Modal>
    </>
  );
  const view = render(content(false));
  const draft = screen.getByRole("textbox", { name: "Draft" });
  fireEvent.change(draft, { target: { value: "Keep this draft" } });
  view.rerender(content(true));
  const modal = screen.getByRole("dialog", { name: "Review" });
  await waitFor(() => expect(modal).toContainElement(draft));
  await waitFor(() =>
    expect(document.querySelector(".suite-companion-stage")).toHaveAttribute(
      "data-dialog",
      "true",
    ),
  );
  draft.focus();
  expect(draft).toHaveFocus();
  fireEvent.pointerDown(draft);
  fireEvent.keyDown(draft, { key: "Escape" });
  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(onClose).not.toHaveBeenCalled();
  expect(draft).toHaveValue("Keep this draft");
  view.rerender(content(false));
  await waitFor(() => expect(draft).toBeInTheDocument());
  await waitFor(() =>
    expect(document.querySelector(".suite-companion-stage")).toHaveAttribute(
      "data-dialog",
      "false",
    ),
  );
  expect(screen.getByRole("textbox", { name: "Draft" })).toBe(draft);
  expect(draft).toHaveValue("Keep this draft");
});

it("summons keyboard-accessible tools, invokes only the selected action, and returns home", async () => {
  const action = vi.fn(),
    dismiss = vi.fn(),
    Icon = () => <span />;
  const cue: CompanionCue = {
    anchor,
    mode: "menu",
    label: "Choose a tool",
    tools: [
      { id: "summarise", label: "Summarise", icon: Icon, onSelect: action },
      {
        id: "improve",
        label: "Improve writing",
        icon: Icon,
        onSelect: vi.fn(),
      },
    ],
  };
  const view = render(
    <SuiteFloatingAssistant {...props} cue={cue} onDismissCue={dismiss} />,
  );
  await waitFor(() =>
    expect(screen.getByRole("menuitem", { name: "Summarise" })).toHaveFocus(),
  );
  expect(action).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
  expect(
    screen.getByRole("menuitem", { name: "Improve writing" }),
  ).toHaveFocus();
  fireEvent.click(screen.getByRole("menuitem", { name: "Summarise" }));
  expect(action).toHaveBeenCalledOnce();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(dismiss).toHaveBeenCalledOnce();
  expect(anchor).toHaveFocus();
  view.rerender(<SuiteFloatingAssistant {...props} cue={null} />);
  expect(
    screen.getByRole("button", { name: "Open assistant: Kiki" }),
  ).toHaveStyle({ left: "1212px", top: "832px" });
});

it("offers a click-me invitation, reacts to hover and opens the chat", async () => {
  vi.useFakeTimers();
  const onOpenChange = vi.fn();
  render(
    <SuiteFloatingAssistant
      {...props}
      motion
      onOpenChange={onOpenChange}
    />,
  );
  expect(screen.queryByTestId("assistant-invite")).toBeNull();
  await act(async () => vi.advanceTimersByTime(2300));
  const invite = screen.getByTestId("assistant-invite");
  expect(invite).toHaveTextContent("Click me");
  expect(invite).toHaveAttribute("aria-hidden", "true");

  const friend = screen.getByRole("button", { name: "Open assistant: Kiki" });
  fireEvent.click(friend);
  expect(onOpenChange).toHaveBeenCalledWith(true);
  fireEvent.pointerEnter(friend);
  expect(
    friend.querySelector("[data-assistant-avatar]"),
  ).toHaveAttribute("data-hover", "true");
  fireEvent.pointerLeave(friend);
  expect(
    friend.querySelector("[data-assistant-avatar]"),
  ).not.toHaveAttribute("data-hover");
});

it("does not fake completion during work; only a real outcome starts the return timer", async () => {
  vi.useFakeTimers();
  const dismiss = vi.fn();
  const cue: CompanionCue = {
    anchor,
    mode: "work",
    label: "Calculating forecast",
    motion: "jump",
  };
  const view = render(
    <SuiteFloatingAssistant {...props} cue={cue} onDismissCue={dismiss} />,
  );
  await act(async () => vi.advanceTimersByTime(10000));
  expect(dismiss).not.toHaveBeenCalled();
  expect(
    screen.getByRole("button", { name: "Open assistant: Kiki" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("button", { name: "Open assistant: Kiki" }),
  ).toHaveStyle({ pointerEvents: "none" });
  expect(
    document.querySelector('[data-test="assistant-particles"]'),
  ).toBeNull();
  view.rerender(
    <SuiteFloatingAssistant
      {...props}
      cue={{ ...cue, mode: "success", label: "Preview ready" }}
      onDismissCue={dismiss}
    />,
  );
  expect(
    document.querySelector('[data-test="assistant-particles"]'),
  ).not.toBeNull();
  await act(async () => vi.advanceTimersByTime(1500));
  expect(dismiss).toHaveBeenCalledOnce();
});
