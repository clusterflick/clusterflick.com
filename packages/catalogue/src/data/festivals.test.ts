import { describe, it, expect } from "vitest";
import { FESTIVALS } from "./festivals";
import { FilterId } from "../filters/types";
import { matchesSearchQuery, normalizeForSearch } from "../filters/normalize";

const GARDEN_NOTES: [note: string, festivalId: string][] = [
  [
    "Part of Doc'n Roll Film Festival 2026\nThe screening will be followed by a Q&A.",
    "docn-roll-film-festival",
  ],
  [
    "Part of Kino London Short Film Festival 2026\nThe screening will be followed by a discussion.",
    "kino-london-short-film-festival",
  ],
  [
    "Part of Fringe! Queer Film Festival 2026\nThe screening will be followed by a Q&A.",
    "fringe-queer-film-arts-fest",
  ],
  ["Part of Tibet Film Festival London 2026", "tibet-film-festival"],
  ["Part of London Latino Film Festival", "london-latino-film-festival"],
  [
    "Part of London Palestine Film Festival 2026",
    "london-palestine-film-festival",
  ],
  [
    "Part of London International Animation Festival 2026\nThe screening will be introduced.",
    "london-international-animation-festival",
  ],
  ["Part of London Film Week 2026", "london-film-week"],
];

// Notes from venues other than the Garden, worded as each venue words them
const OTHER_NOTES: [note: string, festivalId: string][] = [
  // BFI Southbank and the ICA
  ["Part of London Korean Film Festival 2026", "london-korean-film-festival"],
  ["Part of Film Africa 2026", "film-africa"],
  // Ciné Lumière's season tags
  [
    "UK premiere\nPart of London Korean Film Festival",
    "london-korean-film-festival",
  ],
  ["+ Q&A\nPart of Film Africa 2026", "film-africa"],
  ["Part of French Film Festival London", "french-film-festival-london"],
  ["Part of French Film Festival UK", "french-film-festival-uk"],
  [
    "Part of 200 Years of Photography\nPart of Fashion in Film Festival",
    "fashion-in-film-festival",
  ],
  ["Part of Native Spirit Festival", "native-spirit-festival"],
  ["Part of Armenian Film Festival 2026", "armenian-film-festival"],
  // OutSavvy's organiser note
  ["Presented by The Marginal Film Festival", "marginal-film-festival"],
];

const matchesNote = (festivalId: string, note: string): boolean => {
  const festival = FESTIVALS.find(({ id }) => id === festivalId);
  if (!festival) throw new Error(`No festival registered as "${festivalId}"`);

  return festival.matchers.some((matcher) => {
    const query = matcher[FilterId.PerformanceNotesSearch];
    if (typeof query !== "string") return false;
    return matchesSearchQuery(note, normalizeForSearch(query));
  });
};

describe("festival performance-note matchers", () => {
  it.each([...GARDEN_NOTES, ...OTHER_NOTES])(
    "%s is claimed by %s",
    (note, festivalId) => {
      expect(matchesNote(festivalId, note)).toBe(true);
    },
  );

  it("does not let one festival claim another's note", () => {
    for (const [note, festivalId] of [...GARDEN_NOTES, ...OTHER_NOTES]) {
      const claimants = FESTIVALS.filter(({ id }) => matchesNote(id, note)).map(
        ({ id }) => id,
      );
      expect(claimants).toEqual([festivalId]);
    }
  });
});

describe("Phoenix Rising International Film Festival title matchers", () => {
  const festival = FESTIVALS.find(
    ({ id }) => id === "phoenix-rising-international-film-festival",
  )!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it("claims the festival by its full name", () => {
    expect(claims("Phoenix Rising International Film Festival")).toBe(true);
  });

  it("claims the festival by its abbreviation", () => {
    expect(claims("PRIFF 2026: Shorts Programme 1")).toBe(true);
  });

  it("does not claim a film titled Phoenix Rising", () => {
    expect(claims("Phoenix Rising")).toBe(false);
  });
});

