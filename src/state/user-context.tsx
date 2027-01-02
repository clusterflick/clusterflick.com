"use client";

import type { UserWriteResult } from "@/lib/firebase/commit-user-write";
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import type { User } from "firebase/auth";
import type { Movie, Venue } from "@clusterflick/catalogue/types";
import {
  isFirebaseConfigured,
  loadFirebase,
  type FirebaseServices,
} from "@/lib/firebase";
import {
  addFavouriteVenue as addFavouriteVenueToDoc,
  addManyToUserList,
  addToUserList,
  deleteUserLists,
  fetchFilmDetails,
  fetchUserData,
  removeFavouriteVenue as removeFavouriteVenueFromDoc,
  removeFromUserList,
  restoreUserListEntries,
  SIGNED_IN_FLAG_KEY,
  toUserListEntry,
  UserListId,
  type FavouriteVenues,
  type UserListEntry,
  type UserLists,
} from "@/lib/user-lists";
import {
  pickFilmDetails,
  type FilmDetailsData,
} from "@/lib/user-lists/film-details";
import { disconnectAllAssistants } from "@/lib/assistant-access";
import {
  deleteLetterboxdSync,
  fetchLetterboxdLedger,
  fetchLetterboxdLink,
  unlinkLetterboxd as unlinkLetterboxdInDocs,
  type LetterboxdLedger,
  type LetterboxdLink,
} from "@/lib/user-letterboxd";
import {
  deleteImdbSync,
  fetchImdbLedger,
  fetchImdbLink,
  unlinkImdb as unlinkImdbInDocs,
  type ImdbLedger,
  type ImdbLink,
} from "@/lib/user-imdb";
import {
  deleteAlerts,
  fetchAlertLedger,
  fetchAlertSettings,
  saveAlertSettings as saveAlertSettingsToDocs,
  type AlertLedger,
  type AlertSettings,
} from "@/lib/user-alerts";
import {
  deleteCapabilities,
  fetchCapabilities,
  type UserCapabilities,
} from "@/lib/user-capabilities";
import {
  deleteProfile,
  fetchProfile,
  isHandleTaken,
  saveProfile as saveProfileToDocs,
  type UserProfile,
} from "@/lib/user-profile";

/**
 * - `unavailable` — this build has no Firebase config; personalisation is off.
 * - `checking` — not yet known. The first render, server and client alike.
 * - `signed-out` / `signed-in` — known.
 */
export type UserStatus =
  | "unavailable"
  | "checking"
  | "signed-out"
  | "signed-in";

