import { describe, expect, it } from "vitest";
import { isCapabilityGranted } from "@clusterflick/accounts/capability-ids.mjs";
import { toUserListEntry } from "@/lib/user-lists";
import { collectFilmDetails } from "@/lib/user-lists/film-details";
import {
  buildCapabilities,
  buildDocuments,
  parseArgs,
  pickFilms,
  restoreIds,
  SEEN_SIZE,
  VENUE_IDS,
  WATCHLIST_SIZE,
} from "./demo-account";

const NOW = 1_800_000_000_000;
const DAY = 24 * 60 * 60 * 1000;
const COUNT = WATCHLIST_SIZE + SEEN_SIZE;

/** A film showing on each of `days` from now. */
const film = (id, days, extra = {}) => ({
  id,
  title: `Film ${id}`,
  year: "2026",
  posterPath: `/${id}.jpg`,
  genres: ["18"],
  classification: "15",
  directors: ["1"],
  actors: ["2", "3", "4", "5", "6", "7"],
  duration: 90.4 * 60000,
  showings: { s: { id: "s", category: "movie", venueId: "v" } },
  performances: days.map((day) => ({
    showingId: "s",
    time: NOW + day * DAY,
    bookingUrl: "",
  })),
  ...extra,
});
/** Films as the site publishes them: keyed by id, with no copy inside. */
const published = (films) =>
  Object.fromEntries(films.map(({ id, ...film }) => [id, film]));
const byId = (films) => restoreIds(published(films));
/** Enough ordinary films to fill the lists, each on this week only. */
const filler = Array.from({ length: COUNT }, (_, i) => film(`${100 + i}`, [1]));

describe("parseArgs", () => {
  it("reads the options, writing only when told to", () => {
    expect(parseArgs([])).toEqual({
      newPassword: false,
      off: false,
      write: false,
    });
    expect(parseArgs(["--off", "--write"])).toMatchObject({
      off: true,
      write: true,
    });
  });

  it("refuses an option it doesn't know, or two that disagree", () => {
    expect(() => parseArgs(["--wriet"])).toThrow("Unknown option --wriet");
    expect(() => parseArgs(["--off", "--new-password"])).toThrow("together");
  });
});

describe("restoreIds", () => {
  it("gives each published film the id it's keyed by", () => {
    const films = published([film("1", [1])]);
    expect(films["1"]).not.toHaveProperty("id");
    expect(restoreIds(films)["1"]).toEqual(film("1", [1]));
  });
});

describe("pickFilms", () => {
  const ids = (films) => pickFilms(byId(films), NOW).map((p) => p.movie.id);

  it("puts the films on in the most weeks first, then the busiest", () => {
    const steady = film("1", [1, 8, 15, 22]);
    const busy = film("2", [1, 2, 3, 4, 5, 6]);
    expect(ids([...filler, busy, steady]).slice(0, 2)).toEqual(["1", "2"]);
  });

  it("leaves out what a search this week wouldn't find", () => {
    const later = film("1", [8, 15, 22]);
    const finished = film("2", [-1, 8]);
    expect(ids([...filler, later, finished])).toHaveLength(COUNT);
    expect(ids([...filler, later, finished])).not.toContain("1");
    expect(ids([...filler, later, finished])).not.toContain("2");
  });

  it("leaves out unmatched films, events and other categories", () => {
    const days = [1, 8, 15];
    const picked = ids([
      ...filler,
      film("a1b2c3d4", days, { isUnmatched: true }),
      film("2", days, { includedMovies: [{ id: "9" }] }),
      film("3", days, { showings: { s: { category: "music" } } }),
      film("4", days, { posterPath: undefined }),
    ]);
    expect(picked.sort()).toEqual(filler.map((f) => f.id).sort());
  });

  it("leaves out 18s, films with no certificate, and documentaries", () => {
    const days = [1, 8, 15];
    const picked = ids([
      ...filler,
      film("1", days, { classification: "18" }),
      film("2", days, { classification: undefined }),
      film("3", days, { classification: "Unknown" }),
      film("4", days, { genres: ["99", "36"] }),
    ]);
    expect(picked.sort()).toEqual(filler.map((f) => f.id).sort());
    expect(ids([...filler, film("5", days, { classification: "PG" })])[0]).toBe(
      "5",
    );
  });

  it("says so when there aren't enough", () => {
    expect(() => ids(filler.slice(1))).toThrow("Only 8 films");
  });
});

describe("buildDocuments", () => {
  const people = Object.fromEntries(
    ["1", "2", "3", "4", "5", "6"].map((id) => [id, { name: `P${id}` }]),
  );
  const venues = Object.fromEntries(
    VENUE_IDS.map((id) => [id, { id, name: `Venue ${id}` }]),
  );
  const picked = pickFilms(byId(filler), NOW);

  it("writes what the site would", () => {
    const { lists, details } = buildDocuments(picked, { people, venues }, NOW);
    expect(Object.keys(lists).sort()).toEqual([
      "favouriteVenues",
      "seen",
      "watchlist",
    ]);
    expect(Object.keys(lists.watchlist)).toHaveLength(WATCHLIST_SIZE);
    expect(Object.keys(lists.seen)).toHaveLength(SEEN_SIZE);
    for (const { movie } of picked) {
      expect({ ...lists.watchlist, ...lists.seen }[movie.id]).toEqual({
        ...toUserListEntry(movie),
        addedAt: NOW,
      });
    }
    expect(details).toEqual(
      collectFilmDetails(
        picked.map(({ movie }) => movie),
        people,
      ),
    );
    expect(lists.favouriteVenues[VENUE_IDS[0]]).toEqual({
      name: `Venue ${VENUE_IDS[0]}`,
      addedAt: NOW,
    });
  });

  it("stops if a venue has left the listings", () => {
    expect(() => buildDocuments(picked, { people, venues: {} }, NOW)).toThrow(
      VENUE_IDS[0],
    );
  });
});

describe("buildCapabilities", () => {
  it("never allows a public profile, and an assistant only while it's on", () => {
    const on = buildCapabilities(false, NOW);
    const off = buildCapabilities(true, NOW);
    expect(isCapabilityGranted(on, "publicProfile")).toBe(false);
    expect(isCapabilityGranted(on, "assistantAccess")).toBe(true);
    expect(isCapabilityGranted(off, "publicProfile")).toBe(false);
    expect(isCapabilityGranted(off, "assistantAccess")).toBe(false);
  });
});
