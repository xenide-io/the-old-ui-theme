"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useRef, type ReactNode } from "react";
import { IconClose } from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ModalProps {
  open?: boolean;
  onClose?: () => void;
  title?: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  className?: string;
  bodyClassName?: string;
  customLayout?: boolean;
  showCloseButton?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  dataTest?: string;
  panelDataTest?: string;
  zIndex?: number;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const sizeMap: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-none",
};

/**
 * Corner ✕ for `customLayout` modals (the standard layout already has one).
 * Place it in your own top bar; it closes the surrounding Modal.
 */
export function ModalClose({ className }: { className?: string }) {
  return (
    <Dialog.Close asChild>
      <Tooltip content="Close" side="bottom">
        <button
          type="button"
          className={cn("ph-modal-close", className)}
          aria-label="Close"
        >
          <IconClose className="h-5 w-5" aria-hidden />
        </button>
      </Tooltip>
    </Dialog.Close>
  );
}

export function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  bodyClassName,
  customLayout = false,
  showCloseButton = true,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  dataTest,
  panelDataTest,
  zIndex,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ModalProps) {
  const canDismiss = Boolean(onClose);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Capture the trigger before the dialog opens. Radix cannot restore focus to
  // an external trigger when the dialog is controlled and there is no
  // Dialog.Trigger in the tree.
  useEffect(() => {
    if (open) return;
    const capture = () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && !active.closest('[role="dialog"]')) {
        lastFocusRef.current = active;
      }
    };
    document.addEventListener("pointerdown", capture, true);
    document.addEventListener("keydown", capture, true);
    document.addEventListener("focusin", capture, true);
    return () => {
      document.removeEventListener("pointerdown", capture, true);
      document.removeEventListener("keydown", capture, true);
      document.removeEventListener("focusin", capture, true);
    };
  }, [open]);

  // Dropdown menus lock body pointer events while open. Opening this dialog
  // from a menu item can leave `pointer-events: none` on <body> after close,
  // which blocks every later click on the page.
  useEffect(() => {
    if (open) return;
    const restore = () => {
      if (document.querySelector(".ph-modal-overlay")) return;
      if (document.querySelector('[role="menu"]')) return;
      if (document.body.style.pointerEvents === "none") {
        document.body.style.pointerEvents = "";
      }
    };
    const frame = window.requestAnimationFrame(restore);
    const timer = window.setTimeout(restore, 50);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      restore();
    };
  }, [open]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose?.();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          data-test={dataTest}
          className="ph-modal-overlay"
          style={zIndex ? { zIndex } : undefined}
        />
        <Dialog.Content
          id={id}
          data-test={panelDataTest}
          data-layout={customLayout ? "custom" : "standard"}
          className={cn("ph-modal-panel", sizeMap[size], className)}
          aria-modal="true"
          {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
          {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
          style={zIndex ? { zIndex } : undefined}
          {...(description ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={(event) => {
            const panel = event.currentTarget as HTMLElement;
            const active = document.activeElement;
            restoreFocusRef.current =
              active instanceof HTMLElement &&
              active !== document.body &&
              !panel.contains(active)
                ? active
                : lastFocusRef.current;
            const explicit = panel.querySelector<HTMLElement>(
              "[data-autofocus]:not([disabled]):not([data-autofocus='false'])",
            );
            // Do not summon a touch keyboard before the user has seen the form.
            const field = explicit ??
              (window.matchMedia?.("(pointer: coarse)").matches
                ? panel
                : panel.querySelector<HTMLElement>(
                    "input:not([type=hidden]):not([disabled]), textarea:not([disabled])",
                  ));
            if (field) {
              event.preventDefault();
              field.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = restoreFocusRef.current;
            if (target?.isConnected) target.focus();
          }}
          onEscapeKeyDown={(event) => {
            if (!canDismiss || !closeOnEscape) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (!canDismiss || !closeOnOutsideClick) event.preventDefault();
          }}
        >
          {customLayout ? (
            <>
              <Dialog.Title className="sr-only">
                {title ?? ariaLabel ?? "Dialog"}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="sr-only">{description}</Dialog.Description>
              ) : null}
              {children}
            </>
          ) : (
            <>
              {title ? null : (
                <Dialog.Title className="sr-only">
                  {ariaLabel ?? "Dialog"}
                </Dialog.Title>
              )}
              {title || description || (showCloseButton && canDismiss) ? (
                <header className="ph-modal-header">
                  <div className="min-w-0">
                    {title ? (
                      <Dialog.Title className="text-lg font-semibold text-ph-ink">
                        {title}
                      </Dialog.Title>
                    ) : null}
                    {description ? (
                      <Dialog.Description className="mt-1 text-sm text-ph-subtle">
                        {description}
                      </Dialog.Description>
                    ) : null}
                  </div>
                  {showCloseButton && canDismiss ? (
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="ph-modal-close"
                        aria-label="Close dialog"
                      >
                        <IconClose className="h-5 w-5" aria-hidden />
                      </button>
                    </Dialog.Close>
                  ) : null}
                </header>
              ) : null}
              <div className={cn("ph-modal-body", bodyClassName)}>
                {children}
              </div>
              {footer ? <div className="ph-modal-footer">{footer}</div> : null}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
