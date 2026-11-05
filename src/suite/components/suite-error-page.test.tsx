import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SuiteErrorPage } from "./suite-error-page";

afterEach(cleanup);

describe("SuiteErrorPage", () => {
  it("renders an optional footer inside the card", () => {
    render(
      <SuiteErrorPage
        code="E-SYS-001"
        footer={<a href="/guide/error-codes#e-sys-001">Look up the code</a>}
      />,
    );

    expect(screen.getByText("Reference: E-SYS-001")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Look up the code" }),
    ).toBeVisible();
  });

  it("omits the footer when it is not provided", () => {
    render(<SuiteErrorPage code="E-SYS-001" />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
