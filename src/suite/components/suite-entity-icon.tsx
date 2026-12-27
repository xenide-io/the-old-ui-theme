"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Folder } from 'lucide-react';
import { knownIconMono, loadIconMono, paletteIconIdentity } from "@/suite/lib/palette-api";
import { SuiteIconImage } from "./suite-icon-image";
import { cn } from "@/lib/cn";

const ENTITY_COLOURS = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#64748b",
];

export function automaticEntityColour(label: string): string {
  // Matches core.entity_icon.default_entity_colour; stable across refreshes and apps.
  const index =
    Array.from(label).reduce(
      (sum, char, i) => sum + (i + 1) * char.codePointAt(0)!,
      0,
    ) % ENTITY_COLOURS.length;
  return ENTITY_COLOURS[index];
}

/**
 * Palette's `mono` flag. Unknown Palette icons start as single-colour so a
 * line icon does not flash its SVG's default black before the flag arrives.
 */
function useIconMono(
  imageUrl: string | null | undefined,
  forced: boolean | undefined,
): boolean | null {
  const known = forced === undefined ? knownIconMono(imageUrl) : null;
  const [mono, setMono] = useState<boolean | null>(known);
  useEffect(() => {
    if (forced !== undefined) return;
    if (known !== null) {
      setMono(known);
      return;
    }
    if (!imageUrl) return;
    let cancel = false;
    void loadIconMono(imageUrl).then((value) => {
      if (!cancel) setMono(value);
    });
    return () => {
      cancel = true;
    };
  }, [forced, imageUrl, known]);
  if (forced !== undefined) return null;
  return known !== null ? known : mono;
}

/**
 * A client/project icon.
 *
 * Shows the stored image when there is one; otherwise a folder outline (tinted
 * to the entity colour when set). A folder is the neutral default for clients,
 * projects, and their sidebar entries across every app.
 */
export function SuiteEntityIcon({
  imageUrl,
  label,
  color,
  className,
  roundedClass = "rounded-md",
  style,
  tinted = false,
  mono,
}: {
  imageUrl?: string | null;
  label?: string | null;
  color?: string | null;
  className?: string;
  roundedClass?: string;
  style?: CSSProperties;
  /** Recolour a monochrome icon to `color` (via CSS mask). */
  tinted?: boolean;
  /** Single-colour artwork, from Palette or the URL's `mono` hint. */
  mono?: boolean;
}) {
  const hasColor =
    typeof color === "string" && /^#[0-9a-fA-F]{3,8}$/.test(color);
  const tint = hasColor
    ? (color as string)
    : !imageUrl
      ? automaticEntityColour(label ?? "")
      : null;
  // Navigation can use one ink and no tile, while directories keep entity colours.
  const plate = (fill: string) => `var(--suite-entity-plate, ${fill})`;
  const ink = tint
    ? `color-mix(in oklab, ${tint}, #fff var(--suite-entity-lift, 0%))`
    : null;
  const neutralBackground = plate("var(--ph-muted, rgba(127,127,127,0.08))");
  // Fluent emoji are full-colour artwork; a tint plate would change them.
  const isEmoji = Boolean(imageUrl?.includes("/svgrepo/fluent-emoji/"));
  const lookedUp = useIconMono(imageUrl, mono);
  // Line and single-colour artwork follows the surrounding text colour.
  // Palette's manifest is the source; the URL hint is the same fact, stored.
  const isMono =
    !isEmoji &&
    (mono ??
      (lookedUp === null ? Boolean(imageUrl && paletteIconIdentity(imageUrl)) : lookedUp));

  if (imageUrl) {
    // Only line art is recoloured. Full-colour artwork stays an image.
    const masked = isMono;
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden leading-none",
          roundedClass,
          className,
        )}
        style={{
          backgroundColor: isEmoji
            ? "transparent"
            : tint
              ? plate(`${tint}18`)
              : neutralBackground,
          // Monochrome artwork is a mask; ink follows the theme (white in
          // dark mode). Intrinsic colour artwork stays an <img> untouched.
          color:
            isMono && !tinted
              ? "var(--suite-entity-ink, var(--ph-text-primary))"
              : undefined,
          ...style,
        }}
      >
        <SuiteIconImage
          url={imageUrl}
          mono={masked}
          tint={
            masked && tinted && ink ? `var(--suite-entity-ink, ${ink})` : null
          }
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center leading-none",
        roundedClass,
        className,
      )}
      style={{
        color: `var(--suite-entity-ink, ${ink ?? "var(--ph-text-tertiary)"})`,
        backgroundColor: tint ? plate(`${tint}18`) : neutralBackground,
        ...style,
      }}
      aria-hidden="true"
      data-icon-label={label || undefined}
    >
      <Folder className="h-[88%] w-[88%]" strokeWidth={1.8} aria-hidden />
    </span>
  );
}
