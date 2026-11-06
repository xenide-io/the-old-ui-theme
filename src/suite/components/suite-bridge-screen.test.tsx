import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { BridgeScreen, type BridgeDefinition } from "./suite-bridge-screen";

afterEach(cleanup);

it("prefers a working account over a newer unfinished account and renders host connection controls", () => {
  const bridge: BridgeDefinition = {
    slug: "GMAIL",
    label: "Gmail",
    provider_id: "gmail",
    kind: "action",
    summary: "Email alerts",
    targets: ["shellstack"],
    push_blocked: "",
    match: null,
    pairs: [],
    fields: [],
    unmapped: [],
    objects: [],
    choices: [],
  };
  render(
    <BridgeScreen
      bridges={[bridge]}
      connections={[
        {
          id: "failed",
          provider: "gmail",
          toolkit_slug: "GMAIL",
          status: "failed",
          display_name: "Unfinished account",
        },
        {
          id: "working",
          provider: "gmail",
          toolkit_slug: "GMAIL",
          status: "active",
          display_name: "work@example.com",
        },
      ]}
      bindings={[]}
      projects={[]}
      canManage
      loading={false}
      busy={false}
      error={null}
      onConnect={vi.fn()}
      onDisconnect={vi.fn()}
      onSaveChoice={vi.fn()}
      headerContent={<button>Mail settings</button>}
    />,
  );
  expect(
    screen.getByText("Connected as work@example.com."),
  ).toBeInTheDocument();
  expect(screen.queryByText("Connection failed.")).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Mail settings" }),
  ).toBeInTheDocument();
});
