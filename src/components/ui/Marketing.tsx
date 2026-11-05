"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Menu, Pause, Play, X } from "lucide-react";
import { ButtonChrome } from "@/components/ui/ButtonChrome";
import { cn } from "@/lib/cn";

/** Pure presentation slots: every product owns its links and authentication state. */
export function MarketingHeader({
  brand,
  navigation,
  actions,
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  brand: ReactNode;
  navigation: ReactNode;
  actions: ReactNode;
}) {
  // At the very top nothing sits under the header, so it must stay transparent
  // (the page background shows through from the first pixel). Only once content
  // scrolls beneath it do we frost it.
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      {...props}
      data-scrolled={scrolled ? "true" : "false"}
      className={cn("marketing-header", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        setMenuOpen(false);
        menuButton.current?.focus();
      }}
    >
      <div className="marketing-header__inner">
        <div className="marketing-header__brand">{brand}</div>
        <nav
          id={navigationId}
          className="marketing-header__navigation"
          aria-label="Product navigation"
          data-open={menuOpen}
          onClick={(event) => {
            if ((event.target as Element).closest("a")) setMenuOpen(false);
          }}
        >
          {navigation}
        </nav>
        <div className="marketing-header__actions">{actions}</div>
        <button
          ref={menuButton}
          type="button"
          className="marketing-header__menu"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-controls={navigationId}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
    </header>
  );
}

export function MarketingLink({
  variant = "secondary",
  icon,
  sideIcon,
  children,
  className,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "secondary" | "accent";
  icon?: ReactNode;
  sideIcon?: ReactNode;
}) {
  return (
    <a
      {...props}
      className={cn(
        "ph-btn ph-btn-raised marketing-button",
        `ph-btn-${variant}`,
        className,
      )}
    >
      <ButtonChrome label={children} icon={icon} sideIcon={sideIcon} />
    </a>
  );
}

/** Keep animated artwork controllable without taking space away from the nav. */
export function MarketingMotionControl() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-marketing-paused", paused);
    return () =>
      document.documentElement.removeAttribute("data-marketing-paused");
  }, [paused]);
  return (
    <button
      type="button"
      className="marketing-motion-control"
      onClick={() => setPaused((value) => !value)}
      aria-pressed={paused}
      aria-label={
        paused ? "Play landing animations" : "Pause landing animations"
      }
    >
      {paused ? (
        <Play className="h-4 w-4" aria-hidden />
      ) : (
        <Pause className="h-4 w-4" aria-hidden />
      )}
      <span>{paused ? "Play motion" : "Pause motion"}</span>
    </button>
  );
}

/** Native scroll reveal; content remains visible when JavaScript is unavailable. */
export function MarketingReveal({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      !window.IntersectionObserver ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add("marketing-reveal--entered");
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div {...props} ref={ref} className={cn("marketing-reveal", className)}>
      {children}
    </div>
  );
}
