import { readFileSync } from "fs";
import { join } from "path";
import type { Category, Movie } from "@clusterflick/catalogue/types";
import type {
  FilterState,
  MoviesRecord,
} from "@clusterflick/catalogue/filters/types";
import { matchAny } from "@clusterflick/catalogue/filters/manager";

/**
 * One showing as `clusterflick/scripts` records it in `showing-registry.json`
 * (`buildShowingRegistry` in its `scripts/registry`): the fields a club's or
 * festival's matchers read, and the latest performance under each note the
 * showing has carried.
 */
type RegisteredShowing = {
  venueId: string;
  title: string;
  category: Category;
  url?: string;
  lastSeen: string;
  performances: { time: number; notes?: string }[];
};

export type ShowingRegistry = {
  metadata: { release: string };
  showings: Record<string, RegisteredShowing>;
};

/**
 * The registry's showings as movies the filter pipeline can run over: one
 * movie per showing, holding only that showing.
 *
 * Grouping them into films is what combine does and what nothing here needs —
 * every matcher a club or festival uses (showing title, showing URL,
 * performance notes, venue, dates) reads the showing and its performances, not
 * the film. The venue's own title goes on the showing, which is where
 * `ShowingTitleSearch` reads it; the listings leave it off only when it says
 * the same as the film's.
 *
 * `bookingUrl` is left empty: these performances are only ever dated, never
 * offered to book.
 */
export function getShowingRegistryMovies(
  registry: ShowingRegistry,
): MoviesRecord {
  const movies: MoviesRecord = {};
  for (const [id, showing] of Object.entries(registry.showings)) {
    const movie: Movie = {
      id,
      title: showing.title,
      normalizedTitle: showing.title.toLowerCase(),
      isUnmatched: true,
      genres: [],
      showings: {
        [id]: {
          id,
          title: showing.title,
          category: showing.category,
          url: showing.url ?? "",
          venueId: showing.venueId,
        },
      },
      performances: showing.performances.map(({ time, notes }) => ({
        showingId: id,
        time,
        notes,
        bookingUrl: "",
      })),
    };
    movies[id] = movie;
  }
  return movies;
}

let cached: MoviesRecord | undefined;

/**
 * Load the showing registry that `fetch-diffed-data` downloads, as movies.
 *
 * A missing registry is not an error, as a missing venue registry is not: it is
 * what every build saw before the registry existed. Club and festival pages
 * then say nothing about when they last screened, as they did before.
 */
export function getShowingRegistryData(): MoviesRecord {
  if (cached) return cached;

  const registryPath = join(
    process.cwd(),
    "diffed-data",
    "showing-registry.json",
  );

  let registry: ShowingRegistry;
  try {
    registry = JSON.parse(readFileSync(registryPath, "utf-8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    console.warn(
      "No showing-registry.json found; film clubs and festivals will have no last-screening date.",
    );
    registry = { metadata: { release: "" }, showings: {} };
  }

  cached = getShowingRegistryMovies(registry);
  return cached;
}

const getLatest = (movies: MoviesRecord): number | undefined => {
  let latest: number | undefined;
  for (const movie of Object.values(movies)) {
    for (const { time } of movie.performances) {
      if (latest === undefined || time > latest) latest = time;
    }
  }
  return latest;
};

/**
 * The latest screening a club's or festival's matchers have ever found — the
 * programme twin of a venue's `lastPerformance`, with the same caveat: for a
 * programme with something on, it is its furthest-out listing rather than a
 * past date, so the hero only shows it once it has passed.
 *
 * Both sets are searched, unpruned. The listings are newer than the registry
 * (data-diffed only publishes when something changed), and may still hold a
 * screening from earlier today; the registry remembers the ones that have
 * gone. Each matcher reads a performance's notes against its own time, so a
 * note a showing carried once is dated by the last time it carried it.
 *
 * One approximation: the registry keeps only the latest time under each note,
 * so a matcher with a date range can miss a showing whose last performance
 * under a note fell outside the range though an earlier one fell inside it.
 */
export function getProgrammeLastPerformance(
  matchers: Partial<FilterState>[],
  movies: MoviesRecord,
  registryMovies: MoviesRecord = getShowingRegistryData(),
): number | undefined {
  const times = [
    getLatest(matchAny(matchers, movies)),
    getLatest(matchAny(matchers, registryMovies)),
  ].filter((time): time is number => time !== undefined);

  return times.length > 0 ? Math.max(...times) : undefined;
}
