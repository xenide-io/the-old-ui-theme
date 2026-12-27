/**
 * Outgoing half of the cross-app handoff.
 *
 * The suite apps live on different origins, so the browser replaces the whole
 * document. The floating companion travels to the centre, adopts the
 * destination app's companion palette, morphs into two paired gelatin spheres,
 * and an iris closes in the destination app's chrome wash.
 */

import type { SuiteAppSlug } from "./apps";

export type SuiteTransitionSlug = SuiteAppSlug;
export type SuiteColourMode = "light" | "dark";

export interface SuiteTransitionPalette {
  bg: string;
  fg: string;
  accents: string[];
}

/**
 * Each app's gelatin friend: body colour, a readable face (≥6.5:1) and a rim.
 * The floating companion and the handoff share this table; the destination
 * index.html covers repeat it inline because they paint before any module.
 */
export const SUITE_COMPANION_PALETTES: Record<
  SuiteTransitionSlug,
  Record<SuiteColourMode, SuiteTransitionPalette>
> = {
  shellstack: {
    light: { bg: "#aab4ff", fg: "#1d2266", accents: ["#3f51d8", "#26c4dc", "#f060b0"] },
    dark: { bg: "#8a96ff", fg: "#0f1240", accents: ["#c9cfff", "#5ee0f0", "#ff8acb"] },
  },
  tides: {
    light: { bg: "#dfb8ed", fg: "#3a1037", accents: ["#80397b", "#9b4795", "#e48ad0"] },
    dark: { bg: "#b98ae8", fg: "#1f0a30", accents: ["#ead2fb", "#c08be8", "#ff9ad5"] },
  },
  turtletime: {
    light: { bg: "#8ad9ac", fg: "#0b3820", accents: ["#207346", "#e58a12", "#d9762b"] },
    dark: { bg: "#52c088", fg: "#06200f", accents: ["#b6e8c9", "#f09a36", "#6cb4f0"] },
  },
  kraken: {
    light: { bg: "#ffd84d", fg: "#4a3500", accents: ["#d49a00", "#ffb800", "#f08a00"] },
    dark: { bg: "#ffd60a", fg: "#2a2000", accents: ["#fff0a0", "#ffe14d", "#ffb340"] },
  },
  shelly: {
    // Vice City: pink jelly with a cyan-to-sunset rim.
    light: { bg: "#ffa5cb", fg: "#3c1029", accents: ["#c2187a", "#34b8d4", "#ffb35c"] },
    dark: { bg: "#ff6fb1", fg: "#2a0718", accents: ["#5ce1ff", "#ffb35c", "#ff8fd0"] },
  },
};

const PALETTES = SUITE_COMPANION_PALETTES;

/** Matches each destination index.html cover so the document swap is seamless. */
const SURFACES: Record<
  SuiteTransitionSlug,
  Record<SuiteColourMode, string>
> = {
  shellstack: { light: "#f5f7fd", dark: "#111015" },
  tides: { light: "#f5f0fa", dark: "#1a1720" },
  turtletime: { light: "#eef4f0", dark: "#151716" },
  kraken: { light: "#f5f5f7", dark: "#1e1e1e" },
  shelly: { light: "#f6eff8", dark: "#140f24" },
};

/** Multi-stop ambient washes matching each destination app's chrome atmosphere.
 * Keep in sync with the pre-React inline handoff covers in each app's index.html. */
const BACKGROUNDS: Record<
  SuiteTransitionSlug,
  Record<SuiteColourMode, string>
