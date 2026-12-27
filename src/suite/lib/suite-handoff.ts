/**
 * Incoming half of the cross-app handoff.
 *
 * The destination index.html paints a themed cover with a companion silhouette
 * before React mounts. Once the app shell and the real companion are rendered,
 * this module opens the iris and flies the real companion from the centre back
 * to its home.
 */

import {
  SUITE_COMPANION_SHELL_PATHS,
  SUITE_HANDOFF_COVER_ID,
  SUITE_HANDOFF_LINK_DOT,
  SUITE_HANDOFF_LINK_PATH,
  SUITE_HANDOFF_STORAGE_KEY,
} from "./app-transition";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const IRIS_OPEN_MS = 420;
const REVERSE_MS = 340;
const RETURN_MS = 520;
const SVG_NS = "http://www.w3.org/2000/svg";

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

function forgetHandoff(): void {
  try {
    sessionStorage.removeItem(SUITE_HANDOFF_STORAGE_KEY);
  } catch {
    /* optional */
  }
}

function unlockBootPaint(): void {
  document.documentElement.style.overflow = "";
  document.documentElement.style.backgroundColor = "";
}

function startReturnFlight(cover: HTMLElement): boolean {
  if (
    typeof Element === "undefined" ||
    typeof Element.prototype.animate !== "function"
  ) {
    return false;
  }
  const visibleAvatar = document.querySelector<HTMLElement>(
    "[data-assistant-avatar]",
  );
  const templateAvatar = document.querySelector<HTMLElement>(
    "[data-suite-companion-template]",
  );
  const avatar = visibleAvatar ?? templateAvatar;
  if (!avatar) return false;
  const hasVisibleHome = Boolean(
    visibleAvatar &&
      window.getComputedStyle(visibleAvatar).visibility !== "hidden",
  );
  const measuredRect = avatar.getBoundingClientRect();
  const avatarRect =
    measuredRect.width >= 8 && measuredRect.height >= 8
      ? measuredRect
      : ({
          left: window.innerWidth - 71,
          top: window.innerHeight - 64,
          width: 48,
          height: 48,
        } as DOMRect);

  const centre = cover.querySelector<HTMLElement>(
    "[data-suite-handoff-companion]",
  );
  const startRect =
    centre?.getBoundingClientRect() ??
    ({
      left: window.innerWidth / 2 - 32,
      top: window.innerHeight / 2 - 32,
      width: 64,
      height: 64,
    } as DOMRect);

  const stage = visibleAvatar?.closest<HTMLElement>(
    '[data-test="floating-assistant"]',
  );
  const hideNode = hasVisibleHome ? (stage ?? visibleAvatar) : null;
  const previousVisibility = hideNode?.style.visibility ?? "";

  const flight = document.createElement("div");
  flight.setAttribute("data-suite-handoff-flight", "");
  flight.setAttribute("aria-hidden", "true");
  flight.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;overflow:hidden;pointer-events:none;";

  const ghost = avatar.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("data-assistant-avatar");
  ghost.removeAttribute("data-suite-companion-template");
  ghost.style.position = "absolute";
  ghost.style.right = "";
  ghost.style.bottom = "";
  ghost.style.zIndex = "";
  ghost.style.visibility = "visible";
  ghost.style.left = `${startRect.left}px`;
  ghost.style.top = `${startRect.top}px`;
  ghost.style.width = `${startRect.width}px`;
  ghost.style.height = `${startRect.height}px`;
  ghost.style.display = "grid";
  ghost.style.placeItems = "center";
  ghost.style.transform = "scale(.9)";
  ghost.style.opacity = "1";
  ghost.querySelector("svg")?.setAttribute("width", "100%");
  ghost.querySelector("svg")?.setAttribute("height", "100%");

  const clone = hasVisibleHome ? (ghost.cloneNode(true) as HTMLElement) : null;
  if (clone) {
    clone.style.left = `${avatarRect.left}px`;
    clone.style.top = `${avatarRect.top}px`;
    clone.style.width = `${avatarRect.width}px`;
    clone.style.height = `${avatarRect.height}px`;
    clone.style.transform = "scale(.9)";
    clone.style.opacity = "0";
    flight.append(ghost, clone);
  } else {
    flight.append(ghost);
  }
  document.body.appendChild(flight);
  if (hideNode) hideNode.style.visibility = "hidden";

  const svg = ghost.querySelector<SVGSVGElement>("svg[data-companion]");
  const body = svg?.querySelector<SVGPathElement>(SUITE_COMPANION_SHELL_PATHS);
  const face = svg?.querySelector<SVGGElement>(".jelly-look, .face-pose");
  const glint = svg?.querySelector<SVGPathElement>(".jelly-glint");
  const originalPath = body?.getAttribute("d") ?? "";
  const startAsLink = Boolean(body && originalPath);
  if (body && originalPath) {
    svg?.querySelector(".friend-detail")?.remove();
    ghost.querySelectorAll("style").forEach((style) => style.remove());
    ghost.querySelectorAll<HTMLElement>(".jelly, .jelly-hop").forEach((node) => {
      node.style.animation = "none";
      node.style.transform = "none";
    });
    body.setAttribute("d", SUITE_HANDOFF_LINK_PATH);
    glint?.setAttribute("d", SUITE_HANDOFF_LINK_PATH);
    face?.style.setProperty("opacity", "0");
    face?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      delay: 80,
      fill: "forwards",
    });

    const dot = glint
      ? (() => {
          const group = document.createElementNS(SVG_NS, "g");
          for (const source of [body, glint]) {
            if (!source) continue;
            const part = source.cloneNode(false) as SVGPathElement;
            part.setAttribute("d", SUITE_HANDOFF_LINK_DOT);
            group.appendChild(part);
          }
          return group;
        })()
      : (() => {
          const ring = document.createElementNS(SVG_NS, "path");
          ring.setAttribute("d", SUITE_HANDOFF_LINK_DOT);
          ring.setAttribute("fill", body.getAttribute("fill") ?? "none");
          ring.setAttribute("stroke", body.getAttribute("stroke") ?? "currentColor");
          ring.setAttribute("stroke-width", "3.5");
          ring.setAttribute("stroke-linejoin", "round");
          return ring;
        })();
    dot.classList.add("suite-handoff-dot");
    body.parentElement?.appendChild(dot);
    dot.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180,
      delay: 120,
      fill: "forwards",
    });

    const timing = {
      duration: REVERSE_MS,
      easing: "ease-in-out",
      fill: "forwards" as const,
    };
    try {
      glint
        ?.animate(
          [
            { d: `path("${SUITE_HANDOFF_LINK_PATH}")` },
            { d: `path("${originalPath}")` },
          ],
          timing,
        )
        .finished.then(() => glint.setAttribute("d", originalPath))
        .catch(() => glint.setAttribute("d", originalPath));
    } catch {
      glint?.setAttribute("d", originalPath);
    }
    try {
      body
        .animate(
          [
            { d: `path("${SUITE_HANDOFF_LINK_PATH}")` },
            { d: `path("${originalPath}")` },
          ],
          timing,
        )
        .finished.then(() => {
          body.setAttribute("d", originalPath);
          dot.remove();
          face?.style.setProperty("opacity", "1");
        })
        .catch(() => {
          body.setAttribute("d", originalPath);
          dot.remove();
          face?.style.setProperty("opacity", "1");
        });
    } catch {
      body.setAttribute("d", originalPath);
      dot.remove();
      face?.style.setProperty("opacity", "1");
    }
  }

  const startFlight = (): void => {
    const dx =
      avatarRect.left +
      avatarRect.width / 2 -
      (startRect.left + startRect.width / 2);
    const dy =
      avatarRect.top +
      avatarRect.height / 2 -
      (startRect.top + startRect.height / 2);

    const fly = ghost.animate(
      [
        { transform: "translate(0px,0px) scale(.9)", opacity: 1 },
        {
          transform: `translate(${dx * 0.35}px,${dy * 0.35 - 18}px) scale(.96)`,
          offset: 0.4,
          opacity: 1,
        },
        { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 0 },
      ],
      {
        duration: RETURN_MS,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "forwards",
      },
    );
    const materialise = clone
      ? clone.animate(
          [
            { opacity: 0, transform: "scale(.9)" },
            { opacity: 0, offset: 0.55 },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: RETURN_MS, easing: "ease-out", fill: "forwards" },
        )
      : null;

    void Promise.all([
      fly.finished.catch(() => undefined),
      materialise ? materialise.finished.catch(() => undefined) : Promise.resolve(),
    ]).finally(() => {
      flight.remove();
      if (hideNode) hideNode.style.visibility = previousVisibility;
    });
  };
  window.setTimeout(
    startFlight,
    startAsLink ? Math.max(REVERSE_MS, IRIS_OPEN_MS) : 0,
  );
  return true;
}