describe("Turn Up Film Festival title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "turn-up-film-festival")!;

  // Each matcher's title query, checked only where its venue scope allows
  const claims = (title: string, venueId: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      const venues = matcher[FilterId.Venues];
      if (venues && !venues.includes(venueId)) return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "Turn Up Film Festival - Short Film Competition Part 1 + Q&A",
    "Turn Up Film Festival -Short Film Competition Part 4 + Q&A",
    "Line producing with Ioanna Karavela - Masterclass - TUFF 2027 (Room UG05)",
  ])("claims %s at Regent Street Cinema", (title) => {
    expect(claims(title, "regentstreetcinema.com")).toBe(true);
  });

  it.each([
    "Carl Sagan: We Are Made of Star Stuff",
    "Funky Stuff",
    "The Right Stuff",
  ])("does not claim %s", (title) => {
    expect(claims(title, "regentstreetcinema.com")).toBe(false);
  });
});

describe("London International Animation Festival title matchers", () => {
  const festival = FESTIVALS.find(
    ({ id }) => id === "london-international-animation-festival",
  )!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "LIAF 2026: International Competition Programme 1- Abstract Showcase",
    "LIAF 2026: Jinsei- Animated Feature Film UK Premiere",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });

  it("does not claim a title running the letters together", () => {
    expect(claims("Bali Africa")).toBe(false);
  });
});

describe("Women and the World International Film Festival title matchers", () => {
  const festival = FESTIVALS.find(
    ({ id }) => id === "women-and-the-world-film-festival",
  )!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    'WWIFF: Special screening "DOVZHENKO. THE FIRST LOOK"',
    "DocHouse: Women and the World Festival: Traces",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });
});

describe("QUEERHUB Film Festival title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "queerhub")!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "QUEERHUB Film Festival: Friday",
    "QUEERHUB Film Festival: Saturday",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });
});

describe("SIFFA title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "siffa")!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "SIFFA 2026 Opening Gala: Nicholas and Alexandra",
    "SIFFA 2026: Gipsy Kings + Q&A | In Competition",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });
});

describe("Unrestricted View Horror Film Festival title matchers", () => {
  const festival = FESTIVALS.find(
    ({ id }) => id === "unrestricted-view-horror-film-festival",
  )!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "Unrestricted View Horror Film Festival 2026: Opening Night",
    "UNRESTRICTED VIEW HORROR FILM FESTIVAL 2026 X BIFA: SAINT MAUD",
    "UVHFF x About Bloody Time",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });

  it("does not claim the spring Unrestricted View Film Festival", () => {
    expect(claims("Unrestricted View Film Festival 2027: Opening Night")).toBe(
      false,
    );
  });
});

describe("French film festival title matchers", () => {
  const claimants = (title: string): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const query = matcher[FilterId.ShowingTitleSearch];
        if (typeof query !== "string") return false;
        return matchesSearchQuery(title, normalizeForSearch(query));
      }),
    ).map(({ id }) => id);

  it("files the Gate's French Film Fest UK screening under the UK festival only", () => {
    expect(claimants("French Film Fest UK: The Money Maker + Q&A")).toEqual([
      "french-film-festival-uk",
    ]);
  });

  it("files a French Film Festival London title under the London festival only", () => {
    expect(claimants("French Film Festival London: Opening Night")).toEqual([
      "french-film-festival-london",
    ]);
  });
});

describe("Romanian Film Festival title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "romanian-film-festival")!;

  // Each matcher's title query, checked only where its venue scope allows
  const claims = (title: string, venueId: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      const venues = matcher[FilterId.Venues];
      if (venues && !venues.includes(venueId)) return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    ["RFF 2026: 3 Days in September", "curzon.com-mayfair"],
    ["RFF 2026: 12:08 East of Bucharest", "curzon.com-soho"],
    ["Romanian Film Festival: Opening Night", "riocinema.org.uk"],
    ["Romanian Film Fest UK: Shorts", "riocinema.org.uk"],
  ])("claims %s at %s", (title, venueId) => {
    expect(claims(title, venueId)).toBe(true);
  });

  it("does not claim another RFF elsewhere", () => {
    expect(claims("RFF 2026: Girlfriends", "riocinema.org.uk")).toBe(false);
  });

  it("does not claim an RFF title without an edition year", () => {
    expect(claims("RFF: GIRLFRIENDS + CLAUDIA WEILL", "curzon.com-soho")).toBe(
      false,
    );
  });
});

