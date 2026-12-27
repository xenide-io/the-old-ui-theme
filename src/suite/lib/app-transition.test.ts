import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SUITE_COMPANION_PALETTES,
  SUITE_HANDOFF_LINK_DOT,
  SUITE_HANDOFF_LINK_PATH,
  startSuiteAppTransition,
  suiteTransitionBackground,
  suiteTransitionSurface,
} from "./app-transition";

const rect = (left: number, top: number, width: number, height: number) =>
  ({
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    x: left,
    y: top,
    toJSON() {},
  }) as DOMRect;

function avatar() {
  const node = document.createElement("span");
  node.setAttribute("data-assistant-avatar", "");
  node.innerHTML =
    '<svg data-companion="dot"><g class="terminal-body"><path fill="var(--ph-canvas)" stroke="url(#g)" /><g class="face-pose"><path d="M22 28 L26 28" /></g></g></svg>';
  node.getBoundingClientRect = () => rect(1300, 800, 56, 56);
  document.body.appendChild(node);
  return node;
}

beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
  document.documentElement.style.backgroundColor = "";
  document.documentElement.style.overflow = "";
  sessionStorage.clear();
  window.name = "";
});

afterEach(() => {
  document.body.innerHTML = "";
  window.name = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("startSuiteAppTransition", () => {
  it("no-ops when motion is reduced", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const handle = startSuiteAppTransition("tides");
    expect(document.getElementById("suite-app-transition")).toBeNull();
    await expect(handle.ready).resolves.toBeUndefined();
  });

  it("does nothing for a new-tab launch", () => {
    const handle = startSuiteAppTransition("tides", { enabled: false });
    expect(document.getElementById("suite-app-transition")).toBeNull();
    expect(handle.cover).toBeTypeOf("function");
  });

  it("renders both paired gelatin spheres even when .jelly-look contains face <path> nodes", async () => {
    const body =
      "M14 9 C14 9 24 9 32 9 C40 9 50 9 50 9 C56.627 9 62 14.373 62 21 C62 21 62 32 62 32 C62 32 62 43 62 43 C62 49.627 56.627 55 50 55 C50 55 40 55 32 55 C24 55 14 55 14 55 C7.373 55 2 49.627 2 43 C2 43 2 32 2 32 C2 32 2 21 2 21 C2 14.373 7.373 9 14 9 Z";
    const node = document.createElement("span");
    node.setAttribute("data-assistant-avatar", "");
    node.innerHTML =
      `<svg data-companion="dot"><g class="jelly-hop"><g class="jelly"><g>` +
      `<path d="${body}" fill="url(#old)" stroke="url(#old)" />` +
      `<path class="jelly-glint" d="${body}" fill="url(#old)" />` +
      `<g class="jelly-look"><g><path d="M22 28 L26 28" /><path d="M26 38 Q32 43 38 38" /></g></g>` +
      `<path class="friend-detail" d="M32 32" />` +
      `</g></g></g></svg>`;
    node.getBoundingClientRect = () => rect(1300, 800, 56, 56);
    document.body.appendChild(node);

    const handle = startSuiteAppTransition("tides");
    const overlay = document.getElementById("suite-app-transition");
    const shape = overlay?.querySelector<SVGPathElement>(
      ".jelly > g > path:not(.jelly-glint)",
    );
    expect(shape?.getAttribute("d")).toBe(body);
    expect(overlay?.querySelector(".suite-handoff-dot")).toBeNull();

    await handle.ready;
    await handle.cover();
    expect(shape?.getAttribute("d")).toBe(SUITE_HANDOFF_LINK_PATH);
    expect(shape?.getAttribute("fill")).toMatch(/^url\(#suite-handoff-jelly-\d+\)$/);
    const dot = overlay?.querySelector<SVGGElement>(".suite-handoff-dot");
    expect(dot).not.toBeNull();
    expect(dot?.closest(".jelly-look")).toBeNull();
    expect(dot?.querySelector("path")?.getAttribute("d")).toBe(
      SUITE_HANDOFF_LINK_DOT,
    );
  });

  it("walks the companion to the centre, changes palette, then closes the iris", async () => {
    avatar();
    const handle = startSuiteAppTransition("tides");

    const overlay = document.getElementById("suite-app-transition");
    expect(overlay).not.toBeNull();
    expect(document.getElementById("root")?.hasAttribute("inert")).toBe(true);
    expect(overlay?.querySelector("img")).toBeNull();
    expect(overlay?.querySelector("[data-suite-handoff-cue]")).toBeNull();
    expect(
      overlay?.querySelectorAll("[data-suite-handoff-companion]").length,
    ).toBe(1);

    await handle.ready;
    await handle.cover();
    expect(overlay?.querySelector("[data-suite-handoff-cover]")).not.toBeNull();
    const stages = overlay?.querySelectorAll<HTMLElement>(
      "[data-suite-handoff-companion]",
    );
    expect(stages?.[0]?.querySelector(".suite-handoff-dot")).not.toBeNull();
  });

  it("re-skins the link as the destination app's gelatin", async () => {
    avatar();
    const handle = startSuiteAppTransition("kraken");
    const overlay = document.getElementById("suite-app-transition");
    await handle.ready;
    await handle.cover();
    const target = overlay?.querySelectorAll<HTMLElement>(
      "[data-suite-handoff-companion]",
    )[0];
    const fill = target
      ?.querySelector(".terminal-body > path")
      ?.getAttribute("fill");
    expect(fill).toMatch(/^url\(#suite-handoff-jelly-\d+\)$/);
    const jelly = target?.querySelector(fill!.slice(4, -1));
    expect(jelly?.querySelectorAll("stop")[1]?.getAttribute("style")).toContain(
      SUITE_COMPANION_PALETTES.kraken.light.bg,
    );
    handle.cancel();
  });

  it("falls back to a two-sphere gelatin connection link when the avatar is hidden", async () => {
    const handle = startSuiteAppTransition("shellstack", { enabled: true });
    const stages = document.querySelectorAll(
      "#suite-app-transition [data-suite-handoff-companion] svg",
    );
    expect(stages.length).toBe(1);
    expect(
      stages[0]?.querySelector("radialGradient[id^='suite-handoff-jelly']"),
    ).not.toBeNull();
    expect(stages[0]?.querySelector(".suite-handoff-dot")).not.toBeNull();
    expect(document.querySelector("#suite-app-transition img")).toBeNull();
    await handle.cover();
  });

  it("flies the hidden companion template from bottom-right instead of upper-left app switcher in ShellHub", async () => {
    const trigger = document.createElement("button");
    trigger.setAttribute("data-test", "app-switcher-trigger");
    trigger.getBoundingClientRect = () => rect(16, 12, 160, 40);
    document.body.appendChild(trigger);

    const body =
      "M14 9 C14 9 24 9 32 9 C40 9 50 9 50 9 C56.627 9 62 14.373 62 21 C62 21 62 32 62 32 C62 32 62 43 62 43 C62 49.627 56.627 55 50 55 C50 55 40 55 32 55 C24 55 14 55 14 55 C7.373 55 2 49.627 2 43 C2 43 2 32 2 32 C2 32 2 21 2 21 C2 14.373 7.373 9 14 9 Z";
    const template = document.createElement("span");
    template.setAttribute("data-suite-companion-template", "");
    template.style.visibility = "hidden";
    template.innerHTML =
      `<svg data-companion="dot"><g class="jelly-hop"><g class="jelly"><g>` +
      `<path d="${body}" fill="url(#old)" stroke="url(#old)" />` +
      `<path class="jelly-glint" d="${body}" fill="url(#old)" />` +
      `<g class="jelly-look"><path d="M22 28 L26 28" /></g>` +
      `</g></g></g></svg>`;
    template.getBoundingClientRect = () => rect(1295, 704, 48, 48);
    document.body.appendChild(template);

    const handle = startSuiteAppTransition("shellstack");
    const vehicle = document.querySelector<HTMLElement>(
      "#suite-app-transition [data-suite-handoff-vehicle]",
    );
    expect(vehicle?.style.left).toBe("1295px");
    expect(vehicle?.style.top).toBe("704px");
    const clonedCompanion = vehicle?.querySelector<HTMLElement>(
      "[data-suite-handoff-companion] > span",
    );
    expect(clonedCompanion?.style.visibility).toBe("visible");
    expect(
      vehicle?.querySelector("svg[data-companion='dot']"),
    ).not.toBeNull();

    await handle.ready;
    await handle.cover();
    expect(
      vehicle?.querySelector(".suite-handoff-dot"),
    ).not.toBeNull();
  });

  it("restores the companion and root when the handoff fails", () => {
    const node = avatar();
    const handle = startSuiteAppTransition("turtletime");
    handle.cancel();
    expect(node.style.visibility).toBe("");
    expect(document.getElementById("root")?.hasAttribute("inert")).toBe(false);
    expect(document.getElementById("suite-app-transition")).toBeNull();
  });

  it("matches each destination app's chrome tone and multi-stop ambient wash", () => {
    expect(suiteTransitionSurface("shellstack", "light")).toBe("#f5f7fd");
    expect(suiteTransitionSurface("tides", "light")).toBe("#f5f0fa");
    expect(suiteTransitionSurface("turtletime", "light")).toBe("#eef4f0");
    expect(suiteTransitionSurface("kraken", "light")).toBe("#f5f5f7");
    expect(suiteTransitionSurface("shelly", "light")).toBe("#f6eff8");

    for (const app of [
      "shellstack",
      "tides",
      "turtletime",
      "kraken",
      "shelly",
    ] as const) {
      for (const mode of ["light", "dark"] as const) {
        const bg = suiteTransitionBackground(app, mode);
        expect(bg.match(/radial-gradient\(/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
        expect(bg.endsWith(suiteTransitionSurface(app, mode))).toBe(true);
      }
    }
  });
});