> = {
  shellstack: {
    light:
      "radial-gradient(52% 48% at 14% 12%, rgb(25 159 215 / 0.2), transparent 70%), radial-gradient(48% 50% at 88% 22%, rgb(138 80 216 / 0.18), transparent 72%), radial-gradient(46% 48% at 20% 84%, rgb(238 80 145 / 0.15), transparent 72%), radial-gradient(48% 46% at 82% 88%, rgb(252 121 66 / 0.14), transparent 72%), #f5f7fd",
    dark:
      "radial-gradient(52% 48% at 18% 16%, rgb(70 79 235 / 0.28), transparent 70%), radial-gradient(48% 48% at 84% 24%, rgb(25 159 215 / 0.16), transparent 72%), radial-gradient(50% 48% at 50% 88%, rgb(138 80 216 / 0.2), transparent 72%), #111015",
  },
  tides: {
    light:
      "radial-gradient(52% 48% at 18% 14%, rgb(184 96 178 / 0.16), transparent 70%), radial-gradient(46% 46% at 82% 36%, rgb(228 138 208 / 0.14), transparent 72%), radial-gradient(50% 48% at 50% 88%, rgb(128 57 123 / 0.1), transparent 72%), #f5f0fa",
    dark:
      "radial-gradient(50% 48% at 22% 18%, rgb(155 71 149 / 0.28), transparent 70%), radial-gradient(48% 48% at 80% 80%, rgb(192 139 232 / 0.16), transparent 72%), #1a1720",
  },
  turtletime: {
    light:
      "radial-gradient(52% 48% at 18% 14%, rgb(58 166 106 / 0.16), transparent 70%), radial-gradient(46% 46% at 82% 34%, rgb(129 201 149 / 0.15), transparent 72%), radial-gradient(50% 48% at 50% 88%, rgb(32 115 70 / 0.1), transparent 72%), #eef4f0",
    dark:
      "radial-gradient(50% 48% at 22% 18%, rgb(32 115 70 / 0.28), transparent 70%), radial-gradient(48% 48% at 80% 80%, rgb(240 154 54 / 0.16), transparent 72%), #151716",
  },
  kraken: {
    light:
      "radial-gradient(48% 46% at 50% 34%, rgb(255 214 10 / 0.16), transparent 70%), radial-gradient(48% 48% at 18% 82%, rgb(240 180 40 / 0.1), transparent 72%), #f5f5f7",
    dark:
      "radial-gradient(48% 46% at 50% 36%, rgb(255 214 10 / 0.2), transparent 70%), radial-gradient(48% 48% at 20% 84%, rgb(224 168 0 / 0.12), transparent 72%), #1e1e1e",
  },
  shelly: {
    light:
      "radial-gradient(52% 48% at 14% 12%, rgb(236 72 153 / 0.16), transparent 70%), radial-gradient(46% 48% at 86% 46%, rgb(56 189 248 / 0.1), transparent 72%), radial-gradient(52% 48% at 16% 88%, rgb(168 85 247 / 0.12), transparent 72%), #f6eff8",
    dark:
      "radial-gradient(52% 48% at 14% 12%, rgb(255 95 168 / 0.28), transparent 70%), radial-gradient(46% 48% at 86% 46%, rgb(92 225 255 / 0.16), transparent 72%), radial-gradient(52% 48% at 16% 88%, rgb(255 150 70 / 0.2), transparent 72%), #140f24",
  },
};

/** Lit core → body → rim-tinted edge of the gelatin fill. */
export function suiteJellyStops(palette: SuiteTransitionPalette): [string, string, string] {
  return [
    `color-mix(in srgb, #fff 58%, ${palette.bg})`,
    palette.bg,
    `color-mix(in srgb, ${palette.bg} 70%, ${palette.accents[0] ?? palette.fg})`,
  ];
}

/** The destination app surface, used behind the iris. */
export function suiteTransitionSurface(
  app: SuiteTransitionSlug,
  mode: SuiteColourMode = readSuiteColourMode(),
): string {
  return SURFACES[app][mode];
}

/** Multi-stop ambient mesh wash on the destination app's chrome surface. */
export function suiteTransitionBackground(
  app: SuiteTransitionSlug,
  mode: SuiteColourMode = readSuiteColourMode(),
): string {
  return BACKGROUNDS[app][mode];
}

/** Light-mode companion colours for callers that only need one value. */
export const APP_TRANSITION_COLOURS: Record<SuiteTransitionSlug, string> = {
  shellstack: PALETTES.shellstack.light.bg,
  tides: PALETTES.tides.light.bg,
  turtletime: PALETTES.turtletime.light.bg,
  kraken: PALETTES.kraken.light.bg,
  shelly: PALETTES.shelly.light.bg,
};