describe("Native Spirit Festival title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "native-spirit-festival")!;

  const claims = (title: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "Native Spirit Festival 20th Edition: World Indigenous-led Cinema",
    "Native Spirit Film Festival: Opening Night",
  ])("claims %s", (title) => {
    expect(claims(title)).toBe(true);
  });

  it("does not claim a film merely titled Native Spirit", () => {
    expect(claims("Native Spirit")).toBe(false);
  });
});

describe("SET Film Festival title matchers", () => {
  const festival = FESTIVALS.find(({ id }) => id === "set-film-festival")!;

  // Each matcher's title query, checked only where its venue scope allows
  const claims = (title: string, venueId: string): boolean =>
    festival.matchers.some((matcher) => {
      const query = matcher[FilterId.ShowingTitleSearch];
      if (typeof query !== "string") return false;
      const venues = matcher[FilterId.Venues];
      if (venues && !venues.includes(venueId)) return false;
      return matchesSearchQuery(title, normalizeForSearch(query));
    });

  it.each([
    "SET Film Festival 2026 – Night #3: A Conjuring, A Summoning",
    "SET Film Festival 2026 – Night #5: The Zerda, or the Songs of Forgetting",
    "SET Film Festival 2026 – Night #4: Body Mapping [Online]",
    "SET Film Festival 2026 - Peckham, London",
  ])("claims %s at SET Social", (title) => {
    expect(claims(title, "setspace.uk")).toBe(true);
  });

  it("does not claim a Sunset Film Festival at another venue", () => {
    expect(claims("Sunset Film Festival", "riocinema.org.uk")).toBe(false);
  });
});

describe("London Independent Short Film Festival title matchers", () => {
  const claimedBy = (title: string): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const query = matcher[FilterId.ShowingTitleSearch];
        if (typeof query !== "string") return false;
        return matchesSearchQuery(title, normalizeForSearch(query));
      }),
    ).map(({ id }) => id);

  it.each([
    "London Independent Short Film Festival Screenings 1",
    "London Independent Short Film Festival Screenings 2",
  ])("claims %s and nothing else claims it", (title) => {
    expect(claimedBy(title)).toEqual([
      "london-independent-short-film-festival",
    ]);
  });

  it("does not claim a London Independent Film Festival screening", () => {
    expect(
      claimedBy("London Independent Film Festival Opening Night"),
    ).not.toContain("london-independent-short-film-festival");
  });
});

describe("Super Shorts Film Festival matchers", () => {
  const claimedBy = (title: string, notes = ""): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const titleQuery = matcher[FilterId.ShowingTitleSearch];
        if (typeof titleQuery === "string") {
          return matchesSearchQuery(title, normalizeForSearch(titleQuery));
        }
        const notesQuery = matcher[FilterId.PerformanceNotesSearch];
        if (typeof notesQuery === "string") {
          return matchesSearchQuery(notes, normalizeForSearch(notesQuery));
        }
        return false;
      }),
    ).map(({ id }) => id);

  it.each([
    "Super Shorts London - Session 1",
    "Super Shorts London - Session 2",
    "Super Shorts London - Session 3",
  ])("claims %s by its sourced note", (title) => {
    expect(claimedBy(title, "Part of Super Shorts Film Festival")).toEqual([
      "super-shorts-film-festival",
    ]);
  });

  it("claims a London session listed without the note", () => {
    expect(claimedBy("Super Shorts London - Session 1")).toEqual([
      "super-shorts-film-festival",
    ]);
  });

  it.each(["SUPERSHORTS by Earthrise", "Super Shorts Hackney: Winter Shorts"])(
    "does not claim %s",
    (title) => {
      expect(claimedBy(title)).not.toContain("super-shorts-film-festival");
    },
  );
});