export type UserContextType = {
  status: UserStatus;
  email: string | null;
  /** Null until fetched after sign-in, and whenever signed out. */
  lists: UserLists | null;
  /** "My Venues". Null exactly when `lists` is. */
  favouriteVenues: FavouriteVenues | null;
  /**
   * Emails a sign-in link. Signing up and signing in are the same action. The
   * link opens `returnTo`, a path on this site, which must finish the sign-in
   * (`completeSignIn`): /personalise/ unless the page asking needs the reader
   * back where they were, as /connect/ does.
   */
  sendSignInLink: (email: string, returnTo?: string) => Promise<void>;
  /**
   * Completes sign-in from a link in the current URL. Resolves `needs-email`
   * when the link was opened somewhere the address wasn't remembered — another
   * browser or device — so the caller must ask for it and call again.
   */
  completeSignIn: (email?: string) => Promise<"done" | "needs-email">;
  /** For the demo account alone (`isDemoEmail`): nobody else has a password. */
  signInWithPassword: (email: string, password: string) => Promise<void>;
  /**
   * The address a link was last sent to, while it's still held (up to an hour
   * after sending) — lets a failed link prefill the form for a resend.
   */
  getPendingEmail: () => string | null;
  signOut: () => Promise<void>;
  /**
   * The signed-in user's Firebase ID token, for our own APIs. The SDK caches
   * and refreshes it; `forceRefresh` fetches a new one after a server has
   * rejected it.
   */
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
  /**
   * Disconnects their AI assistants, deletes their lists and profile, and
   * then their account.
   */
  deleteAccount: () => Promise<void>;
  /**
   * Adds a film with its details, saved together or not at all — see
   * `FilmDetailsData`. Every way of adding a film supplies them, so none is
   * listed without. A film already on a list can pass empty details: it has
   * its details from when it was first added.
   */
  addToList: (
    listId: UserListId,
    movie: Pick<Movie, "id" | "title" | "year" | "posterPath">,
    details: FilmDetailsData,
  ) => Promise<void>;
  removeFromList: (listId: UserListId, movieId: Movie["id"]) => Promise<void>;
  /**
   * Adds many entries in one write, for an import. Films already on the list
   * keep their entry; the rest follow `addToList`'s rule, so importing films
   * as seen takes them off the watchlist. Resolves the ids actually added.
   */
  importToList: (
    listId: UserListId,
    entries: Record<Movie["id"], UserListEntry>,
    details: FilmDetailsData,
  ) => Promise<Movie["id"][]>;
  /**
   * Puts a removed entry back exactly as it was — its original `addedAt`, and
   * none of `addToList`'s side effects on other lists. For undo. `others` puts
   * the film's entries on other lists back in the same write (`null` for a
   * list it wasn't on), undoing an add that moved it between lists.
   */
  restoreToList: (
    listId: UserListId,
    movieId: Movie["id"],
    entry: UserListEntry,
    others?: Partial<Record<UserListId, UserListEntry | null>>,
  ) => Promise<void>;
  addFavouriteVenue: (venue: Pick<Venue, "id" | "name">) => Promise<void>;
  removeFavouriteVenue: (venueId: Venue["id"]) => Promise<void>;
  /**
   * The listed films' details — see `FilmDetailsData`. Read on request rather
   * than held like the lists: only /personalise needs them.
   */
  readFilmDetails: () => Promise<FilmDetailsData>;
  /**
   * The features granted to this reader — see `CapabilityId`. Read on request
   * and cached for the session, like the film details: only /personalise
   * needs them so far.
   */
  readCapabilities: () => Promise<UserCapabilities>;
  /**
   * The reader's public profile settings, or null before they claim a
   * handle — see `UserProfile`. Read on request and cached for the session.
   */
  readProfile: () => Promise<UserProfile | null>;
  /**
   * Saves the profile, claiming its handle (and releasing the old one) in
   * the same write. Rejects if the handle was claimed by someone else first.
   */
  /** Says whether the profile's cached copies were purged; see `commitUserWrite`. */
  saveProfile: (profile: UserProfile) => Promise<UserWriteResult>;
  /** Whether someone else holds the (normalised) handle. */
  isHandleTaken: (handle: string) => Promise<boolean>;
  /**
   * The reader's email alert settings, or null before they've saved any —
   * see `@/lib/user-alerts`. Read afresh each time: the alerts Worker also
   * writes them, to switch alerts off when the reader unsubscribes.
   */
  readAlertSettings: () => Promise<AlertSettings | null>;
  /** Rejects if the rules refuse it: switching on without the capability. */
  saveAlertSettings: (settings: AlertSettings) => Promise<void>;
  /** The alerts Worker's record of the reader's runs, read afresh. */
  readAlertLedger: () => Promise<AlertLedger>;
  /**
   * The Letterboxd member linked, or null, and the sync Worker's record of
   * its runs — see `@/lib/user-letterboxd`. Read afresh each time: only the
   * Worker writes them.
   */
  readLetterboxdSync: () => Promise<{
    link: LetterboxdLink | null;
    ledger: LetterboxdLedger;
  }>;
  /** Stops the sync; the films it added stay on the lists. */
  unlinkLetterboxd: () => Promise<void>;
  /**
   * The IMDb user linked, or null, and the sync Worker's record of its runs
   * — see `@/lib/user-imdb`. Read afresh each time: only the Worker writes
   * them.
   */
  readImdbSync: () => Promise<{
    link: ImdbLink | null;
    ledger: ImdbLedger;
  }>;
  /** Stops the sync; the films it added stay on the lists. */
  unlinkImdb: () => Promise<void>;
};

/**
 * The address a link was sent to, needed again to redeem it — the link itself
 * deliberately doesn't carry it. Must be localStorage, not sessionStorage: the
 * link opens in a new tab. Deleted as soon as it's used, and ignored after an
 * hour so an abandoned attempt doesn't leave an address behind indefinitely.
 */
const PENDING_EMAIL_KEY = "clusterflick-sign-in-email";
const PENDING_EMAIL_MAX_AGE_MS = 60 * 60 * 1000;

/**
 * The lists a film leaves on being added to `listId`. Seeing a film fulfils
 * wanting to see it. The reverse doesn't hold: wanting to see something again
 * leaves the record that you have.
 */
function getListsLeftOnAdd(listId: UserListId): UserListId[] {
  return listId === UserListId.Seen ? [UserListId.Watchlist] : [];
}

