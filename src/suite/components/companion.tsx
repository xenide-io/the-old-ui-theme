"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

export interface CompanionCharacter {
  id: string;
  faces: Record<string, string>;
  fixed_mouth?: boolean;
  signature_speech?: boolean;
}

export type CompanionPalette = {
  bg: string;
  fg: string;
  accents: string[];
};

export interface CompanionCatalogue {
  motion_css?: string;
  characters: Array<{ id: string; name: string }>;
  themes: Array<{
    id: string;
    name: string;
    bg: string;
    fg: string;
    accents: string[];
  }>;
  forms: Array<{
    id: string;
    path: string;
    rest: string;
    dot: string;
    dot_rest: string;
    face: string | null;
  }>;
  actions: Array<{
    id: string;
    label: string;
    form: string;
    expression: string;
    detail: string;
    hide_face?: boolean;
    motion?: string;
    gaze?: string;
  }>;
}

/* The base stays planted while the body squashes and springs back. */
const GELATIN_CSS = `
  html.dark :is(.suite-companion, .suite-companion-face) {
    --suite-jelly-light: 12%;
    --suite-jelly-glint: .28;
  }
  .suite-companion :is(.jelly, .jelly-hop) {
    transform-box: view-box;
    transform-origin: 32px 56px;
  }
  .suite-companion-face .jelly { transform-origin: 32px 36px; }
  .suite-companion .jelly-look {
    transform: translate(calc(var(--look-x, 0) * 2.4px), calc(var(--look-y, 0) * 1.8px));
    transition: transform .35s cubic-bezier(.22, 1, .36, 1);
  }
  .suite-companion[data-motion=on] .jelly {
    animation: suite-jelly-idle 3.6s ease-in-out infinite;
  }
  .suite-companion[data-motion=on][data-active=true] .jelly {
    animation: suite-jelly-busy 1.5s ease-in-out infinite;
  }
  .suite-companion[data-motion=on][data-active=false] .jelly-hop {
    animation: suite-jelly-fidget 13s ease-in-out 4s infinite;
  }
  .suite-companion[data-motion=on][data-action=sleeping] .jelly {
    animation: suite-jelly-rest 4.6s ease-in-out infinite;
  }
  @keyframes suite-jelly-idle {
    0%, 80%, 100% { transform: none; }
    40% { transform: scale(1.045, .955); }
    52% { transform: scale(.97, 1.04); }
    64% { transform: scale(1.015, .985); }
  }
  @keyframes suite-jelly-busy {
    0%, 76%, 100% { transform: none; }
    25% { transform: scale(1.085, .92); }
    43% { transform: scale(.945, 1.08) skewX(-3deg); }
    59% { transform: scale(1.035, .965); }
  }
  @keyframes suite-jelly-fidget {
    0%, 87%, 100% { transform: none; }
    90% { transform: scale(1.12, .86); }
    92% { transform: translateY(-5px) scale(.92, 1.09); }
    95% { transform: scale(1.10, .89); }
    97% { transform: scale(.97, 1.04); }
  }
  @keyframes suite-jelly-rest {
    0%, 100% { transform: none; }
    50% { transform: scale(1.025, .965); }
  }
  @media (prefers-reduced-motion: reduce) {
    .suite-companion * { animation: none !important; transition: none !important; }
  }
  html[data-reduce-motion=true] .suite-companion * {
    animation: none !important;
    transition: none !important;
  }
`;

