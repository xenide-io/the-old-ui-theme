import { cn } from "../lib/cn";

/** Small editorial illustrations for full empty states, not controls. */
export function SuiteEmptyArt({
  scene,
  className,
}: {
  scene: "time" | "mentions" | "documents" | "workflow" | "inbox";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 144 96"
      className={cn("mx-auto h-24 w-36 text-ph-brand", className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M24 64c-8-15 6-43 32-48 21-4 26 8 48 9 24 1 31 22 17 38-12 15-34 18-58 17-21 0-34-5-39-16Z" fill="currentColor" opacity=".09" />
      <path d="M21 35v8m-4-4h8m99 21v8m-4-4h8M35 77h6m62-55h6" stroke="currentColor" strokeLinecap="round" opacity=".65" />
      <circle cx="116" cy="37" r="2" fill="currentColor" opacity=".5" />
      <g fill="var(--ph-surface)" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {scene === "time" ? (
          <>
            <rect x="39" y="28" width="61" height="45" rx="6" transform="rotate(-8 39 28)" />
            <path d="m40 39 52-7M53 23l2 10m24-14 2 10M51 48l10-1m-9 9 9-1m-8 9 9-1" />
            <circle cx="94" cy="58" r="19" />
            <path d="M94 47v11l7 4m-21-4h2m24 0h2m-14 12v2" />
          </>
        ) : scene === "mentions" ? (
          <>
            <path d="M39 37h52a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H55l-13 9v-9h-3a6 6 0 0 1-6-6V43a6 6 0 0 1 6-6Z" />
            <path d="M44 59h20m-20-8h11" />
            <path d="M69 22h34a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6h-3v9l-12-9H69a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6Z" />
            <circle cx="86" cy="40" r="4" />
            <path d="M90 36v6c0 4 5 3 5-2a9 9 0 1 0-5 8" />
          </>
        ) : scene === "documents" ? (
          <>
            <rect x="42" y="25" width="49" height="48" rx="5" transform="rotate(-12 42 25)" />
            <path d="M58 27h31l12 12v31a5 5 0 0 1-5 5H58a5 5 0 0 1-5-5V32a5 5 0 0 1 5-5Zm31 0v12h12M63 47h25M63 55h25M63 63h13" />
          </>
        ) : scene === "workflow" ? (
          <>
            <path d="M52 49h10q8 0 8-8v-6q0-7 7-7h15M70 47v15q0 7 7 7h15" fill="none" />
            <rect x="33" y="38" width="23" height="23" rx="6" />
            <rect x="88" y="18" width="23" height="21" rx="6" />
            <rect x="88" y="58" width="23" height="21" rx="6" />
            <path d="m43 45 5 4-5 4m52-24 3 3 5-6m-8 43h9" />
          </>
        ) : (
          <>
            <path d="M45 58V39l16-15h26l15 15v19Z" />
            <path d="M65 35h17m-17 8h17m-43 7 10-9h5l8 10h22l8-10h6l8 9v17a5 5 0 0 1-5 5H44a5 5 0 0 1-5-5Z" />
            <path d="M50 62h13" />
            <circle cx="99" cy="65" r="13" />
            <path d="m94 65 3 3 6-7" />
          </>
        )}
      </g>
    </svg>
  );
}
