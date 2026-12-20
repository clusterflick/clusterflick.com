import type {
  CinemaData,
  Movie,
  MoviePerformance,
} from "@clusterflick/catalogue/types";
import { FilterId, type FilterState } from "@clusterflick/catalogue/filters";
import { filterManager } from "@clusterflick/catalogue/filters/manager";
import { FormatSource, OccasionType } from "@clusterflick/catalogue/types";
import {
  getPlaceVenues,
  getVenueIdsNear,
  type Station,
} from "@clusterflick/catalogue/places";
import stations from "@clusterflick/catalogue/data/london-stations.json";
import { getLetterboxdRating } from "@clusterflick/catalogue/utils/movie-ratings.mjs";
import { matchOccasions } from "@clusterflick/catalogue/occasions/rules";
import {
  addLondonDays,
  dateStringToLondonTimestamp,
  formatDayAndDate,
  timestampToLondonDateString,
} from "@clusterflick/catalogue/utils/format-date";
import {
  getMovieUrl,
  SHOW_ALL_HASH,
} from "@clusterflick/catalogue/utils/get-movie-url";
import { getVenueUrl } from "@clusterflick/catalogue/utils/get-venue-url";
import { getCredit } from "@/utils/get-featured-screenings";

/**
 * The example conversations on /assistant, built from the listings at build
 * time so every film, time and venue in them is true when the page is built.
 * The questions and the assistant's sentences are fixed; the answers are the
 * site's own filters run over the dataset, as the MCP server runs them.
 *
 * Nothing here is counted in prose ("three films"), because the page reads
 * the reader's clock: a showing that has started since the build drops out,
 * and a sentence counting it would then be wrong. A conversation left with
 * nothing to show is not shown (`getLiveAssistantDemo`).
 */

/** How many films one answer shows. */
const FILMS_PER_ANSWER = 3;
/** Showings kept per film, so one starting moves the card to the next. */
const SHOWINGS_PER_FILM = 3;

const EVENING_START_MINUTES = 18 * 60 + 30;
const DAY_END_MINUTES = 23 * 60 + 59;
const AFTER_WORK_MIN_LETTERBOXD = 3.8;
const WATCHLIST_MIN_LETTERBOXD = 4.0;
const AFTER_WORK_STATION = "kings-cross-st-pancras";

export type AssistantDemoShowing = {
  time: number;
  venueName: string;
  venueHref: string;
  /** The venue's own booking page, as the MCP server hands it over. */
  bookingUrl: string;
  /** What this showing is, where it differs by showing: "Q&A with …". */
  label?: string;
};

export type AssistantDemoFilm = {
  id: string;
  href: string;
  title: string;
  posterPath?: string;
  credit: string | null;
  /** Why it's in the answer, as the card's note. */
  label: string;
  /** Soonest first. */
  showings: AssistantDemoShowing[];
};

/** One argument of a tool call, as the MCP server's `search_screenings` takes it. */
export type AssistantDemoArgument = {
  name: string;
  value: string | number | boolean | string[];
};

export type AssistantDemoTurn = {
  /** What the reader asks. */
  ask: string;
  /** What the assistant asked Clusterflick. */
  call: { tool: string; args: AssistantDemoArgument[] };
  /** The assistant's lead-in to the films. */
  reply: string;
  films: AssistantDemoFilm[];
};

export type AssistantDemoScenario = {
  id: string;
  /** The scenario's chip: "After work". */
  label: string;
  turns: AssistantDemoTurn[];
};

type Match = { movie: Movie; performances: MoviePerformance[] };

function londonMidnight(time: number): number {
  return dateStringToLondonTimestamp(timestampToLondonDateString(time));
}

/** 0 for Sunday to 6 for Saturday, of the London date of `time`. */
function londonWeekday(time: number): number {
  const date = timestampToLondonDateString(time);
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

function weekdayName(time: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone: "Europe/London",
  }).format(time);
}

/**
 * The films a filter state finds, each with its matching performances still
 * to come, soonest first. Runs the site's own pipeline, so an answer means
 * what the same filters mean on the catalogue.
 */