/** Outlined, build-time assets only. Hosts supply trusted first-party character data. */
export function SuiteCompanion({
  catalogue,
  character,
  themeId,
  palette,
  actionId = "idle",
  size = 48,
  motion = true,
}: {
  catalogue: CompanionCatalogue;
  character: CompanionCharacter;
  themeId?: string;
  palette?: CompanionPalette;
  actionId?: string;
  size?: number;
  motion?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const outlineRef = useRef<SVGPathElement>(null);
  const glintRef = useRef<SVGPathElement>(null);
  const faceRef = useRef<SVGGElement>(null);
  const previousPath = useRef<string | null>(null);
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const theme = palette ?? catalogue.themes.find((t) => t.id === themeId) ?? {
    bg: "var(--ph-surface, #ffffff)",
    fg: "var(--ph-text-primary, #202124)",
    accents: [
      "var(--ph-accent, #5070bf)",
      "var(--ph-violet, #9874bb)",
      "var(--ph-warning, #bd824a)",
    ],
  };
  const action =
    catalogue.actions.find((a) => a.id === actionId) ??
    catalogue.actions.find((a) => a.id === "idle")!;
  const form = catalogue.forms.find((f) => f.id === action.form)!;
  const face = character.faces[action.expression] ?? character.faces.ready;
  const showFace = !!form.face && !action.hide_face;

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useLayoutEffect(() => {
    const node = outlineRef.current;
    const from = previousPath.current;
    previousPath.current = form.path;
    if (
      !node ||
      !motion ||
      !visible ||
      !from ||
      from === form.path ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.reduceMotion === "true" ||
      !CSS.supports("d", `path("${form.path}")`)
    )
      return;
    // Gelatin settle: the outline overshoots its new shape, then springs back.
    const morph = [{ d: `path("${from}")` }, { d: `path("${form.path}")` }];
    const timing = { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" };
    const animation = node.animate(morph, timing);
    const glintAnimation = glintRef.current?.animate(morph, timing);
    const faceAnimation = faceRef.current?.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }],
      { duration: 420 },
    );
    return () => {
      animation.cancel();
      glintAnimation?.cancel();
      faceAnimation?.cancel();
    };
  }, [form.path, motion, visible]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      data-companion={character.id}
      data-action={action.id}
      className={`suite-companion emotion-${action.expression}${character.fixed_mouth ? " fixed-mouth" : ""}${character.signature_speech ? " signature-speech" : ""}${!motion || !visible ? " still" : ""}`}
      data-motion={motion && visible ? "on" : "off"}
      data-active={
        ![
          "idle",
          "error",
          "cancelled",
          "success",
          "awaiting-approval",
          "awaiting-input",
        ].includes(action.id)
      }
      style={
        {
          color: theme.fg,
          display: "block",
          flexShrink: 0,
          "--blink": "7s",
          "--emotion-delay": "0s",
        } as CSSProperties
      }
    >
      <style>
        {catalogue.motion_css ?? ""}
        {GELATIN_CSS}
      </style>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {theme.accents.slice(0, 3).map((colour, i) => (
            <stop key={i} offset={i / 2} stopColor={colour} />
          ))}
        </linearGradient>
        {/* Bounding-box gradients, so the lit core and glint follow every form. */}
        <radialGradient id={`${id}-jelly`} cx=".4" cy=".3" r=".85">
          <stop offset="0" style={{ stopColor: `color-mix(in srgb, white var(--suite-jelly-light, 28%), ${theme.bg})` }} />
          <stop offset=".55" style={{ stopColor: theme.bg }} />
          <stop
            offset="1"
            style={{ stopColor: `color-mix(in srgb, ${theme.bg} 70%, ${theme.accents[0]})` }}
          />
        </radialGradient>
        <radialGradient id={`${id}-glint`} cx=".3" cy=".17" r=".28">
          <stop offset="0" stopColor="#fff" style={{ stopOpacity: "var(--suite-jelly-glint, .48)" }} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="jelly-hop">
        <g className="jelly">
          <g>
            <path
              ref={outlineRef}
              d={form.path}
              fill={`url(#${id}-jelly)`}
              fillOpacity=".92"
              stroke={`url(#${id})`}
              strokeOpacity=".82"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {form.dot !== form.dot_rest ? (
              <path
                d={form.dot}
                fill={`url(#${id}-jelly)`}
                fillOpacity=".92"
                stroke={`url(#${id})`}
                strokeOpacity=".82"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            ) : null}
            <path ref={glintRef} className="jelly-glint" d={form.path} fill={`url(#${id}-glint)`} />
            {showFace ? (
              <g className="jelly-look">
                <g
                  ref={faceRef}
                  style={{
                    transform: form.face!,
                    transformBox: "view-box",
                    transformOrigin: "0 0",
                  }}
                  dangerouslySetInnerHTML={{ __html: face }}
                />
              </g>
            ) : null}
            <path
              className="friend-detail"
              d={action.detail || "M32 32"}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}

