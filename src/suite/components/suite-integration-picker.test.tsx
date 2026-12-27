import { useState } from "react";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SuiteIntegrationPicker } from "@/suite/components/suite-integration-picker";

describe("SuiteIntegrationPicker", () => {
  afterEach(cleanup);

  it("keeps host workspace context and connection feedback in compact mode", async () => {
    const user = userEvent.setup();
    const onConnect = vi.fn().mockRejectedValue(new Error("Try again"));
    render(
      <SuiteIntegrationPicker
        open
        compact
        headerContent={
          <label>
            Workspace
            <select aria-label="Workspace">
              <option>Design</option>
              <option>Engineering</option>
            </select>
          </label>
        }
        items={[
          { id: "linear", label: "Linear", description: "Issue tracking" },
          {
            id: "github",
            label: "GitHub",
            description: "Code hosting",
            unavailableReason: "Already connected",
          },
        ]}
        onClose={vi.fn()}
        onConnect={onConnect}
      />,
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Workspace" }),
      "Engineering",
    );
    expect(screen.getByRole("combobox", { name: "Workspace" })).toHaveValue(
      "Engineering",
    );
    expect(
      screen.getByRole("button", { name: "Connect GitHub" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Connect Linear" }));
    expect(onConnect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "linear" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Try again");
  });

  it("matches search text against provider titles only", async () => {
    const user = userEvent.setup();

    render(
      <SuiteIntegrationPicker
        open
        items={[
          {
            id: "google-calendar",
            label: "Google Calendar",
            description: "Events and scheduling",
            authSchemes: ["OAUTH2"],
          },
          {
            id: "linear",
            label: "Linear",
            description: "Calendar planning and issue tracking",
          },
        ]}
        onClose={vi.fn()}
        onConnect={vi.fn()}
      />,
    );

    await user.type(
      screen.getByRole("textbox", { name: "Search apps" }),
      "calendar",
    );

    expect(screen.getByText("Google Calendar")).toBeInTheDocument();
    expect(screen.queryByText("Linear")).not.toBeInTheDocument();
  });

  it("filters to bridge-capable apps when App sync only is on", async () => {
    const user = userEvent.setup();

    render(
      <SuiteIntegrationPicker
        open
        items={[
          {
            id: "bridged",
            label: "Bridged app",
            description: "Can bridge into Tides",
            bridgeTargets: ["tides"],
          },
          {
            id: "shelly-only",
            label: "Shelly only app",
            description: "AI only",
          },
        ]}
        onClose={vi.fn()}
        onConnect={vi.fn()}
      />,
    );

    expect(screen.getByText("Bridged app")).toBeInTheDocument();
    expect(screen.getByText("Shelly only app")).toBeInTheDocument();

    await user.click(screen.getByLabelText("App sync only"));

    expect(screen.getByText("Bridged app")).toBeInTheDocument();
    expect(screen.queryByText("Shelly only app")).not.toBeInTheDocument();
  });

  it("shows auth tags and passes the selected method to the connector", async () => {
    const user = userEvent.setup();
    const onConnect = vi.fn();

    render(
      <SuiteIntegrationPicker
        open
        items={[
          {
            id: "mixed-provider",
            label: "Mixed provider",
            description: "Supports multiple connection methods",
            categories: ["calendar", "email"],
            bridgeTargets: ["turtletime", "tides"],
            authSchemes: ["OAUTH2", "API_KEY"],
          },
        ]}
        onClose={vi.fn()}
        onConnect={onConnect}
      />,
    );

    expect(screen.getByText("OAuth 2.0")).toBeInTheDocument();
    expect(screen.getByText("API key")).toBeInTheDocument();
    expect(
      document.querySelector(
        '[data-test="suite-integration-picker-mixed-provider-app-turtletime"]',
      ),
    ).not.toBeNull();
    expect(
      document.querySelector(
        '[data-test="suite-integration-picker-mixed-provider-app-tides"]',
      ),
    ).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Connect" }));
    await user.click(screen.getByRole("button", { name: /API key Select/ }));

    expect(onConnect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "mixed-provider" }),
      { auth_scheme: "API_KEY" },
    );
  });

  it("loads and submits fields for a custom connection method", async () => {
    const user = userEvent.setup();
    const onConnect = vi.fn().mockResolvedValue(undefined);
    const onFetchAuthFields = vi.fn().mockResolvedValue({
      fields: [{ name: "api_key", label: "API key", type: "password" }],
      auth_scheme: "API_KEY",
      managed: false,
    });

    render(
      <SuiteIntegrationPicker
        open
        items={[
          {
            id: "mixed-provider",
            label: "Mixed provider",
            description: "Supports multiple connection methods",
            authSchemes: ["OAUTH2", "API_KEY"],
          },
        ]}
        onClose={vi.fn()}
        onConnect={onConnect}
        onFetchAuthFields={onFetchAuthFields}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Connect" }));
    await user.click(screen.getByRole("button", { name: /API key Select/ }));
    await waitFor(() => expect(onFetchAuthFields).toHaveBeenCalled());
    const apiKey = await screen.findByLabelText(/API key/);
    await user.type(apiKey, "secret");
    await user.click(screen.getByRole("button", { name: "Connect" }));

    await waitFor(() =>
      expect(onConnect).toHaveBeenCalledWith(
        expect.objectContaining({ id: "mixed-provider" }),
        { auth_scheme: "API_KEY", auth_fields: { api_key: "secret" } },
      ),
    );
    expect(onFetchAuthFields).toHaveBeenCalledWith(
      expect.objectContaining({ id: "mixed-provider" }),
      "API_KEY",
    );
  });

  it("supports keyboard category selection and restores focus to the control", async () => {
    const user = userEvent.setup();

    function Fixture() {
      const [category, setCategory] = useState("all");
      return (
        <SuiteIntegrationPicker
          open
          category={category}
          categories={["calendar", "email"]}
          items={[]}
          onCategoryChange={setCategory}
          onClose={vi.fn()}
          onConnect={vi.fn()}
        />
      );
    }

    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Filter by category" });
    trigger.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    expect(trigger).toHaveTextContent("Calendar");
    expect(trigger).toHaveFocus();
    expect(
      screen.queryByRole("listbox", { name: "Integration categories" }),
    ).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("textbox", { name: "Search categories" }),
    ).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
  });

  it("announces connection errors for integrations without authentication", async () => {
    const user = userEvent.setup();

    render(
      <SuiteIntegrationPicker
        open
        items={[
          {
            id: "broken-provider",
            label: "Broken provider",
            description: "Cannot currently connect",
          },
        ]}
        onClose={vi.fn()}
        onConnect={vi.fn().mockRejectedValue(new Error("Connection failed"))}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Connect" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Connection failed",
    );
  });

  it("confirms before disconnecting a connected app", async () => {
    const user = userEvent.setup();
    const onDisconnect = vi.fn();

    render(
      <SuiteIntegrationPicker
        open
        items={[]}
        connectedItems={[
          {
            id: "google-calendar",
            label: "Google Calendar",
            description: "Events and scheduling",
          },
        ]}
        onClose={vi.fn()}
        onConnect={vi.fn()}
        onDisconnect={onDisconnect}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Disconnect" }));
    expect(onDisconnect).not.toHaveBeenCalled();

    const confirmation = screen.getByRole("dialog", { name: "Disconnect app" });
    expect(confirmation).toHaveTextContent("Disconnect Google Calendar?");
    await user.click(
      within(confirmation).getByRole("button", { name: "Disconnect app" }),
    );

    expect(onDisconnect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "google-calendar" }),
    );
  });

  it("keeps standard modal body flex-bounded and shows empty state plus catalogue warning", async () => {
    const user = userEvent.setup();

    render(
      <SuiteIntegrationPicker
        open
        catalogWarning="Composio rejected this server's IP address (104.28.226.109) because it is not in the API key's IP allowlist."
        items={[
          {
            id: "google-calendar",
            label: "Google Calendar",
            description: "Events and scheduling",
            bridgeTargets: ["shellstack"],
          },
        ]}
        onClose={vi.fn()}
        onConnect={vi.fn()}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("104.28.226.109");
    expect(
      document.querySelector(
        '[data-test="suite-integration-picker-google-calendar-app-shellstack"]',
      ),
    ).not.toBeNull();
    const viewport = document.querySelector(
      '[data-test="suite-integration-picker-viewport"]',
    );
    expect(viewport).toHaveClass("flex-1", "min-h-0", "overflow-y-auto");
    expect(viewport?.closest(".ph-modal-body")).toHaveClass(
      "!flex",
      "min-h-0",
      "flex-1",
      "flex-col",
    );

    await user.type(
      screen.getByRole("textbox", { name: "Search apps" }),
      "notion",
    );
    expect(screen.getByText("No matching apps found")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText("Google Calendar")).toBeInTheDocument();
  });
});
