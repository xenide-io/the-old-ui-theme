import type { SuiteIconName } from "./glyphs";

/**
 * Per-app brand colours for the suite icon system — the single place hexes
 * live. `accent` tints a glyph's accent layer; `tile`/`onTile`/
 * `onTileAccent` drive `<SuiteAppIcon>` (the programmatic favicon-style
 * tile + glyph mark).
 */

export type SuiteAccentSlug =
  "turtletime" | "tides" | "kraken" | "shellstack" | "crew" | "shelly";

export interface SuiteAppAccent {
  /** Display name (default aria label for app marks). */
  label: string;
  /** Brand accent — tints glyph accent layers via `--suite-icon-accent`. */
  accent: string;
  /** App tile background. */
  tile: string;
  /** Base glyph colour on the tile. */
  onTile: string;
  /** Accent-layer glyph colour on the tile. */
  onTileAccent: string;
}

export const APP_ACCENTS: Record<SuiteAccentSlug, SuiteAppAccent> = {
  turtletime: {
    label: "TurtleTime",
    accent: "#207346",
    tile: "#164e2f",
    onTile: "#f7ead0",
    onTileAccent: "#e58a12",
  },
  tides: {
    label: "Tides",
    accent: "#9b4795",
    tile: "#80397b",
    onTile: "#ffffff",
    onTileAccent: "#bfe3ff",
  },
  kraken: {
    label: "Kraken",
    accent: "#737373",
    tile: "#191919",
    onTile: "#ffffff",
    onTileAccent: "#d4d4d4",
  },
  shellstack: {
    label: "ShellStack",
    accent: "#0078D4",
    tile: "#FFFFFF",
    onTile: "#111114",
    onTileAccent: "#0078D4",
  },
  crew: {
    label: "Crew",
    accent: "#0891b2",
    tile: "#155e75",
    onTile: "#ffffff",
    onTileAccent: "#a5f3fc",
  },
  shelly: {
    label: "ShellHub",
    accent: "#AC3E26",
    tile: "#25232B",
    onTile: "#F8F3EF",
    onTileAccent: "#F5A28D",
  },
};

/** Which glyph represents each app. */
export const APP_GLYPHS: Record<SuiteAccentSlug, SuiteIconName> = {
  turtletime: "timer-shell",
  tides: "kanban-wave",
  kraken: "squid-doc",
  shellstack: "stack-hex",
  crew: "crew-bot",
  shelly: "shellhub-character",
};
