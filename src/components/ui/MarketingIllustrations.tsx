import { useId } from "react";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Link2,
  Sparkles,
} from "lucide-react";

export function AiWritingIllustration({
  title,
  prompt,
  before,
  after,
}: {
  title: string;
  prompt: string;
  before: string[];
  after: string[];
}) {
  const id = useId().replaceAll(":", "");
  return (
    <svg
      viewBox="0 0 560 370"
      className="h-auto w-full"
      role="img"
      aria-label={`${title}: draft and polish writing in the workspace`}
      data-marketing-art
    >
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="var(--ph-accent)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--ph-accent)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-paper`} x2="1" y2="1">
          <stop stopColor="var(--ph-surface)" />
          <stop offset="1" stopColor="var(--ph-muted)" />
        </linearGradient>
      </defs>
      <ellipse cx="280" cy="198" rx="260" ry="168" fill={`url(#${id}-glow)`} />
      <g className="marketing-svg-float">
        <rect
          x="18"
          y="28"
          width="524"
          height="300"
          rx="20"
          fill={`url(#${id}-paper)`}
          stroke="var(--ph-border)"
        />
        <path d="M18 76h524" stroke="var(--ph-border)" />
        <path d="m48 41 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="var(--ph-accent)" />
        <text
          x="70"
          y="57"
          fontSize="16"
          fontWeight="700"
          fill="var(--ph-text-primary)"
        >
          {title}
        </text>
        <text x="430" y="57" fontSize="12" fill="var(--ph-text-secondary)">
          Writing tools
        </text>
        <rect
          x="38"
          y="94"
          width="484"
          height="42"
          rx="10"
          fill="var(--ph-canvas)"
          stroke="var(--ph-selected-border)"
        />
        <text x="54" y="121" fontSize="16" fill="var(--ph-text-primary)">
          {prompt}
        </text>
        <g className="marketing-svg-draft">
          <text
            x="46"
            y="171"
            fontSize="12"
            fontWeight="700"
            fill="var(--ph-text-secondary)"
          >
            YOUR DRAFT
          </text>
          {before.map((line, index) => (
            <text
              key={index}
              x="46"
              y={205 + index * 26}
              fontSize="16"
              fill="var(--ph-text-secondary)"
            >
              {line}
            </text>
          ))}
        </g>
        <path
          className="marketing-svg-thread"
          d="M265 175v102"
          stroke="var(--ph-accent)"
          strokeWidth="2"
          strokeDasharray="4 7"
        />
        <g className="marketing-svg-polished">
          <text
            x="294"
            y="171"
            fontSize="12"
            fontWeight="700"
            fill="var(--ph-accent)"
          >
            A CLEARER DRAFT
          </text>
          {after.map((line, index) => (
            <text
              key={index}
              x="294"
              y={205 + index * 26}
              fontSize="16"
              fill="var(--ph-text-primary)"
            >
              {line}
            </text>
          ))}
          <path
            d="m302 294 5 5 10-11"
            fill="none"
            stroke="var(--ph-success)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="328" y="300" fontSize="12" fill="var(--ph-text-secondary)">
            Ready to keep working
          </text>
        </g>
      </g>
    </svg>
  );
}

/** A readable source → review → destination diagram, not a mascot or a live sync claim. */
export function IntegrationBridgeIllustration({
  appName,
  appIcon,
  recordLabel,
  calendar = false,
}: {
  appName: string;
  appIcon: string;
  recordLabel: string;
  calendar?: boolean;
}) {
  const RecordIcon = calendar ? Clock3 : FileText;
  return (
    <figure
      className="marketing-bridge"
      role="img"
      aria-label={
        calendar
          ? `Choose a calendar event to prefill a ${appName} entry`
          : `Review and match connected records with ${appName}`
      }
      data-test={
        calendar ? "calendar-entry-illustration" : "bridge-mapping-illustration"
      }
    >
      <div className="marketing-bridge__header" aria-hidden>
        <span>
          <Link2 />{" "}
          {calendar
            ? "From the diary to the timesheet"
            : "Keep the context. Lose the retyping."}
        </span>
        <span className="marketing-bridge__example">Example workflow</span>
      </div>
      <div className="marketing-bridge__canvas" aria-hidden>
        <div className="marketing-bridge__record marketing-bridge__source">
          <div className="marketing-bridge__record-heading">
            {calendar ? <CalendarDays /> : <FileText />}
            <span>{calendar ? "Calendar event" : "Connected record"}</span>
          </div>
          <p className="marketing-bridge__overline">
            {calendar ? "THU · 12 NOV" : "ATLAS STUDIO"}
          </p>
          <p className="marketing-bridge__record-title">
            {calendar ? "Client catch-up" : "Website refresh"}
          </p>
          <p className="marketing-bridge__muted">
              {calendar ? "10:00 – 11:00" : "Client project · shared context"}
          </p>
          <div className="marketing-bridge__source-note">
            <span>{calendar ? "Meeting notes" : "Attached context"}</span>
            <p>
              {calendar
                ? "Review the handover and next steps."
                : "The record, project and client stay together."}
            </p>
          </div>
        </div>
        <div className="marketing-bridge__mapping">
          <span className="marketing-bridge__connector">
            <ArrowRight className="marketing-bridge__arrow-right" />
            <ArrowDown className="marketing-bridge__arrow-down" />
          </span>
          <div className="marketing-bridge__review">
            <span className="marketing-bridge__review-title">
              <Sparkles /> Review the match
            </span>
            {(calendar
              ? ["Date & time", "Duration", "Meeting notes"]
              : ["Client", "Project", recordLabel]
            ).map((field) => (
              <span className="marketing-bridge__field" key={field}>
                <Check />
                {field}
              </span>
            ))}
          </div>
          <span className="marketing-bridge__connector">
            <ArrowRight className="marketing-bridge__arrow-right" />
            <ArrowDown className="marketing-bridge__arrow-down" />
          </span>
        </div>
        <div className="marketing-bridge__record marketing-bridge__destination">
          <div className="marketing-bridge__record-heading">
            <img src={appIcon} width="24" height="24" alt="" loading="lazy" />
            <span>{appName}</span>
          </div>
          <p className="marketing-bridge__overline">
            {calendar
              ? "PREFILLED ENTRY"
              : `LINKED ${recordLabel.toUpperCase()}`}
          </p>
          <div className="marketing-bridge__result">
            <RecordIcon />
              <span>{calendar ? "1:00" : recordLabel}</span>
          </div>
          <p className="marketing-bridge__muted">
            {calendar
              ? "Client catch-up · Thursday"
              : "Website refresh · Atlas Studio"}
          </p>
          <div className="marketing-bridge__review-note">
            <Check />
            {calendar
              ? "Choose the project, then save"
              : "Confirm the records to link"}
          </div>
        </div>
      </div>
      <figcaption className="marketing-bridge__footer" aria-hidden>
        <span>
          <b>01</b> {calendar ? "Choose an event" : "Choose a record"}
        </span>
        <span>
          <b>02</b> Review the details
        </span>
        <span>
          <b>03</b> {calendar ? "Save the entry" : "Confirm the link"}
        </span>
      </figcaption>
    </figure>
  );
}
