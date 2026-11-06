import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A paper-and-ink display frame; hosts supply product art and truthful example copy. */
export function MarketingShowcase({
  label,
  title,
  steps,
  children,
  className,
}: {
  label: string;
  title: string;
  steps: string[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("marketing-showcase", className)}
      data-test="marketing-showcase"
    >
      <div className="marketing-showcase__sheet" aria-hidden />
      <div className="marketing-showcase__paper">
        <div className="marketing-showcase__heading">
          <div>
            <span className="marketing-showcase__label">{label}</span>
            <p>{title}</p>
          </div>
          <span className="marketing-showcase__example">
            Illustrative preview
          </span>
        </div>
        <div className="marketing-showcase__art" data-marketing-art>
          {children}
        </div>
      </div>
      <ol className="marketing-showcase__steps" aria-label="Product workflow">
        {steps.map((step, index) => (
          <li key={step}>
            <span>0{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
