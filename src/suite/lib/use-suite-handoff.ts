import { useEffect } from "react";

import { SUITE_HANDOFF_COVER_ID } from "./app-transition";
import {
  normaliseSuiteHandoffCover,
  playSuiteHandoffEnter,
} from "./suite-handoff";

const READY_TIMEOUT_MS = 20000;
const COMPANION_ASSET_WAIT_MS = 4000;
const NO_COMPANION_SETTLE_MS = 180;

/**
 * Opens the handoff cover once the destination app shell and rendered
 * companion face are ready. Waiting across `/auth/portal/callback` keeps the
 * cover up during token exchange and prevents an empty companion clone from
 * flying home.
 */
export function useSuiteHandoffEnter(readySelector?: string): void {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!document.getElementById(SUITE_HANDOFF_COVER_ID)) return;
    normaliseSuiteHandoffCover();
    if (typeof requestAnimationFrame !== "function") {
      if (!window.location.pathname.startsWith("/auth/portal/callback")) {
        playSuiteHandoffEnter();
      }
      return;
    }

    let cancelled = false;
    const started = performance.now();
    let shellReadyAt: number | null = null;
    const tick = (): void => {
      if (cancelled) return;
      const now = performance.now();
      const elapsed = now - started;
      const onCallback = window.location.pathname.startsWith(
        "/auth/portal/callback",
      );
      const root = document.getElementById("root");
      const shellReady =
        !onCallback &&
        Boolean(root && root.childElementCount > 0) &&
        (!readySelector || Boolean(document.querySelector(readySelector)));
      if (shellReady && shellReadyAt === null) {
        shellReadyAt = now;
      }
      const companionHost = document.querySelector<HTMLElement>(
        "[data-assistant-avatar], [data-suite-companion-template]",
      );
      const companionReady = Boolean(
        document.querySelector(
          "[data-assistant-avatar] .jelly-look, [data-assistant-avatar] .face-pose, [data-suite-companion-template] .jelly-look, [data-suite-companion-template] .face-pose",
        ),
      );
      const shellElapsed = shellReadyAt === null ? 0 : now - shellReadyAt;
      const companionDisabled =
        shellReady && !companionHost && shellElapsed > NO_COMPANION_SETTLE_MS;
      if (
        (shellReady &&
          (companionReady ||
            companionDisabled ||
            shellElapsed > COMPANION_ASSET_WAIT_MS)) ||
        elapsed > READY_TIMEOUT_MS
      ) {
        playSuiteHandoffEnter();
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelled = true;
    };
  }, [readySelector]);
}
