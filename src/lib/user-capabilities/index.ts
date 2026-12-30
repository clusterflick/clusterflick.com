import {
  CapabilityId as AccountsCapabilityId,
  isCapabilityGranted,
  revokesADefault,
} from "@clusterflick/accounts/capability-ids.mjs";
import type { Firestore } from "firebase/firestore/lite";
import {
  commitUserWrite,
  type UserWriteResult,
} from "@/lib/firebase/commit-user-write";

/**
 * Features a reader may use. Most are granted one account at a time; a few
 * (`DEFAULT_CAPABILITY_IDS`: the public profile, AI assistant access) every
 * account has until one is revoked from it. A capability says a reader *may* use a feature; whether they
 * do is their own setting, so everything acting on one checks both — the
 * alerts job looks for the capability and then the reader's alerts, the
 * profile Worker for the capability and then the profile being public.
 * Revoking a capability switches the feature off without touching the
 * reader's settings.
 *
 * Granted and revoked with `npm run grant-capability`, never by the reader:
 * the rules let them read their capabilities and nothing more. Hiding a page here is a
 * convenience, not a guard — the site is static, so the rules and whatever
 * runs the feature are what enforce it.
 *
 * The ids are `@clusterflick/accounts`', which the Workers and the grant
 * script read too. Declared as a const here rather than re-exported: SWC
 * drops `export { CapabilityId }` beside a type of the same name, taking it
 * for the type, and the build then finds no value to import.
 */
export const CapabilityId = AccountsCapabilityId;
export type CapabilityId = (typeof CapabilityId)[keyof typeof CapabilityId];

export type CapabilityGrant =
  | {
      /** Epoch milliseconds. */
      grantedAt: number;
    }
  /** A default capability the reader has without a grant of their own. */
  | { byDefault: true };

export type UserCapabilities = Partial<Record<CapabilityId, CapabilityGrant>>;

export type CapabilityDefinition = {
  title: string;
  /**
   * Shown on /personalise while the feature is still being built; null once
   * it has settings of its own there.
   */
  comingSoon: string | null;
};

/**
 * Every capability and how /personalise describes it. A `Record`, so a new
 * capability won't compile until it has its copy.
 */
export const CAPABILITIES: Record<CapabilityId, CapabilityDefinition> = {
  [CapabilityId.EmailAlerts]: {
    title: "Email alerts",
    comingSoon: null,
  },
  [CapabilityId.PublicProfile]: {
    title: "Public profile",
    comingSoon: null,
  },
  [CapabilityId.AssistantAccess]: {
    title: "AI assistant access",
    comingSoon: null,
  },
  [CapabilityId.LetterboxdSync]: {
    title: "Letterboxd sync",
    comingSoon: null,
  },
  [CapabilityId.ImdbSync]: {
    title: "IMDb sync",
    comingSoon: null,
  },
};

const CAPABILITY_IDS = new Set<string>(Object.values(CapabilityId));

/**
 * The capabilities this build knows that the document grants, as the rules
 * read it (`isCapabilityGranted`): each entry unless it was revoked, and the
 * defaults it has no entry for. So `id in capabilities` is whether the reader
 * has it. One it doesn't know was granted by a newer script or is a typo in a
 * hand edit: worth a warning, but not worth breaking the page over.
 */
export function parseCapabilities(
  data: Record<string, unknown> | undefined,
): UserCapabilities {
  for (const id of Object.keys(data ?? {})) {
    if (!CAPABILITY_IDS.has(id)) {
      console.warn(`Ignoring unknown capability "${id}"`);
    }
  }
  const capabilities: UserCapabilities = {};
  for (const id of Object.values(CapabilityId)) {
    if (!isCapabilityGranted(data, id)) continue;
    capabilities[id] =
      data && Object.hasOwn(data, id)
        ? (data[id] as CapabilityGrant)
        : { byDefault: true };
  }
  return capabilities;
}

/** The granted capabilities, in the registry's order. */
export function getGrantedCapabilities(
  capabilities: UserCapabilities,
): CapabilityId[] {
  return Object.values(CapabilityId).filter((id) => id in capabilities);
}

/*
 * Storage: `users/{uid}/meta/capabilities`, a map of capability id → grant.
 * Its own document, not a field of `users/{uid}`: the reader writes that one,
 * and its rule allows only the list fields, so a capability there would make
 * every later list write fail.
 */

async function getCapabilitiesDocRef(db: Firestore, uid: string) {
  const { doc } = await import("firebase/firestore/lite");
  return doc(db, "users", uid, "meta", "capabilities");
}

export async function fetchCapabilities(
  db: Firestore,
  uid: string,
): Promise<UserCapabilities> {
  const { getDoc } = await import("firebase/firestore/lite");
  const snapshot = await getDoc(await getCapabilitiesDocRef(db, uid));
  return parseCapabilities(snapshot.data());
}

/**
 * For account deletion: the rules let a reader delete it, never write it,
 * unless it revokes a default (`revokesADefault`), which is left in place.
 * Deleting that would give the default back to a reader whose account
 * deletion then stops short, waiting on a fresh sign-in.
 */
export async function deleteCapabilities(
  db: Firestore,
  uid: string,
): Promise<UserWriteResult> {
  const { getDoc } = await import("firebase/firestore/lite");
  const ref = await getCapabilitiesDocRef(db, uid);
  if (revokesADefault((await getDoc(ref)).data())) return { purged: true };
  return commitUserWrite(db, async (batch) => {
    batch.delete(ref);
  });
}