/**
 * Circular teammate avatar: the character's own face inside a circle painted
 * with that teammate's theme, so avatars stay identifiable at small sizes.
 */
export function SuiteCompanionAvatar({
  catalogue,
  character,
  themeId,
  palette,
  actionId = "idle",
  size = 48,
  motion = true,
  faceScale = 1,
  title,
  className,
}: {
  catalogue: CompanionCatalogue;
  character: CompanionCharacter;
  themeId?: string;
  palette?: CompanionPalette;
  actionId?: string;
  /** Pixel size, or a CSS length such as `2rem` so it matches `Avatar`. */
  size?: number | string;
  motion?: boolean;
  /** 1 is the natural face size; smaller values leave more margin. */
  faceScale?: number;
  title?: string;
  className?: string;
}) {
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const theme = palette ??
    catalogue.themes.find((candidate) => candidate.id === themeId) ?? {
      bg: "var(--ph-surface, #ffffff)",
      fg: "var(--ph-text-primary, #202124)",
      accents: [
        "var(--ph-accent, #5070bf)",
        "var(--ph-violet, #9874bb)",
        "var(--ph-warning, #bd824a)",
      ],
    };
  const action =
    catalogue.actions.find((candidate) => candidate.id === actionId) ??
    catalogue.actions.find((candidate) => candidate.id === "idle")!;
  const face = character.faces[action.expression] ?? character.faces.ready;

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <span
      className={className ? `suite-companion-face ${className}` : "suite-companion-face"}
      role={title ? "img" : undefined}
      aria-label={title}
      data-companion={character.id}
      data-action={action.id}
      style={{
        display: "inline-flex",
        width: size,
        height: size,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: "9999px",
        backgroundColor: theme.bg,
        // Same gelatin as the full friend: lit core, deeper rim.
        backgroundImage: `radial-gradient(circle at 36% 28%, color-mix(in srgb, white var(--suite-jelly-light, 28%), ${theme.bg}), ${theme.bg} 55%, color-mix(in srgb, ${theme.bg} 72%, ${theme.accents[0] ?? theme.fg}))`,
        color: theme.fg,
        boxShadow:
          "inset 0 0 0 1px color-mix(in srgb, currentColor 20%, transparent)",
        verticalAlign: "middle",
      }}
    >
      <svg
        width={typeof size === "number" ? size : "100%"}
        height={typeof size === "number" ? size : "100%"}
        viewBox="0 0 64 64"
        aria-hidden="true"
        data-companion={character.id}
        data-action={action.id}
        className={`suite-companion emotion-${action.expression}${character.fixed_mouth ? " fixed-mouth" : ""}${character.signature_speech ? " signature-speech" : ""}${!motion || !visible ? " still" : ""}`}
        data-motion={motion && visible ? "on" : "off"}
        data-active={
          ![
            "idle",
            "error",
            "cancelled",
            "success",
            "awaiting-approval",
            "awaiting-input",
          ].includes(action.id)
        }
        style={
          {
            width: "100%",
            height: "100%",
            color: theme.fg,
            display: "block",
            flexShrink: 0,
            "--blink": "7s",
            "--emotion-delay": "0s",
          } as CSSProperties
        }
      >
        <style>
          {motion ? catalogue.motion_css ?? "" : ""}
          {GELATIN_CSS}
        </style>
        <g className="jelly">
          <g
            transform={`translate(32 32) scale(${faceScale}) translate(-32 -32)`}
            dangerouslySetInnerHTML={{ __html: face }}
          />
        </g>
      </svg>
    </span>
  );
}
