"use client";

import { useEffect, useState } from "react";
import { CapabilityId } from "@/lib/user-capabilities";
import { useUserContext } from "@/state/user-context";

/**
 * Whether the reader has `assistantAccess`, for the account bar to offer its
 * panel and `/assistant` to swap its early-access banner. False until
 * known, and if the capabilities can't be read: it's invitation-only and never advertised, so a panel nobody can reach is
 * better than a broken page, as the public profile's.
 */
export function useAssistantAccess(): boolean {
  const { status, readCapabilities } = useUserContext();
  const signedIn = status === "signed-in";
  const [granted, setGranted] = useState(false);

  // Only once signed in: reading before Firebase has said who is fails.
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    readCapabilities().then(
      (capabilities) => {
        if (!cancelled)
          setGranted(CapabilityId.AssistantAccess in capabilities);
      },
      (error) => console.error("Failed to load capabilities", error),
    );
    return () => {
      cancelled = true;
    };
  }, [signedIn, readCapabilities]);

  return granted;
}
