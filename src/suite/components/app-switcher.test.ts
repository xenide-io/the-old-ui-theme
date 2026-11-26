import { describe, expect, it } from "vitest";
import { isFramedAppMark } from "./app-switcher";

describe("isFramedAppMark", () => {
  it("should frame only turtletime and tides in the app switcher", () => {
    expect(isFramedAppMark("turtletime")).toBe(true);
    expect(isFramedAppMark("tides")).toBe(true);
    expect(isFramedAppMark("shellstack")).toBe(false);
    expect(isFramedAppMark("kraken")).toBe(false);
    expect(isFramedAppMark("shelly")).toBe(false);
  });
});
