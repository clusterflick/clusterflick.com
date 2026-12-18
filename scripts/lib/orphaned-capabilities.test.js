import { describe, expect, it } from "vitest";
import { chunk, getOrphanedUids } from "./orphaned-capabilities";

describe("chunk", () => {
  it("splits into runs of at most the size, in order", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 100)).toEqual([]);
  });
});

describe("getOrphanedUids", () => {
  it("is the candidates Auth says have no account", () => {
    expect(
      getOrphanedUids(["a", "b", "c"], [{ uid: "c" }, { uid: "a" }]),
    ).toEqual(["a", "c"]);
  });

  it("keeps a uid Auth didn't name", () => {
    expect(getOrphanedUids(["a", "b"], [])).toEqual([]);
  });

  it("ignores a not-found uid that wasn't asked about", () => {
    expect(getOrphanedUids(["a"], [{ uid: "z" }])).toEqual([]);
  });
});
