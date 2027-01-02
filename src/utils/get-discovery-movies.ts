import type {
  Movie,
  MoviePerformance,
  CollectionSummary,
} from "@clusterflick/catalogue/types";
import type { MoviesRecord } from "@clusterflick/catalogue/filters/types";
import { Category } from "@clusterflick/catalogue/types";
import {
  getPrimaryCategory,
  DEFAULT_CATEGORIES as DEFAULT_CATEGORY_LIST,
} from "@clusterflick/catalogue/filters/modules/categories";
import {
  addLondonDays,
  formatDayAndDate,
  getLondonMidnightTimestamp,
  MS_PER_DAY,
} from "@clusterflick/catalogue/utils/format-date";
import { getRating } from "@clusterflick/catalogue/utils/movie-ratings.mjs";
import {
  getRatingGroup,
  meetsRating,
} from "@clusterflick/catalogue/filters/modules/ratings";
import { FilterId } from "@clusterflick/catalogue/filters/types";
import { findBestOccasionPerMovie, type Occasion } from "@/lib/occasions";
import { OCCASION_ORDER } from "@clusterflick/catalogue/occasions/rules";
import { pruneByShowings } from "@clusterflick/catalogue/utils/prune-movies";
import { getMovieAndIncluded } from "@clusterflick/catalogue/utils/get-movie-and-included";

export { getRating };

/**
 * Helpers for the discovery home page. These run at build time over the full
 * static dataset and curate the rows shown on `/`:
 *
 * - Popular ("Showing Across London"): how widely + how often a film is showing
 *   now. Venue breadth is weighted above raw performance count.
 * - New Additions: screenings newly tracked by Clusterflick (earliest `seen`
 *   within the last week), split by film age into new releases / returning /
 *   classics.
 * - Highly Rated: films over HIGHLY_RATED's "highly rated" line, the films
 *   grid's rating filter at a fixed threshold.
 * - Last Chance: matched films whose final non-sold-out showing is within 3 days.
 * - Marathons: multi-film events (double bills, all-nighters) showing soon.
 * - More Than a Screening: performances carrying an occasion — a Q&A, a live
 *   score, a premiere — scored for rarity by `@/lib/occasions`.
 *
 * A film may legitimately appear in more than one row — a new blockbuster can be
 * both "Showing Across London" and a new release, which is intentional. Each
 * builder still accepts an `excludeIds` set for callers that do want to keep a
 * film to a single section, but `computeDiscoveryRows` does not dedupe across
 * rows.
 */

// Categories shown by default on the films grid (shared source of truth).
const DEFAULT_CATEGORIES = new Set<Category>(DEFAULT_CATEGORY_LIST);

// Popularity scoring weights — breadth (venues) over frequency (performances).
const VENUE_WEIGHT = 3;
const PERF_WEIGHT = 1;
// Exclude single-venue programming runs from the popular row.
const MIN_VENUES = 2;

// A screening counts as a "new addition" if first seen within this many days.
const NEW_ADDITION_LOOKBACK_DAYS = 7;
// Age bucket boundaries. A film released within ~2 months is a "new release";
// anything older (up to 15 years) is "back on the big screen"; 15+ is a classic.
const NEW_RELEASE_MAX_AGE_DAYS = 60;
const CLASSIC_MIN_AGE_YEARS = 15;
const YEAR_MS = 365.25 * MS_PER_DAY;
// A film is "last chance" if its final non-sold-out showing is within this many days.
export const LAST_CHANCE_DAYS = 7;

const DEFAULT_LIMIT = 12;
// Per-row display caps. These are curated highlight rows on horizontal-scroll
// strips, so the caps trade off "enough to browse" against "not the whole tail".
// Marathons are deliberately uncapped — the full set is small and inherently
// special, so we show all of them.
const POPULAR_LIMIT = 18;
const HIGHLY_RATED_LIMIT = 18;
const NEW_ADDITIONS_LIMIT = 24; // per age bucket
const LAST_CHANCE_LIMIT = 24;
// Occasions look a fortnight ahead rather than a week: a one-off with a guest
// is worth planning around, and a single week turns up too few to fill a row.
const OCCASIONS_WINDOW_DAYS = 14;
// Deliberately longer than the other rows while the classification is being
// judged: the row scrolls, so entries past the first screenful cost a reader
// nothing and give us more of the tail to look at.
const OCCASIONS_LIMIT = 20;

export interface DiscoveryWindow {
  rangeStart: number;
  rangeEnd: number;
}