/** Error code Firebase gives when deleting an account needs a fresh sign-in. */
export const REQUIRES_RECENT_LOGIN = "auth/requires-recent-login";

// Storage can throw (private windows, blocked site data); none of it is
// essential, so every access degrades to "not stored".
function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function storageRemove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

function readPendingEmail(): string | null {
  const raw = storageGet(PENDING_EMAIL_KEY);
  if (!raw) return null;
  try {
    const { email, sentAt } = JSON.parse(raw);
    if (Date.now() - sentAt <= PENDING_EMAIL_MAX_AGE_MS) return email;
  } catch {}
  storageRemove(PENDING_EMAIL_KEY);
  return null;
}

function getSignInReturnUrl(returnTo = "/personalise/") {
  // A path on this site, never an address from elsewhere: the link signs the
  // reader in wherever it lands.
  if (!returnTo.startsWith("/") || returnTo.startsWith("//")) {
    throw new Error(`Not a path on this site: ${returnTo}`);
  }
  return `${window.location.origin}${returnTo}`;
}

const Context = createContext<UserContextType | undefined>(undefined);

/**
 * Provider for the signed-in user and their lists. Loads Firebase only for
 * visitors who have signed in before, or who are signing in now.
 */
export function UserProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<UserStatus>(
    isFirebaseConfigured ? "checking" : "unavailable",
  );
  const [user, setUser] = useState<User | null>(null);
  const [lists, setLists] = useState<UserLists | null>(null);
  const [favouriteVenues, setFavouriteVenues] =
    useState<FavouriteVenues | null>(null);
  const servicesRef = useRef<FirebaseServices | null>(null);
  /**
   * The film details, read once a session and shared by the pages that need
   * them (the Seen stats, the home page's directors row). An add or import
   * writes new details, so it clears this and the next read fetches them.
   */
  const filmDetailsRef = useRef<{
    uid: string;
    details: Promise<FilmDetailsData>;
  } | null>(null);
  /** The capabilities, read once a session; only granted from outside. */
  const capabilitiesRef = useRef<{
    uid: string;
    capabilities: Promise<UserCapabilities>;
  } | null>(null);
  /** The profile, read once a session and replaced by every save. */
  const profileRef = useRef<{
    uid: string;
    profile: Promise<UserProfile | null>;
  } | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  /** Load the SDK once and start following the auth state. */
  const getServices = useCallback(async () => {
    if (servicesRef.current) return servicesRef.current;
    const services = await loadFirebase();
    if (!servicesRef.current) {
      servicesRef.current = services;
      const { onAuthStateChanged } = await import("firebase/auth");
      unsubscribeRef.current = onAuthStateChanged(services.auth, (nextUser) => {
        setUser(nextUser);
        setStatus(nextUser ? "signed-in" : "signed-out");
        if (nextUser) {
          storageSet(SIGNED_IN_FLAG_KEY, "1");
        } else {
          storageRemove(SIGNED_IN_FLAG_KEY);
          setLists(null);
          setFavouriteVenues(null);
        }
      });
    }
    return servicesRef.current;
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    if (storageGet(SIGNED_IN_FLAG_KEY)) {
      getServices().catch(() => setStatus("signed-out"));
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: the signed-in flag lives in storage, which only the client can read, so the status is settled on mount
      setStatus("signed-out");
    }
    return () => unsubscribeRef.current?.();
  }, [getServices]);

  useEffect(() => {
    if (!user || !servicesRef.current) return;
    let cancelled = false;
    fetchUserData(servicesRef.current.db, user.uid).then(
      (fetched) => {
        if (cancelled) return;
        setLists(fetched.lists);
        setFavouriteVenues(fetched.favouriteVenues);
      },
      (error) => console.error("Failed to load lists", error),
    );
    return () => {
      cancelled = true;
    };
  }, [user]);

  const sendSignInLink = useCallback(
    async (email: string, returnTo?: string) => {
      const { auth } = await getServices();
      const { sendSignInLinkToEmail } = await import("firebase/auth");
      await sendSignInLinkToEmail(auth, email, {
        url: getSignInReturnUrl(returnTo),
        handleCodeInApp: true,
      });
      storageSet(
        PENDING_EMAIL_KEY,
        JSON.stringify({ email, sentAt: Date.now() }),
      );
    },
    [getServices],
  );

  const completeSignIn = useCallback(
    async (email?: string) => {
      const address = email ?? readPendingEmail();
      if (!address) return "needs-email" as const;
      const { auth } = await getServices();
      const { signInWithEmailLink } = await import("firebase/auth");
      await signInWithEmailLink(auth, address, window.location.href);
      storageRemove(PENDING_EMAIL_KEY);
      return "done" as const;
    },
    [getServices],
  );

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      const { auth } = await getServices();
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email, password);
    },
    [getServices],
  );

  const signOut = useCallback(async () => {
    const { auth } = await getServices();
    await auth.signOut();
  }, [getServices]);

  const getIdToken = useCallback(
    async (forceRefresh = false) => {
      const { auth } = await getServices();
      if (!auth.currentUser) throw new Error("Not signed in");
      return auth.currentUser.getIdToken(forceRefresh);
    },
    [getServices],
  );

  const deleteAccount = useCallback(async () => {
    const { auth, db } = await getServices();
    const current = auth.currentUser;
    if (!current) return;
    // Their AI assistants first, for any reader, since a capability can be
    // revoked with connections left: it takes an ID token, which goes with
    // the account, and a failure here stops the deletion with nothing gone.
    await disconnectAllAssistants(await current.getIdToken());
    // Data next: once the account is gone, the rules no longer let anyone
    // delete its document. If the account deletion then needs a fresh sign-in,
    // the lists are already gone and the caller asks for one.
    // The profile before the capabilities, though its deletion needs none:
    // the handle goes with it, freeing it for someone else.
    await deleteProfile(db, current.uid);
    profileRef.current = null;
    // The alert settings and the Worker's ledger of them, both at once.
    await deleteAlerts(db, current.uid);
    // The Letterboxd and IMDb links first, so no night's run starts for a
    // reader whose account is going, and their ledgers with them.
    await deleteLetterboxdSync(db, current.uid);
    await deleteImdbSync(db, current.uid);
    await deleteCapabilities(db, current.uid);
    capabilitiesRef.current = null;
    await deleteUserLists(db, current.uid);
    setLists(null);
    setFavouriteVenues(null);
    await current.delete();
  }, [getServices]);

  const addToList = useCallback<UserContextType["addToList"]>(
    async (listId, movie, details) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const entry = toUserListEntry(movie);
      const removeFrom = getListsLeftOnAdd(listId);
      const previous = lists;
      setLists((current) => {
        if (!current) return current;
        const next = {
          ...current,
          [listId]: { ...current[listId], [movie.id]: entry },
        };
        for (const otherId of removeFrom) {
          next[otherId] = { ...current[otherId] };
          delete next[otherId][movie.id];
        }
        return next;
      });
      try {
        await addToUserList(
          db,
          user.uid,
          listId,
          movie.id,
          entry,
          details,
          removeFrom,
        );
      } catch (error) {
        setLists(previous);
        throw error;
      }
      filmDetailsRef.current = null;
    },
    [getServices, user, lists],
  );

  const removeFromList = useCallback<UserContextType["removeFromList"]>(
    async (listId, movieId) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const previous = lists;
      setLists((current) => {
        if (!current) return current;
        const rest = { ...current[listId] };
        delete rest[movieId];
        return { ...current, [listId]: rest };
      });
      try {
        await removeFromUserList(db, user.uid, listId, movieId);
      } catch (error) {
        setLists(previous);
        throw error;
      }
    },
    [getServices, user, lists],
  );

  const importToList = useCallback<UserContextType["importToList"]>(
    async (listId, entries, details) => {
      const { db } = await getServices();
      if (!user || !lists) throw new Error("Not signed in");
      // Already listed keeps its entry, and with it when it was added.
      const added = Object.fromEntries(
        Object.entries(entries).filter(([id]) => !(id in lists[listId])),
      );
      const ids = Object.keys(added);
      if (ids.length === 0) return [];
      const removeFrom = getListsLeftOnAdd(listId);
      const previous = lists;
      setLists((current) => {
        if (!current) return current;
        const next = {
          ...current,
          [listId]: { ...current[listId], ...added },
        };
        for (const otherId of removeFrom) {
          next[otherId] = { ...current[otherId] };
          for (const id of ids) delete next[otherId][id];
        }
        return next;
      });
      try {
        // Only the films added: one already listed keeps what it has.
        await addManyToUserList(
          db,
          user.uid,
          listId,
          added,
          pickFilmDetails(details, ids),
          removeFrom,
        );
      } catch (error) {
        setLists(previous);
        throw error;
      }
      filmDetailsRef.current = null;
      return ids;
    },
    [getServices, user, lists],
  );

  const restoreToList = useCallback<UserContextType["restoreToList"]>(
    async (listId, movieId, entry, others = {}) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const entries = { ...others, [listId]: entry };
      const previous = lists;
      setLists((current) => {
        if (!current) return current;
        const next = { ...current };
        for (const [id, restored] of Object.entries(entries)) {
          const otherId = id as UserListId;
          next[otherId] = { ...current[otherId] };
          if (restored) next[otherId][movieId] = restored;
          else delete next[otherId][movieId];
        }
        return next;
      });
      try {
        await restoreUserListEntries(db, user.uid, movieId, entries);
      } catch (error) {
        setLists(previous);
        throw error;
      }
    },
    [getServices, user, lists],
  );

  const addFavouriteVenue = useCallback<UserContextType["addFavouriteVenue"]>(
    async (venue) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const entry = { name: venue.name, addedAt: Date.now() };
      const previous = favouriteVenues;
      setFavouriteVenues((current) =>
        current ? { ...current, [venue.id]: entry } : current,
      );
      try {
        await addFavouriteVenueToDoc(db, user.uid, venue.id, entry);
      } catch (error) {
        setFavouriteVenues(previous);
        throw error;
      }
    },
    [getServices, user, favouriteVenues],
  );

  const removeFavouriteVenue = useCallback<
    UserContextType["removeFavouriteVenue"]
  >(
    async (venueId) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const previous = favouriteVenues;
      setFavouriteVenues((current) => {
        if (!current) return current;
        const rest = { ...current };
        delete rest[venueId];
        return rest;
      });
      try {
        await removeFavouriteVenueFromDoc(db, user.uid, venueId);
      } catch (error) {
        setFavouriteVenues(previous);
        throw error;
      }
    },
    [getServices, user, favouriteVenues],
  );

  const readFilmDetails = useCallback<
    UserContextType["readFilmDetails"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    const cached = filmDetailsRef.current;
    if (cached?.uid === user.uid) return cached.details;
    const details = fetchFilmDetails(db, user.uid);
    filmDetailsRef.current = { uid: user.uid, details };
    // A failed read isn't kept, so the next caller tries again.
    details.catch(() => {
      if (filmDetailsRef.current?.details === details) {
        filmDetailsRef.current = null;
      }
    });
    return details;
  }, [getServices, user]);

  const readCapabilities = useCallback<
    UserContextType["readCapabilities"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    const cached = capabilitiesRef.current;
    if (cached?.uid === user.uid) return cached.capabilities;
    const capabilities = fetchCapabilities(db, user.uid);
    capabilitiesRef.current = { uid: user.uid, capabilities };
    // A failed read isn't kept, so the next caller tries again.
    capabilities.catch(() => {
      if (capabilitiesRef.current?.capabilities === capabilities) {
        capabilitiesRef.current = null;
      }
    });
    return capabilities;
  }, [getServices, user]);

  const readProfile = useCallback<UserContextType["readProfile"]>(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    const cached = profileRef.current;
    if (cached?.uid === user.uid) return cached.profile;
    const profile = fetchProfile(db, user.uid);
    profileRef.current = { uid: user.uid, profile };
    // A failed read isn't kept, so the next caller tries again.
    profile.catch(() => {
      if (profileRef.current?.profile === profile) {
        profileRef.current = null;
      }
    });
    return profile;
  }, [getServices, user]);

  const saveProfile = useCallback<UserContextType["saveProfile"]>(
    async (next) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      const previous = await readProfile();
      let result: UserWriteResult;
      try {
        result = await saveProfileToDocs(db, user.uid, next, previous);
      } catch (error) {
        // The cached profile may be what made the batch fail (changed in
        // another tab), so the next read goes back to Firestore.
        profileRef.current = null;
        throw error;
      }
      profileRef.current = { uid: user.uid, profile: Promise.resolve(next) };
      return result;
    },
    [getServices, user, readProfile],
  );

  const checkHandleTaken = useCallback<UserContextType["isHandleTaken"]>(
    async (handle) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      return isHandleTaken(db, handle, user.uid);
    },
    [getServices, user],
  );

  const readAlertSettings = useCallback<
    UserContextType["readAlertSettings"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    return fetchAlertSettings(db, user.uid);
  }, [getServices, user]);

  const saveAlertSettings = useCallback<UserContextType["saveAlertSettings"]>(
    async (settings) => {
      const { db } = await getServices();
      if (!user) throw new Error("Not signed in");
      if (!user.email) throw new Error("Signed in with no address");
      await saveAlertSettingsToDocs(db, user.uid, settings, user.email);
    },
    [getServices, user],
  );

  const readAlertLedger = useCallback<
    UserContextType["readAlertLedger"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    return fetchAlertLedger(db, user.uid);
  }, [getServices, user]);

  const readLetterboxdSync = useCallback<
    UserContextType["readLetterboxdSync"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    const [link, ledger] = await Promise.all([
      fetchLetterboxdLink(db, user.uid),
      fetchLetterboxdLedger(db, user.uid),
    ]);
    return { link, ledger };
  }, [getServices, user]);

  const unlinkLetterboxd = useCallback<
    UserContextType["unlinkLetterboxd"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    await unlinkLetterboxdInDocs(db, user.uid);
  }, [getServices, user]);

  const readImdbSync = useCallback<
    UserContextType["readImdbSync"]
  >(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    const [link, ledger] = await Promise.all([
      fetchImdbLink(db, user.uid),
      fetchImdbLedger(db, user.uid),
    ]);
    return { link, ledger };
  }, [getServices, user]);

  const unlinkImdb = useCallback<UserContextType["unlinkImdb"]>(async () => {
    const { db } = await getServices();
    if (!user) throw new Error("Not signed in");
    await unlinkImdbInDocs(db, user.uid);
  }, [getServices, user]);

  const contextValue = useMemo<UserContextType>(
    () => ({
      status,
      email: user?.email ?? null,
      lists,
      favouriteVenues,
      sendSignInLink,
      completeSignIn,
      signInWithPassword,
      getPendingEmail: readPendingEmail,
      signOut,
      getIdToken,
      deleteAccount,
      addToList,
      removeFromList,
      importToList,
      restoreToList,
      addFavouriteVenue,
      removeFavouriteVenue,
      readFilmDetails,
      readCapabilities,
      readProfile,
      saveProfile,
      isHandleTaken: checkHandleTaken,
      readAlertSettings,
      saveAlertSettings,
      readAlertLedger,
      readLetterboxdSync,
      unlinkLetterboxd,
      readImdbSync,
      unlinkImdb,
    }),
    [
      status,
      user,
      lists,
      favouriteVenues,
      sendSignInLink,
      completeSignIn,
      signInWithPassword,
      signOut,
      getIdToken,
      deleteAccount,
      addToList,
      removeFromList,
      importToList,
      restoreToList,
      addFavouriteVenue,
      removeFavouriteVenue,
      readFilmDetails,
      readCapabilities,
      readProfile,
      saveProfile,
      checkHandleTaken,
      readAlertSettings,
      saveAlertSettings,
      readAlertLedger,
      readLetterboxdSync,
      unlinkLetterboxd,
      readImdbSync,
      unlinkImdb,
    ],
  );

  return <Context.Provider value={contextValue}>{children}</Context.Provider>;
}

