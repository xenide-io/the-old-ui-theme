import { describe, expect, it } from "vitest";
import { isFramedAppMark } from "./app-switcher";

describe("isFramedAppMark", () => {
  it("applies the icon shadow only to TurtleTime", () => {
    expect(isFramedAppMark("turtletime")).toBe(true);
    expect(isFramedAppMark("tides")).toBe(false);
    expect(isFramedAppMark("shellstack")).toBe(false);
    expect(isFramedAppMark("kraken")).toBe(false);
    expect(isFramedAppMark("shelly")).toBe(false);
  });
});
