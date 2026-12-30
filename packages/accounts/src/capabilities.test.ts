import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CAPABILITY_IDS,
  CapabilityId,
  DEFAULT_CAPABILITY_IDS,
  hasCapability,
  isGranted,
  RememberedCapability,
} from "./capabilities";
import { Firestore } from "./firestore";
import { UpstreamError } from "./google-auth";

const db = new Firestore("p", async () => "access-token");

/** Firestore holding `users/{uid}/meta/capabilities` as `fields`, or none. */
function serveCapabilities(fields?: Record<string, unknown>) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () =>
      fields === undefined
        ? new Response("", { status: 404 })
        : Response.json({ name: "x", fields }),
    );
}

afterEach(() => {
  vi.restoreAllMocks();
});

const GRANT = { mapValue: { fields: { grantedAt: { integerValue: "1" } } } };
const REVOKE = { mapValue: { fields: { revokedAt: { integerValue: "2" } } } };

describe("capability ids", () => {
  it("lists every one", () => {
    expect([...CAPABILITY_IDS].sort()).toEqual([
      "assistantAccess",
      "emailAlerts",
      "imdbSync",
      "letterboxdSync",
      "publicProfile",
    ]);
    expect(CapabilityId.AssistantAccess).toBe("assistantAccess");
  });
});

describe("DEFAULT_CAPABILITY_IDS", () => {
  it("is the public profile and AI assistant access", () => {
    expect(DEFAULT_CAPABILITY_IDS).toEqual([
      "publicProfile",
      "assistantAccess",
    ]);
  });
});

describe("isGranted", () => {
  it("is an entry being there, unless it was revoked", () => {
    expect(isGranted({ emailAlerts: { grantedAt: 1 } }, "emailAlerts")).toBe(
      true,
    );
    expect(isGranted({ emailAlerts: null }, "emailAlerts")).toBe(true);
    expect(isGranted({ emailAlerts: { revokedAt: 1 } }, "emailAlerts")).toBe(
      false,
    );
    expect(isGranted({ publicProfile: {} }, "emailAlerts")).toBe(false);
    expect(isGranted(null, "emailAlerts")).toBe(false);
  });

  it("grants a default without an entry, and not once revoked", () => {
    expect(isGranted(null, "publicProfile")).toBe(true);
    expect(isGranted({}, "publicProfile")).toBe(true);
    expect(isGranted({ emailAlerts: {} }, "publicProfile")).toBe(true);
    expect(
      isGranted({ publicProfile: { grantedAt: 1 } }, "publicProfile"),
    ).toBe(true);
    expect(
      isGranted({ publicProfile: { revokedAt: 1 } }, "publicProfile"),
    ).toBe(false);
  });

  it("reads only the document's own keys", () => {
    expect(isGranted({}, "toString" as "emailAlerts")).toBe(false);
  });
});

describe("hasCapability", () => {
  it("reads the reader's capabilities", async () => {
    const fetch = serveCapabilities({ emailAlerts: GRANT });
    expect(await hasCapability(db, "u1", "emailAlerts")).toBe(true);
    expect(await hasCapability(db, "u1", "imdbSync")).toBe(false);
    expect(String(fetch.mock.calls[0][0])).toMatch(
      /\/users\/u1\/meta\/capabilities$/,
    );
  });

  it("grants only the defaults without a document", async () => {
    serveCapabilities();
    expect(await hasCapability(db, "u1", "emailAlerts")).toBe(false);
    expect(await hasCapability(db, "u1", "publicProfile")).toBe(true);
    expect(await hasCapability(db, "u1", "assistantAccess")).toBe(true);
  });

  it("reads a revoke, decoded", async () => {
    serveCapabilities({ publicProfile: REVOKE, assistantAccess: REVOKE });
    expect(await hasCapability(db, "u1", "publicProfile")).toBe(false);
    expect(await hasCapability(db, "u1", "assistantAccess")).toBe(false);
  });

  it("puts nothing but a uid in the path", async () => {
    const fetch = serveCapabilities({});
    await expect(
      hasCapability(db, "../handles/x", "assistantAccess"),
    ).rejects.toThrow(UpstreamError);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("RememberedCapability", () => {
  it("remembers an answer for its time, then asks again", async () => {
    const fetch = serveCapabilities({ emailAlerts: GRANT });
    const check = new RememberedCapability("emailAlerts", 60_000);
    expect(await check.has(db, "u1", { now: 0 })).toBe(true);
    expect(await check.has(db, "u1", { now: 59_999 })).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await check.has(db, "u1", { now: 60_000 })).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("asks afresh when told to, or once cleared", async () => {
    const fetch = serveCapabilities({});
    const check = new RememberedCapability("emailAlerts", 60_000);
    expect(await check.has(db, "u1", { now: 0 })).toBe(false);
    vi.restoreAllMocks();
    serveCapabilities({ emailAlerts: GRANT });
    expect(await check.has(db, "u1", { now: 1 })).toBe(false);
    expect(await check.has(db, "u1", { now: 2, fresh: true })).toBe(true);
    check.clear();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps each reader's answer apart", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) =>
      String(url).includes("/users/u1/")
        ? Response.json({ name: "x", fields: { emailAlerts: GRANT } })
        : new Response("", { status: 404 }),
    );
    const check = new RememberedCapability("emailAlerts", 60_000);
    expect(await check.has(db, "u1")).toBe(true);
    expect(await check.has(db, "u2")).toBe(false);
  });
});