function search(
  data: CinemaData,
  now: number,
  changes: Partial<FilterState>,
): Match[] {
  const state: FilterState = {
    ...filterManager.getDefaultState(),
    // Pruned by `now` below, rather than the module's own clock.
    [FilterId.HideFinished]: false,
    ...changes,
  };
  return Object.values(filterManager.apply(data.movies, state))
    .map((movie) => ({
      movie,
      performances: movie.performances
        .filter((performance) => performance.time >= now)
        .sort((a, b) => a.time - b.time),
    }))
    .filter(({ performances }) => performances.length > 0);
}

function soonestFirst(a: Match, b: Match): number {
  return a.performances[0].time - b.performances[0].time;
}

/** A card without a poster reads as broken in a row of them. */
function postersFirst(a: Match, b: Match): number {
  return (
    Number(Boolean(b.movie.posterPath)) - Number(Boolean(a.movie.posterPath))
  );
}

/**
 * The first few by `rank` with a poster where there are enough, then in the
 * order the answer gives them.
 */
function pick(
  matches: Match[],
  rank: (a: Match, b: Match) => number,
  order: (a: Match, b: Match) => number = rank,
): Match[] {
  return [...matches]
    .sort((a, b) => postersFirst(a, b) || rank(a, b))
    .slice(0, FILMS_PER_ANSWER)
    .sort(order);
}

function toShowing(
  data: CinemaData,
  movie: Movie,
  performance: MoviePerformance,
  label?: string,
): AssistantDemoShowing | null {
  const venue = data.venues[movie.showings[performance.showingId]?.venueId];
  if (!venue) return null;
  return {
    time: performance.time,
    venueName: venue.name,
    venueHref: getVenueUrl(venue),
    bookingUrl: performance.bookingUrl,
    ...(label ? { label } : {}),
  };
}

function toFilm(
  data: CinemaData,
  { movie, performances }: Match,
  label: string,
  showingLabel?: (performance: MoviePerformance) => string | undefined,
): AssistantDemoFilm {
  return {
    id: movie.id,
    href: `${getMovieUrl(movie)}${SHOW_ALL_HASH}`,
    title: movie.title,
    posterPath: movie.posterPath,
    credit: getCredit(movie, data),
    label,
    showings: performances
      .map((performance) =>
        toShowing(data, movie, performance, showingLabel?.(performance)),
      )
      .filter((showing): showing is AssistantDemoShowing => showing !== null)
      .slice(0, SHOWINGS_PER_FILM),
  };
}

function dateArgs(from: number, to: number): AssistantDemoArgument[] {
  return [
    { name: "from", value: timestampToLondonDateString(from) },
    { name: "to", value: timestampToLondonDateString(to) },
  ];
}

/**
 * Tomorrow evening near King's Cross, best rated first: a place, a time and
 * a taste in one sentence, which the filters can only take one at a time.
 */
function getAfterWork(
  data: CinemaData,
  now: number,
): AssistantDemoScenario | null {
  const station = (stations as Station[]).find(
    (candidate) => candidate.slug === AFTER_WORK_STATION,
  );
  if (!station) {
    throw new Error(`No station ${AFTER_WORK_STATION} for /assistant`);
  }
  const venueIds = getVenueIdsNear(
    { lat: station.lat, lon: station.lon },
    "auto",
    getPlaceVenues(data.venues, data.movies),
  );
  const day = addLondonDays(now, 1);
  const matches = search(data, now, {
    [FilterId.Venues]: venueIds,
    [FilterId.DateRange]: { start: day, end: day },
    [FilterId.TimeRange]: {
      start: EVENING_START_MINUTES,
      end: DAY_END_MINUTES,
    },
    [FilterId.LetterboxdRating]: AFTER_WORK_MIN_LETTERBOXD,
  });
  if (matches.length === 0) return null;

  const films = pick(
    matches,
    (a, b) =>
      (getLetterboxdRating(b.movie) ?? 0) -
        (getLetterboxdRating(a.movie) ?? 0) || soonestFirst(a, b),
  ).map((match) =>
    toFilm(
      data,
      match,
      `${getLetterboxdRating(match.movie)!.toFixed(1)} on Letterboxd`,
    ),
  );

  return {
    id: "after-work",
    label: "After work",
    turns: [
      {
        ask: `I finish work near King's Cross at 6 on ${weekdayName(day)}. Anything good on after?`,
        call: {
          tool: "search_screenings",
          args: [
            { name: "near", value: station.name },
            ...dateArgs(day, day),
            { name: "startingFrom", value: "18:30" },
            { name: "minLetterboxd", value: AFTER_WORK_MIN_LETTERBOXD },
          ],
        },
        reply: "The best rated near King's Cross that evening:",
        films,
      },
    ],
  };
}

