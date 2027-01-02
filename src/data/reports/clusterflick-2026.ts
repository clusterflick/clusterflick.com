/**
 * Clusterflick's own year, 1 January to 31 December 2026.
 *
 * - venues: directories under `cinemas/` in clusterflick/scripts, the
 *   pipeline's venue list, at the last commit before 1 January 2026 and at
 *   the last commit of 2026. `cinemas/index.js` and `sources/index.js` are
 *   files, not venues or sources, so they're left out of the counts. Source-only venues (those whose screenings come
 *   only from a ticketing source) have a directory too, so they're counted;
 *   venues that closed during the year and were removed are not.
 * - sources: directories under `sources/` at the same two commits: the
 *   ticketing and listings platforms (Eventbrite, DICE, Ticket Tailor, …)
 *   read for screenings at many venues at once.
 * - festivals and filmClubs: entries in the catalogue's registries
 *   (`packages/catalogue/src/data/festivals.ts`, `film-clubs.ts`) at the end
 *   of the year. Neither registry existed on 1 January: festival pages arrived
 *   on 22 February and film clubs on 28 February.
 * - filmLists: entries in `src/data/movie-lists/index.ts`.
 * - sitesUsingData: the "Built with Clusterflick" sites on the About page,
 *   shown as "12+": those are the ones picked to call out, and more use it.
 */
export const CLUSTERFLICK_2026 = {
  from: "2026-01-01",
  to: "2026-12-31",
  venues: { start: 163, end: 556 },
  sources: { start: 5, end: 37 },
  festivals: 64,
  filmClubs: 69,
  filmLists: 10,
  sitesUsingData: 12,
};