const OVERLAY_ID = "suite-app-transition";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const WALK_MS = 460;
const CENTER_HOLD_MS = 220;
const IRIS_CLOSE_MS = 360;
const COMPANION_SIZE = 56;
const MORPH_MS = 340;
const SVG_NS = "http://www.w3.org/2000/svg";
export const SUITE_HANDOFF_LINK_PATH =
  "M13.393 16.393 C16.206 13.580 20.022 12.000 24.000 12.000 C27.978 12.000 31.794 13.580 34.607 16.393 C35.534 17.320 36.335 18.365 36.990 19.500 C38.307 21.780 39.000 24.367 39.000 27.000 C39.000 29.633 38.307 32.220 36.990 34.500 C36.335 35.635 35.534 36.680 34.607 37.607 C31.794 40.420 27.978 42.000 24.000 42.000 C20.022 42.000 16.206 40.420 13.393 37.607 C12.466 36.680 11.665 35.635 11.010 34.500 C9.693 32.220 9.000 29.633 9.000 27.000 C9.000 24.367 9.693 21.780 11.010 19.500 C11.665 18.365 12.466 17.320 13.393 16.393 Z";
export const SUITE_HANDOFF_LINK_DOT =
  "M29.393 26.393 C32.206 23.580 36.022 22.000 40.000 22.000 C43.978 22.000 47.794 23.580 50.607 26.393 C51.534 27.320 52.335 28.365 52.990 29.500 C54.307 31.780 55.000 34.367 55.000 37.000 C55.000 39.633 54.307 42.220 52.990 44.500 C52.335 45.635 51.534 46.680 50.607 47.607 C47.794 50.420 43.978 52.000 40.000 52.000 C36.022 52.000 32.206 50.420 29.393 47.607 C28.466 46.680 27.665 45.635 27.010 44.500 C25.693 42.220 25.000 39.633 25.000 37.000 C25.000 34.367 25.693 31.780 27.010 29.500 C27.665 28.365 28.466 27.320 29.393 26.393 Z";

/** Direct shell paths only — never match `<path>` elements inside `.jelly-look` or `.face-pose`. */
export const SUITE_COMPANION_SHELL_PATHS =
  ".jelly > g > path:not(.friend-detail):not(.jelly-glint), .jelly > path:not(.friend-detail):not(.jelly-glint), .terminal-body > path:not(.friend-detail):not(.jelly-glint)";
const SUITE_COMPANION_ALL_SHELL_PATHS =
  ".jelly > g > path:not(.friend-detail), .jelly > path:not(.friend-detail), .terminal-body > path:not(.friend-detail)";
const SUITE_COMPANION_GLINT_PATHS =
  ".jelly > g > path.jelly-glint, .jelly > path.jelly-glint, .terminal-body > path.jelly-glint";

export const SUITE_HANDOFF_STORAGE_KEY = "suite:handoff";
export const SUITE_HANDOFF_COVER_ID = "suite-handoff-cover";

type Box = { left: number; top: number; width: number; height: number };

export interface SuiteAppTransitionHandle {
  ready: Promise<void>;
  cover: () => Promise<void>;
  cancel: () => void;
}

const NOOP_HANDLE: SuiteAppTransitionHandle = {
  ready: Promise.resolve(),
  cover: () => Promise.resolve(),
  cancel: () => undefined,
};