export interface ScoredMovie {
  movie: Movie;
  performanceCount: number;
  subtitle?: string;
  /** A label drawn on the poster, for what a glance has to catch. */
  badge?: { label: string; color: "yellow" };
  /** The occasion itself, for a row that leads with it rather than the film. */
  occasion?: { label: string; time: number; venueId: string };
}

export interface NewAdditions {
  /** Released within the last ~2 months (NEW_RELEASE_MAX_AGE_DAYS) — first-run releases. */
  newReleases: ScoredMovie[];
  /** Released between ~2 months and 15 years ago — back on the big screen. */
  returning: ScoredMovie[];
  /** Released 15+ years ago (CLASSIC_MIN_AGE_YEARS) — classics. */
  classics: ScoredMovie[];
}

/** A collection with films showing, as surfaced on the discovery page. */
export interface ScoredCollection {
  collection: CollectionSummary;
  /** Films from the collection showing in the window. */
  showingCount: number;
  performanceCount: number;
}

export interface DiscoveryRows {
  popular: ScoredMovie[];
  highlyRated: ScoredMovie[];
  newAdditions: NewAdditions;
  lastChance: ScoredMovie[];
  marathons: ScoredMovie[];
  occasions: ScoredMovie[];
  collections: ScoredCollection[];
}

/**
 * The discovery window: `start` through the next `days` days, end-exclusive.
 * Defaults to today's London midnight (matching the home grid's 7-day range);
 * pass `start = now` to count only genuinely-upcoming showings.
 */
export function getDiscoveryWindow(
  days = 7,
  start: number = getLondonMidnightTimestamp(),
): DiscoveryWindow {
  return { rangeStart: start, rangeEnd: addLondonDays(start, days + 1) };
}

function upcomingPerformances(movie: Movie, window: DiscoveryWindow) {
  return movie.performances.filter(
    (p) => p.time >= window.rangeStart && p.time < window.rangeEnd,
  );
}

/**
 * Performances from the window start onwards, with no upper bound — used where a
 * film just needs at least one genuinely-upcoming showing (so it doesn't link to
 * an empty list), regardless of how far out it is.
 */
function futurePerformances(movie: Movie, window: DiscoveryWindow) {
  return movie.performances.filter((p) => p.time >= window.rangeStart);
}

function isDiscoverable(movie: Movie): boolean {
  return DEFAULT_CATEGORIES.has(getPrimaryCategory(movie));
}

/** A "matched" film has been linked to real metadata (TMDB), not just scraped. */
function isMatched(movie: Movie): boolean {
  return !movie.isUnmatched;
}

/** The shape returned by `getRating` (defined in @/utils/movie-ratings.mjs). */
export interface Rating {
  /** Human label, e.g. "4.3/5 on Letterboxd". */
  text: string;
  /** Score normalised to 0–1. */
  norm: number;
}

function formatCount(count: number, singular: string): string {
  return `${count.toLocaleString("en-GB")} ${count === 1 ? singular : `${singular}s`}`;
}

/**
 * Release timestamp from `releaseDate` (preferred, for month-level precision) or
 * `year` (1 Jan of that year); null if neither is known.
 */
function getReleaseTime(movie: Movie): number | null {
  if (movie.releaseDate) {
    const time = Date.parse(movie.releaseDate);
    if (!Number.isNaN(time)) return time;
  }
  if (movie.year) {
    const year = Number.parseInt(movie.year, 10);
    if (!Number.isNaN(year)) return Date.UTC(year, 0, 1);
  }
  return null;
}

/**
 * Films showing most widely over the discovery window, scored by
 * `venueCount * VENUE_WEIGHT + performanceCount * PERF_WEIGHT`. Venue count is
 * derived from the upcoming performances' showings so archived venues don't
 * inflate a film that is now only screening in one place.
 */
export function getPopularMovies(
  movies: MoviesRecord,
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = DEFAULT_LIMIT,
  excludeIds: Set<string> = new Set(),
): ScoredMovie[] {
  return Object.values(movies)
    .filter((movie) => isDiscoverable(movie) && !excludeIds.has(movie.id))
    .map((movie) => {
      const upcoming = upcomingPerformances(movie, window);
      const venueIds = new Set<string>();
      for (const performance of upcoming) {
        const venueId = movie.showings[performance.showingId]?.venueId;
        if (venueId) venueIds.add(venueId);
      }
      return {
        movie,
        performanceCount: upcoming.length,
        venueCount: venueIds.size,
      };
    })
    .filter((s) => s.performanceCount > 0 && s.venueCount >= MIN_VENUES)
    .sort(
      (a, b) =>
        b.venueCount * VENUE_WEIGHT +
        b.performanceCount * PERF_WEIGHT -
        (a.venueCount * VENUE_WEIGHT + a.performanceCount * PERF_WEIGHT),
    )
    .slice(0, limit)
    .map(({ movie, performanceCount, venueCount }) => ({
      movie,
      performanceCount,
      subtitle: `${formatCount(venueCount, "venue")} · ${formatCount(performanceCount, "screening")}`,
    }));
}