/**
 * The week's 35mm, soonest first, then 70mm as a follow-up. 70mm is rare, so
 * the follow-up is as often the assistant saying there's none this week and
 * when the next is, which is the honest answer worth showing.
 */
function getOnFilm(
  data: CinemaData,
  now: number,
): AssistantDemoScenario | null {
  const today = londonMidnight(now);
  const weekEnd = addLondonDays(today, 6);
  const week = { start: today, end: weekEnd };

  const thirtyFive = search(data, now, {
    [FilterId.DateRange]: week,
    [FilterId.FormatSource]: [FormatSource.ThirtyFiveMm],
  });
  if (thirtyFive.length === 0) return null;

  const seventyFormats = [FormatSource.SeventyMm, FormatSource.ImaxSeventyMm];
  const seventyLabel = (performance: MoviePerformance) =>
    performance.format?.source === FormatSource.ImaxSeventyMm
      ? "IMAX 70mm"
      : "70mm";
  const seventyThisWeek = search(data, now, {
    [FilterId.DateRange]: week,
    [FilterId.FormatSource]: seventyFormats,
  });
  const seventyLater = search(data, now, {
    [FilterId.DateRange]: { start: today, end: null },
    [FilterId.FormatSource]: seventyFormats,
  }).sort(soonestFirst);

  let seventy: Pick<AssistantDemoTurn, "reply" | "films">;
  if (seventyThisWeek.length > 0) {
    seventy = {
      reply: "Rarer, but yes:",
      films: pick(seventyThisWeek, soonestFirst).map((match) =>
        toFilm(data, match, seventyLabel(match.performances[0]), seventyLabel),
      ),
    };
  } else if (seventyLater.length > 0) {
    const next = [...seventyLater].sort(soonestFirst)[0];
    seventy = {
      reply: `Nothing on 70mm this week. The next is on ${formatDayAndDate(next.performances[0].time)}:`,
      films: [
        toFilm(data, next, seventyLabel(next.performances[0]), seventyLabel),
      ],
    };
  } else {
    seventy = {
      reply:
        "Nothing on 70mm is listed anywhere in London at the moment. I'll only find one once a cinema lists it.",
      films: [],
    };
  }

  return {
    id: "on-film",
    label: "On film",
    turns: [
      {
        ask: "Where can I see something on 35mm this week?",
        call: {
          tool: "search_screenings",
          args: [{ name: "formats", value: ["35mm"] }],
        },
        reply: "Here are a few, soonest first:",
        films: pick(thirtyFive, soonestFirst).map((match) =>
          toFilm(data, match, "35mm"),
        ),
      },
      {
        ask: "And 70mm?",
        call: {
          tool: "search_screenings",
          args: [{ name: "formats", value: ["70mm", "IMAX 70mm"] }],
        },
        ...seventy,
      },
    ],
  };
}

const IN_PERSON = [
  OccasionType.QAndA,
  OccasionType.Intro,
  OccasionType.InConversation,
];

/**
 * The week's screenings with someone there in person, those naming who
 * first: the data no other listing carries, read from each venue's page.
 */
function getInPerson(
  data: CinemaData,
  now: number,
): AssistantDemoScenario | null {
  const today = londonMidnight(now);
  const matches = search(data, now, {
    [FilterId.DateRange]: { start: today, end: addLondonDays(today, 6) },
    [FilterId.Occasions]: IN_PERSON,
  });
  if (matches.length === 0) return null;

  const occasionLabel = (performance: MoviePerformance) =>
    matchOccasions(performance.occasions)[0]?.label;
  const isNamed = (match: Match) =>
    matchOccasions(match.performances[0].occasions)[0]?.named ?? false;

  const films = pick(
    matches,
    (a, b) => Number(isNamed(b)) - Number(isNamed(a)) || soonestFirst(a, b),
    soonestFirst,
  ).map((match) =>
    toFilm(
      data,
      match,
      occasionLabel(match.performances[0]) ?? "Q&A",
      occasionLabel,
    ),
  );

  return {
    id: "in-person",
    label: "In person",
    turns: [
      {
        ask: "Is anything on this week with a Q&A or an intro?",
        call: {
          tool: "search_screenings",
          args: [
            { name: "occasions", value: ["Q&A", "intro", "in conversation"] },
          ],
        },
        reply: "These have someone there in person:",
        films,
      },
    ],
  };
}