describe("London Short Film Festival matchers", () => {
  const claimedBy = (title: string, venueId: string, notes = ""): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const venues = matcher[FilterId.Venues];
        if (venues && !venues.includes(venueId)) return false;
        const titleQuery = matcher[FilterId.ShowingTitleSearch];
        if (typeof titleQuery === "string") {
          return matchesSearchQuery(title, normalizeForSearch(titleQuery));
        }
        const notesQuery = matcher[FilterId.PerformanceNotesSearch];
        if (typeof notesQuery === "string") {
          return matchesSearchQuery(notes, normalizeForSearch(notesQuery));
        }
        return false;
      }),
    ).map(({ id }) => id);

  it.each([
    ["LSFF 2027: Opening Night: Dialects of the Body", "curzon.com-soho"],
    ["LSFF 2027: Awards", "curzon.com-soho"],
    ["London Short Film Festival: Funny Sh**", "thelexicinema.co.uk"],
    [
      "London Short Film Festival: It\u2019s All Make Believe",
      "thelexicinema.co.uk",
    ],
  ])("claims %s at %s and nothing else claims it", (title, venueId) => {
    expect(claimedBy(title, venueId)).toEqual(["london-short-film-festival"]);
  });

  it("claims a screening by its note", () => {
    expect(
      claimedBy(
        "Vision On: New UK Animation",
        "thegardencinema.co.uk",
        "Part of London Short Film Festival 2027",
      ),
    ).toEqual(["london-short-film-festival"]);
  });

  it("claims a screening presented by the festival", () => {
    expect(
      claimedBy(
        "White Knights",
        "cinemamuseum.org.uk",
        "Presented by London Short Film Festival",
      ),
    ).toEqual(["london-short-film-festival"]);
  });

  it("leaves a screening presented by Kino to Kino", () => {
    expect(
      claimedBy(
        "Shorts Programme 1",
        "cinemamuseum.org.uk",
        "Presented by Kino London Short Film Festival",
      ),
    ).not.toContain("london-short-film-festival");
  });

  it("leaves a Kino title at the Garden to Kino", () => {
    expect(
      claimedBy(
        "Kino London Short Film Festival: Opening Night",
        "thegardencinema.co.uk",
      ),
    ).toEqual(["kino-london-short-film-festival"]);
  });

  it("leaves Kino's note to Kino", () => {
    expect(
      claimedBy(
        "Shorts Programme 1",
        "thegardencinema.co.uk",
        "Part of Kino London Short Film Festival 2026",
      ),
    ).toEqual(["kino-london-short-film-festival"]);
  });

  it.each([
    "London Seasonal Short Film Festival | 2027",
    "London Independent Short Film Festival Screenings 1",
  ])("does not claim %s", (title) => {
    expect(claimedBy(title, "thelexicinema.co.uk")).not.toContain(
      "london-short-film-festival",
    );
  });
});