/**
 * Supplies a fixed context value, for Storybook stories of components that
 * read the user without touching Firebase.
 */
export function MockUserProvider({
  value,
  children,
}: {
  value: Partial<UserContextType>;
  children: ReactNode;
}) {
  const noop = async () => {};
  const full: UserContextType = {
    status: "signed-out",
    email: null,
    lists: null,
    favouriteVenues: null,
    sendSignInLink: noop,
    completeSignIn: async () => "done",
    signInWithPassword: noop,
    getPendingEmail: () => null,
    signOut: noop,
    getIdToken: async () => "mock-token",
    deleteAccount: noop,
    addToList: noop,
    removeFromList: noop,
    importToList: async () => [],
    restoreToList: noop,
    addFavouriteVenue: noop,
    removeFavouriteVenue: noop,
    readFilmDetails: async () => ({ films: {}, people: {} }),
    readCapabilities: async () => ({}),
    readProfile: async () => null,
    saveProfile: async () => ({ purged: true }),
    isHandleTaken: async () => false,
    readAlertSettings: async () => null,
    saveAlertSettings: noop,
    readAlertLedger: async () => ({ runs: [] }),
    readLetterboxdSync: async () => ({
      link: null,
      ledger: { runs: [], unmatched: [] },
    }),
    unlinkLetterboxd: noop,
    readImdbSync: async () => ({
      link: null,
      ledger: { runs: [], unmatched: [] },
    }),
    unlinkImdb: noop,
    ...value,
  };
  return <Context.Provider value={full}>{children}</Context.Provider>;
}

export function useUserContext() {
  const context = useContext(Context);
  if (!context) {
    throw new Error("useUserContext must be used within a UserProvider");
  }
  return context;
}