/**
 * Replaces a legacy app-glyph cover with the current joined-link mark. Covers
 * can be cached per app origin, so this keeps an older index.html from showing
 * the old tile while the new bundle is loading.
 */
export function normaliseSuiteHandoffCover(): void {
  const cover = document.getElementById(SUITE_HANDOFF_COVER_ID);
  if (!cover) return;
  if (
    cover.querySelector(
      "[data-suite-handoff-companion] .suite-handoff-dot",
    )
  ) {
    return;
  }
  const styleId = "suite-handoff-join-style";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent =
      "@keyframes suite-handoff-join{0%,100%{transform:translate(3px,3px)}45%,55%{transform:translate(0,0)}}.suite-handoff-dot{animation:suite-handoff-join 2.4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.suite-handoff-dot{animation:none!important}}";
    document.head.appendChild(style);
  }
  cover.style.background =
    "radial-gradient(circle at 50% 46%, color-mix(in srgb, var(--ph-brand) 19%, transparent) 0px, color-mix(in srgb, var(--ph-brand) 7%, transparent) 38%, transparent 72%), var(--ph-canvas)";
  cover.innerHTML =
    '<span data-suite-handoff-companion style="position:absolute;left:50%;top:50%;width:56px;height:56px;transform:translate(-50%,-50%)">' +
    '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" aria-hidden="true">' +
    `<path d="${SUITE_HANDOFF_LINK_PATH}" fill="var(--ph-canvas)" stroke="var(--ph-brand)" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<path class="suite-handoff-dot" d="${SUITE_HANDOFF_LINK_DOT}" fill="var(--ph-canvas)" stroke="var(--ph-brand)" stroke-width="3.5" stroke-linejoin="round"/>` +
    "</svg></span>";
}