export function readSuiteColourMode(): SuiteColourMode {
  try {
    const stored = document.cookie
      .match(/(?:^|;\s*)xenide-suite-theme=(light|dark|system)/)?.[1]
      ?.toLowerCase();
    if (stored === "light" || stored === "dark") return stored;
    if (stored === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    const theme = document.documentElement.getAttribute("data-theme") ?? "";
    if (document.documentElement.classList.contains("dark")) return "dark";
    if (theme.toLowerCase().includes("dark")) return "dark";
  } catch {
    /* optional */
  }
  return "light";
}

export function suiteTransitionPalette(
  app: SuiteTransitionSlug,
  mode: SuiteColourMode = readSuiteColourMode(),
): SuiteTransitionPalette {
  return PALETTES[app][mode];
}

function reducedMotion(): boolean {
  try {
    return (
      window.matchMedia(REDUCED_MOTION_QUERY).matches ||
      document.documentElement.dataset.reduceMotion === "true"
    );
  } catch {
    return false;
  }
}

function isVisible(node: HTMLElement | null): boolean {
  if (!node) return false;
  const rect = node.getBoundingClientRect();
  if (rect.width < 8 || rect.height < 8) return false;
  return window.getComputedStyle(node).visibility !== "hidden";
}

let handoffGradientId = 0;

type JellyIds = { rim: string; jelly: string; glint: string };

/** Fresh rim, gelatin and glint gradients in the destination palette. */
function jellyDefs(palette: SuiteTransitionPalette): {
  defs: SVGDefsElement;
  ids: JellyIds;
} {
  const n = ++handoffGradientId;
  const ids = {
    rim: `suite-handoff-rim-${n}`,
    jelly: `suite-handoff-jelly-${n}`,
    glint: `suite-handoff-glint-${n}`,
  };
  const [top, core, edge] = suiteJellyStops(palette);
  const rim = [0, 1, 2]
    .map(
      (i) =>
        `<stop offset="${i / 2}" stop-color="${palette.accents[i] ?? palette.fg}"/>`,
    )
    .join("");
  const defs = document.createElementNS(SVG_NS, "defs");
  defs.innerHTML =
    `<linearGradient id="${ids.rim}" x1="0" y1="0" x2="1" y2="1">${rim}</linearGradient>` +
    `<radialGradient id="${ids.jelly}" cx=".4" cy=".3" r=".85"><stop offset="0" style="stop-color:${top}"/><stop offset=".55" style="stop-color:${core}"/><stop offset="1" style="stop-color:${edge}"/></radialGradient>` +
    `<radialGradient id="${ids.glint}" cx=".3" cy=".2" r=".36"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  return { defs, ids };
}

/** One gelatin blob: translucent body with a rim, plus its glint. */
function jellyBlob(d: string, ids: JellyIds): SVGGElement {
  const group = document.createElementNS(SVG_NS, "g");
  const body = document.createElementNS(SVG_NS, "path");
  body.setAttribute("d", d);
  body.setAttribute("fill", `url(#${ids.jelly})`);
  body.setAttribute("fill-opacity", ".92");
  body.setAttribute("stroke", `url(#${ids.rim})`);
  body.setAttribute("stroke-opacity", ".9");
  body.setAttribute("stroke-width", "2.5");
  body.setAttribute("stroke-linejoin", "round");
  const glint = document.createElementNS(SVG_NS, "path");
  glint.classList.add("jelly-glint");
  glint.setAttribute("d", d);
  glint.setAttribute("fill", `url(#${ids.glint})`);
  group.append(body, glint);
  return group;
}

function jellyGlow(palette: SuiteTransitionPalette): string {
  return `drop-shadow(0 5px 8px color-mix(in srgb, ${palette.bg} 55%, transparent))`;
}

/** Re-skins a cloned companion as the destination app's gelatin. */
function paintCompanion(
  root: HTMLElement,
  palette: SuiteTransitionPalette,
): JellyIds | null {
  const svg = root.querySelector<SVGSVGElement>("svg[data-companion]");
  if (!svg) return null;
  svg.style.color = palette.fg;
  // New ids: the hidden original still owns the cloned ones, and url(#id)
  // resolves to the first match in the document.
  const { defs, ids } = jellyDefs(palette);
  svg.prepend(defs);
  svg
    .querySelectorAll<SVGPathElement>(SUITE_COMPANION_ALL_SHELL_PATHS)
    .forEach((path) => {
      if (path.classList.contains("jelly-glint")) {
        path.setAttribute("fill", `url(#${ids.glint})`);
        return;
      }
      const fill = path.getAttribute("fill");
      if (fill && fill !== "none") {
        path.setAttribute("fill", `url(#${ids.jelly})`);
        path.setAttribute("fill-opacity", ".92");
      }
      if (path.getAttribute("stroke") && path.getAttribute("stroke") !== "none") {
        path.setAttribute("stroke", `url(#${ids.rim})`);
        path.setAttribute("stroke-opacity", ".9");
        path.setAttribute("stroke-width", "2.5");
        path.setAttribute("stroke-linejoin", "round");
      }
    });
  return ids;
}

/** Two paired gelatin links: the connection mark used while auth completes. */
function connectionMark(palette: SuiteTransitionPalette): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  const { defs, ids } = jellyDefs(palette);
  const dot = jellyBlob(SUITE_HANDOFF_LINK_DOT, ids);
  dot.classList.add("suite-handoff-dot");
  svg.append(defs, jellyBlob(SUITE_HANDOFF_LINK_PATH, ids), dot);
  return svg;
}

function morphPath(node: SVGPathElement, to: string): void {
  const from = node.getAttribute("d") ?? "";
  if (from && typeof node.animate === "function") {
    try {
      node
        .animate([{ d: `path("${from}")` }, { d: `path("${to}")` }], {
          duration: MORPH_MS,
          easing: "cubic-bezier(.34,1.56,.64,1)",
          fill: "forwards",
        })
        .finished.then(() => node.setAttribute("d", to))
        .catch(() => node.setAttribute("d", to));
      return;
    } catch {
      /* fallback below */
    }
  }
  node.setAttribute("d", to);
}

/** Plays the companion `connecting` change at screen centre: body morphs into 2 paired gelatin spheres, face hides. */
function morphToConnection(root: HTMLElement, palette: SuiteTransitionPalette) {
  const svg = root.querySelector<SVGSVGElement>("svg[data-companion]");
  if (!svg) return;
  root.querySelectorAll("style").forEach((style) => style.remove());
  root.querySelectorAll<HTMLElement>(".jelly, .jelly-hop").forEach((node) => {
    node.style.animation = "none";
    node.style.transform = "none";
  });
  const ids = paintCompanion(root, palette);
  if (!ids) return;
  const holder = root.firstElementChild as HTMLElement | null;
  holder?.style.setProperty("filter", jellyGlow(palette));

  const [body, existingDot] = Array.from(
    svg.querySelectorAll<SVGPathElement>(SUITE_COMPANION_SHELL_PATHS),
  );
  if (body) morphPath(body, SUITE_HANDOFF_LINK_PATH);
  const [glint, existingDotGlint] = Array.from(
    svg.querySelectorAll<SVGPathElement>(SUITE_COMPANION_GLINT_PATHS),
  );
  if (glint) morphPath(glint, SUITE_HANDOFF_LINK_PATH);

  const face = svg.querySelector<SVGGElement>(".jelly-look, .face-pose");
  if (face) {
    if (typeof face.animate === "function") {
      face.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        fill: "forwards",
      });
    } else {
      face.style.opacity = "0";
    }
  }
  svg.querySelectorAll(".friend-detail").forEach((node) => node.remove());

  if (existingDot) {
    morphPath(existingDot, SUITE_HANDOFF_LINK_DOT);
    if (existingDotGlint) morphPath(existingDotGlint, SUITE_HANDOFF_LINK_DOT);
    existingDot.classList.add("suite-handoff-dot");
    return;
  }
  const dot = jellyBlob(SUITE_HANDOFF_LINK_DOT, ids);
  dot.classList.add("suite-handoff-dot");
  (body?.parentElement ?? svg).appendChild(dot);
  if (typeof dot.animate === "function") {
    dot.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      fill: "forwards",
    });
  }
}

