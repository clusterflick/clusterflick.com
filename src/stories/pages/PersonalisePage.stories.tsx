import type { Meta, StoryObj } from "@storybook/react";
import { delay, http, HttpResponse } from "msw";
import { expect, userEvent, waitFor, within } from "storybook/test";
import PersonalisePageContent from "@/app/personalise/page-content";
import demoAccount from "@/data/demo-account.json";
import { CinemaDataProvider } from "@/state/cinema-data-context";
import { FilterConfigProvider } from "@/state/filter-config-context";
import { GeolocationProvider } from "@/state/geolocation-context";
import { MockUserProvider, type UserContextType } from "@/state/user-context";
import { UserListId } from "@/lib/user-lists";
import { CapabilityId } from "@/lib/user-capabilities";
import type { FilmDetails } from "@/lib/user-lists/film-details";

/** Lists for the stats' progress strip, held against the stats stories' Seen films. */
const MOVIE_LISTS = [
  {
    id: "palme-dor-winners",
    name: "Palme d'Or Winners",
    href: "/lists/palme-dor-winners/",
    imagePath: "/images/movie-lists/palme-dor-winners.jpg",
    tmdbIds: ["samurai", "rashomon", "mood", "heat", "a", "b", "c", "d"],
  },
  {
    id: "hong-kong",
    name: "Hong Kong Classics",
    href: "/lists/hong-kong/",
    imagePath: null,
    tmdbIds: ["mood", "chungking", "e"],
  },
  {
    id: "imdb",
    name: "IMDb Top 250",
    href: "/lists/imdb-top-250/",
    imagePath: "/images/movie-lists/imdb-top-250.jpg",
    tmdbIds: [
      "heat",
      "insider",
      "taxi-driver",
      ...Array.from({ length: 247 }, (_, i) => `imdb-${i}`),
    ],
  },
  {
    id: "unseen",
    name: "A List With Nothing Seen",
    href: "/lists/unseen/",
    imagePath: null,
    tmdbIds: ["f", "g"],
  },
];

function PersonalisePageWrapper({ user }: { user: Partial<UserContextType> }) {
  return (
    <CinemaDataProvider>
      <FilterConfigProvider>
        <GeolocationProvider>
          <MockUserProvider value={user}>
            <PersonalisePageContent
              venueImagePaths={{
                "riocinema.org.uk": "/images/venues/riocinema.org.uk.png",
                "actonecinema.co.uk": "/images/venues/actonecinema.co.uk.jpg",
              }}
              movieLists={MOVIE_LISTS}
            />
          </MockUserProvider>
        </GeolocationProvider>
      </FilterConfigProvider>
    </CinemaDataProvider>
  );
}

/**
 * The personalisation page: sign-in (which is also sign-up — magic links make
 * them one action) when signed out, and the user's lists when signed in. The
 * user context is mocked, so these stories never touch Firebase.
 */
const meta = {
  title: "Pages/Personalise",
  component: PersonalisePageWrapper,
  parameters: {
    layout: "fullscreen",
    nextjs: {
      appDirectory: true,
    },
    backgrounds: { default: "dark" },
  },
} satisfies Meta<typeof PersonalisePageWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  args: { user: { status: "signed-out" } },
};

/** The demo account's address is asked for its password, not sent a link. */
export const SignedOutDemoAccount: Story = {
  args: { user: { status: "signed-out" } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = await canvas.findByRole("textbox", { name: "Email address" });
    await expect(canvas.queryByLabelText("Password")).not.toBeInTheDocument();
    await userEvent.type(email, demoAccount.email);
    await expect(canvas.getByLabelText("Password")).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Sign in" }),
    ).toBeInTheDocument();
  },
};

export const SignedInEmpty: Story = {
  args: {
    user: {
      status: "signed-in",
      email: "reader@example.com",
      lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
      favouriteVenues: {},
    },
  },
};

/**
 * A reader granted capabilities: each shipped feature gets its own panel in
 * the account bar. None is still being built, so there's no coming-soon
 * banner under it.
 */
export const SignedInGranted: Story = {
  args: {
    user: {
      status: "signed-in",
      email: "reader@example.com",
      lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
      favouriteVenues: {},
      readCapabilities: async () => ({
        [CapabilityId.EmailAlerts]: { grantedAt: 0 },
        [CapabilityId.PublicProfile]: { grantedAt: 0 },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Email alerts" }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Public profile" }),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("heading", { name: "Coming soon to your account" }),
    ).not.toBeInTheDocument();
  },
};

