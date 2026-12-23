import type { Collection, Movie, Person } from "@clusterflick/catalogue/types";
import { getContainingEvents } from "@clusterflick/catalogue/utils/get-containing-events";
import { getMovieAndIncluded } from "@clusterflick/catalogue/utils/get-movie-and-included";
import { getCollectionScreenings } from "@/utils/get-collection-movies";

/** Something showing, and when it is next on. */
export type DepartedSuggestion = { movie: Movie; nextTime: number };

export type DepartedSuggestions = {
  /** Multi-film events screening this film: it is on, just not by itself. */
  events: DepartedSuggestion[];
  /** Other films showing from the franchise or series it belongs to. */
  collection?: {
    name: string;
    slug: string;
    films: DepartedSuggestion[];
  };
  /** Films showing by any of its directors, and the directors they're by. */
  director?: {
    ids: Person["id"][];
    films: DepartedSuggestion[];
  };
};

/** The upcoming ones, soonest first. */
function toUpcoming(movies: Movie[], nowTs: number): DepartedSuggestion[] {
  const upcoming: DepartedSuggestion[] = [];
  for (const movie of movies) {
    let nextTime = Infinity;
    for (const { time } of movie.performances) {
      if (time >= nowTs && time < nextTime) nextTime = time;
    }
    if (nextTime !== Infinity) upcoming.push({ movie, nextTime });
  }
  return upcoming.sort((a, b) => a.nextTime - b.nextTime);
}

/**
 * What a departed film's page can offer instead of its own showings.
 *
 * `events` comes first and is different in kind: a film leaves the listings
 * when a venue relists it as part of a double bill, so without it the page says
 * a film isn't screening while tickets for it are on sale. The rest are other
 * films, and each appears once, under the closest connection.
 *
 * `nowTs` should be the data's generated-at timestamp, as for
 * `getCollectionScreenings`.
 */
export function getDepartedSuggestions(
  film: Pick<Movie, "id" | "directors">,
  movies: Record<string, Movie>,
  collections: Record<string, Collection>,
  nowTs: number,
): DepartedSuggestions {
  const events = toUpcoming(getContainingEvents(film.id, movies), nowTs);
  const offered = new Set([film.id, ...events.map(({ movie }) => movie.id)]);
  const suggestions: DepartedSuggestions = { events };

  // The departed bundle carries no collection ids, so the film is looked up
  // among the collections' own parts.
  const collection = Object.values(collections).find(({ parts }) =>
    parts.some((part) => part.id === film.id),
  );
  if (collection) {
    const { showing } = getCollectionScreenings(collection, movies, nowTs);
    // Several parts can lead to the same marathon.
    const listings = new Set(
      showing.flatMap((entry) => entry.movie ?? entry.event ?? []),
    );
    const films = toUpcoming(
      [...listings].filter(({ id }) => !offered.has(id)),
      nowTs,
    );
    if (films.length > 0) {
      suggestions.collection = {
        name: collection.name,
        slug: collection.slug,
        films,
      };
      for (const { movie } of films) offered.add(movie.id);
    }
  }

  const directors = film.directors ?? [];
  if (directors.length > 0) {
    // Read as the directors filter reads a film, so the row is what its "See
    // all" opens, less anything already offered above.
    const films = toUpcoming(
      Object.values(movies).filter(
        (movie) =>
          !offered.has(movie.id) &&
          getMovieAndIncluded(movie, "directors").some((id) =>
            directors.includes(id),
          ),
      ),
      nowTs,
    );
    if (films.length > 0) {
      const showing = new Set(
        films.flatMap(({ movie }) => getMovieAndIncluded(movie, "directors")),
      );
      suggestions.director = {
        ids: directors.filter((id) => showing.has(id)),
        films,
      };
    }
  }

  return suggestions;
}
