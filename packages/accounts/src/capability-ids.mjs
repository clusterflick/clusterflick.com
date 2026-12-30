/**
 * The features a reader may use, each a key of
 * `users/{uid}/meta/capabilities`: `{ grantedAt }` for one granted to that
 * account, `{ revokedAt }` for one taken away from it.
 *
 * The one list of them, and the one reading of that document. The site's
 * `CapabilityId` and its grant script (`scripts/lib/capabilities.js`) are
 * both read from it, and a Worker checks one by these names. Plain ESM with
 * no imports, as the catalogue's `data-format.mjs` is, so the grant script
 * loads it under raw Node. `firestore.rules` repeats `isCapabilityGranted`
 * and the defaults, held to them by a test.
 */

export const CapabilityId = Object.freeze({
  EmailAlerts: "emailAlerts",
  PublicProfile: "publicProfile",
  /** Searching the listings from the reader's own AI assistant (api-mcp). */
  AssistantAccess: "assistantAccess",
  /** A Letterboxd account's watchlist and films synced in (api-letterboxd). */
  LetterboxdSync: "letterboxdSync",
  /** An IMDb account's watchlist, ratings and reviews synced in (api-imdb). */
  ImdbSync: "imdbSync",
});

/** Every capability id, for a script that checks one it was given. */
export const CAPABILITY_IDS = Object.freeze(Object.values(CapabilityId));

/**
 * The capabilities every account has without being granted them, until one
 * is revoked from it. The rest are granted one account at a time.
 */
export const DEFAULT_CAPABILITY_IDS = Object.freeze([
  CapabilityId.PublicProfile,
  CapabilityId.AssistantAccess,
]);

/**
 * Whether a capabilities document, as plain values (a snapshot's data, or a
 * Worker's `decodeFields`), grants `id`. An entry decides: granted unless it
 * holds `revokedAt`. Without one, only the defaults are granted, and no
 * document at all is the same as an empty one.
 *
 * @param {Record<string, unknown> | null | undefined} capabilities
 * @param {string} id
 * @returns {boolean}
 */
export function isCapabilityGranted(capabilities, id) {
  if (capabilities != null && Object.hasOwn(capabilities, id)) {
    const entry = capabilities[id];
    return !(
      typeof entry === "object" &&
      entry !== null &&
      "revokedAt" in entry
    );
  }
  return DEFAULT_CAPABILITY_IDS.includes(id);
}

/**
 * Whether a capabilities document revokes a default. A reader may delete
 * their capabilities with their account, but never this one: without it the
 * default would be theirs again. It holds nothing else of theirs, and stays
 * once the account has gone.
 *
 * @param {Record<string, unknown> | null | undefined} capabilities
 * @returns {boolean}
 */
export function revokesADefault(capabilities) {
  return DEFAULT_CAPABILITY_IDS.some(
    (id) =>
      capabilities != null &&
      Object.hasOwn(capabilities, id) &&
      !isCapabilityGranted(capabilities, id),
  );
}