/**
 * Matched films whose earliest `seen` is within the last week, split by film age
 * into new releases / returning / classics. Newest-added first within each
 * bucket. Subtitle is the release year. The point of this row is "what just
 * appeared in the system", so it intentionally does NOT require the film to be
 * showing this week — only that it has at least one genuinely-upcoming
 * performance (so the link isn't dead), however far out.
 */
export function getNewAdditions(
  movies: MoviesRecord,
  window: DiscoveryWindow = getDiscoveryWindow(),
  now: number = Date.now(),
  excludeIds: Set<string> = new Set(),
  limitPerBucket: number = DEFAULT_LIMIT,
): NewAdditions {
  const cutoff = now - NEW_ADDITION_LOOKBACK_DAYS * MS_PER_DAY;

  const candidates = Object.values(movies)
    .filter(
      (movie) =>
        isDiscoverable(movie) && isMatched(movie) && !excludeIds.has(movie.id),
    )
    .map((movie) => {
      const seenValues = Object.values(movie.showings)
        .map((showing) => showing.seen)
        .filter((seen): seen is number => typeof seen === "number");
      const earliestSeen = seenValues.length
        ? Math.min(...seenValues)
        : Infinity;
      return {
        movie,
        performanceCount: futurePerformances(movie, window).length,
        earliestSeen,
        releaseTime: getReleaseTime(movie),
      };
    })
    .filter(
      (s) =>
        s.performanceCount > 0 &&
        s.releaseTime !== null &&
        s.earliestSeen !== Infinity &&
        s.earliestSeen >= cutoff,
    )
    .sort((a, b) => b.earliestSeen - a.earliestSeen);

  const result: NewAdditions = {
    newReleases: [],
    returning: [],
    classics: [],
  };

  for (const candidate of candidates) {
    const releaseTime = candidate.releaseTime as number;
    const ageMs = now - releaseTime;
    const scored: ScoredMovie = {
      movie: candidate.movie,
      performanceCount: candidate.performanceCount,
      subtitle: String(new Date(releaseTime).getUTCFullYear()),
    };
    if (ageMs > CLASSIC_MIN_AGE_YEARS * YEAR_MS) {
      if (result.classics.length < limitPerBucket) result.classics.push(scored);
    } else if (ageMs <= NEW_RELEASE_MAX_AGE_DAYS * MS_PER_DAY) {
      if (result.newReleases.length < limitPerBucket)
        result.newReleases.push(scored);
    } else {
      if (result.returning.length < limitPerBucket)
        result.returning.push(scored);
    }
  }

  return result;
}

/**
 * Venue-scoped "just added": matched films with a showing at this venue first
 * seen within the last week that still has at least one upcoming performance at
 * the venue (so the link isn't dead). One flat, newest-added-first row — the
 * per-venue analogue of {@link getNewAdditions}, without the age buckets, for the
 * "Just added" poster row on the venue page. Recency is conveyed by the row
 * itself, so the poster subtitle falls back to the film's year.
 */
export function getVenueNewAdditions(
  movies: MoviesRecord,
  venueId: string,
  now: number = Date.now(),
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = DEFAULT_LIMIT,
): ScoredMovie[] {
  return getNewAdditionsAtVenues(
    movies,
    new Set([venueId]),
    now,
    window,
    limit,
  );
}

/**
 * {@link getVenueNewAdditions} over a set of venues — the near-me page's "Just
 * added" row. Only showings at those venues count, both for when a film was
 * first seen and for whether it still has an upcoming performance, so a film
 * that was added elsewhere a month ago and only reached a nearby venue this week
 * is new here.
 */
