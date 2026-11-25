import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COMPANION_APP_THEMES,
  companionThemeId,
  readColourMode,
} from "./companion-provider";

describe("companion app themes", () => {
  it("maps each app to its fixed light and dark theme", () => {
    expect(COMPANION_APP_THEMES).toEqual({
      shellstack: { light: "pastel-sky", dark: "powershell" },
      tides: { light: "microsoft-onenote", dark: "rose-pine-moon" },
      turtletime: { light: "google-sheets", dark: "turtletime" },
      kraken: { light: "sepia-light", dark: "sepia-dark" },
      shelly: { light: "microsoft-powerpoint", dark: "ubuntu-terminal" },
    });
  });

  it("resolves the current app and mode, with no choice for unknown hosts", () => {
    expect(companionThemeId("turtletime", "light")).toBe("google-sheets");
    expect(companionThemeId("turtletime", "dark")).toBe("turtletime");
    expect(companionThemeId(undefined, "dark")).toBeUndefined();
  });

  it("keeps Tides and TurtleTime light themes light when the system is dark", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("dark"),
      addEventListener() {},
      removeEventListener() {},
    }));
    document.documentElement.classList.remove("dark");
    document.documentElement.setAttribute("data-theme", "note");
    expect(readColourMode()).toBe("light");
    document.documentElement.setAttribute("data-theme", "turtletime");
    expect(readColourMode()).toBe("light");
    document.documentElement.setAttribute("data-theme", "turtletime-dark");
    expect(readColourMode()).toBe("dark");
    document.documentElement.removeAttribute("data-theme");
    vi.unstubAllGlobals();
  });
});

afterEach(() => {
  document.documentElement.classList.remove("dark");
  document.documentElement.removeAttribute("data-theme");
});