function companionStage(
  avatar: HTMLElement | null,
  palette: SuiteTransitionPalette,
  paint = true,
): HTMLElement {
  const stage = document.createElement("span");
  stage.setAttribute("data-suite-handoff-companion", "");
  stage.style.cssText = `position:fixed;left:50%;top:50%;width:${COMPANION_SIZE}px;height:${COMPANION_SIZE}px;transform:translate(-50%,-50%);display:grid;place-items:center;opacity:0;pointer-events:none;z-index:3;`;
  if (avatar) {
    const clone = avatar.cloneNode(true) as HTMLElement;
    clone.removeAttribute("data-assistant-avatar");
    clone.removeAttribute("data-suite-companion-template");
    clone.style.position = "relative";
    clone.style.left = "";
    clone.style.top = "";
    clone.style.right = "";
    clone.style.bottom = "";
    clone.style.zIndex = "";
    clone.style.visibility = "visible";
    clone.style.opacity = "1";
    clone.style.transform = "";
    clone.style.width = "100%";
    clone.style.height = "100%";
    clone.style.display = "grid";
    clone.style.placeItems = "center";
    clone.querySelector("svg")?.setAttribute("width", "100%");
    clone.querySelector("svg")?.setAttribute("height", "100%");
    if (paint) paintCompanion(clone, palette);
    stage.appendChild(clone);
  } else {
    stage.style.filter = jellyGlow(palette);
    stage.appendChild(connectionMark(palette));
  }
  return stage;
}

