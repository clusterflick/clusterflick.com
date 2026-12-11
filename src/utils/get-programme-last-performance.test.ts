import { describe, expect, it } from "vitest";
import { FilterId } from "@clusterflick/catalogue/filters/types";
import type { MoviesRecord } from "@clusterflick/catalogue/filters/types";
import { Category, type Movie } from "@clusterflick/catalogue/types";
import {
  getProgrammeLastPerformance,
  getShowingRegistryMovies,
  type ShowingRegistry,
} from "./get-programme-last-performance";

const DAY = 24 * 60 * 60 * 1000;
const JUNE = Date.UTC(2026, 5, 21, 19);

const registry = (showings: ShowingRegistry["showings"]): ShowingRegistry => ({
  metadata: { release: "20261210.185433" },
  showings,
});

const japaneseFilmClub = [
  { [FilterId.ShowingTitleSearch]: "Japanese Film Club" },
  { [FilterId.PerformanceNotesSearch]: "Japanese Film Club" },
];

const listed = (overrides: Partial<Movie> = {}): MoviesRecord => ({
  "123": {
    id: "123",
    title: "Tampopo",
    normalizedTitle: "tampopo",
    genres: [],
    showings: {
      "rio.org-1": {
        id: "rio.org-1",
        title: "Japanese Film Club: Tampopo",
        category: Category.Movie,
        url: "https://rio.org/tampopo",
        venueId: "rio.org",
      },
    },
    performances: [
      { showingId: "rio.org-1", time: JUNE + 200 * DAY, bookingUrl: "" },
    ],
    ...overrides,
  },
});

describe("getProgrammeLastPerformance", () => {
  it("finds a club's screening by showing title in the registry", () => {
    const registryMovies = getShowingRegistryMovies(
      registry({
        "rio.org-1": {
          venueId: "rio.org",
          title: "Japanese Film Club: Tampopo",
          category: Category.Movie,
          lastSeen: "20260620.061345",
          performances: [{ time: JUNE }],
        },
      }),
    );

    expect(
      getProgrammeLastPerformance(japaneseFilmClub, {}, registryMovies),
    ).toBe(JUNE);
  });

  // A club's own source names it only in the notes of the screenings it runs,
  // so the note has to be dated by its own performance and not the showing's.
  it("dates a note-matched screening by the performance that carried the note", () => {
    const registryMovies = getShowingRegistryMovies(
      registry({
        "cinelumiere.org-1": {
          venueId: "cinelumiere.org",
          title: "Shall We Dance?",
          category: Category.Movie,
          url: "https://cinelumiere.org/shall-we-dance",
          lastSeen: "20260801.061345",
          performances: [
            { time: JUNE + 30 * DAY },
            { time: JUNE, notes: "Presented by Japanese Film Club" },
          ],
        },
      }),
    );

    expect(
      getProgrammeLastPerformance(japaneseFilmClub, {}, registryMovies),
    ).toBe(JUNE);
  });

  it("takes the later of the listings and the registry", () => {
    const registryMovies = getShowingRegistryMovies(
      registry({
        "rio.org-1": {
          venueId: "rio.org",
          title: "Japanese Film Club: Tampopo",
          category: Category.Movie,
          lastSeen: "20260620.061345",
          performances: [{ time: JUNE }],
        },
      }),
    );

    expect(
      getProgrammeLastPerformance(japaneseFilmClub, listed(), registryMovies),
    ).toBe(JUNE + 200 * DAY);
  });

  it("respects a matcher scoped to venues", () => {
    const registryMovies = getShowingRegistryMovies(
      registry({
        "a.com-1": {
          venueId: "a.com",
          title: "Fringe: Paris is Burning",
          category: Category.Movie,
          lastSeen: "20260620.061345",
          performances: [{ time: JUNE }],
        },
        "b.com-1": {
          venueId: "b.com",
          title: "Fringe: Pink Flamingos",
          category: Category.Movie,
          lastSeen: "20260720.061345",
          performances: [{ time: JUNE + 30 * DAY }],
        },
      }),
    );

    expect(
      getProgrammeLastPerformance(
        [
          {
            [FilterId.ShowingTitleSearch]: "Fringe",
            [FilterId.Venues]: ["a.com"],
          },
        ],
        {},
        registryMovies,
      ),
    ).toBe(JUNE);
  });

  it("is undefined for a programme nothing has ever matched", () => {
    expect(
      getProgrammeLastPerformance(
        japaneseFilmClub,
        listed({ showings: {}, performances: [] }),
        getShowingRegistryMovies(registry({})),
      ),
    ).toBeUndefined();
  });
});
