import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CapabilityId,
  getGrantedCapabilities,
  parseCapabilities,
} from "./index";

describe("parseCapabilities", () => {
  afterEach(() => vi.restoreAllMocks());

  const BY_DEFAULT = {
    [CapabilityId.PublicProfile]: { byDefault: true },
    [CapabilityId.AssistantAccess]: { byDefault: true },
  };

  it("keeps the capabilities this build knows, beside the defaults", () => {
    expect(parseCapabilities({ emailAlerts: { grantedAt: 1 } })).toEqual({
      [CapabilityId.EmailAlerts]: { grantedAt: 1 },
      ...BY_DEFAULT,
    });
    expect(parseCapabilities(undefined)).toEqual(BY_DEFAULT);
    expect(parseCapabilities({ publicProfile: { grantedAt: 1 } })).toEqual({
      ...BY_DEFAULT,
      [CapabilityId.PublicProfile]: { grantedAt: 1 },
    });
  });

  it("leaves out a revoked capability, default or not", () => {
    expect(
      parseCapabilities({
        publicProfile: { revokedAt: 1 },
        assistantAccess: { revokedAt: 1 },
        emailAlerts: { revokedAt: 1 },
      }),
    ).toEqual({});
  });

  it("warns about and drops one it doesn't", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(parseCapabilities({ betaThing: { grantedAt: 1 } })).toEqual(
      BY_DEFAULT,
    );
    expect(warn).toHaveBeenCalledWith(
      'Ignoring unknown capability "betaThing"',
    );
  });
});

describe("getGrantedCapabilities", () => {
  it("lists them in the registry's order, whatever the stored order", () => {
    expect(
      getGrantedCapabilities({
        [CapabilityId.PublicProfile]: { grantedAt: 1 },
        [CapabilityId.EmailAlerts]: { grantedAt: 2 },
      }),
    ).toEqual([CapabilityId.EmailAlerts, CapabilityId.PublicProfile]);
  });
});
