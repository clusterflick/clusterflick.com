import { describe, expect, it } from "vitest";
import { isDemoEmail } from "./index";

describe("isDemoEmail", () => {
  it("is the demo account's address, however it's typed", () => {
    expect(isDemoEmail("demo@clusterflick.com")).toBe(true);
    expect(isDemoEmail(" Demo@Clusterflick.com ")).toBe(true);
  });

  it("is no other", () => {
    expect(isDemoEmail("")).toBe(false);
    expect(isDemoEmail("demo@example.com")).toBe(false);
    expect(isDemoEmail("a.demo@clusterflick.com")).toBe(false);
  });
});
