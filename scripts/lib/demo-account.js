/**
 * The decisions behind scripts/demo-account.js, kept free of Firestore and the
 * network so they can be tested.
 *
 * What it writes must match what the site writes when a reader adds a film or
 * a venue (`@/lib/user-lists`), repeated here as film-details-migration.js
 * does and held to it by a test, since a plain Node script can't load the
 * site's TypeScript.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- run by raw Node
const { CAST_LIMIT, isTmdbId } = require("./film-details-migration");

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** How far ahead a film's showings are counted: longer than a review. */
const WEEKS_AHEAD = 8;
/**
 * The certificates a film may have. ChatGPT's directory wants plugins to suit
 * people from 13, so nothing rated 18, and nothing with no certificate, which
 * could be anything.
 */
const CERTIFICATES = ["U", "PG", "12", "12A", "15"];
/**
 * TheMovieDB's id for Documentary. The longest runs in London are the
 * museums' IMAX documentaries, which would otherwise fill the watchlist.
 */
const DOCUMENTARY_ID = "99";
const WATCHLIST_SIZE = 6;
const SEEN_SIZE = 3;

/** My Venues: a repertory cinema, a local independent and a multiplex. */
const VENUE_IDS = [
  "princecharlescinema.com",
  "riocinema.org.uk",
  "myvue.com-islington",
];

const USAGE =
  "Usage: npm run demo-account -- [--new-password | --off] [--write]";

function parseArgs(argv) {
  const known = ["--new-password", "--off", "--write"];
  const unknown = argv.filter((arg) => !known.includes(arg));
  if (unknown.length > 0) {
    throw new Error(`Unknown option ${unknown.join(", ")}\n${USAGE}`);
  }
  const args = {
    newPassword: argv.includes("--new-password"),
    off: argv.includes("--off"),
    write: argv.includes("--write"),
  };
  if (args.newPassword && args.off) {
    throw new Error(`--new-password and --off can't go together\n${USAGE}`);
  }
  return args;
}

/**
 * The published films with their ids: each is keyed by its own, so
 * process-combined-data.js drops the copy inside it (`removeIdProperty`).
 */
function restoreIds(movies) {
  return Object.fromEntries(
    Object.entries(movies).map(([id, movie]) => [id, { id, ...movie }]),
  );
}

/**
 * The films to list, the longest-running first: those showing in the most of
 * the coming weeks, then with the most showings. A reviewer may look weeks
 * after this runs, and a watchlist with nothing on it showing would leave the
 * searches that use it empty. Only films showing this week, since that's what
 * a search looks at by default, and only single films TMDB has, which have the
 * details the stats read. Leaves out documentaries, and films a
 * teenager could not see (`CERTIFICATES`).
 */
function pickFilms(movies, now, count = WATCHLIST_SIZE + SEEN_SIZE) {
  const ranked = Object.values(movies).flatMap((movie) => {
    if (movie.isUnmatched || !isTmdbId(movie.id)) return [];
    if (movie.includedMovies?.length || !movie.posterPath) return [];
    if (!CERTIFICATES.includes(movie.classification)) return [];
    if (movie.genres?.includes(DOCUMENTARY_ID)) return [];
    const weeks = movie.performances
      .filter(
        ({ time, showingId }) =>
          time > now && movie.showings[showingId]?.category === "movie",
      )
      .map(({ time }) => Math.floor((time - now) / WEEK_MS))
      .filter((week) => week < WEEKS_AHEAD);
    if (!weeks.includes(0)) return [];
    return [{ movie, weeks: new Set(weeks).size, showings: weeks.length }];
  });
  ranked.sort(
    (a, b) =>
      b.weeks - a.weeks ||
      b.showings - a.showings ||
      a.movie.id.localeCompare(b.movie.id),
  );
  if (ranked.length < count) {
    throw new Error(
      `Only ${ranked.length} films fit the demo account's lists; it needs ${count}`,
    );
  }
  return ranked.slice(0, count);
}

/** As `toUserListEntry`. */
function toEntry(movie, now) {
  return {
    title: movie.title,
    ...(movie.year && { year: movie.year }),
    ...(movie.posterPath && { posterPath: movie.posterPath }),
    addedAt: now,
  };
}

/** As `collectFilmDetails`. */
function toDetails(movies, people) {
  const details = { films: {}, people: {} };
  const named = (ids = []) =>
    ids.filter((id) => {
      const name = people[id]?.name;
      if (name) details.people[id] = name;
      return !!name;
    });
  for (const movie of movies) {
    const runtime = movie.duration
      ? Math.round(movie.duration / 60000)
      : undefined;
    details.films[movie.id] = {
      genres: movie.genres ?? [],
      directors: named(movie.directors),
      cast: named(movie.actors?.slice(0, CAST_LIMIT)),
      ...(runtime && { runtime }),
      language: movie.originalLanguage ?? "en",
    };
  }
  return details;
}

/**
 * The account's documents. The seen films are showing too, so leaving them out
 * of a search changes its answer; they come from the end of the ranking, so
 * the watchlist has the ones that run longest.
 */
function buildDocuments(picked, { people, venues }, now) {
  const movies = picked.map(({ movie }) => movie);
  const entries = (films) =>
    Object.fromEntries(films.map((movie) => [movie.id, toEntry(movie, now)]));
  const missing = VENUE_IDS.filter((id) => !venues[id]);
  if (missing.length > 0) {
    throw new Error(`Not in the listings: ${missing.join(", ")}`);
  }
  return {
    lists: {
      watchlist: entries(movies.slice(0, WATCHLIST_SIZE)),
      seen: entries(movies.slice(WATCHLIST_SIZE)),
      favouriteVenues: Object.fromEntries(
        VENUE_IDS.map((id) => [id, { name: venues[id].name, addedAt: now }]),
      ),
    },
    details: toDetails(movies, people),
  };
}

/**
 * The account's capabilities, the whole document. Never a public profile: it
 * isn't a reader. Off, its assistants stop too: disabling the account ends its
 * sign-ins, but a connected assistant holds a token of api-mcp's own, which
 * answers to this.
 */
function buildCapabilities(off, now) {
  return {
    publicProfile: { revokedAt: now },
    ...(off && { assistantAccess: { revokedAt: now } }),
  };
}

module.exports = {
  WATCHLIST_SIZE,
  SEEN_SIZE,
  VENUE_IDS,
  parseArgs,
  restoreIds,
  pickFilms,
  buildDocuments,
  buildCapabilities,
};
