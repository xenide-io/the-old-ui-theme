import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SUITE_HANDOFF_COVER_ID,
  SUITE_HANDOFF_LINK_PATH,
  SUITE_HANDOFF_STORAGE_KEY,
} from "./app-transition";
import {
  clearSuiteHandoffCover,
  playSuiteHandoffEnter,
} from "./suite-handoff";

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

function plantCover(): HTMLElement {
  const cover = document.createElement("div");
  cover.id = SUITE_HANDOFF_COVER_ID;
  document.body.appendChild(cover);
  document.documentElement.style.overflow = "hidden";
  document.documentElement.style.backgroundColor = "#173521";
  sessionStorage.setItem(SUITE_HANDOFF_STORAGE_KEY, "1");
  return cover;
}

function stubFlightAnimation() {
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(performance.now() + 1_000);
    return 1;
  });
}

beforeEach(() => {
  document.body.innerHTML = "";
  sessionStorage.clear();
  document.documentElement.style.overflow = "";
  document.documentElement.style.backgroundColor = "";
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("clearSuiteHandoffCover", () => {
  it("removes the cover, marker and boot paint", () => {
    plantCover();
    clearSuiteHandoffCover();
    expect(document.getElementById(SUITE_HANDOFF_COVER_ID)).toBeNull();
    expect(sessionStorage.getItem(SUITE_HANDOFF_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.documentElement.style.backgroundColor).toBe("");
  });
});

describe("playSuiteHandoffEnter", () => {
  it("opens the iris and clears the boot paint", () => {
    const cover = plantCover();
    stubFlightAnimation();

    playSuiteHandoffEnter();

    expect(cover.isConnected).toBe(false);
    expect(sessionStorage.getItem(SUITE_HANDOFF_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.documentElement.style.backgroundColor).toBe("");
  });

  it("flies the real companion from the centre back to its home", async () => {
    const cover = plantCover();
    const centre = document.createElement("span");
    centre.setAttribute("data-suite-handoff-companion", "");
    centre.getBoundingClientRect = () => rect(688, 418, 64, 64);
    cover.appendChild(centre);

    const stage = document.createElement("div");
    stage.setAttribute("data-test", "floating-assistant");
    const avatar = document.createElement("span");
    avatar.setAttribute("data-assistant-avatar", "");
    avatar.innerHTML = "<span>Dot</span>";
    avatar.getBoundingClientRect = () => rect(1300, 800, 56, 56);
    stage.appendChild(avatar);
    document.body.appendChild(stage);

    stubFlightAnimation();

    playSuiteHandoffEnter();
    expect(stage.style.visibility).toBe("hidden");
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.querySelector("[data-suite-handoff-flight]")).toBeNull();
    expect(stage.style.visibility).toBe("");
    expect(avatar.isConnected).toBe(true);
  });

  it("reverse-morphs a jelly companion from the link rings before flying home", () => {
    vi.useFakeTimers();
    const cover = plantCover();
    const centre = document.createElement("span");
    centre.setAttribute("data-suite-handoff-companion", "");
    centre.getBoundingClientRect = () => rect(688, 418, 64, 64);
    cover.appendChild(centre);

    const body =
      "M14 9 C14 9 24 9 32 9 C40 9 50 9 50 9 C56.627 9 62 14.373 62 21 C62 21 62 32 62 32 C62 32 62 43 62 43 C62 49.627 56.627 55 50 55 C50 55 40 55 32 55 C24 55 14 55 14 55 C7.373 55 2 49.627 2 43 C2 43 2 32 2 32 C2 32 2 21 2 21 C2 14.373 7.373 9 14 9 Z";
    const stage = document.createElement("div");
    stage.setAttribute("data-test", "floating-assistant");
    const avatar = document.createElement("span");
    avatar.setAttribute("data-assistant-avatar", "");
    avatar.innerHTML =
      `<svg data-companion="dot"><g class="jelly-hop"><g class="jelly"><g><path d="${body}" fill="url(#j)" stroke="url(#r)" /><path class="jelly-glint" d="${body}" fill="url(#g)" /><g class="jelly-look"></g></g></g></g></svg>`;
    avatar.getBoundingClientRect = () => rect(1300, 800, 56, 56);
    stage.appendChild(avatar);
    document.body.appendChild(stage);

    vi.stubGlobal("Element", window.Element);
    Element.prototype.animate ??= (() =>
      ({
        finished: Promise.resolve(),
        cancel() {},
      }) as unknown as Animation);
    stubFlightAnimation();

    playSuiteHandoffEnter();

    const flight = document.querySelector("[data-suite-handoff-flight]");
    expect(flight).not.toBeNull();
    expect(stage.style.visibility).toBe("hidden");
    const ghostBody = flight?.querySelector(
      ".jelly path:not(.jelly-glint)",
    );
    expect(ghostBody?.getAttribute("d")).toBe(SUITE_HANDOFF_LINK_PATH);
    expect(flight?.querySelector(".suite-handoff-dot")).not.toBeNull();

    vi.runAllTimers();
  });

  it("unlocks the page when the cover never painted", () => {
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.backgroundColor = "#173521";
    sessionStorage.setItem(SUITE_HANDOFF_STORAGE_KEY, "1");

    playSuiteHandoffEnter();

    expect(document.documentElement.style.overflow).toBe("");
    expect(document.documentElement.style.backgroundColor).toBe("");
    expect(sessionStorage.getItem(SUITE_HANDOFF_STORAGE_KEY)).toBeNull();
  });
});
