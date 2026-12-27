import { useId } from "react";
import { cn } from "../lib/cn";

const scenes = {
  time: (
    <>
      <g transform="rotate(-8 109 69)">
        <rect className="suite-empty-art__offset" x="52" y="32" width="111" height="83" rx="10" />
        <rect x="48" y="27" width="111" height="83" rx="10" />
        <path className="suite-empty-art__wash" d="M49 38a10 10 0 0 1 10-10h89a10 10 0 0 1 10 10v12H49Z" />
        <path d="M49 50h109M73 21v15m60-15v15M66 63h9m10 0h9m10 0h9M66 77h9m10 0h9m-28 14h9m10 0h9" />
        <rect className="suite-empty-art__detail" x="102" y="71" width="13" height="13" rx="3" />
      </g>
      <g className="suite-empty-art__arrive">
        <circle className="suite-empty-art__offset" cx="164" cy="91" r="31" />
        <circle cx="160" cy="87" r="31" />
        <circle className="suite-empty-art__wash" cx="160" cy="87" r="25" />
        <path d="M160 66v4m0 34v4m-21-21h4m34 0h4m-36-15 2 2m28-2-2 2m-28 28 2-2m28 2-2-2" opacity=".65" />
        <path className="suite-empty-art__draw" d="M160 73v14l11 7" pathLength="1" />
        <circle className="suite-empty-art__detail" cx="160" cy="87" r="2.5" />
      </g>
    </>
  ),
  receipt: (
    <>
      <g transform="rotate(10 140 66)">
        <rect className="suite-empty-art__offset" x="104" y="25" width="74" height="92" rx="8" />
        <path d="M110 41h52m-52 10h52" />
      </g>
      <g className="suite-empty-art__arrive">
        <path d="M63 23h78v96l-8-6-9 6-9-6-9 6-9-6-9 6-9-6-9 6-7-6Z" />
        <path className="suite-empty-art__wash" d="M64 57V24h76v33Z" />
        <path d="M77 37h23m-23 9h31m-31 22h26m-26 9h19m-19 9h26m13-18h11m-11 9h11m-11 9h11" />
        <rect className="suite-empty-art__detail" x="107" y="96" width="21" height="9" rx="3" />
      </g>
    </>
  ),
  timesheet: (
    <>
      <rect className="suite-empty-art__offset" x="47" y="31" width="146" height="85" rx="9" />
      <rect x="42" y="25" width="146" height="85" rx="9" />
      <path className="suite-empty-art__wash" d="M43 35a9 9 0 0 1 9-9h126a9 9 0 0 1 9 9v15H43Z" />
      <path d="M43 50h144M43 70h144M43 90h144M76 50v59m25-59v59m25-59v59m25-59v59M56 38h36m-37 22h9m-9 20h9m-9 20h9" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__detail" x="80" y="54" width="17" height="12" rx="3" />
        <rect className="suite-empty-art__detail" x="105" y="74" width="17" height="12" rx="3" />
        <circle cx="170" cy="95" r="22" />
        <path className="suite-empty-art__draw" d="m160 95 7 7 13-14" pathLength="1" />
      </g>
    </>
  ),
  task: (
    <>
      <rect className="suite-empty-art__offset" x="68" y="32" width="111" height="87" rx="10" />
      <rect x="62" y="26" width="111" height="87" rx="10" />
      <path className="suite-empty-art__wash" d="M63 37a10 10 0 0 1 10-10h89a10 10 0 0 1 10 10v14H63Z" />
      <path d="M77 39h38m-38 26h15m-15 15h44m-44 14h34" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__detail" x="128" y="63" width="59" height="38" rx="10" />
        <path d="M142 76h30m-30 10h20" stroke="var(--art-on-detail, var(--ph-on-accent))" />
      </g>
    </>
  ),
  run: (
    <>
      <rect className="suite-empty-art__offset" x="56" y="34" width="134" height="83" rx="10" />
      <rect x="51" y="28" width="134" height="83" rx="10" />
      <path className="suite-empty-art__wash" d="M52 40a11 11 0 0 1 11-11h110a11 11 0 0 1 11 11v8H52Z" />
      <path d="M63 39h1m9 0h1m9 0h1M64 91h105" />
      <g className="suite-empty-art__arrive">
        <path className="suite-empty-art__draw" d="M65 85h14l10-15 12 12 13-24 11 17h20" pathLength="1" />
        <circle className="suite-empty-art__detail" cx="157" cy="74" r="15" />
        <path d="m151 74 4 4 8-9" stroke="var(--art-on-detail, var(--ph-on-accent))" />
      </g>
    </>
  ),
  board: (
    <>
      <rect className="suite-empty-art__offset" x="41" y="32" width="165" height="87" rx="11" />
      <rect x="35" y="27" width="165" height="87" rx="11" />
      <path d="M36 49h163M48 38h1m8 0h1m8 0h1" />
      <path className="suite-empty-art__wash" d="M46 59h40v44H46Zm52 0h40v44H98Zm52 0h39v44h-39Z" />
      <path d="M54 68h13m39 0h13m39 0h13" opacity=".55" />
      <rect x="52" y="77" width="27" height="15" rx="4" />
      <path d="M58 84h9" />
      <rect x="156" y="77" width="27" height="15" rx="4" />
      <path className="suite-empty-art__secondary" d="m164 84 3 3 6-6" fill="none" />
      <path className="suite-empty-art__draw" d="M83 87c9 0 10-6 16-9" pathLength="1" />
      <g className="suite-empty-art__arrive">
        <g transform="rotate(-13 126 82)">
          <rect className="suite-empty-art__detail" x="105" y="70" width="41" height="26" rx="5" />
          <path d="M113 79h20m-20 8h12" />
        </g>
      </g>
    </>
  ),
  mentions: (
    <>
      <path className="suite-empty-art__wash" d="M52 53h85q10 0 10 10v35q0 10-10 10H78l-23 15v-15h-3q-10 0-10-10V63q0-10 10-10Z" />
      <path d="M57 80h28m-28 10h46" />
      <g className="suite-empty-art__arrive">
        <path className="suite-empty-art__offset" d="M110 27h74q10 0 10 10v36q0 10-10 10h-6v15l-22-15h-46q-10 0-10-10V37q0-10 10-10Z" />
        <path d="M105 22h74q10 0 10 10v36q0 10-10 10h-6v15l-22-15h-46q-10 0-10-10V32q0-10 10-10Z" />
        <circle className="suite-empty-art__wash" cx="142" cy="50" r="20" />
        <circle cx="141" cy="49" r="6" />
        <path className="suite-empty-art__draw" d="M147 43v9c0 7 10 4 10-3a15 15 0 1 0-8 15" pathLength="1" />
      </g>
    </>
  ),
  documents: (
    <>
      <rect className="suite-empty-art__wash" x="65" y="23" width="75" height="90" rx="8" transform="rotate(-16 102 68)" />
      <rect className="suite-empty-art__offset" x="100" y="25" width="70" height="91" rx="8" transform="rotate(12 135 70)" />
      <g className="suite-empty-art__arrive">
        <path d="M91 27h39l22 22v63a7 7 0 0 1-7 7H91a7 7 0 0 1-7-7V34a7 7 0 0 1 7-7Z" />
        <path className="suite-empty-art__detail" d="M130 27v16a6 6 0 0 0 6 6h16Z" />
        <path d="M97 55h20m-20 13h41m-41 10h41m-41 10h28" />
        <path className="suite-empty-art__draw" d="m98 102 5 5 10-9" pathLength="1" />
      </g>
    </>
  ),
  folder: (
    <>
      <path className="suite-empty-art__wash" d="M46 45a8 8 0 0 1 8-8h39l13 12h75a8 8 0 0 1 8 8v50H46Z" />
      <g className="suite-empty-art__arrive">
        <rect x="102" y="24" width="59" height="62" rx="6" transform="rotate(8 131 55)" />
        <path d="m114 40 32 4m-33 5 27 4m-28 5 18 3" />
      </g>
      <path className="suite-empty-art__offset" d="M44 70h159l-17 45H59Z" />
      <path d="M40 66h159l-17 45H55Z" />
      <rect className="suite-empty-art__detail" x="78" y="79" width="35" height="11" rx="4" />
    </>
  ),
  memo: (
    <>
      <rect className="suite-empty-art__wash" x="58" y="33" width="88" height="81" rx="8" transform="rotate(-15 102 73)" />
      <rect className="suite-empty-art__offset" x="88" y="30" width="88" height="85" rx="8" transform="rotate(9 132 72)" />
      <g className="suite-empty-art__arrive">
        <path d="M83 24h80a6 6 0 0 1 6 6v55l-25 26H83a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6Z" />
        <path className="suite-empty-art__detail" d="M144 111V91a6 6 0 0 1 6-6h19Z" />
        <path d="M92 44h34m-34 14h60m-60 11h47m-47 11h30" />
        <path className="suite-empty-art__draw" d="m92 91 6 6 10-11" pathLength="1" />
      </g>
    </>
  ),
  workflow: (
    <>
      <path d="M83 72h17c17 0 26-10 26-23s9-19 21-19h19m-40 20v40c0 14 9 21 21 21h19" fill="none" strokeDasharray="3 5" />
      <path className="suite-empty-art__draw" d="M83 72h17c17 0 26-10 26-23s9-19 21-19h19" pathLength="1" />
      <rect className="suite-empty-art__offset" x="50" y="57" width="40" height="40" rx="10" />
      <rect x="45" y="52" width="40" height="40" rx="10" />
      <path d="m62 63 12 9-12 9Z" className="suite-empty-art__detail" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__offset" x="164" y="17" width="37" height="37" rx="10" />
        <rect x="160" y="13" width="37" height="37" rx="10" />
        <path d="m170 31 6 6 11-12" />
        <rect className="suite-empty-art__wash" x="160" y="92" width="37" height="37" rx="10" />
        <path d="M173 110h12m-6-6v12" />
      </g>
    </>
  ),
  watch: (
    <>
      <rect className="suite-empty-art__offset" x="49" y="31" width="120" height="82" rx="10" />
      <rect x="44" y="26" width="120" height="82" rx="10" />
      <path d="M45 46h118M55 36h1m8 0h1m8 0h1" />
      <path className="suite-empty-art__wash" d="M55 57h96v38H55Z" />
      <path className="suite-empty-art__draw" d="m60 84 15-8 12 4 14-16 14 8 17-6" pathLength="1" />
      <g className="suite-empty-art__arrive">
        <path d="m172 98 21 22" strokeWidth="9" />
        <circle cx="160" cy="85" r="23" />
        <circle className="suite-empty-art__wash" cx="160" cy="85" r="17" />
        <path d="M148 85q12-15 24 0-12 15-24 0Z" />
        <circle className="suite-empty-art__detail" cx="160" cy="85" r="3.5" />
      </g>
    </>
  ),
  archive: (
    <>
      <path className="suite-empty-art__offset" d="M59 65h126v48q0 8-8 8H67q-8 0-8-8Z" />
      <path d="M53 59h126v48q0 8-8 8H61q-8 0-8-8Z" />
      <rect className="suite-empty-art__wash" x="47" y="65" width="138" height="16" rx="5" />
      <path d="M104 96h24" strokeWidth="4" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__wash" x="87" y="25" width="66" height="38" rx="6" transform="rotate(9 120 44)" />
        <rect x="76" y="20" width="66" height="41" rx="6" transform="rotate(-8 109 40)" />
        <path d="m88 36 28-4m-26 13 37-5" />
        <path className="suite-empty-art__secondary suite-empty-art__draw" d="M166 29v24m-7-7 7 7 7-7" pathLength="1" />
      </g>
    </>
  ),
  projects: (
    <>
      <rect className="suite-empty-art__offset" x="42" y="42" width="112" height="76" rx="10" />
      <rect x="37" y="36" width="112" height="76" rx="10" />
      <path className="suite-empty-art__wash" d="M38 46a9 9 0 0 1 9-9h92a9 9 0 0 1 9 9v11H38Z" />
      <path d="M49 47h29m-27 24h28m-28 14h44m-44 12h34" />
      <g className="suite-empty-art__arrive">
        <path className="suite-empty-art__secondary" d="M93 49h23l8 9h65a7 7 0 0 1 7 7v40a7 7 0 0 1-7 7h-96a7 7 0 0 1-7-7V56a7 7 0 0 1 7-7Z" />
        <path d="M93 71h103l-9 36a6 6 0 0 1-6 5H94a6 6 0 0 1-6-7Z" />
        <path className="suite-empty-art__detail" d="M107 84h30v11h-30Z" />
        <path className="suite-empty-art__draw" d="m153 89 5 5 12-12" pathLength="1" />
      </g>
    </>
  ),
  sources: (
    <>
      <path className="suite-empty-art__secondary" d="M45 39c0-13 52-13 52 0v60c0 13-52 13-52 0Z" />
      <ellipse className="suite-empty-art__wash" cx="71" cy="39" rx="26" ry="10" />
      <path d="M45 58c0 13 52 13 52 0m-52 20c0 13 52 13 52 0" fill="none" />
      <path className="suite-empty-art__draw" d="M106 72h28m-7-7 7 7-7 7" pathLength="1" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__offset" x="150" y="47" width="55" height="62" rx="7" />
        <rect x="145" y="42" width="55" height="62" rx="7" />
        <path className="suite-empty-art__wash" d="M146 51a8 8 0 0 1 8-8h37a8 8 0 0 1 8 8v10h-53Z" />
        <path d="M146 61h53m-53 14h53m-53 14h53m-35-28v42m16-42v42" />
        <rect className="suite-empty-art__detail" x="166" y="77" width="12" height="10" rx="2" />
      </g>
    </>
  ),
  teammates: (
    <>
      <path className="suite-empty-art__offset" d="M36 100h168l-20 22H56Z" />
      <path d="M39 103h162m-139 15 16-15m42 15v-15m58 15-16-15" fill="none" opacity=".6" />
      <rect className="suite-empty-art__secondary" x="45" y="52" width="58" height="42" rx="15" />
      <rect className="suite-empty-art__wash" x="137" y="53" width="58" height="42" rx="15" />
      <path d="M59 70h3m11 0h3m83 0h3m11 0h3" strokeWidth="3" />
      <g className="suite-empty-art__arrive">
        <rect x="83" y="40" width="74" height="60" rx="21" />
        <path className="suite-empty-art__secondary" d="M94 55q2-7 10-7h23" fill="none" />
        <path d="M105 68h2m26 0h2m-23 10q8 8 16 0" fill="none" strokeWidth="3" />
        <circle className="suite-empty-art__detail" cx="143" cy="53" r="3" />
      </g>
    </>
  ),
  calendar: (
    <>
      <rect className="suite-empty-art__offset" x="62" y="30" width="120" height="85" rx="10" />
      <rect x="57" y="25" width="120" height="85" rx="10" />
      <path className="suite-empty-art__wash" d="M58 35a9 9 0 0 1 9-9h100a9 9 0 0 1 9 9v13H58Z" />
      <path d="M58 48h118M81 17v17m72-17v17M72 62h12m11 0h12m11 0h12m11 0h12M72 76h12m11 0h12m-35 14h12m11 0h12" />
      <g className="suite-empty-art__arrive">
        <rect className="suite-empty-art__detail" x="124" y="70" width="45" height="30" rx="7" />
        <path d="M136 81h21m-21 8h14" />
      </g>
    </>
  ),
  inbox: (
    <>
      <path className="suite-empty-art__offset" d="M49 75h145v32a9 9 0 0 1-9 9H58a9 9 0 0 1-9-9Z" />
      <path className="suite-empty-art__wash" d="m44 73 23-29h103l19 29v28a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10Z" />
      <g className="suite-empty-art__arrive">
        <rect x="80" y="26" width="74" height="58" rx="8" transform="rotate(-7 117 55)" />
        <path d="m81 37 36 22 34-29" fill="none" />
      </g>
      <path d="M44 73h43l10 13h40l10-13h42v28a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10Z" />
      <circle className="suite-empty-art__detail" cx="182" cy="99" r="17" />
      <path className="suite-empty-art__draw" d="m175 99 5 5 9-10" pathLength="1" />
    </>
  ),
  workspace: (
    <>
      <rect className="suite-empty-art__offset" x="54" y="34" width="137" height="84" rx="10" />
      <rect x="49" y="28" width="137" height="84" rx="10" />
      <path className="suite-empty-art__wash" d="M50 39a10 10 0 0 1 10-10h115a10 10 0 0 1 10 10v10H50Z" />
      <path d="M64 39h25m-39 10h135" />
      <rect className="suite-empty-art__wash" x="65" y="62" width="26" height="31" rx="5" />
      <rect className="suite-empty-art__wash" x="102" y="62" width="26" height="31" rx="5" />
      <rect className="suite-empty-art__detail suite-empty-art__arrive" x="139" y="62" width="26" height="31" rx="5" />
      <path d="M73 72h10m-10 10h10m27-10h10m-10 10h10m27-10h10m-10 10h10" />
    </>
  ),
};