export function getNewAdditionsAtVenues(
  movies: MoviesRecord,
  venueIds: ReadonlySet<string>,
  now: number = Date.now(),
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = DEFAULT_LIMIT,
): ScoredMovie[] {
  const cutoff = now - NEW_ADDITION_LOOKBACK_DAYS * MS_PER_DAY;

  return Object.values(movies)
    .filter((movie) => isDiscoverable(movie) && isMatched(movie))
    .map((movie) => {
      const venueShowingIds = new Set<string>();
      let earliestSeen = Infinity;
      for (const [showingId, showing] of Object.entries(movie.showings)) {
        if (!venueIds.has(showing.venueId)) continue;
        venueShowingIds.add(showingId);
        if (typeof showing.seen === "number" && showing.seen < earliestSeen) {
          earliestSeen = showing.seen;
        }
      }
      const performanceCount = movie.performances.filter(
        (p) => venueShowingIds.has(p.showingId) && p.time >= window.rangeStart,
      ).length;
      return { movie, earliestSeen, performanceCount };
    })
    .filter(
      (s) =>
        s.earliestSeen !== Infinity &&
        s.earliestSeen >= cutoff &&
        s.performanceCount > 0,
    )
    .sort((a, b) => b.earliestSeen - a.earliestSeen)
    .slice(0, limit)
    .map(({ movie, performanceCount }) => ({ movie, performanceCount }));
}

function formatLastShowing(time: number): string {
  return `Last screening ${formatDayAndDate(time)}`;
}

/**
 * The film's last bookable showing: the final upcoming performance that isn't
 * sold out, or null when there is none.
 */
export function getFinalShowing(
  movie: Movie,
  now: number = Date.now(),
): MoviePerformance | null {
  let final: MoviePerformance | null = null;
  for (const performance of movie.performances) {
    if (performance.time < now || performance.status?.soldOut) continue;
    if (!final || performance.time > final.time) final = performance;
  }
  return final;
}

/**
 * Matched, default-category films whose run is ending: they have at least one
 * upcoming non-sold-out performance, and their final non-sold-out performance is
 * within the next `LAST_CHANCE_DAYS` days. Soonest-ending first. The matched +
 * default-category filter keeps out one-off events with a single performance.
 */
export function getLastChanceMovies(
  movies: MoviesRecord,
  now: number = Date.now(),
  limit: number = DEFAULT_LIMIT,
  excludeIds: Set<string> = new Set(),
): ScoredMovie[] {
  const deadline = now + LAST_CHANCE_DAYS * MS_PER_DAY;

  return Object.values(movies)
    .filter(
      (movie) =>
        isDiscoverable(movie) && isMatched(movie) && !excludeIds.has(movie.id),
    )
    .map((movie) => {
      const upcoming = movie.performances.filter(
        (p) => p.time >= now && !p.status?.soldOut,
      );
      const finalTime = upcoming.reduce((max, p) => Math.max(max, p.time), 0);
      return { movie, performanceCount: upcoming.length, finalTime };
    })
    .filter((s) => s.performanceCount > 0 && s.finalTime <= deadline)
    .sort((a, b) => a.finalTime - b.finalTime)
    .slice(0, limit)
    .map(({ movie, performanceCount, finalTime }) => ({
      movie,
      performanceCount,
      subtitle: formatLastShowing(finalTime),
      // On the poster itself: the subtitle only shows on hover on desktop,
      // and the date is the point of the row.
      badge: {
        label: `Ends ${formatDayAndDate(finalTime)}`,
        color: "yellow" as const,
      },
    }));
}

function isMarathon(movie: Movie): boolean {
  return (
    (movie.includedMovies?.length ?? 0) > 1 ||
    getPrimaryCategory(movie) === Category.MultipleMovies
  );
}

/**
 * The link behind the Marathons row's "See all": the Multiple Films and Short
 * Films categories in the catalogue's default week.
 *
 * A superset of the row, knowingly. The row is multi-film events, which is all
 * of Multiple Films plus the shorts programmes — but Short Films also holds
 * single shorts (15 of 32 in a live week), and no filter tells a programme of
 * shorts from one short. Accepted over a filter of its own: the data can't
 * reliably tell them apart either ("Short Stories, Big Voices" carries no list
 * of its films), and a short on a marathon page is a small surprise.
 */
export function getMarathonsUrl(): string {
  return `/catalogue?categories=${[Category.MultipleMovies, Category.Shorts].join(",")}`;
}

/**
 * The link behind More Than a Screening's "See all": every screening with an
 * occasion, in the catalogue's default week.
 *
 * A superset of the row, knowingly, as the Marathons link is. The row is the
 * occasions judged rare across the city (`findOccasions`): house style at a
 * venue drops out, and each film appears once at its best night. The filter
 * is the fact of an occasion, so the grid adds every introduced screening at a
 * venue that introduces most of them. That is the honest answer to "what else
 * is more than a screening?" - the rarity is the row's editorial cut.
 */
export function getOccasionsUrl(): string {
  return `/catalogue?occasions=${OCCASION_ORDER.join(",")}`;
}

/**
 * Multi-film events (double bills, marathons, all-nighters) with upcoming
 * performances. Sorted by how widely they're showing. Subtitle is the number of
 * films when known.
 */
