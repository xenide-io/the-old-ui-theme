import { useId, type SVGProps } from "react";

/** Dot's companion silhouette and friendly face, inline so public art never waits on a fetch. */
export function CompanionMark({
  width = 64,
  height = 64,
  ...props
}: SVGProps<SVGSVGElement>) {
  const id = useId().replaceAll(":", "");
  return (
    <svg
      viewBox="0 0 64 64"
      width={width}
      height={height}
      fill="none"
      aria-hidden="true"
      data-companion="dot"
      {...props}
    >
      <defs>
        <linearGradient id={`companion-${id}`} x2="1" y2="1">
          <stop stopColor="var(--ph-accent)" />
          <stop offset=".55" stopColor="var(--ph-blue)" />
          <stop offset="1" stopColor="var(--ph-warning)" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="9"
        width="60"
        height="46"
        rx="12"
        fill="var(--ph-surface)"
        stroke={`url(#companion-${id})`}
        strokeWidth="3.5"
      />
      <g fill="var(--ph-text-primary)">
        <circle cx="20" cy="27" r="2.7" />
        <circle cx="44" cy="27" r="2.7" />
      </g>
      <path
        d="M27 37c0 7 10 7 10 0"
        stroke="var(--ph-text-primary)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
