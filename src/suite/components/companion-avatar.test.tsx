import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  SuiteCompanionAvatar,
  type CompanionCatalogue,
  type CompanionCharacter,
} from "./companion";

const catalogue: CompanionCatalogue = {
  characters: [{ id: "dot", name: "Dot" }],
  themes: [
    {
      id: "test",
      name: "Test",
      bg: "#ffffff",
      fg: "#111111",
      accents: ["#111111"],
    },
  ],
  forms: [
    {
      id: "ready",
      path: "M0 0",
      rest: "M0 0",
      dot: "M0 0",
      dot_rest: "M0 0",
      face: null,
    },
  ],
  actions: [
    {
      id: "idle",
      label: "Idle",
      form: "ready",
      expression: "ready",
      detail: "",
    },
  ],
};

const character: CompanionCharacter = {
  id: "dot",
  faces: {
    ready:
      '<circle data-testid="face" cx="32" cy="32" r="20" fill="currentColor" />',
  },
};

describe("SuiteCompanionAvatar", () => {
  it("shows the teammate's own face inside a theme-coloured circle", () => {
    const { container } = render(
      <SuiteCompanionAvatar
        catalogue={catalogue}
        character={character}
        themeId="test"
        size={32}
        title="Dot"
      />,
    );
    const avatar = screen.getByRole("img", { name: "Dot" }) as HTMLElement;
    expect(avatar.style.width).toBe("32px");
    expect(avatar.style.height).toBe("32px");
    expect(avatar.style.borderRadius).toBe("9999px");
    expect(avatar.style.overflow).toBe("hidden");
    expect(avatar.style.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(avatar.style.color).toBe("rgb(17, 17, 17)");
    expect(avatar).toHaveAttribute("data-companion", "dot");

    const art = avatar.querySelector("svg");
    expect(art).toHaveAttribute("viewBox", "0 0 64 64");
    expect(art).toHaveAttribute("width", "32");
    expect(container.querySelector('[data-testid="face"]')).toBeInTheDocument();
  });
});