const ALERTS_READER = {
  status: "signed-in",
  email: "reader@example.com",
  lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
  favouriteVenues: {},
  readCapabilities: async () => ({
    [CapabilityId.EmailAlerts]: { grantedAt: 0 },
  }),
} satisfies Partial<UserContextType>;

async function openEmailAlerts(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(
    await canvas.findByRole("button", { name: "Email alerts" }),
  );
  return canvas;
}

/** 20:00 on 16 November 2026, London time. */
const RAN_AT = Date.UTC(2026, 10, 16, 20, 0);

/** Granted alerts, never set up: the panel offers them, and leads in. */
export const SignedInAlertsNotSetUp: Story = {
  args: { user: ALERTS_READER },
  play: async ({ canvasElement }) => {
    const canvas = await openEmailAlerts(canvasElement);
    await expect(
      canvas.getByText(/Nothing is sent until you switch it on/),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Set up alerts" }),
    ).toHaveAttribute("href", "/personalise/alerts/");
  },
};

/** On, and checked last night: a quiet day still says the job ran. */
export const SignedInAlertsOn: Story = {
  args: {
    user: {
      ...ALERTS_READER,
      readAlertSettings: async () => ({
        enabled: true,
        alerts: [
          {
            type: "watchlist",
            notify: ["firstListing", "newVenue"],
            newVenueScope: "any",
          },
        ],
      }),
      readAlertLedger: async () => ({
        runs: [{ on: "2026-11-16", at: RAN_AT, outcome: "nothingNew" }],
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openEmailAlerts(canvasElement);
    await expect(canvas.getByText(/^On: a daily email/)).toBeInTheDocument();
    await expect(
      canvas.getByText(
        "Last checked Monday, 16 November 2026 at 20:00: nothing new, so no email.",
      ),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Edit alerts" }),
    ).toBeInTheDocument();
  },
};

/** The first check, which only noted the watchlist: said so, not "nothing new". */
export const SignedInAlertsFirstCheck: Story = {
  args: {
    user: {
      ...ALERTS_READER,
      readAlertSettings: async () => ({
        enabled: true,
        alerts: [
          {
            type: "watchlist",
            notify: ["firstListing", "newVenue"],
            newVenueScope: "any",
          },
        ],
      }),
      readAlertLedger: async () => ({
        runs: [
          {
            on: "2026-11-16",
            at: RAN_AT,
            outcome: "nothingNew",
            reason:
              "the first check, which noted your watchlist as it stands; news starts from the next",
          },
        ],
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openEmailAlerts(canvasElement);
    await expect(
      canvas.getByText(
        "Last checked Monday, 16 November 2026 at 20:00: the first check, which noted your watchlist as it stands; news starts from the next.",
      ),
    ).toBeInTheDocument();
  },
};

/** Switched off from an email's unsubscribe link: the panel says when. */
export const SignedInAlertsUnsubscribed: Story = {
  args: {
    user: {
      ...ALERTS_READER,
      readAlertSettings: async () => ({
        enabled: false,
        alerts: [
          {
            type: "watchlist",
            notify: ["firstListing", "newVenue"],
            newVenueScope: "any",
          },
        ],
      }),
      readAlertLedger: async () => ({
        runs: [{ on: "2026-11-16", at: RAN_AT, outcome: "sent", films: 2 }],
        stopped: {
          reason: "unsubscribed",
          at: RAN_AT + 14 * 60 * 60 * 1000,
          emailOn: "2026-11-16",
        },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openEmailAlerts(canvasElement);
    await expect(canvas.getByText(/^Off: nothing is sent/)).toBeInTheDocument();
    await expect(
      canvas.getByText(
        "You unsubscribed on Tuesday, 17 November 2026, from the email sent on Monday, 16 November 2026.",
      ),
    ).toBeInTheDocument();
  },
};

const LETTERBOXD_READER = {
  status: "signed-in",
  email: "reader@example.com",
  lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
  favouriteVenues: {},
  readCapabilities: async () => ({
    [CapabilityId.LetterboxdSync]: { grantedAt: 0 },
  }),
} satisfies Partial<UserContextType>;

async function openLetterboxdSync(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(
    await canvas.findByRole("button", { name: "Letterboxd sync" }),
  );
  return canvas;
}

/** 04:17 on 17 November 2026, London time. */
const SYNCED_AT = Date.UTC(2026, 10, 17, 4, 17);

/** Granted the sync, nothing linked: the panel asks for a username. */
export const SignedInLetterboxdNotLinked: Story = {
  args: { user: LETTERBOXD_READER },
  play: async ({ canvasElement }) => {
    const canvas = await openLetterboxdSync(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Your Letterboxd username" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Link" })).toBeDisabled();
  },
};

/**
 * Linked and synced last night: what was added, the film that moved from the
 * watchlist to Seen, and the films that couldn't be matched, each linking to
 * its Letterboxd page.
 */
export const SignedInLetterboxdLinked: Story = {
  args: {
    user: {
      ...LETTERBOXD_READER,
      readLetterboxdSync: async () => ({
        link: { username: "film_fan", memberId: "1Qma", linkedAt: 0 },
        ledger: {
          runs: [
            {
              on: "2026-11-17",
              at: SYNCED_AT,
              outcome: "synced",
              added: { watchlist: 3, seen: 1 },
              moved: 1,
            },
          ],
          unmatched: [
            {
              list: "seen",
              name: "A Short Film",
              year: 2021,
              url: "https://letterboxd.com/film/a-short-film/",
              reason: "noTmdbFilm",
            },
          ],
        },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openLetterboxdSync(canvasElement);
    await expect(
      canvas.getByText(
        "Last synced Tuesday, 17 November 2026 at 04:17: added 3 films to your watchlist and 1 film to Seen (1 moved from your watchlist).",
      ),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "A Short Film (2021)" }),
    ).toHaveAttribute("href", "https://letterboxd.com/film/a-short-film/");
    await expect(
      canvas.getByRole("button", { name: "Unlink" }),
    ).toBeInTheDocument();
  },
};

const IMDB_READER = {
  status: "signed-in",
  email: "reader@example.com",
  lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
  favouriteVenues: {},
  readCapabilities: async () => ({
    [CapabilityId.ImdbSync]: { grantedAt: 0 },
  }),
} satisfies Partial<UserContextType>;

async function openImdbSync(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(
    await canvas.findByRole("button", { name: "IMDb sync" }),
  );
  return canvas;
}

/** Granted the IMDb sync, nothing linked: the panel asks for a profile. */
export const SignedInImdbNotLinked: Story = {
  args: { user: IMDB_READER },
  play: async ({ canvasElement }) => {
    const canvas = await openImdbSync(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Your IMDb profile address" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Link" })).toBeDisabled();
  },
};

/**
 * Linked and synced last night: what was added, and the films that couldn't
 * be matched, each linking to its IMDb page.
 */
export const SignedInImdbLinked: Story = {
  args: {
    user: {
      ...IMDB_READER,
      readImdbSync: async () => ({
        link: {
          userId: "ur240131748",
          profileId: "p.filmfan",
          username: "film_fan",
          linkedAt: 0,
        },
        ledger: {
          runs: [
            {
              on: "2026-11-17",
              at: SYNCED_AT,
              outcome: "synced",
              added: { watchlist: 3, seen: 2 },
            },
          ],
          unmatched: [
            {
              list: "seen",
              name: "A Short Film",
              year: 2021,
              imdbId: "tt0000001",
              reason: "noTmdbFilm",
            },
          ],
        },
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openImdbSync(canvasElement);
    await expect(
      canvas.getByText(
        "Last synced Tuesday, 17 November 2026 at 04:17: added 3 films to your watchlist and 2 films to Seen.",
      ),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "film_fan" }),
    ).toHaveAttribute("href", "https://www.imdb.com/user/p.filmfan/");
    await expect(
      canvas.getByRole("link", { name: "A Short Film (2021)" }),
    ).toHaveAttribute("href", "https://www.imdb.com/title/tt0000001/");
    await expect(
      canvas.getByRole("button", { name: "Unlink" }),
    ).toBeInTheDocument();
  },
};

const PROFILE_READER = {
  status: "signed-in",
  email: "reader@example.com",
  lists: { [UserListId.Watchlist]: {}, [UserListId.Seen]: {} },
  favouriteVenues: {},
} satisfies Partial<UserContextType>;

const GRANTED_PUBLIC_PROFILE = async () => ({
  [CapabilityId.PublicProfile]: { grantedAt: 0 },
});

async function openPublicProfile(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(
    await canvas.findByRole("button", { name: "Public profile" }),
  );
  return canvas;
}

/**
 * Granted a public profile, not yet set up: the panel says so and leads to
 * the settings page, where it's done.
 */
export const SignedInPublicProfileNoHandle: Story = {
  args: {
    user: {
      ...PROFILE_READER,
      readCapabilities: GRANTED_PUBLIC_PROFILE,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openPublicProfile(canvasElement);
    await expect(
      canvas.getByText(/Nobody else can see it until you publish it/),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Set up your profile" }),
    ).toHaveAttribute("href", "/personalise/profile/");
    await expect(
      canvas.queryByRole("link", { name: "View your profile" }),
    ).not.toBeInTheDocument();
  },
};

/** A handle saved, the profile private: where it stands, and the way in. */
export const SignedInPublicProfilePrivate: Story = {
  args: {
    user: {
      ...PROFILE_READER,
      readCapabilities: GRANTED_PUBLIC_PROFILE,
      readProfile: async () => ({ handle: "film-fan", public: false }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openPublicProfile(canvasElement);
    await expect(
      canvas.getByText(/Private: nobody else can see it/),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("link", { name: "Edit profile" }),
    ).toHaveAttribute("href", "/personalise/profile/");
    // Private, the page would only say it's private.
    await expect(
      canvas.queryByRole("link", { name: "View your profile" }),
    ).not.toBeInTheDocument();
  },
};

/**
 * Public from before readers chose what it shows: it shows everything, and
 * the panel asks them to look.
 */
export const SignedInPublicProfileBeforeSections: Story = {
  args: {
    user: {
      ...PROFILE_READER,
      readCapabilities: GRANTED_PUBLIC_PROFILE,
      readProfile: async () => ({ handle: "film-fan", public: true }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openPublicProfile(canvasElement);
    await expect(
      canvas.getByText(/Public: anyone with the address can see it\./),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole<HTMLInputElement>("textbox", {
        name: "Your profile's address",
      }).value,
    ).toMatch(/\/u\/film-fan\/$/);
    await expect(
      canvas.getByText(/before you could choose what it shows/),
    ).toBeInTheDocument();
  },
};

/**
 * The capability taken away while the profile was public: no panel, and a
 * notice offering the one thing left to do, switching it off.
 */
export const SignedInPublicProfileWithdrawn: Story = {
  args: {
    user: {
      ...PROFILE_READER,
      readProfile: async () => ({ handle: "film-fan", public: true }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Switch it off" }),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("button", { name: "Public profile" }),
    ).not.toBeInTheDocument();
  },
};

export const SignedInWithLists: Story = {
  args: {
    user: {
      status: "signed-in",
      email: "reader@example.com",
      lists: {
        [UserListId.Watchlist]: {
          "843": {
            title: "In the Mood for Love",
            year: "2000",
            addedAt: 1_758_000_000_000,
          },
          "11216": {
            title: "Cinema Paradiso",
            year: "1988",
            addedAt: 1_758_100_000_000,
          },
        },
        [UserListId.Seen]: {
          "129": {
            title: "Spirited Away",
            year: "2001",
            addedAt: 1_757_000_000_000,
          },
        },
      },
      favouriteVenues: {
        "riocinema.org.uk": { name: "Rio Cinema", addedAt: 1_758_000_000_000 },
        "actonecinema.co.uk": {
          name: "ActOne Cinema",
          addedAt: 1_758_100_000_000,
        },
      },
    },
  },
};

/** Films for the stats story: [id, title, year, details], details omitted for an unmatched film. */
const STATS_FILMS: [string, string, string, FilmDetails?][] = [
  [
    "heat",
    "Heat",
    "1995",
    {
      genres: ["28", "80", "18"],
      directors: ["mann"],
      cast: ["pacino", "deniro"],
      runtime: 170,
      language: "en",
    },
  ],
  [
    "insider",
    "The Insider",
    "1999",
    {
      genres: ["18", "53"],
      directors: ["mann"],
      cast: ["pacino"],
      runtime: 157,
      language: "en",
    },
  ],
  [
    "taxi-driver",
    "Taxi Driver",
    "1976",
    {
      genres: ["80", "18"],
      directors: ["scorsese"],
      cast: ["deniro"],
      runtime: 114,
      language: "en",
    },
  ],
  [
    "mood",
    "In the Mood for Love",
    "2000",
    {
      genres: ["18", "10749"],
      directors: ["wong"],
      cast: ["leung", "cheung"],
      runtime: 98,
      language: "cn",
    },
  ],
  [
    "chungking",
    "Chungking Express",
    "1994",
    {
      genres: ["18", "35", "10749"],
      directors: ["wong"],
      cast: ["leung"],
      runtime: 102,
      language: "cn",
    },
  ],
  [
    "samurai",
    "Seven Samurai",
    "1954",
    {
      genres: ["28", "18"],
      directors: ["kurosawa"],
      cast: ["mifune"],
      runtime: 207,
      language: "ja",
    },
  ],
  [
    "rashomon",
    "Rashomon",
    "1950",
    {
      genres: ["80", "18", "9648"],
      directors: ["kurosawa"],
      cast: ["mifune"],
      runtime: 88,
      language: "ja",
    },
  ],
  [
    "ran",
    "Ran",
    "1985",
    {
      genres: ["28", "18", "10752"],
      directors: ["kurosawa"],
      cast: [],
      runtime: 162,
      language: "ja",
    },
  ],
  [
    "vertigo",
    "Vertigo",
    "1958",
    {
      genres: ["9648", "10749", "53"],
      directors: ["hitchcock"],
      cast: ["stewart"],
      runtime: 128,
      language: "en",
    },
  ],
  [
    "rear-window",
    "Rear Window",
    "1954",
    {
      genres: ["9648", "53"],
      directors: ["hitchcock"],
      cast: ["stewart"],
      runtime: 112,
      language: "en",
    },
  ],
  [
    "metropolis",
    "Metropolis",
    "1927",
    {
      genres: ["18", "878"],
      directors: ["lang"],
      cast: [],
      runtime: 153,
      language: "de",
    },
  ],
  [
    "la-jetee",
    "La Jetée",
    "1962",
    {
      genres: ["878"],
      directors: ["marker"],
      cast: [],
      runtime: 28,
      language: "fr",
    },
  ],
  ["shorts-night", "A Night of Shorts", "2026"],
];

const STATS_PEOPLE: Record<string, string> = {
  mann: "Michael Mann",
  pacino: "Al Pacino",
  deniro: "Robert De Niro",
  scorsese: "Martin Scorsese",
  wong: "Wong Kar-wai",
  leung: "Tony Leung Chiu-wai",
  cheung: "Maggie Cheung",
  kurosawa: "Akira Kurosawa",
  mifune: "Toshiro Mifune",
  hitchcock: "Alfred Hitchcock",
  stewart: "James Stewart",
  lang: "Fritz Lang",
  marker: "Chris Marker",
  coen: "Joel Coen",
  pta: "Paul Thomas Anderson",
  tarantino: "Quentin Tarantino",
};

/** Five films with nothing in common but the decade. */
const SPARSE_FILMS: [string, string, string, FilmDetails][] = [
  [
    "heat",
    "Heat",
    "1995",
    {
      genres: ["80", "18"],
      directors: ["mann"],
      cast: ["pacino"],
      runtime: 170,
      language: "en",
    },
  ],
  [
    "fargo",
    "Fargo",
    "1996",
    {
      genres: ["80", "18"],
      directors: ["coen"],
      cast: [],
      runtime: 98,
      language: "en",
    },
  ],
  [
    "magnolia",
    "Magnolia",
    "1999",
    {
      genres: ["18"],
      directors: ["pta"],
      cast: [],
      runtime: 188,
      language: "en",
    },
  ],
  [
    "casino",
    "Casino",
    "1995",
    {
      genres: ["80"],
      directors: ["scorsese"],
      cast: ["deniro"],
      runtime: 179,
      language: "en",
    },
  ],
  [
    "jackie-brown",
    "Jackie Brown",
    "1997",
    {
      genres: ["80", "53"],
      directors: ["tarantino"],
      cast: [],
      runtime: 154,
      language: "en",
    },
  ],
];

/**
 * A Seen list with its films' details, so the stats show under it: the
 * headline figures and records, and the rest behind "Show more stats". One
 * film is unmatched and has no details, which the stats say.
 */
export const SignedInWithStats: Story = {
  args: {
    user: {
      ...SignedInWithLists.args.user,
      lists: {
        [UserListId.Watchlist]:
          SignedInWithLists.args.user.lists![UserListId.Watchlist],
        [UserListId.Seen]: Object.fromEntries(
          STATS_FILMS.map(([id, title, year], index) => [
            id,
            { title, year, addedAt: 1_757_000_000_000 + index },
          ]),
        ),
      },
      readFilmDetails: async () => ({
        films: Object.fromEntries(
          STATS_FILMS.flatMap(([id, , , details]) =>
            details ? [[id, details]] : [],
          ),
        ),
        people: STATS_PEOPLE,
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Your Film Stats" });
    await userEvent.click(
      await canvas.findByRole("button", { name: /More Stats/ }),
    );
    await expect(
      await canvas.findByRole("link", { name: "Akira Kurosawa" }),
    ).toBeInTheDocument();
    await expect(await canvas.findByText("Cantonese")).toBeInTheDocument();
    await expect(
      await canvas.findByRole("link", { name: /Hong Kong Classics/ }),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole("link", { name: /Nothing Seen/ }),
    ).not.toBeInTheDocument();
  },
};

/** A short Seen list: under five films, the stats are a nudge instead. */
export const SignedInFewSeen: Story = {
  args: {
    user: {
      ...SignedInWithStats.args.user,
      lists: {
        ...SignedInWithStats.args.user.lists!,
        [UserListId.Seen]: Object.fromEntries(
          Object.entries(
            SignedInWithStats.args.user.lists![UserListId.Seen],
          ).slice(0, 3),
        ),
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(/2 to go/)).toBeInTheDocument();
  },
};

/**
 * Just past the threshold, with nothing repeated: five films, each by a
 * different director with a different cast, all from one decade and in one
 * language. The headline figures and records show; behind "Show more stats"
 * only the genres do, as rankings of one film each say nothing.
 */
export const SignedInSparseStats: Story = {
  args: {
    user: {
      ...SignedInWithLists.args.user,
      lists: {
        [UserListId.Watchlist]:
          SignedInWithLists.args.user.lists![UserListId.Watchlist],
        [UserListId.Seen]: Object.fromEntries(
          SPARSE_FILMS.map(([id, title, year], index) => [
            id,
            { title, year, addedAt: 1_757_000_000_000 + index },
          ]),
        ),
      },
      readFilmDetails: async () => ({
        films: Object.fromEntries(
          SPARSE_FILMS.map(([id, , , details]) => [id, details]),
        ),
        people: STATS_PEOPLE,
      }),
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "Your Film Stats" });
    await expect(canvas.queryByText("Directors you watch most")).toBeNull();
  },
};

/**
 * The toolbar's "Manage lists" toggle. An empty watchlist draws a second
 * "Manage lists" button inline, once the data has loaded — so a plain name
 * query passes or fails depending on whether the data beat it. The toggle is
 * the one carrying `aria-expanded`.
 */
function findManageListsToggle(canvas: ReturnType<typeof within>) {
  return canvas.findByRole("button", { name: "Manage lists", expanded: false });
}

const SEEN_TITLES = [
  "Alien",
  "Amélie",
  "Brazil",
  "Casablanca",
  "Chinatown",
  "Days of Heaven",
  "Do the Right Thing",
  "Fargo",
  "Heat",
  "Jaws",
  "La Haine",
  "Le Samouraï",
  "Magnolia",
  "Mulholland Drive",
  "Nashville",
  "Paris, Texas",
  "Persona",
  "Playtime",
  "Rashomon",
  "Ran",
  "Stalker",
  "Taxi Driver",
  "The Conversation",
  "Tokyo Story",
  "Vertigo",
  "Yi Yi",
];

/**
 * A long Seen list, drawn as a stack of posters that opens into the full list,
 * and a watchlist whose films that aren't showing sit beneath the rest.
 */
export const SignedInLongLists: Story = {
  args: {
    user: {
      status: "signed-in",
      email: "reader@example.com",
      lists: {
        [UserListId.Watchlist]: {
          ...SignedInWithLists.args.user.lists![UserListId.Watchlist],
          "not-showing-1": {
            title: "Wanda",
            year: "1970",
            addedAt: 1_758_200_000_000,
          },
          "not-showing-2": {
            title: "Killer of Sheep",
            year: "1978",
            addedAt: 1_758_300_000_000,
          },
        },
        [UserListId.Seen]: {
          ...SignedInWithLists.args.user.lists![UserListId.Seen],
          ...Object.fromEntries(
            SEEN_TITLES.map((title, index) => [
              `seen-${index}`,
              { title, addedAt: 1_757_000_000_000 + index },
            ]),
          ),
        },
      },
      favouriteVenues: SignedInWithLists.args.user.favouriteVenues,
    },
  },
};

/**
 * The list tools opened from the account bar, with editing buttons shown —
 * which opens every stack, since a closed one would hide them.
 */
export const SignedInManagingLists: Story = {
  args: SignedInWithLists.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await findManageListsToggle(canvas));
    await userEvent.click(
      canvas.getByRole("checkbox", {
        name: "Show editing buttons on your lists",
      }),
    );
  },
};

/**
 * TMDB search results, as the Worker at /api/tmdb returns them. Against the
 * current data the first two are showing, so they link to their pages; the
 * last isn't, and has no poster.
 */
const searchResults = {
  page: 1,
  totalPages: 1,
  totalResults: 3,
  results: [
    {
      id: "843",
      title: "In the Mood for Love",
      year: "2000",
      releaseDate: "2000-05-22",
      posterPath: "/8BgGbbWiLNhPtkMkN0gGTnbtvBv.jpg",
    },
    {
      id: "42269",
      title: "We All Loved Each Other So Much",
      originalTitle: "C'eravamo tanto amati",
      year: "1974",
      releaseDate: "1974-12-21",
      posterPath: "/zGGWYpiKNwjpKxelPxOMqJnUgDs.jpg",
    },
    { id: "8051", title: "Punch-Drunk Love", year: "2002" },
  ],
};

/**
 * Finding a film: what's showing as the reader types, then every film on
 * TheMovieDB once they ask (Enter, or the button under what's showing).
 */
export const SignedInSearching: Story = {
  args: SignedInWithLists.args,
  parameters: {
    msw: {
      handlers: [
        http.get("/api/tmdb/search", () => HttpResponse.json(searchResults)),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Film title" }),
      "love{enter}",
    );
    // Nothing is drawn until the listings have loaded (only "Checking what's
    // showing…"), and loading them can take longer than findBy's default
    // second, as it can for an import.
    await canvas.findByRole(
      "heading",
      { name: "Punch-Drunk Love" },
      { timeout: 10000 },
    );
  },
};

/** The Worker's rate limit reached. */
export const SignedInSearchRateLimited: Story = {
  args: SignedInEmpty.args,
  parameters: {
    msw: {
      handlers: [
        http.get(
          "/api/tmdb/search",
          () => new HttpResponse(null, { status: 429 }),
        ),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByRole("textbox", { name: "Film title" }),
      "dune{enter}",
    );
    await canvas.findByRole("alert");
  },
};

/**
 * A Letterboxd watchlist export: one film showing against the current data
 * (We All Loved Each Other So Much), one already on the list (Cinema
 * Paradiso), two that aren't showing and one TheMovieDB doesn't know.
 */
const letterboxdWatchlist = new File(
  [
    [
      "Date,Name,Year,Letterboxd URI",
      "2024-01-01,We All Loved Each Other So Much,1974,https://boxd.it/a",
      "2024-01-02,Cinema Paradiso,1988,https://boxd.it/b",
      "2024-01-03,Punch-Drunk Love,2002,https://boxd.it/c",
      '2024-01-04,"Paris, Texas",1984,https://boxd.it/d',
      "2024-01-05,A Film Nobody Made,1999,https://boxd.it/e",
    ].join("\n"),
  ],
  "watchlist.csv",
  { type: "text/csv" },
);

/** What the Worker's match endpoint finds for the films not showing. */
const tmdbMatches: Record<string, object> = {
  "Punch-Drunk Love": { id: "8051", title: "Punch-Drunk Love", year: "2002" },
  "Paris, Texas": { id: "655", title: "Paris, Texas", year: "1984" },
};

/**
 * The same watchlist as IMDb exports it, with a series IMDb lists beside the
 * films, which the import leaves out.
 */
const imdbWatchlist = new File(
  [
    [
      "Position,Const,Created,Modified,Description,Title,Original Title,URL,Title Type,IMDb Rating,Runtime (mins),Year,Genres,Num Votes,Release Date,Directors,Your Rating,Date Rated",
      "1,tt0071129,2024-01-01,2024-01-01,,We All Loved Each Other So Much,C'eravamo tanto amati,,Movie,8.1,124,1974,Comedy,10000,1974-12-21,Ettore Scola,,",
      "2,tt0095765,2024-01-02,2024-01-02,,Cinema Paradiso,Nuovo Cinema Paradiso,,Movie,8.5,155,1988,Drama,300000,1988-11-17,Giuseppe Tornatore,,",
      "3,tt0272338,2024-01-03,2024-01-03,,Punch-Drunk Love,Punch-Drunk Love,,Movie,7.3,95,2002,Comedy,200000,2002-10-11,Paul Thomas Anderson,,",
      '4,tt0087884,2024-01-04,2024-01-04,,"Paris, Texas","Paris, Texas",,Movie,8.1,145,1984,Drama,100000,1984-05-19,Wim Wenders,,',
      "5,tt9999999,2024-01-05,2024-01-05,,A Film Nobody Made,A Film Nobody Made,,Movie,,,1999,,,,,,",
      "6,tt0903747,2024-01-06,2024-01-06,,Breaking Bad,Breaking Bad,,TV Series,9.5,49,2008,Drama,2000000,2008-01-20,,,",
    ].join("\n"),
  ],
  "imdb-watchlist.csv",
  { type: "text/csv" },
);

async function importWatchlist(
  canvasElement: HTMLElement,
  file: File = letterboxdWatchlist,
) {
  const canvas = within(canvasElement);
  await userEvent.click(await findManageListsToggle(canvas));
  // The data has to load before an import can start.
  const button = await canvas.findByRole("button", {
    name: "Import to Watchlist",
  });
  await waitFor(() => expect(button).toBeEnabled(), { timeout: 10000 });
  const input =
    canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
  await userEvent.upload(input, file);
  return canvas;
}

/** A Letterboxd import, with films that aren't showing found on TheMovieDB. */
export const SignedInImportReview: Story = {
  args: SignedInWithLists.args,
  parameters: {
    msw: {
      handlers: [
        http.post("/api/tmdb/match", async ({ request }) => {
          const { films } = (await request.json()) as {
            films: { title: string }[];
          };
          return HttpResponse.json({
            results: films.map(({ title }) => tmdbMatches[title] ?? null),
          });
        }),
        // Every film the import adds that isn't showing is saved with its
        // details, so the review waits on these too.
        http.post("/api/tmdb/details", async ({ request }) => {
          const { ids } = (await request.json()) as { ids: string[] };
          return HttpResponse.json({
            results: ids.map((id) => ({
              id,
              genres: ["18"],
              directors: [],
              cast: [],
            })),
          });
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await importWatchlist(canvasElement);
    await canvas.findByText(/lists 5 films/);
  },
};

/** An IMDb export: the same films, and a series left out. */
export const SignedInImportReviewImdb: Story = {
  args: SignedInWithLists.args,
  parameters: SignedInImportReview.parameters,
  play: async ({ canvasElement }) => {
    const canvas = await importWatchlist(canvasElement, imdbWatchlist);
    await canvas.findByText(/lists 5 films/);
    await canvas.findByText(/1 TV series or episode left out/);
  },
};

/** Looking films up on TheMovieDB, which is paced and can take minutes. */
export const SignedInImportLookingUp: Story = {
  args: SignedInWithLists.args,
  parameters: {
    msw: {
      handlers: [
        http.post("/api/tmdb/match", async () => {
          await delay("infinite");
        }),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = await importWatchlist(canvasElement);
    await canvas.findByRole("progressbar");
  },
};

export const Unavailable: Story = {
  args: { user: { status: "unavailable" } },
};