export function getMarathonMovies(
  movies: MoviesRecord,
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = DEFAULT_LIMIT,
  excludeIds: Set<string> = new Set(),
): ScoredMovie[] {
  return Object.values(movies)
    .filter((movie) => isMarathon(movie) && !excludeIds.has(movie.id))
    .map((movie) => {
      const upcoming = upcomingPerformances(movie, window);
      const venueIds = new Set<string>();
      for (const performance of upcoming) {
        const venueId = movie.showings[performance.showingId]?.venueId;
        if (venueId) venueIds.add(venueId);
      }
      return {
        movie,
        performanceCount: upcoming.length,
        venueCount: venueIds.size,
        filmCount: movie.includedMovies?.length ?? 0,
      };
    })
    .filter((s) => s.performanceCount > 0)
    .sort(
      (a, b) =>
        b.venueCount * VENUE_WEIGHT +
        b.performanceCount -
        (a.venueCount * VENUE_WEIGHT + a.performanceCount),
    )
    .slice(0, limit)
    .map(({ movie, performanceCount, filmCount }) => ({
      movie,
      performanceCount,
      subtitle: filmCount > 1 ? `${filmCount} films` : undefined,
    }));
}

/**
 * The source the Highly Rated row reads. Letterboxd, because it rates the most
 * of what's showing (307 of 448 films in a live week, against 191 on IMDb and
 * 198 on Rotten Tomatoes). The row's heading names no source, so this can
 * change without it.
 */
export const HIGHLY_RATED = getRatingGroup(FilterId.LetterboxdRating);

/**
 * Highly rated: films showing this week over HIGHLY_RATED's "highly rated"
 * line, with enough reviews for the score to count. Best-rated first; the
 * subtitle is the rating itself.
 *
 * The test is the films grid's rating filter (`meetsRating`), so the row's
 * "See all" shows exactly the films this row is a slice of. The row once also
 * left out "permanent fixtures" — films with more than 30 upcoming showings —
 * meant for museum IMAX attractions; it was catching wide re-releases like
 * Coraline and Casino Royale instead, and the filter has no such rule, so it
 * went.
 */
