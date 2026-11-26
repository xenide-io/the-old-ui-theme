import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COMPANION_APP_THEMES,
  companionPalette,
  readColourMode,
} from "./companion-provider";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("companion app themes", () => {
  it("gives every app a gelatin palette whose face stays readable on the body", () => {
    for (const [app, modes] of Object.entries(COMPANION_APP_THEMES)) {
      for (const [mode, palette] of Object.entries(modes)) {
        const [high, low] = [luminance(palette.bg), luminance(palette.fg)].sort(
          (a, b) => b - a,
        );
        expect((high + 0.05) / (low + 0.05), `${app} ${mode}`).toBeGreaterThanOrEqual(6.5);
        expect(palette.accents.length, `${app} ${mode}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("resolves the current app and mode, with no choice for unknown hosts", () => {
    expect(companionPalette("kraken", "light")?.bg).toBe("#ffd84d");
    expect(companionPalette("shelly", "dark")?.bg).toBe("#ff6fb1");
    expect(companionPalette(undefined, "dark")).toBeUndefined();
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
