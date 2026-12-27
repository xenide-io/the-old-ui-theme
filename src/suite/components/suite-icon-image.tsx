"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import {
  isPaletteMaskBroken,
  markPaletteMaskBroken,
  paletteIconBase,
  paletteMaskSrc,
} from "@/suite/lib/palette-api";

/**
 * A Palette SVG.
 *
 * Monochrome icons are drawn as a CSS mask so they inherit `currentColor` — dark
 * text in light mode, white in dark mode — instead of shipping a fixed colour.
 * Multi-colour artwork and Fluent emoji keep their `<img>` so nothing is flattened.
 * If the Palette mask endpoint is unreachable, falls back to the direct `<img>`
 * so sidebar/directory icons never disappear into an empty transparent mask.
 */
export function SuiteIconImage({
  url,
  mono = false,
  tint,
  className,
  style,
  alt = "",
}: {
  url: string;
  /** Single-colour artwork (from Palette's audit). Renders as a mask. */
  mono?: boolean;
  /** Fixed colour for a monochrome icon; defaults to `currentColor`. */
  tint?: string | null;
  className?: string;
  style?: CSSProperties;
  alt?: string;
}) {
  const mask = mono ? paletteMaskSrc(url) : "";
  const [failedMask, setFailedMask] = useState<string | null>(() =>
    mask && isPaletteMaskBroken(mask) ? mask : null,
  );

  useEffect(() => {
    if (
      !mask ||
      mask === url ||
      isPaletteMaskBroken(mask) ||
      typeof Image === "undefined"
    ) {
      return;
    }
    let cancelled = false;
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.onerror = () => {
      markPaletteMaskBroken(mask);
      if (!cancelled) setFailedMask(mask);
    };
    probe.src = mask;
    return () => {
      cancelled = true;
    };
  }, [mask, url]);

  if (!mono || failedMask === mask) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={mono ? paletteIconBase(url) : url}
        alt={alt}
        className={cn(mono && "dark:invert", className)}
        style={style}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("block bg-current", className)}
      style={{
        backgroundColor: tint || undefined,
        maskImage: `url("${mask}")`,
        WebkitMaskImage: `url("${mask}")`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        ...style,
      }}
    />
  );
}