export function getHighlyRated(
  movies: MoviesRecord,
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = DEFAULT_LIMIT,
): ScoredMovie[] {
  return Object.values(movies)
    .filter(
      (movie) =>
        isDiscoverable(movie) &&
        meetsRating(HIGHLY_RATED, movie, HIGHLY_RATED.highlyRated),
    )
    .map((movie) => ({
      movie,
      rating: HIGHLY_RATED.read(movie)!,
      performanceCount: upcomingPerformances(movie, window).length,
    }))
    .filter((s) => s.performanceCount > 0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
    .map(({ movie, rating, performanceCount }) => ({
      movie,
      performanceCount,
      subtitle: `${HIGHLY_RATED.formatScore(rating)} on ${HIGHLY_RATED.source}`,
    }));
}

// A collection needs this many of its films showing to make the row. One
// instalment of a franchise playing is just a film; two or more is a run worth
// pointing at.
const COLLECTION_MIN_SHOWING = 2;
const COLLECTION_LIMIT = 12;
/**
 * The home page's "Sagas & Series" needs at least this many collections to be
 * shown at all: a row holding one collection reads as broken, not as a row.
 */
export const COLLECTION_ROW_MIN = 2;

/**
 * Collections with several of their films showing in the window — franchises
 * and series you could work through over a week.
 *
 * Membership comes from `movie.collectionId`, so this needs only the movies and
 * the collection registry carried in the meta blob: both are available on the
 * client, letting the row be recomputed after hydration like every other one.
 */
export function getCollectionRow(
  movies: MoviesRecord,
  collections: Record<string, CollectionSummary>,
  window: DiscoveryWindow = getDiscoveryWindow(),
  limit: number = COLLECTION_LIMIT,
): ScoredCollection[] {
  const showingFilms = new Map<string, Set<string>>();
  const performanceCounts = new Map<string, number>();

  for (const movie of Object.values(movies)) {
    const { collectionId } = movie;
    if (!collectionId || !collections[collectionId]) continue;
    if (!isDiscoverable(movie)) continue;

    const performanceCount = upcomingPerformances(movie, window).length;
    if (performanceCount === 0) continue;

    if (!showingFilms.has(collectionId)) {
      showingFilms.set(collectionId, new Set());
    }
    showingFilms.get(collectionId)!.add(movie.id);
    performanceCounts.set(
      collectionId,
      (performanceCounts.get(collectionId) ?? 0) + performanceCount,
    );
  }

  return [...showingFilms.entries()]
    .map(([collectionId, films]) => ({
      collection: collections[collectionId],
      showingCount: films.size,
      performanceCount: performanceCounts.get(collectionId) ?? 0,
    }))
    .filter(({ showingCount }) => showingCount >= COLLECTION_MIN_SHOWING)
    .sort(
      (a, b) =>
        b.showingCount - a.showingCount ||
        b.performanceCount - a.performanceCount ||
        a.collection.name.localeCompare(b.collection.name),
    )
    .slice(0, limit);
}

/**
 * Screenings that are more than a screening — a guest in the room, a live
 * score, a premiere — one per film, rarest first.
 *
 * The scoring lives in `@/lib/occasions`, because "is this rare?" is a
 * judgement about the whole dataset (how routine the signal is at that venue,
 * how often the film screens elsewhere) rather than about the row. All this
 * does is put the occasion where a reader will see it: the poster subtitle,
 * which is otherwise the film's year.
 *
 * Pass `venueIds` to keep only occasions at those venues. They are still scored
 * against the whole dataset — see `findBestOccasionPerMovie`.
 */
export function getOccasionMovies(
  movies: MoviesRecord,
  window: DiscoveryWindow,
  limit: number = OCCASIONS_LIMIT,
  venueIds?: ReadonlySet<string>,
): ScoredMovie[] {
  return findBestOccasionPerMovie(
    movies,
    { start: window.rangeStart, end: window.rangeEnd },
    { venueIds },
  )
    .slice(0, limit)
    .map(({ movie, performance, venueId, label, filmPerformanceCount }) => ({
      movie,
      performanceCount: filmPerformanceCount,
      subtitle: formatOccasion({ label, performance }),
      occasion: { label, time: performance.time, venueId },
    }));
}

/**
 * "Q&A with Mike Leigh · Mon 24 Aug". Non-breaking spaces inside the date:
 * these are long enough to wrap, and a date broken across two lines reads as
 * two facts. The separator is bound to the date as well, so it travels with it
 * rather than dangling at a line end.
 */
function formatOccasion({
  label,
  performance,
}: Pick<Occasion, "label" | "performance">): string {
  return `${label} ·\u00A0${formatDayAndDate(performance.time).replace(/ /g, "\u00A0")}`;
}

/**
 * Computes every discovery row in one pass. Run at build time for the SSR
 * fallback (window anchored to today's midnight, matching the rest of the site's
 * SSR) and again on the client with `anchorToNow` so the window starts at the
 * current moment — dropping showings that have already finished today, exactly
 * as the movie pages hide them.
 */
export function computeDiscoveryRows(
  movies: MoviesRecord,
  options: {
    now?: number;
    anchorToNow?: boolean;
    collections?: Record<string, CollectionSummary>;
  } = {},
): DiscoveryRows {
  const now = options.now ?? Date.now();
  const window = getDiscoveryWindow(
    7,
    options.anchorToNow ? now : getLondonMidnightTimestamp(),
  );
  return {
    popular: getPopularMovies(movies, window, POPULAR_LIMIT),
    highlyRated: getHighlyRated(movies, window, HIGHLY_RATED_LIMIT),
    newAdditions: getNewAdditions(
      movies,
      window,
      now,
      new Set(),
      NEW_ADDITIONS_LIMIT,
    ),
    lastChance: getLastChanceMovies(movies, now, LAST_CHANCE_LIMIT),
    // Uncapped — the full marathon/double-bill set is small and inherently special.
    marathons: getMarathonMovies(movies, window, Infinity),
    occasions: getOccasionMovies(
      movies,
      getDiscoveryWindow(OCCASIONS_WINDOW_DAYS, window.rangeStart),
    ),
    collections: atLeast(
      getCollectionRow(movies, options.collections ?? {}, window),
      COLLECTION_ROW_MIN,
    ),
  };
}

/** The list, or nothing when it is too short to stand as a row. */
function atLeast<T>(items: T[], min: number): T[] {
  return items.length >= min ? items : [];
}

/** The discovery rows scoped to the venues near a reader (the near-me page). */
export interface NearMeRows {
  highlyRated: ScoredMovie[];
  occasions: ScoredMovie[];
  justAdded: ScoredMovie[];
  marathons: ScoredMovie[];
  lastChance: ScoredMovie[];
}

/**
 * The home page's rows, answered for the venues near the reader rather than the
 * whole city. Most rows run over the dataset pruned to those venues, which is
 * what makes them local: a highly rated film counts only nearby showings, and "last
 * chance" becomes the last chance to catch a film *nearby*, which is the more
 * useful thing to know when the reader is choosing where to go.
 *
 * Occasions are the exception — they are scored against the full dataset and
 * then filtered, because whether a Q&A is rare is a question about London.
 *
 * "Showing Across London" has no local equivalent: it ranks breadth, and breadth
 * across a dozen venues says little. Collections are left out for the same
 * reason — a franchise run is a city-wide thing.
 *
 * Always anchored to `now`: this only runs on the client, once the reader's
 * position is known.
 */
export function computeNearMeRows(
  movies: MoviesRecord,
  venueIds: ReadonlySet<string>,
  now: number = Date.now(),
): NearMeRows {
  const window = getDiscoveryWindow(7, now);
  const nearby = pruneByShowings(movies, (showing) =>
    venueIds.has(showing.venueId),
  );
  return {
    highlyRated: getHighlyRated(nearby, window, HIGHLY_RATED_LIMIT),
    occasions: getOccasionMovies(
      movies,
      getDiscoveryWindow(OCCASIONS_WINDOW_DAYS, window.rangeStart),
      OCCASIONS_LIMIT,
      venueIds,
    ),
    justAdded: getNewAdditionsAtVenues(
      movies,
      venueIds,
      now,
      window,
      NEW_ADDITIONS_LIMIT,
    ),
    marathons: getMarathonMovies(nearby, window, Infinity),
    lastChance: getLastChanceMovies(nearby, now, LAST_CHANCE_LIMIT),
  };
}

// A watchlist is small and a film on it is worth planning around, so the row
// looks a fortnight ahead, as occasions do.
const WATCHLIST_WINDOW_DAYS = 14;
const WATCHLIST_LIMIT = 24;

/**
 * "From Your Watchlist": the reader's watchlist films with a bookable showing
 * in the next fortnight. Films showing at one of their favourite venues come
 * first, soonest there first, and then the rest, soonest anywhere first.
 *
 * Ordered by favourites, not filtered to them: a handful of venues against a
 * handful of films showing usually intersect in nothing, and a row of one
 * poster reads as broken. A reader with no favourites gets the watchlist by
 * date.
 *
 * Every category counts — the reader chose these films, so the default-grid
 * categories that keep one-off events out of the curated rows don't apply.
 *
 * Subtitles say why a film is where it is: the favourite venue and date for
 * the first group; for the rest, the Last Chance row's "Last showing" when its
 * run ends inside that window (the same definition), and otherwise when it is
 * next on. `venueNames` supplies the venue name; without it a favourite
 * showing falls back to the date.
 */
export function getWatchlistRow(
  movies: MoviesRecord,
  watchlistIds: Iterable<string>,
  favouriteVenueIds: ReadonlySet<string>,
  options: {
    now?: number;
    venueNames?: Record<string, { name: string }>;
    limit?: number;
  } = {},
): ScoredMovie[] {
  const now = options.now ?? Date.now();
  const rangeEnd = now + WATCHLIST_WINDOW_DAYS * MS_PER_DAY;
  const lastChanceDeadline = now + LAST_CHANCE_DAYS * MS_PER_DAY;

  const scored: (ScoredMovie & { atFavourite: boolean; sortTime: number })[] =
    [];
  for (const id of new Set(watchlistIds)) {
    const movie = movies[id];
    if (!movie) continue;
    const bookable = movie.performances
      .filter((p) => p.time >= now && p.time < rangeEnd && !p.status?.soldOut)
      .sort((a, b) => a.time - b.time);
    if (bookable.length === 0) continue;

    const atFavourite = bookable.find((p) => {
      const venueId = movie.showings[p.showingId]?.venueId;
      return venueId !== undefined && favouriteVenueIds.has(venueId);
    });

    let subtitle: string;
    if (atFavourite) {
      const venueId = movie.showings[atFavourite.showingId].venueId;
      const venueName = options.venueNames?.[venueId]?.name;
      const date = formatDayAndDate(atFavourite.time).replace(/ /g, " ");
      subtitle = venueName ? `${venueName} · ${date}` : date;
    } else {
      const final = getFinalShowing(movie, now);
      subtitle =
        final && final.time <= lastChanceDeadline
          ? formatLastShowing(final.time)
          : `Next screening ${formatDayAndDate(bookable[0].time)}`;
    }

    scored.push({
      movie,
      performanceCount: bookable.length,
      subtitle,
      atFavourite: atFavourite !== undefined,
      sortTime: (atFavourite ?? bookable[0]).time,
    });
  }

  return scored
    .sort(
      (a, b) =>
        Number(b.atFavourite) - Number(a.atFavourite) ||
        a.sortTime - b.sortTime,
    )
    .slice(0, options.limit ?? WATCHLIST_LIMIT)
    .map(({ movie, performanceCount, subtitle }) => ({
      movie,
      performanceCount,
      subtitle,
    }));
}

/** Films by a director the reader has seen this many of, or more. */
export const FAVOURITE_DIRECTOR_MIN_SEEN = 2;
/** Fewer than this and the row is left out: one or two posters read as broken. */
export const FAVOURITE_DIRECTORS_ROW_MIN = 3;
const FAVOURITE_DIRECTORS_LIMIT = 24;

/**
 * "From Directors You Love": films showing in the next fortnight by a director
 * the reader has seen `FAVOURITE_DIRECTOR_MIN_SEEN` or more films by. A
 * fortnight, as the watchlist row above it looks, since the two are planned
 * around together.
 *
 * Favourites (`getFavouriteDirectors`) come from the Seen list's film
 * details, not the dataset, because most films a reader has seen finished
 * their run long ago. A film counts for a director if they
 * directed it or a film it screens (`getMovieAndIncluded`), as the directors
 * filter reads it.
 *
 * Films already seen are left out, and so are those on the watchlist, which
 * the row above already shows. The categories are the curated rows' defaults,
 * since these are suggestions rather than films the reader chose. Ordered by
 * how many of the director's films the reader has seen, then soonest; each
 * subtitle names the director, the next showing and how many of theirs the
 * reader has seen.
 *
 * Returns the films and the directors they're by, or nothing below
 * `FAVOURITE_DIRECTORS_ROW_MIN` films.
 */
export function getFavouriteDirectorsRow(
  movies: MoviesRecord,
  favourites: ReadonlyMap<string, number>,
  excludeIds: ReadonlySet<string>,
  directorNames: Record<string, string>,
  options: { now?: number; limit?: number } = {},
): { movies: ScoredMovie[]; directorIds: string[] } {
  const now = options.now ?? Date.now();
  const rangeEnd = now + WATCHLIST_WINDOW_DAYS * MS_PER_DAY;
  const empty = { movies: [], directorIds: [] };
  if (favourites.size === 0) return empty;

  const scored: (ScoredMovie & {
    director: string;
    seen: number;
    sortTime: number;
  })[] = [];
  for (const movie of Object.values(movies)) {
    if (excludeIds.has(movie.id) || !isDiscoverable(movie)) continue;
    // The favourite the reader has seen most of, when a film has several.
    const director = getMovieAndIncluded(movie, "directors")
      .filter((id) => favourites.has(id) && directorNames[id])
      .sort((a, b) => favourites.get(b)! - favourites.get(a)!)[0];
    if (!director) continue;
    const next = movie.performances
      .filter((p) => p.time >= now && p.time < rangeEnd && !p.status?.soldOut)
      .reduce<MoviePerformance | undefined>(
        (soonest, p) => (!soonest || p.time < soonest.time ? p : soonest),
        undefined,
      );
    if (!next) continue;
    scored.push({
      movie,
      performanceCount: movie.performances.filter(
        (p) => p.time >= now && p.time < rangeEnd,
      ).length,
      // The date and count never split, so a long name pushes them whole
      // onto a line of their own: "Christopher Nolan · / Sun 22 Nov · 4 seen".
      subtitle: `${directorNames[director]} · ${[
        formatDayAndDate(next.time),
        `${favourites.get(director)} seen`,
      ]
        .join(" · ")
        .replace(/ /g, " ")}`,
      director,
      seen: favourites.get(director)!,
      sortTime: next.time,
    });
  }

  if (scored.length < FAVOURITE_DIRECTORS_ROW_MIN) return empty;
  const row = scored
    .sort((a, b) => b.seen - a.seen || a.sortTime - b.sortTime)
    .slice(0, options.limit ?? FAVOURITE_DIRECTORS_LIMIT);
  return {
    movies: row.map(({ movie, performanceCount, subtitle }) => ({
      movie,
      performanceCount,
      subtitle,
    })),
    directorIds: [...new Set(row.map(({ director }) => director))],
  };
}

/**
 * The directors the reader has seen `FAVOURITE_DIRECTOR_MIN_SEEN` or more
 * films by, with how many: `seenDirectors` holds each seen film's directors.
 */
export function getFavouriteDirectors(
  seenDirectors: Iterable<string[]>,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const directors of seenDirectors) {
    for (const id of new Set(directors)) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return new Map(
    [...counts].filter(([, n]) => n >= FAVOURITE_DIRECTOR_MIN_SEEN),
  );
}
