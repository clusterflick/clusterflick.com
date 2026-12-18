/**
 * The decisions behind scripts/prune-orphaned-capabilities.js, kept free of
 * Firestore and Auth so they can be tested.
 */

/** How many uids Firebase Auth's `getUsers` takes at once. */
const AUTH_LOOKUP_LIMIT = 100;

/** `items` in runs of at most `size`, in order. */
function chunk(items, size) {
  const chunks = [];
  for (let start = 0; start < items.length; start += size) {
    chunks.push(items.slice(start, start + size));
  }
  return chunks;
}

/**
 * The uids among `candidates` that Firebase Auth says have no account, from
 * `getUsers`' `notFound` (identifiers, `{ uid }`). Only what Auth names as not
 * found counts: a uid it left out of both lists is kept, so a lookup that
 * misreads its answer can never delete a reader's capabilities.
 */
function getOrphanedUids(candidates, notFound) {
  const missing = new Set(notFound.map(({ uid }) => uid));
  return candidates.filter((uid) => missing.has(uid));
}

module.exports = { AUTH_LOOKUP_LIMIT, chunk, getOrphanedUids };