export function startSuiteAppTransition(
  app: SuiteTransitionSlug,
  options: { enabled?: boolean } = {},
): SuiteAppTransitionHandle {
  if (
    typeof document === "undefined" ||
    typeof window === "undefined" ||
    options.enabled === false ||
    reducedMotion() ||
    document.getElementById(OVERLAY_ID)
  ) {
    return NOOP_HANDLE;
  }

  const palette = suiteTransitionPalette(app);
  const background = suiteTransitionBackground(app);
  const flight = document.querySelector<HTMLElement>(
    "[data-suite-handoff-flight]",
  );
  const flightGhost =
    flight?.firstElementChild instanceof HTMLElement &&
    flight.firstElementChild.querySelector("svg[data-companion]")
      ? flight.firstElementChild
      : null;
  const avatar = document.querySelector<HTMLElement>("[data-assistant-avatar]");
  const template = document.querySelector<HTMLElement>(
    "[data-suite-companion-template]",
  );
  const companionVisible = isVisible(avatar);
  const companionSource =
    (isVisible(flightGhost) ? flightGhost : null) ??
    (companionVisible ? avatar : null) ??
    (avatar?.querySelector("svg[data-companion]") ? avatar : null) ??
    (template?.querySelector("svg[data-companion]") ? template : null);
  const hasCompanion = Boolean(companionSource);
  const stage =
    companionVisible && avatar
      ? avatar.closest<HTMLElement>('[data-test="floating-assistant"]')
      : null;
  const rawRect = companionSource?.getBoundingClientRect();
  const validRect =
    rawRect && rawRect.width >= 8 && rawRect.height >= 8 ? rawRect : null;
  const box: Box = validRect
    ? {
        left: validRect.left,
        top: validRect.top,
        width: validRect.width,
        height: validRect.height,
      }
    : hasCompanion
      ? {
          left: window.innerWidth - 71,
          top: window.innerHeight - 64,
          width: 48,
          height: 48,
        }
      : {
          left: window.innerWidth - 88,
          top: window.innerHeight - 88,
          width: COMPANION_SIZE,
          height: COMPANION_SIZE,
        };

  const overlay = document.createElement("div");
  overlay.id = OVERLAY_ID;
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:2147483646;overflow:hidden;pointer-events:auto;background:transparent;";
  const vehicle = document.createElement("div");
  vehicle.setAttribute("data-suite-handoff-vehicle", "");
  vehicle.style.cssText = `position:fixed;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;display:grid;place-items:center;transform-origin:50% 50%;will-change:transform;z-index:1;`;

  const source = companionStage(companionSource, palette, false);
  source.style.position = "relative";
  source.style.left = "0";
  source.style.top = "0";
  source.style.width = "100%";
  source.style.height = "100%";
  source.style.transform = "none";
  source.style.opacity = "1";
  source.style.zIndex = "1";
  vehicle.appendChild(source);

  const motion = document.createElement("style");
  motion.textContent =
    "@keyframes suite-handoff-join{0%,100%{transform:translate(3px,3px)}45%,55%{transform:translate(0,0)}}.suite-handoff-dot{animation:suite-handoff-join 2.4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.suite-handoff-dot{animation:none!important}}";
  overlay.append(motion, vehicle);
  document.body.appendChild(overlay);
  document.getElementById("root")?.setAttribute("inert", "");

  const hidden: Array<{ node: HTMLElement; visibility: string }> = [];
  const conceal = (node: HTMLElement | null) => {
    if (!node || hidden.some((entry) => entry.node === node)) return;
    hidden.push({ node, visibility: node.style.visibility });
    node.style.visibility = "hidden";
  };
  if (flight) conceal(flight);
  if (companionVisible) conceal(stage ?? avatar);

  const dx = window.innerWidth / 2 - (box.left + box.width / 2);
  const dy = window.innerHeight / 2 - (box.top + box.height / 2);
  const scale = Math.min(1.18, Math.max(1, 64 / Math.max(box.width, 1)));
  const lift = app === "tides" || app === "shelly" ? -34 : -22;
  const tilt = app === "kraken" ? -14 : app === "turtletime" ? 10 : -7;

  const settle = (animation: Promise<void>, limit: number) =>
    Promise.race([
      animation,
      new Promise<void>((resolve) => window.setTimeout(resolve, limit)),
    ]);

  let ready = Promise.resolve();
  if (typeof vehicle.animate === "function") {
    const walk = vehicle.animate(
      [
        { transform: "translate(0px,0px) scale(1) rotate(0deg)" },
        {
          transform: `translate(${dx * 0.35}px,${dy * 0.35 + lift}px) scale(${1 + (scale - 1) * 0.55}) rotate(${tilt}deg)`,
          offset: 0.45,
        },
        {
          transform: `translate(${dx * 0.82}px,${dy * 0.82 + 8}px) scale(${scale * 1.02}) rotate(${-tilt * 0.6}deg)`,
          offset: 0.78,
        },
        {
          transform: `translate(${dx}px,${dy}px) scale(${scale}) rotate(0deg)`,
        },
      ],
      {
        duration: WALK_MS,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "forwards",
      },
    );
    ready = settle(
      walk.finished.then(() => undefined).catch(() => undefined),
      WALK_MS + 80,
    ).then(() => {
      vehicle.style.transform = `translate(${dx}px,${dy}px) scale(${scale})`;
    });
  } else {
    vehicle.style.transform = `translate(${dx}px,${dy}px) scale(${scale})`;
  }

  let covered = false;
  const cover = async (): Promise<void> => {
    await ready;
    if (covered) return;
    covered = true;
    await new Promise((resolve) => window.setTimeout(resolve, CENTER_HOLD_MS));
    if (hasCompanion) {
      morphToConnection(source, palette);
      await new Promise((resolve) => window.setTimeout(resolve, MORPH_MS));
    }
    // Keep the joined-link companion above the iris so it survives the cut.
    vehicle.style.zIndex = "3";

    const disc = document.createElement("div");
    disc.setAttribute("data-suite-handoff-cover", "");
    disc.style.cssText = `position:fixed;inset:0;z-index:2;background:${background};clip-path:circle(0px at 50% 50%);`;
    overlay.appendChild(disc);
    const radius =
      Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / 2) + 24;
    if (typeof disc.animate === "function") {
      const close = disc.animate(
        [
          { clipPath: "circle(0px at 50% 50%)" },
          { clipPath: `circle(${radius}px at 50% 50%)` },
        ],
        {
          duration: IRIS_CLOSE_MS,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        },
      );
      await settle(
        close.finished.then(() => undefined).catch(() => undefined),
        IRIS_CLOSE_MS + 80,
      );
    }
    disc.style.clipPath = `circle(${radius}px at 50% 50%)`;
  };

  const cancel = (): void => {
    for (const entry of hidden) entry.node.style.visibility = entry.visibility;
    document.getElementById("root")?.removeAttribute("inert");
    overlay.remove();
  };

  return { ready, cover, cancel };
}