/**
 * Films on "my watchlist" this weekend. No reader is signed in at build
 * time, so the watchlist is an example, and the page says so: highly rated
 * films on this weekend, those with fewest showings left first, which is what
 * makes the question worth asking.
 */
function getWatchlist(
  data: CinemaData,
  now: number,
): AssistantDemoScenario | null {
  // By Sunday most of this weekend has gone, so the question is next
  // weekend's; from Monday "this weekend" is the coming one.
  const today = londonMidnight(now);
  const weekday = londonWeekday(today);
  const isSunday = weekday === 0;
  const saturday = addLondonDays(today, isSunday ? 6 : 6 - weekday);
  const sunday = addLondonDays(saturday, 1);
  const start = saturday;
  const weekend = isSunday ? "next weekend" : "this weekend";

  const upcoming = (movie: Movie) =>
    movie.performances.filter((performance) => performance.time >= now).length;
  const matches = search(data, now, {
    [FilterId.DateRange]: { start, end: sunday },
    [FilterId.LetterboxdRating]: WATCHLIST_MIN_LETTERBOXD,
  });
  if (matches.length === 0) return null;

  return {
    id: "watchlist",
    label: "My watchlist",
    turns: [
      {
        ask: `Which films on my watchlist are on ${weekend}?`,
        call: {
          tool: "search_screenings",
          args: [
            ...dateArgs(start, sunday),
            { name: "watchlistOnly", value: true },
          ],
        },
        reply: "These are, fewest showings left first:",
        films: pick(
          matches,
          (a, b) => upcoming(a.movie) - upcoming(b.movie) || soonestFirst(a, b),
        ).map((match) => toFilm(data, match, "On your watchlist")),
      },
    ],
  };
}

/** Every example conversation the listings can answer today, in order. */
export function getAssistantDemo(
  data: CinemaData,
  now: number,
): AssistantDemoScenario[] {
  return [
    getAfterWork(data, now),
    getOnFilm(data, now),
    getInPerson(data, now),
    getWatchlist(data, now),
  ].filter((scenario): scenario is AssistantDemoScenario => scenario !== null);
}

/**
 * The conversations as the reader's clock has them: showings that have
 * started are dropped, films left with none go, and a conversation is left
 * out once any answer that had films has none, since its words would then
 * promise films that aren't there.
 */
export function getLiveAssistantDemo(
  scenarios: AssistantDemoScenario[],
  now: number,
): AssistantDemoScenario[] {
  return scenarios.flatMap((scenario) => {
    const turns = scenario.turns.map((turn) => ({
      ...turn,
      films: turn.films
        .map((film) => ({
          ...film,
          showings: film.showings.filter((showing) => showing.time >= now),
        }))
        .filter((film) => film.showings.length > 0),
    }));
    const emptied = turns.some(
      (turn, index) =>
        turn.films.length === 0 && scenario.turns[index].films.length > 0,
    );
    return emptied ? [] : [{ ...scenario, turns }];
  });
}

/**
 * The posters of the films the conversations name, each once, for the page
 * to show around the conversation rather than in it: an assistant answers in
 * text and links.
 */
export function getAssistantDemoPosters(
  scenarios: AssistantDemoScenario[],
  limit: number,
): { id: string; title: string; posterPath: string }[] {
  const seen = new Set<string>();
  const posters: { id: string; title: string; posterPath: string }[] = [];
  for (const { turns } of scenarios) {
    for (const { films } of turns) {
      for (const { id, title, posterPath } of films) {
        if (!posterPath || seen.has(id)) continue;
        seen.add(id);
        posters.push({ id, title, posterPath });
      }
    }
  }
  return posters.slice(0, limit);
}
