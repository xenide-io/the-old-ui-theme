import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { automaticEntityColour, SuiteEntityIcon } from "./suite-entity-icon";
import { resetIconMonoCache, setPaletteUrl } from "@/suite/lib/palette-api";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetIconMonoCache();
  setPaletteUrl(null);
});

describe("SuiteEntityIcon fallback", () => {
  it("uses a coloured folder only when no image was specified", () => {
    const { container, rerender } = render(<SuiteEntityIcon label="Acme" />);
    expect(container.querySelector("svg")).not.toBeNull();
    expect((container.firstChild as HTMLElement).style.color).toContain(
      automaticEntityColour("Acme"),
    );
    expect(automaticEntityColour("Acme")).not.toBe(
      automaticEntityColour("Beta"),
    );
    rerender(<SuiteEntityIcon label="Project" color="#123456" />);
    expect((container.firstChild as HTMLElement).style.color).toBe(
      "var(--suite-entity-ink, color-mix(in oklab, #123456, #fff var(--suite-entity-lift, 0%)))",
    );
    rerender(
      <SuiteEntityIcon
        label="Acme"
        imageUrl="https://example.com/custom.svg"
      />,
    );
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://example.com/custom.svg",
    );
    expect(container.firstChild).not.toHaveStyle({
      backgroundColor: `${automaticEntityColour("Acme")}18`,
    });
  });

  it("shows Fluent emoji in their original colours", () => {
    const { container } = render(
      <SuiteEntityIcon
        label="Party"
        color="#123456"
        tinted
        imageUrl="https://media.xenide.io/svgrepo/fluent-emoji/1f389.svg"
      />,
    );
    const image = container.querySelector("img");
    expect(image).toHaveAttribute(
      "src",
      "https://media.xenide.io/svgrepo/fluent-emoji/1f389.svg",
    );
    expect((container.firstChild as HTMLElement).style.backgroundColor).toMatch(
      /^(transparent|rgba\(0, 0, 0, 0\))$/,
    );
  });

  it("masks single-colour icons so they follow the theme text colour", () => {
    const { container } = render(
      <SuiteEntityIcon
        label="Folder"
        imageUrl="https://media.xenide.io/svgrepo/office/folder.svg?mono=1"
      />,
    );
    // No <img>: the artwork is a mask painted with currentColor.
    expect(container.querySelector("img")).toBeNull();
    expect((container.firstChild as HTMLElement).style.color).toBe(
      "var(--suite-entity-ink, var(--ph-text-primary))",
    );
    const mask = container.querySelector<HTMLElement>("[aria-hidden='true'].bg-current");
    expect(mask).not.toBeNull();
    // The mask comes from Palette (CORS); the media host itself sends no CORS.
    expect(mask!.style.maskImage || mask!.style.webkitMaskImage).toContain(
      encodeURIComponent("https://media.xenide.io/svgrepo/office/folder.svg"),
    );
    expect(mask!.style.backgroundColor).toBe("");
  });

  it("uses the entity colour for a tinted single-colour icon", () => {
    const { container } = render(
      <SuiteEntityIcon
        label="Folder"
        color="#123456"
        tinted
        mono
        imageUrl="https://media.xenide.io/svgrepo/office/folder.svg"
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    const mask = container.querySelector<HTMLElement>("[aria-hidden='true'].bg-current");
    // Directories keep the tint; navigation can supply its monochrome ink.
    expect(mask!.style.backgroundColor).toBe(
      "var(--suite-entity-ink, color-mix(in oklab, #123456, #fff var(--suite-entity-lift, 0%)))",
    );
  });

  it("keeps a coloured Palette icon in its own colours", async () => {
    setPaletteUrl("https://palette.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ mono: false }),
      }),
    );
    const { container } = render(
      <SuiteEntityIcon
        label="Atlas"
        color="#6366f1"
        tinted
        imageUrl="https://media.xenide.io/svgrepo/akar-interface-icons/378698-shield.svg"
      />,
    );
    // Until Palette answers, a line icon must not show its default black.
    expect(container.querySelector("img")).toBeNull();
    await waitFor(() => {
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        "https://media.xenide.io/svgrepo/akar-interface-icons/378698-shield.svg",
      );
    });
    expect(container.querySelector(".bg-current")).toBeNull();
  });

  it("asks Palette about a saved line icon and paints it with the text colour", async () => {
    setPaletteUrl("https://palette.example.test");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ mono: true }),
      }),
    );
    const { container } = render(
      <SuiteEntityIcon
        label="Atlas"
        imageUrl="https://media.xenide.io/svgrepo/akar-interface-icons/378739-trophy.svg"
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    await waitFor(() => {
      expect(container.querySelector(".bg-current")).not.toBeNull();
    });
    expect(container.querySelector("img")).toBeNull();
  });

  it("falls back to the direct SVG image when the Palette mask fails to load", async () => {
    class FailingImage {
      crossOrigin = "";
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.());
      }
    }
    vi.stubGlobal("Image", FailingImage as unknown as typeof Image);

    const { container } = render(
      <SuiteEntityIcon
        label="Shield"
        color="#6366f1"
        tinted
        mono
        imageUrl="https://media.xenide.io/svgrepo/akar-interface-icons/378698-shield.svg?mono=1"
      />,
    );

    await waitFor(() => {
      expect(container.querySelector("img")).toHaveAttribute(
        "src",
        "https://media.xenide.io/svgrepo/akar-interface-icons/378698-shield.svg",
      );
    });
    expect(container.querySelector(".bg-current")).toBeNull();
  });
});
