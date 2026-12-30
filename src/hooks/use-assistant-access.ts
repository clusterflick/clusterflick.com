"use client";

import { useEffect, useState } from "react";
import { CapabilityId } from "@/lib/user-capabilities";
import { useUserContext } from "@/state/user-context";

/**
 * Whether the reader has `assistantAccess`, which every account does until
 * it's revoked. Undefined until known, and if the capabilities can't be read:
 * the account bar leaves its panel out until it knows, and `/assistant` shows
 * the panel unless it's told no.
 */
export function useAssistantAccess(): boolean | undefined {
  const { status, readCapabilities } = useUserContext();
  const signedIn = status === "signed-in";
  const [granted, setGranted] = useState<boolean>();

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
      setGranted(undefined);
    };
  }, [signedIn, readCapabilities]);

  return granted;
}
