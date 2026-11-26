import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss, { type Rule } from "postcss";
import { expect, it } from "vitest";

const skin = postcss.parse(readFileSync(resolve("src/styles/suite-skin.css"), "utf8"));
const hoverRule = skin.nodes.find(
  (node): node is Rule => node.type === "rule" && node.selector.includes(".suite-tree-navigation .suite-sidebar-link:") && node.nodes.some((declaration) => declaration.type === "decl" && declaration.prop === "background"),
)!;

it("applies the shared sidebar hover background only to unselected destinations", () => {
  const container = document.createElement("nav");
  container.className = "suite-tree-navigation";
  for (const [className, selected, attribute] of [
    ["suite-sidebar-link", false, ""],
    ["suite-sidebar-link", true, 'aria-current="page"'],
    ["suite-sidebar-link ph-nav-highlight", true, 'aria-current="page"'],
    ["suite-sidebar-tree-row", false, ""],
    ["suite-sidebar-tree-row", true, 'data-suite-tree-current="true"'],
    ["suite-sidebar-tree-row ph-nav-highlight", true, ""],
  ] as const) {
    container.innerHTML = `<a class="${className}" data-hover ${attribute}>Destination</a>`;
    const item = container.firstElementChild!;
    const matchesHover = hoverRule.selectors.some((selector) => item.matches(selector.replaceAll(":hover", "[data-hover]")));
    expect(matchesHover, `${className} ${attribute}`).toBe(!selected);
  }
  expect(skin.toString()).not.toContain(".suite-sidebar-tree-row.ph-nav-highlight:hover");

  // ShellHub and Kraken omit .suite-tree-navigation; .suite-sidebar itself must match.
  const plainSidebar = document.createElement("div");
  plainSidebar.className = "suite-sidebar";
  plainSidebar.innerHTML =
    '<a class="suite-sidebar-link" data-hover>Home</a><a class="suite-sidebar-link" data-hover aria-current="page">Current</a>';
  const [idleLink, currentLink] = Array.from(plainSidebar.children);
  expect(
    hoverRule.selectors.some((selector) =>
      idleLink.matches(selector.replaceAll(":hover", "[data-hover]")),
    ),
  ).toBe(true);
  expect(
    hoverRule.selectors.some((selector) =>
      currentLink.matches(selector.replaceAll(":hover", "[data-hover]")),
    ),
  ).toBe(false);
});

it("moves the selected-row pill instantly instead of sliding", () => {
  const indicator = skin.nodes.find(
    (node): node is Rule => node.type === "rule" && node.selector === ".suite-tree-indicator",
  )!;
  expect(indicator.nodes.some((node) => node.type === "decl" && node.prop === "transition")).toBe(false);
  const nav = readFileSync(resolve("src/suite/components/suite-sidebar.tsx"), "utf8");
  expect(nav).not.toContain("transition-[transform,width,height]");
});

it("shrinks the UI only for app-shell pages on mouse or trackpad devices", () => {
  const scales: { media: string; selector: string; value: string }[] = [];
  skin.walkDecls("--ph-ui-scale", (decl) => {
    const rule = decl.parent as Rule;
    const media = rule.parent?.type === "atrule" ? (rule.parent as { params: string }).params : "";
    scales.push({ media, selector: rule.selector, value: decl.value });
  });
  expect(scales.length).toBeGreaterThan(0);
  for (const scale of scales) {
    expect(scale.media).toContain("pointer: fine");
    expect(scale.selector).toBe("html:has(.suite-app-layout)");
    expect(Number(scale.value)).toBeLessThan(1);
  }
});

it("keeps the route entrance short and free of travel", () => {
  const css = skin.toString();
  const animation = /\.suite-route-transition\s*\{([^}]*)\}/.exec(css)![1];
  expect(animation).toContain("90ms");
  expect(css).not.toContain("translateY(6px)");
});