export function clearSuiteHandoffCover(): void {
  if (typeof document === "undefined") return;
  forgetHandoff();
  unlockBootPaint();
  document.getElementById(SUITE_HANDOFF_COVER_ID)?.remove();
}

export function playSuiteHandoffEnter(): void {
  if (typeof document === "undefined") return;
  let hadMarker = false;
  try {
    hadMarker = sessionStorage.getItem(SUITE_HANDOFF_STORAGE_KEY) === "1";
  } catch {
    /* optional */
  }
  const cover = document.getElementById(SUITE_HANDOFF_COVER_ID);
  forgetHandoff();
  if (!cover) {
    if (hadMarker) unlockBootPaint();
    return;
  }
  if (
    reducedMotion() ||
    typeof requestAnimationFrame !== "function" ||
    typeof Element.prototype.animate !== "function"
  ) {
    clearSuiteHandoffCover();
    return;
  }

  try {
    startReturnFlight(cover);
  } catch {
    // The iris still opens if the return flight cannot run.
  }

  const radius =
    Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / 2) + 24;
  const started = performance.now();
  const frame = (now: number): void => {
    const progress = Math.min(1, (now - started) / IRIS_OPEN_MS);
    const eased = 1 - Math.pow(1 - progress, 3);
    const r = radius * eased;
    const mask = `radial-gradient(circle at 50% 50%, transparent 0, transparent ${r}px, #000 ${r + 1}px)`;
    cover.style.setProperty("-webkit-mask-image", mask);
    cover.style.setProperty("mask-image", mask);
    if (progress < 1) {
      requestAnimationFrame(frame);
      return;
    }
    cover.remove();
    unlockBootPaint();
    };
  requestAnimationFrame(frame);
}