/** Editorial artwork. Keep all instructions and status text outside the SVG. */
export function SuiteEmptyArt({
  scene,
  compact,
  className,
}: {
  scene: keyof typeof scenes;
  compact?: boolean;
  className?: string;
}) {
  const backdropId = useId();
  return (
    <svg
      viewBox="0 0 240 144"
      width="240"
      height="144"
      className={cn("suite-empty-art", className)}
      data-test="suite-empty-art"
      data-scene={scene}
      data-compact={compact || undefined}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={backdropId} x2="1" y2="1">
          <stop className="suite-empty-art__background-top" />
          <stop className="suite-empty-art__background-bottom" offset="1" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${backdropId})`}
        d="M22 76c0-26 30-58 63-55 20 2 32-10 59-9 31 1 68 20 73 48 3 19-10 47-47 59-27 9-84 15-115 5-23-8-33-26-33-48Z"
      />
      <ellipse className="suite-empty-art__shadow" cx="120" cy="127" rx="73" ry="6" />
      <g className="suite-empty-art__ornaments">
        <path d="M33 41v12m-6-6h12m169 42v10m-5-5h10M178 17h7M31 111h6" />
        <circle cx="201" cy="38" r="3" />
      </g>
      <g className="suite-empty-art__objects">{scenes[scene]}</g>
    </svg>
  );
}
