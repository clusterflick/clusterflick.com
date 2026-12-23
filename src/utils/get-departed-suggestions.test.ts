import { describe, it, expect } from "vitest";
import type { Collection, Movie } from "@clusterflick/catalogue/types";
import { getDepartedSuggestions } from "./get-departed-suggestions";

const NOW = 1_000;

const film = (
  id: string,
  times: number[],
  overrides: Partial<Movie> = {},
): Movie => ({
  id,
  title: `Film ${id}`,
  normalizedTitle: `film ${id}`,
  showings: {},
  performances: times.map((time) => ({
    time,
    showingId: "s",
    bookingUrl: "https://example.com",
  })),
  ...overrides,
});

const byId = (...movies: Movie[]) =>
  Object.fromEntries(movies.map((movie) => [movie.id, movie]));

const ids = (items: { movie: Movie }[] = []) =>
  items.map(({ movie }) => movie.id);

const departed = { id: "gone", directors: ["d1", "d2"] };
const includesDeparted = {
  includedMovies: [{ id: "gone", title: "Gone", directors: ["d1"] }],
};
const series: Record<string, Collection> = {
  c: {
    id: "c",
    name: "Series",
    slug: "series",
    parts: ["gone", "p1", "p2"].map((id) => ({
      id,
      title: id,
      releaseDate: "2000-01-01",
    })),
  },
};

describe("getDepartedSuggestions", () => {
  it("finds upcoming events screening the film, soonest first", () => {
    const { events, director } = getDepartedSuggestions(
      departed,
      byId(
        film("later", [3_000], includesDeparted),
        film("sooner", [500, 2_000], includesDeparted),
        film("finished", [500], includesDeparted),
        film("other", [2_000]),
      ),
      {},
      NOW,
    );
    expect(events.map(({ movie, nextTime }) => [movie.id, nextTime])).toEqual([
      ["sooner", 2_000],
      ["later", 3_000],
    ]);
    // The event is by the film's director too, but only through the film.
    expect(director).toBeUndefined();
  });

  it("offers films by its directors, inside events included", () => {
    const { director } = getDepartedSuggestions(
      departed,
      byId(
        film("own", [3_000], { directors: ["d2"] }),
        film("event", [2_000], {
          includedMovies: [{ id: "x", title: "X", directors: ["d2"] }],
        }),
        film("finished", [500], { directors: ["d1"] }),
        film("other", [2_000], { directors: ["d3"] }),
      ),
      {},
      NOW,
    );
    expect(ids(director?.films)).toEqual(["event", "own"]);
    // Only the director with something on.
    expect(director?.ids).toEqual(["d2"]);
  });

  it("offers its collection's films, and doesn't repeat them by director", () => {
    const { collection, director } = getDepartedSuggestions(
      departed,
      byId(
        film("p1", [2_000], { collectionId: "c", directors: ["d1"] }),
        film("own", [2_000], { directors: ["d1"] }),
      ),
      series,
      NOW,
    );
    expect(collection).toMatchObject({ name: "Series", slug: "series" });
    expect(ids(collection?.films)).toEqual(["p1"]);
    expect(ids(director?.films)).toEqual(["own"]);
  });

  it("offers a marathon once however many of the collection it screens", () => {
    const { collection } = getDepartedSuggestions(
      departed,
      byId(
        film("marathon", [2_000], {
          includedMovies: ["p1", "p2"].map((id) => ({
            id,
            title: id,
            collectionId: "c",
          })),
        }),
      ),
      series,
      NOW,
    );
    expect(ids(collection?.films)).toEqual(["marathon"]);
  });

  it("offers nothing when nothing connected is on", () => {
    expect(
      getDepartedSuggestions(
        { id: "gone" },
        byId(film("other", [2_000], { directors: ["d1"] })),
        series,
        NOW,
      ),
    ).toEqual({ events: [] });
  });
});