describe("Irish Film Festival London matchers", () => {
  const claimedBy = (
    title: string,
    notes = "",
    venueId = "thegardencinema.co.uk",
  ): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const venues = matcher[FilterId.Venues];
        if (venues && !venues.includes(venueId)) return false;
        const titleQuery = matcher[FilterId.ShowingTitleSearch];
        if (typeof titleQuery === "string") {
          return matchesSearchQuery(title, normalizeForSearch(titleQuery));
        }
        const notesQuery = matcher[FilterId.PerformanceNotesSearch];
        if (typeof notesQuery === "string") {
          return matchesSearchQuery(notes, normalizeForSearch(notesQuery));
        }
        return false;
      }),
    ).map(({ id }) => id);

  it.each([
    "Irish Film Festival London 2027: Family Shorts",
    "Irish Film Festival London 2027: St. Brigid’s Shorts",
  ])("claims %s and nothing else claims it", (title) => {
    expect(claimedBy(title)).toEqual(["irish-film-festival-london"]);
  });

  it("claims a screening by its note", () => {
    expect(
      claimedBy("Skintown", "Part of Irish Film Festival London 2027"),
    ).toEqual(["irish-film-festival-london"]);
  });

  it.each([
    "IFFL: Into the West",
    "IFFL: Act 3 + Q&A",
    "IFFL: Here We Remain + Q&A",
    "IFFL: You'll Never Believe Who's Dead",
  ])("claims the Kiln's %s and nothing else claims it", (title) => {
    expect(claimedBy(title, "", "kilntheatre.com")).toEqual([
      "irish-film-festival-london",
    ]);
  });

  it.each([
    "Irish Film Festival 2027: New Irish Shorts - Programme 1",
    "Irish Film Festival 2027: New Irish Shorts - Programme 2",
  ])("claims the ICA's %s and nothing else claims it", (title) => {
    expect(claimedBy(title, "", "ica.art")).toEqual([
      "irish-film-festival-london",
    ]);
  });

  it("does not claim a title without London away from the ICA", () => {
    expect(
      claimedBy("Irish Film Festival 2027: New Irish Shorts"),
    ).not.toContain("irish-film-festival-london");
  });

  it("does not claim a title running Cliff L together elsewhere", () => {
    expect(claimedBy("Cliff Lee: A Life in Song")).not.toContain(
      "irish-film-festival-london",
    );
  });

  it("does not claim an Irish film outside the festival", () => {
    expect(claimedBy("Trojan Eddie Film Screening and Q&A")).not.toContain(
      "irish-film-festival-london",
    );
  });
});

describe("ANZ Film Festival matchers", () => {
  const claimedBy = (title: string): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const titleQuery = matcher[FilterId.ShowingTitleSearch];
        return (
          typeof titleQuery === "string" &&
          matchesSearchQuery(title, normalizeForSearch(titleQuery))
        );
      }),
    ).map(({ id }) => id);

  it.each([
    "ANZ FILM FESTIVAL: THE FOX",
    "ANZ Film Festival: Footrot Flats: The Dog's Tale",
    "ANZ Film Festival: Yesterday Island + Q+A",
  ])("claims %s and nothing else claims it", (title) => {
    expect(claimedBy(title)).toEqual(["anz-film-festival"]);
  });

  it("leaves the London Australian Film Festival's screenings alone", () => {
    expect(claimedBy("LAFF 2026: Shorts Showcase")).not.toContain(
      "anz-film-festival",
    );
  });
});

describe("Serbian Film Festival UK matchers", () => {
  const claimedBy = (title: string, notes = ""): string[] =>
    FESTIVALS.filter(({ matchers }) =>
      matchers.some((matcher) => {
        const titleQuery = matcher[FilterId.ShowingTitleSearch];
        const notesQuery = matcher[FilterId.PerformanceNotesSearch];
        return (
          (typeof titleQuery === "string" &&
            matchesSearchQuery(title, normalizeForSearch(titleQuery))) ||
          (typeof notesQuery === "string" &&
            matchesSearchQuery(notes, normalizeForSearch(notesQuery)))
        );
      }),
    ).map(({ id }) => id);

  it.each([
    "Premiere: Andrej Šepetkovski's Riches + Intro",
    "I Even Met Happy Gypsies at 60 + Introduction",
  ])("claims %s by its note and nothing else claims it", (title) => {
    expect(
      claimedBy(
        title,
        "Presented by Serbian Film Festival UK\nAd and Trailer Free",
      ),
    ).toEqual(["serbian-film-festival-uk"]);
  });

  it("does not claim a screening without the note", () => {
    expect(
      claimedBy(
        "I Even Met Happy Gypsies at 60 + Introduction",
        "Ad and Trailer Free",
      ),
    ).not.toContain("serbian-film-festival-uk");
  });
});
