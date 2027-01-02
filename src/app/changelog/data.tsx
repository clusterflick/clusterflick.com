import type { FC, ReactNode } from "react";
import Link from "next/link";

/** A named thing with its official (outbound) URL. */
export interface Ref {
  name: string;
  url: string;
}

/**
 * Link components injected into each entry's `body` at render time. They link
 * to the relevant Clusterflick page when one exists (a venue in the dataset, a
 * festival in the registry) and otherwise fall back to the outbound URL — see
 * the resolvers in `page.tsx`.
 */
export interface ChangeHelpers {
  /** A single venue: internal venue page if known, else outbound. */
  Venue: FC<Ref>;
  /** A comma-separated list of venues ("a, b and c"). */
  VenueList: FC<{ items: Ref[] }>;
  /** A festival: internal festival page if registered, else outbound. */
  Festival: FC<Ref>;
}

/** A plain outbound link, for things with no Clusterflick page (sources etc). */
function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export type ChangeTag =
  | "New venue"
  | "New source"
  | "New festival"
  | "New film club"
  | "New feature"
  | "Improvement"
  | "Under the hood";

const TAG_COLORS: Record<ChangeTag, "pink" | "blue" | "gray"> = {
  "New venue": "pink",
  "New source": "pink",
  "New festival": "pink",
  "New film club": "pink",
  "New feature": "blue",
  Improvement: "blue",
  "Under the hood": "gray",
};

export function tagColor(tag: ChangeTag): "pink" | "blue" | "gray" {
  return TAG_COLORS[tag];
}

export interface Change {
  tag: ChangeTag;
  body: (helpers: ChangeHelpers) => ReactNode;
}

export interface ChangelogDay {
  /** ISO date (YYYY-MM-DD), used for the entry heading. */
  date: string;
  changes: Change[];
}

/**
 * The changelog, newest day first. A personal record of what's been shipped
 * across the Clusterflick site and its data pipeline.
 */
export const CHANGELOG: ChangelogDay[] = [
  {
    date: "2027-01-02",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Published a report on{" "}
            <Link href="/reports/clusterflick-2026">Clusterflick in 2026</Link>:
            what changed on the site this year, from 163 venues in January to
            557 by December.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-30",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            You can now <Link href="/assistant">ask your AI assistant</Link>{" "}
            what&apos;s on. Connect it to Clusterflick and ask in your own
            words: what&apos;s showing on 35mm this weekend, which cinemas are
            near King&apos;s Cross, or when a film is next showing. If you allow
            it, it can use your watchlist, Seen list and venues too. It&apos;s
            in{" "}
            <Ext href="https://claude.ai/directory/clusterflick">
              Claude&apos;s directory
            </Ext>
            , and works with other assistants that let you add a connector. You
            need a free Clusterflick account.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-29",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "Effra Social", url: "https://effrasocial.co.uk" },
                {
                  name: "Barking Riverside Visitor Centre",
                  url: "https://barkingriverside.london",
                },
              ]}
            />
            : a festival&apos;s film nights at a Brixton pub in a former dance
            hall, and a film club and short film nights in a community space
            under Barking Riverside station.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "SLATE Workspace", url: "https://slateworks.co.uk" },
                { name: "Studio Voltaire", url: "https://studiovoltaire.org" },
                { name: "The Bell", url: "https://www.thebellpub.co.uk" },
              ]}
            />
            : short film nights in a Bankside office building and in the
            upstairs room of a Middlesex Street pub, and artists&apos; moving
            image screenings at a Clapham gallery.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-25",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Published a report on{" "}
            <Link href="/reports/christmas-films-2026">
              what makes a Christmas film
            </Link>
            , going by when London&rsquo;s cinemas show them. 380 of Die
            Hard&rsquo;s 381 screenings were at Christmas.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-24",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/yellow-magic-cinema">
              Yellow Magic Cinema
            </Link>
            , showing Japanese cinema curated by film fans from Japan.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-23",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/mascara-film-club">Mascara Film Club</Link>,
            an artist-run club showing artists&apos; moving image, mostly in
            north-east London.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-22",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Serbian Film Festival UK"
              url="https://liberatingcinema.org.uk/serbianfilmfestivaluk/"
            />
            , back for its third edition in March with screenings at Finsbury
            Park Picturehouse.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Padel Social Club Earls Court",
                  url: "https://padelsocial.club/pages/earls-court",
                },
                {
                  name: "Padel Social Club Paddington",
                  url: "https://padelsocial.club/pages/paddington",
                },
                {
                  name: "Padel Social Club The O2",
                  url: "https://padelsocial.club/pages/the-o2",
                },
                {
                  name: "Ridley Road Market Bar",
                  url: "https://www.ridleyroadmarketbar.com",
                },
                { name: "Blinkink", url: "https://www.blinkink.co.uk" },
                {
                  name: "The King's Arms Wandsworth",
                  url: "https://www.kingsarmswandsworth.co.uk",
                },
              ]}
            />
            : courtside movie nights at three padel clubs, a film club&apos;s
            night at a Dalston bar, a London Short Film Festival programme at a
            Holloway animation studio, and Sunday films in a Wandsworth pub
            garden.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-20",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="ANZ Film Festival"
              url="https://www.londonaustfilm.com/anzff2027"
            />
            , a weekend of Australian and New Zealand film at Finsbury Park
            Picturehouse, 29–31 January.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Pushkin House",
                  url: "https://www.pushkinhouse.org",
                },
                {
                  name: "The Black Kitchen",
                  url: "https://www.theblackkitchen.co.uk",
                },
                {
                  name: "St Mary-at-Finchley",
                  url: "https://stmaryatfinchley.org.uk",
                },
              ]}
            />
            : the London School of Continental Philosophy&apos;s monthly
            Philosophy and Cinema Encounters in Bloomsbury, each film paired
            with a short philosophical text, a Streatham restaurant&apos;s
            Thursday movie night, and a Finchley church&apos;s silent movie
            night with live organ.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-18",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Anyone signed in can now have a public profile: a page at
            clusterflick.com/u/your-name showing what you choose of your
            watchlist, Seen list, Seen stats and favourite venues. You can add a
            display name, up to four favourite films, and links to your
            Letterboxd, IMDb and website. It stays private until you switch it
            on, and you can preview it as you set it up.{" "}
            <Link href="/personalise/profile/">Set yours up</Link>.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-17",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Boxpark Croydon",
                  url: "https://boxpark.co.uk/croydon/",
                },
                {
                  name: "Westbourne Grove Church",
                  url: "https://www.westbournegrovechurch.org",
                },
              ]}
            />
            : the Family Film Club at Croydon&apos;s street food hall, and
            Westbourne Grove Film Club&apos;s free fortnightly Saturday nights
            at a Notting Hill church.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "The Old Timber Store",
                  url: "https://www.theoldtimberstore.co.uk",
                },
                {
                  name: "Time & Space",
                  url: "https://www.timeand-space.co",
                },
              ]}
            />
            :{" "}
            <Link href="/film-clubs/wilderlight-cinema">
              Wilderlight Cinema
            </Link>
            &apos;s candlelit single-film evenings in a Bermondsey railway arch,
            and the film club at a Deptford design showroom.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-15",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Irish Film Festival London"
              url="https://iftuk.com/"
            />
            , five days of Irish film across London, 27–31 January.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-14",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Highgate Library",
                  url: "https://www.camden.gov.uk/highgate-library",
                },
                {
                  name: "Mare Street Market King's Cross",
                  url: "https://www.marestreetmarket.com",
                },
                {
                  name: "Korean Education Foundation",
                  url: "https://www.thekef.org.uk",
                },
                {
                  name: "HopScotch Taprooms",
                  url: "http://hopscotchtap.com",
                },
              ]}
            />
            : four places where film clubs have screened lately, from Tufnell
            Park Film Club&apos;s autumn run at Highgate Library to Korean Film
            Club nights in King&apos;s Cross and Raynes Park.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/beloved-film-club">Beloved Film Club</Link>,
            a free monthly film night at Moylett&apos;s, a pub in Lower Clapton.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-13",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Somerset House",
                  url: "https://www.somersethouse.org.uk",
                },
                {
                  name: "Highgate Literary & Scientific Institution",
                  url: "https://hlsi.org.uk",
                },
                {
                  name: "Italian Cultural Institute",
                  url: "https://iiclondra.esteri.it",
                },
                {
                  name: "Lakeside Centre",
                  url: "https://bowarts.org",
                },
                {
                  name: "St John's Leytonstone",
                  url: "https://www.stjohnsleytonstone.church",
                },
                {
                  name: "180 Studios",
                  url: "https://www.180studios.com",
                },
                {
                  name: "The Calder Bookshop & Theatre",
                  url: "https://calderbookshop.com",
                },
                {
                  name: "Chelsea College of Arts",
                  url: "https://www.arts.ac.uk",
                },
                {
                  name: "Raleigh Chapel",
                  url: "https://www.raleighchapel.org",
                },
                {
                  name: "Bethnal Green Working Men's Club",
                  url: "https://workersplaytime.net",
                },
                {
                  name: "Margery Street Community Hall",
                  url: "https://www.margerystreetcommunityhall.com",
                },
              ]}
            />
            : eleven places screening films we weren&apos;t yet listing, from
            the Strand&apos;s arts centre and Highgate&apos;s film society to a
            parish church&apos;s community cinema in Leytonstone and Bow
            Arts&apos; centre on Thamesmead&apos;s Southmere lake.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-10",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added <Link href="/film-clubs/splicd-cinema">SplicD Cinema</Link>, a
            programming collective born out of the Barbican&rsquo;s Young Film
            Programmers, screening documentaries, archival gems and new voices.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added the{" "}
            <Link href="/film-clubs/goat-film-club">G.O.A.T Film Club</Link>, a
            London community amplifying underrepresented voices in screen
            culture, whose BLACK IS: BOUNDLESS season closes at the Electric
            Cinema Portobello.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-12-09",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added the{" "}
            <Link href="/film-clubs/morland-estate-film-club">
              Morland Estate Film Club
            </Link>
            , screening films for its neighbours in the community hall on
            Hackney&rsquo;s Morland Estate.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-30",
    changes: [
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://www.line-up.tickets">Line-Up</Ext>, the box
            office <Link href="/film-clubs/taste-film">Taste Film</Link> now
            sells its dinner-and-film nights through, at venues like{" "}
            <Venue name="Parlour" url="https://www.parlourkensal.com" /> and{" "}
            <Venue
              name="The Moniker"
              url="https://www.drakeandmorgan.co.uk/the-moniker/"
            />
            .
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="The Refinery New Street Square"
              url="https://www.drakeandmorgan.co.uk/the-refinery-new-street-square/"
            />
            , a Drake &amp; Morgan bar and restaurant tucked between Fleet
            Street and Chancery Lane.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London Short Film Festival"
              url="https://www.shortfilms.org.uk/"
            />
            , ten days of independent short films from around the world across
            London&rsquo;s cinemas and creative spaces, 22–31 January.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-27",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Super Shorts Film Festival"
              url="https://www.supershorts.org/"
            />
            , three evenings of short films from around the world at BFI Stephen
            Street, 8–10 December.
          </>
        ),
      },
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from event listings on sites built
            with <Ext href="https://www.wix.com/events">Wix Events</Ext>,
            starting with Super Shorts.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-26",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added <Link href="/film-clubs/beyond-kino">Beyond Kino</Link>, a
            London film club discovering Hungarian cinema, with a moderated
            discussion after every screening at the Liszt Institute.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-23",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "33's The Old Grocery Store",
                  url: "https://thirtythrees.co.uk",
                },
                {
                  name: "Seven Sisters Market",
                  url: "https://sevensisters.market",
                },
                {
                  name: "New River Studios",
                  url: "https://newriverstudios.com",
                },
              ]}
            />
            : a café and cocktail bar on the Harringay Ladder, Tottenham&apos;s
            Latin American market opposite Seven Sisters station, and an arts
            centre in a converted furniture warehouse in Manor House.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-21",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Venue pages now show the building and screen access: getting in,
            step-free screens and wheelchair spaces, and facilities like
            accessible toilets, with each fact linked to the page it came from
            and the day it was checked. This is still in progress, so only some
            venues have it so far, with more being added as their details are
            checked.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-19",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added <Link href="/film-clubs/siren-screen">Siren Screen</Link>, a
            community film club celebrating myths in motion with fantastical,
            esoteric and cult cinema at venues across London.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="London Independent Short Film Festival"
              url="https://www.lisff.org/"
            />
            , screening its award-winning independent shorts at The Soho
            Screening Rooms on 23 November, followed by its awards ceremony.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-18",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="SET Film Festival"
              url="https://setspace.uk/set-film-festival/"
            />
            , a month of weekly nights of contemporary, artist and archival film
            at SET Social in Peckham, running until 5 December.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-17",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="St John the Evangelist, Shirley"
              url="https://www.stjohnsshirley.org.uk"
            />
            , a Gilbert Scott parish church in Croydon that runs its own
            subtitled cinema nights.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="London Film Week"
              url="https://www.londonfilmweek.com/"
            />
            , an international festival of a handful of carefully chosen
            features, mostly UK premieres, at The Garden Cinema from 16 to 20
            December.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-16",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Ridley Road Social Club"
              url="https://www.instagram.com/ridleyroadsocialclub"
            />
            , a café, vinyl shop and studios above Ridley Road Market in
            Dalston.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Pedaller's Corner"
              url="https://pedallerscorner.co.uk"
            />
            , a café and community hub in the corner of a Stoke Newington bike
            shop.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London Baltic Film Festival"
              url="https://www.londonbalticff.com/"
            />
            , the latest feature films from Estonia, Latvia and Lithuania,
            mostly UK premieres, at Regent Street Cinema and The Garden Cinema
            from 13 to 21 November.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/goodfilmhunting">GoodFilmHunting</Link>, a
            film club started by three friends, screening 90-minute films you
            might not have caught before around Hackney.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/catalogue">Searching</Link> now finds films by their
            alternative titles too, and finds a double bill, marathon or
            all-dayer by the titles of the films it screens, so a film shown
            only as part of one no longer searches as not showing at all.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-15",
    changes: [
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://billetto.co.uk">Billetto</Ext>, a ticketing
            platform that film clubs and community groups use for their nights,
            like the Black History screenings at{" "}
            <Venue name="Goldsmiths" url="https://www.gold.ac.uk" />.
          </>
        ),
      },
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings straight from{" "}
            <Link href="/film-clubs/rebel-reel">Rebel Reel Cine Club</Link>
            &rsquo;s own booking page, for its nights at venues like{" "}
            <Venue name="Rio Cinema" url="https://riocinema.org.uk" /> and{" "}
            <Venue name="The Mildmay Club" url="https://mildmay.club" />.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "The Cabbage Patch",
                  url: "https://www.cabbagepatch.co.uk",
                },
                {
                  name: "St John's Waterloo",
                  url: "https://stjohnswaterloo.org",
                },
                {
                  name: "Brixton Jamm",
                  url: "https://brixtonjamm.org",
                },
              ]}
            />
            : a Twickenham rugby pub whose upstairs events space hosts
            Twickenham Cinema Club, a restored Grade II* church and arts venue
            by Waterloo station, and a Brixton party venue whose first screening
            is an erotic film shown in a dungeon during a social night.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/twickenham-cinema-club">
              Twickenham Cinema Club
            </Link>
            , a volunteer-run community cinema club showing art house,
            award-winning and missed films once a month.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            Importing your lists from Letterboxd or IMDb is a lot quicker: a
            2,000-film diary now comes in in under two minutes, rather than
            about ten.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-14",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            You can now import your lists from IMDb as well as Letterboxd:
            export your IMDb watchlist to bring in your Watchlist, and your
            ratings to bring in the films you&rsquo;ve seen. Films are found by
            their IMDb id rather than by title, and TV series and episodes are
            left out. Find it under Manage lists on{" "}
            <Link href="/personalise">Personalise</Link>.
          </>
        ),
      },
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://www.cinematik.app">Cinematik</Ext>, which runs
            film programmes including Escapes, elevenfiftyfive and MASSIVE. Some
            of its screenings are on a screen it hires at a venue, like{" "}
            <Venue
              name="Genesis Cinema"
              url="https://www.genesiscinema.co.uk"
            />
            , and don&rsquo;t show up in the venue&rsquo;s own listings.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-12",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/stow-film-lounge">Stow Film Lounge</Link>, a
            pop-up cinema screening in halls, breweries and churches around
            Walthamstow.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Haggerston Community Centre",
                  url: "https://communityhalls.hackney.gov.uk",
                },
                {
                  name: "Calouste Gulbenkian Foundation",
                  url: "https://gulbenkian.pt",
                },
              ]}
            />
            : a council-run community centre by Haggerston station, and the
            Gulbenkian Foundation&apos;s UK home on Hoxton Square.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="The Marginal Film Festival"
              url="https://www.instagram.com/marginal_film_festival/"
            />
            , the London edition of Brazil&apos;s Mostra do Filme Marginal: free
            evenings of independent Brazilian and Lusophone cinema on land,
            extraction and resistance, from 1 to 5 December.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-11",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Armenian Film Festival London"
              url="https://armenianartsandfilm.com/film/"
            />
            , four days of Armenian cinema at the Institute of Contemporary
            Arts: new films from Armenia and the Diaspora alongside classics,
            restorations, shorts and masterclasses.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/passenger-cinema">Passenger Cinema</Link>, a
            volunteer-led cinema that travels through film, bringing films from
            around the world to spaces across London. Next up is a Turkmen
            evening at{" "}
            <Venue name="All is Joy Studios" url="https://allisjoysoho.com" />{" "}
            on 22 November: the 1963 musical drama The Contest, with Turkmen
            food and live dutar music.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/fashion-film-club">Fashion Film Club</Link>,
            screenings that spotlight the costumes of well-loved films, with an
            hour to mingle beforehand and dressing up encouraged. Next up is
            Secretary, followed by a quiz, at{" "}
            <Venue
              name="Rhizomatic!"
              url="https://www.instagram.com/rhizomatic.ldn/"
            />{" "}
            on 25 November.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added <Link href="/film-clubs/cine-brazil">Cine Brazil</Link>, which
            brings Brazilian cinema to UK audiences. Next up is the UK premiere
            of Gugu&apos;s World, Brazil&apos;s submission for next year&apos;s
            Academy Awards, at{" "}
            <Venue
              name="The Lexi Cinema"
              url="https://thelexicinema.co.uk/TheLexiCinema.dll/WhatsOn"
            />{" "}
            from 15 November.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            A new <Link href="/privacy">privacy page</Link> sets out what an
            account holds and why, which services handle it, what the site keeps
            in your browser, how long it&rsquo;s kept, and how to see, export,
            correct or delete it.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-09",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            <Link href="/personalise">Personalise</Link> now opens with stats
            about the films you&rsquo;ve seen, once you&rsquo;ve marked five:
            how many films and hours, how many directors and languages, and your
            longest and shortest sits and oldest and newest films. &ldquo;Show
            more stats&rdquo; ranks the directors and actors you&rsquo;ve
            watched most, and breaks your films down by genre, decade and
            language. The search for adding films has moved to the top of the
            page and finds films that are showing as you type. If the film
            isn&rsquo;t among them, &ldquo;Not seeing it?&rdquo; searches every
            film. Long lists now start as a stack of posters that deals out into
            the full list when you click it.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            If you&rsquo;re <Link href="/personalise">signed in</Link> and have
            seen two or more films by a director, the home page now has a
            &ldquo;From Directors You Love&rdquo; row, just under your
            watchlist. It shows their films with a showing in the next
            fortnight, and says how many of their films you&rsquo;ve seen. Films
            you&rsquo;ve already seen, or that are on your watchlist, are left
            out. &ldquo;Explore their films&rdquo; opens the catalogue on those
            directors with the films you&rsquo;ve seen hidden.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            The <Link href="/lists">film lists</Link> now track how far through
            them you are. Each card shows how many of its films you&rsquo;ve
            seen, and a list&rsquo;s page says how many of the ones you
            haven&rsquo;t seen are showing, with a link to just those films in
            the catalogue. Your <Link href="/personalise">Seen stats</Link> list
            every list you&rsquo;ve made a start on, furthest through first.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Grosvenor Chapel"
              url="https://www.grosvenorchapel.org.uk"
            />
            , the Georgian chapel in Mayfair that appears in Love Actually and
            screens it, with other Christmas films, for the Mount Street
            Neighbourhood Holiday Festival.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            We now spot more screenings that are more than a screening.
            Q&amp;As, intros, live scores and premieres used to be found only in
            a listing&rsquo;s title and notes. Now they&rsquo;re also read from
            the venue&rsquo;s description of the screening, so one like the
            ICA&rsquo;s &ldquo;The Eel&rdquo;, whose page says it will be
            introduced by Benjamin Crais, now shows up in More Than a Screening
            on the <Link href="/">home page</Link> and{" "}
            <Link href="/near-me">Near Me</Link>, and on your watchlist.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/lists/letterboxd-top-500">Letterboxd Top 500</Link>{" "}
            has been brought up to date with Letterboxd&rsquo;s 9 November
            update: 15 films have joined it and 15 have dropped off.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-08",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Each kind of accessible screening now has a page of its own, from{" "}
            <Link href="/accessibility/audio-description">audio described</Link>{" "}
            and <Link href="/accessibility/relaxed">relaxed</Link> to{" "}
            <Link href="/accessibility/dog-friendly">dog friendly</Link>{" "}
            screenings. Each page has every film showing with that feature and
            the cinemas running it, and{" "}
            <Link href="/accessibility">Accessible Cinema</Link> links to them
            all. Its &ldquo;See all&rdquo; buttons used to open the catalogue on
            just the next week of films, so they showed far fewer screenings
            than the page had just counted.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-07",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            You can now find{" "}
            <Link href="/accessibility#dogFriendly">
              dog friendly screenings
            </Link>
            , where you&rsquo;re welcome to bring your dog along. They sit
            beside baby friendly in the accessibility filter, and we&rsquo;re
            picking them up from Picturehouse, Curzon&rsquo;s Sunday Dog Days,
            The Chiswick Cinema and Bar Trash. You don&rsquo;t need a dog to go,
            and it&rsquo;s just as useful if you&rsquo;d rather avoid them.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-06",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Published a report on{" "}
            <Link href="/reports/lewisham-2026">
              Lewisham&rsquo;s year without a cinema
            </Link>
            : from 1 January to 31 October 2026 the listings found 103 film
            screenings in Lewisham, against 77,699 in Westminster. Reports now
            have an <Link href="/reports">index of their own</Link>, linked from
            the footer, and a borough&rsquo;s page links to any report about it.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/london-cinemas">London Cinemas</Link> now opens on a
            map of what&rsquo;s on in each borough over the coming week, shaded
            by how many films are showing there, with every borough ranked
            beside it. Point at a borough, or its row, to see its films,
            screenings and how many of its venues have anything on, and click
            through to its page. The same map showed up a gap in our borough
            boundaries: parts of Pimlico and Erith weren&rsquo;t being drawn,
            which is now fixed.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/updates">New Listings</Link> is easier to scan. Each
            day opens with its figures, a film&rsquo;s venues are counted by
            chain rather than named one by one, and less is shown before
            &ldquo;Show all&rdquo;.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            It also now tells you what each day did to your watchlist. If
            you&rsquo;re <Link href="/personalise">signed in</Link>, it names
            the films on your watchlist that got new showings, and marks them
            where they appear.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/genres">genres page</Link> has been livened up.
            Each genre now fans out posters of its busiest films, so you can see
            what it has on before you open it, and the page leads with the four
            genres with the most films showing right now. The neon genre signs
            stay, and now flicker on when you hover over them.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/formats">formats page</Link> has had the same
            treatment as genres. Each format fans out posters of what it has on,
            and says how many showings there are and where: IMAX 70mm, for
            instance, is only at one venue. Rare formats like 16mm and VHS show
            their next screening. The page leads with how many showings are
            coming up on film, and formats with nothing on are now listed by
            name at the bottom rather than as empty cards.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/venues">venues page</Link> now opens on a
            full-screen map of every venue, with the search sitting just below
            it. Once you scroll, the search sticks to the top of the page, so
            you can change it from anywhere in the list without scrolling back
            up past the map. Maps here and on{" "}
            <Link href="/near-me">Near Me</Link> no longer get in the way of
            scrolling: one finger scrolls the page and two fingers move the map,
            and on a computer you hold Ctrl (⌘ on a Mac) to zoom with the scroll
            wheel.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/cinema-groups">Cinema Groups</Link> now shows
            what&rsquo;s on at each chain this week, rather than just listing
            them. Each card leads with posters of the films only that chain is
            showing, so you can see what sets Curzon, Picturehouse or the BFI
            apart, with its films, showings and venues beneath. Between them the
            chains are a fifth of the venues we list but run nine in ten of
            London&rsquo;s screenings.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-05",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "Farr's Dalston", url: "https://www.farrs.pub" },
                {
                  name: "The White Hart",
                  url: "https://www.whitehartsouthwark.co.uk",
                },
                {
                  name: "Edami",
                  url: "https://www.instagram.com/edamibakery",
                },
                {
                  name: "Eat the Sunshine . Down the Sun",
                  url: "https://www.instagram.com/etsdts_",
                },
              ]}
            />
            : a Dalston bar in a former picture palace, a Southwark pub with a
            screening room upstairs, a Lebanese bakery in Hackney, and a
            Kennington café with a basement sonic art space.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/about">about page</Link> has been refreshed. It now
            opens with the current figures: how many venues are listing
            something, how many events and showings there are, and how long ago
            the data was last refreshed, with a link to the release history. The
            event sources behind those figures are listed by name. Below that, a
            new section points to what you can do here, from browsing every film
            to keeping a watchlist, and ways to get in touch now come before the
            credits. Oh, and the popcorn pops.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-04",
    changes: [
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://tzkrti.com/en">Tzkrti</Ext>, a ticketing platform
            for Arab and Palestinian culture, which sells tickets for screenings
            at places like{" "}
            <Venue name="Mosaic Rooms" url="https://mosaicrooms.org" />.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Autumn Three",
                  url: "https://www.instagram.com/autumnthree_",
                },
                {
                  name: "The Liberation Centre",
                  url: "https://theliberationcentre.com",
                },
              ]}
            />
            : a studio and listening space in Hackney Wick, and a youth and
            community centre in Brixton.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Norrøna Flagship Store London"
              url="https://www.norrona.com/gb/en/store/norrona-flagship-store-london"
            />
            , the outdoor clothing brand&apos;s new Regent Street shop, which
            hosts ski film nights.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-03",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/">home page</Link> has been redesigned. It opens
            with a few of the week&rsquo;s screenings worth knowing about
            &mdash; a one-off, a 35mm print, a final showing &mdash; each with
            when and where it is, and its trailer where there is one. Below them
            are the week at a glance (how many films, screenings and venues are
            on, and how many showings are on 35mm) and This Week&rsquo;s Picks:
            the screenings the week&rsquo;s summary mentions, with the summary
            itself folded away underneath. Further down, More Than a Screening
            now leads with the occasion itself &mdash; the guest in the room,
            the live score &mdash; on a wide card, as it does on{" "}
            <Link href="/near-me">Near Me</Link>; Last Chance posters show the
            day each run ends; and Sagas &amp; Series is left out in a week with
            only one franchise on.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            The step that works out which films a double bill, marathon or
            franchise event is showing now uses OpenAI&rsquo;s GPT-6.1 Terra
            rather than Google&rsquo;s Gemini. On hand-checked listings it
            matched the best of the nine setups tried, at a third of the cost of
            the best Gemini one. The models the pipeline falls back on have also
            moved off ones that are being retired.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-11-02",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "Mosaic Rooms", url: "https://mosaicrooms.org" },
                {
                  name: "Museum of Youth Culture",
                  url: "https://www.museumofyouthculture.com",
                },
                {
                  name: "Pretty Decent Blackhorse Road",
                  url: "https://prettydecentbeer.co",
                },
                {
                  name: "Pretty Decent Forest Gate",
                  url: "https://prettydecentbeer.co",
                },
                {
                  name: "Pretty Decent Victoria Park",
                  url: "https://prettydecentbeer.co",
                },
              ]}
            />
            : a Cromwell Road gallery, a Camden museum of youth culture, and the
            three taprooms of an east London brewery that each show their own
            film for its Sunday Movie Club.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Bonny Downs Community Association",
                  url: "https://bonnydowns.org",
                },
                { name: "Chats Palace", url: "https://www.chatspalace.com" },
                {
                  name: "Four Corners",
                  url: "https://www.fourcornersfilm.co.uk",
                },
                {
                  name: "Red Door Studios",
                  url: "https://www.throughthereddoor.org",
                },
                {
                  name: "Second Home Spitalfields",
                  url: "https://secondhome.io",
                },
                {
                  name: "St Francis at The Engine Room",
                  url: "https://engineroom.org.uk",
                },
                {
                  name: "The Art House by Acrylicize",
                  url: "https://thearthouse.live",
                },
                { name: "The Bear Church", url: "https://www.thebear.tv" },
                { name: "The Portico", url: "https://www.theportico.uk" },
                {
                  name: "Walworth Living Room",
                  url: "https://www.walworthlivingroom.org",
                },
                {
                  name: "Wapping Powerhouse",
                  url: "https://www.wappingpowerhouse.org",
                },
              ]}
            />
            , from arts centres and churches to community spaces, a workspace
            and a former hydraulic power station.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-30",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Native Spirit Festival"
              url="https://nativespiritfoundation.org/"
            />
            , the annual UK festival of Indigenous film, media and arts, running
            since 2007, whose London programme is an international selection of
            Indigenous-produced films.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Published a report on{" "}
            <Link href="/reports/data-sources-2026">
              where Clusterflick&rsquo;s data comes from
            </Link>
            : every place listings and film data are fetched from, how
            they&rsquo;re fetched, and what each site&rsquo;s robots.txt and
            terms ask of automated visitors.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Added a page about <Link href="/bot">the Clusterflick bot</Link>,
            for anyone who spots it in their logs: what it collects from cinema
            and ticketing websites, how it behaves and how to get in touch.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-27",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            Signed in, a My Watchlist chip in the filters&rsquo; Films row now
            selects the films on your watchlist, so you can combine them with
            any other filter (your watchlist at My Venues, say) without going
            via <Link href="/personalise">Personalise</Link>.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-26",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Duke Street Church",
                  url: "https://www.dukestreetchurch.com",
                },
                {
                  name: "St Mary's Barnes",
                  url: "https://www.stmarybarnes.org",
                },
                {
                  name: "St Paul's West Hackney",
                  url: "https://www.stpaulswesthackney.org",
                },
              ]}
            />
            , churches in Richmond, Barnes and West Hackney whose halls and
            auditoriums host community film screenings.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "Coven", url: "https://worldwidecoven.net/" },
                {
                  name: "Biddle Bros",
                  url: "https://www.instagram.com/biddlebros/",
                },
              ]}
            />
            , a queer nightclub and performance space on Old Compton Street and
            a bar on Lower Clapton Road, both hosting promoter-run film nights.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Hart Shoreditch Hotel",
                  url: "https://hartshoreditch.com/whats-on/",
                },
                {
                  name: "UCL Cruciform Building",
                  url: "https://www.ucl.ac.uk/library/using-library/libraries-and-study-spaces/cruciform-hub",
                },
                {
                  name: "A House for Artists",
                  url: "https://www.instagram.com/ahouseforartists/",
                },
                {
                  name: "Rhizomatic!",
                  url: "https://www.instagram.com/rhizomatic.ldn/",
                },
              ]}
            />
            : a Shoreditch hotel with its own events programme, UCL&apos;s
            former University College Hospital building on Gower Street,
            artists&apos; housing in Barking with a community cinema in its
            ground-floor Living Room, and a creative space in Fish Island.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            The published data has a page of its own,{" "}
            <Link href="/datasets">Datasets</Link>, covering what&rsquo;s in it,
            where to get it and how to tell when it has changed, leaving the{" "}
            <Link href="/data-licence">data licence</Link> to the terms. A new{" "}
            <code>latest.json</code> names just the current releases, to poll
            for new data without fetching the whole index.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Added a <Link href="/datasets/status">data status</Link> page, with
            the release history of both datasets since February 2025: every day
            with a release over the last 90 days, the streaks, and the time of
            day new data lands.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-25",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Romanian Film Festival UK"
              url="https://www.rofilmfest.co.uk/"
            />
            , bringing recent Romanian features, documentaries and restorations
            to the UK with filmmaker and cast Q&amp;As, in London from 2 to 7
            December.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Shoreditch Arts Club"
              url="https://shoreditchartsclub.com"
            />
            , a members&apos; club on Redchurch Street with its own cinema room,
            whose programme mixes screenings with talks, performance and
            installations.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="Sevente" url="https://sevente.co.uk" />, a
            neighbourhood bar and cultural space on Hackney Road that runs its
            own film club nights.
          </>
        ),
      },
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://cinebur.com">Cinebur</Ext>, the app hosts use to
            put on movie nights, including the film nights at{" "}
            <Venue name="Sevente" url="https://sevente.co.uk" /> and{" "}
            <Venue
              name="Shoreditch Arts Club"
              url="https://shoreditchartsclub.com"
            />
            .
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The published data&rsquo;s index now describes every venue, with its
            name, type, address, coordinates and page here, rather than just
            naming its files, and the schema the JSON files follow is published
            beside them. Both are linked from the{" "}
            <Link href="/data-licence">data licence</Link> page.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-22",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="K.C. Continental Stores"
              url="https://www.kccontinentalstores.co.uk"
            />
            , a community-owned cafe and bar on Caledonian Road where Friday
            Knights runs its movie club nights.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "The All Good Bookshop",
                  url: "https://allgoodbookshop.co.uk",
                },
                {
                  name: "Chestnuts Community Centre",
                  url: "https://www.bridgerenewaltrust.org.uk/chestnuts-community-centre",
                },
              ]}
            />
            , a co-operative bookshop on Turnpike Lane and a community centre in
            Chestnuts Park, Tottenham, both venues where Haringey Community
            Cinema puts on screenings.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/haringey-community-cinema">
              Haringey Community Cinema
            </Link>
            , free or pay-what-you-can screenings in Tottenham with guest
            speakers and discussion. Next up is Raoul Peck&apos;s Lumumba for
            Congo Week at{" "}
            <Venue
              name="The Antwerp Arms"
              url="https://www.antwerparms.co.uk"
            />{" "}
            on 24 October.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-20",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival, Venue, VenueList }) => (
          <>
            Added{" "}
            <Festival name="Film Africa" url="https://www.filmafrica.org/" />,
            the Royal African Society&rsquo;s festival of African cinema, from
            23 October to 1 November. It opens and closes at{" "}
            <Venue
              name="BFI Southbank"
              url="https://www.bfi.org.uk/bfi-southbank"
            />{" "}
            and spreads out to partner venues including{" "}
            <VenueList
              items={[
                {
                  name: "Ciné Lumière",
                  url: "https://www.institut-francais.org.uk/cinema/",
                },
                {
                  name: "Riverside Studios",
                  url: "https://riversidestudios.co.uk",
                },
                { name: "Rio Cinema", url: "https://riocinema.org.uk" },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival, Venue, VenueList }) => (
          <>
            Added the{" "}
            <Festival
              name="London Korean Film Festival"
              url="https://www.koreanfilm.co.uk/"
            />
            , a fortnight of new Korean cinema from 2 to 16 November, with its
            galas at{" "}
            <Venue
              name="BFI Southbank"
              url="https://www.bfi.org.uk/bfi-southbank"
            />{" "}
            and screenings at{" "}
            <VenueList
              items={[
                {
                  name: "Institute of Contemporary Arts",
                  url: "https://www.ica.art",
                },
                {
                  name: "Ciné Lumière",
                  url: "https://www.institut-francais.org.uk/cinema/",
                },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added{" "}
            <Festival
              name="MUBI FEST London"
              url="https://mubifest.com/en/london"
            />
            , MUBI&rsquo;s first London festival: three days of previews,
            Q&amp;As and anniversary screenings at{" "}
            <Venue
              name="Hackney Picturehouse"
              url="https://www.picturehouses.com/cinema/hackney-picturehouse"
            />{" "}
            from 13 to 15 November.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added the{" "}
            <Festival
              name="French Film Festival London"
              url="https://www.institut-francais.org.uk/festivals-and-series/french-film-festival-london/"
            />
            , more than 40 films and almost 100 screenings at{" "}
            <Venue
              name="Ciné Lumière"
              url="https://www.institut-francais.org.uk/cinema/"
            />{" "}
            from 18 to 29 November, many of them UK premieres.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added{" "}
            <Festival
              name="French Film Festival UK"
              url="https://frenchfilmfestival.org.uk/"
            />
            , the touring festival of French and francophone cinema, whose 34th
            edition runs from 4 November to 9 December and comes to{" "}
            <Venue
              name="The Gate Picturehouse"
              url="https://www.picturehouses.com/cinema/the-gate"
            />{" "}
            in London.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added the{" "}
            <Festival
              name="Fashion in Film Festival"
              url="https://www.fashioninfilm.com/"
            />
            , which marks its 20th anniversary at{" "}
            <Venue
              name="Ciné Lumière"
              url="https://www.institut-francais.org.uk/cinema/"
            />{" "}
            from 28 November to 6 December, from early cinema to William
            Klein&rsquo;s Who Are You, Polly Maggoo?
          </>
        ),
      },
      {
        tag: "Improvement",
        body: ({ Venue }) => (
          <>
            Screenings at{" "}
            <Venue
              name="Ciné Lumière"
              url="https://www.institut-francais.org.uk/cinema/"
            />{" "}
            now say which festival or season they&rsquo;re part of, so its
            London Korean Film Festival, Film Africa and London Palestine Film
            Festival screenings appear on those festivals&rsquo; pages.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-19",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Unrestricted View Horror Film Festival"
              url="https://uvff.co.uk/uvhff-2026"
            />
            , a week of independent horror features and shorts from 26 October
            to 1 November, opening at Everyman Screen on the Green and running
            through Islington and Crouch End to the Hen &amp; Chickens Theatre.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="London Action Resource Centre"
              url="https://larc.noblogs.org"
            />
            , a collectively run Whitechapel building whose main hall hosts
            screenings by grassroots groups.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/feminist-fightback-film-club">
              Feminist Fightback Film Club
            </Link>
            , the monthly screenings of the London feminist collective. Next up
            is Rose Glass&apos;s Saint Maud at{" "}
            <Venue
              name="The People's Letters Bookshop"
              url="https://peoplesletters.org"
            />{" "}
            on 23 October, with donations on the door.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-18",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="SIFFA: Independent International Film Festival & Awards"
              url="https://siffafestival.co.uk/"
            />
            , bringing independent features, documentaries and shorts from
            around the world to Vue Piccadilly from 19 to 22 November, with
            filmmaker Q&amp;As and the IRIDA awards.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-17",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/catalogue">catalogue</Link> and{" "}
            <Link href="/planner">planner</Link> now keep your filters in the
            address, so going from the grid to a film, on to a name in its cast
            and then back returns you to the grid as you left it.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-14",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="QUEERHUB Film Festival"
              url="https://queerhub.uk/festival"
            />
            , a festival of new queer short films with filmmaker Q&amp;As,
            screening over two evenings at the London Film School on 23 and 24
            October.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-12",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue name="Plaza Camden" url="https://www.plazacamden.com" />, a
            1937 super cinema on Parkway reopened as an arts space, with film
            alongside theatre, music and art.
          </>
        ),
      },
      {
        tag: "New source",
        body: ({ Venue }) => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://www.skiddle.com">Skiddle</Ext>, the ticketing
            site, including any film nights{" "}
            <Venue name="Plaza Camden" url="https://www.plazacamden.com" />{" "}
            sells there.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Double bills, marathons and shorts programmes now count as the films
            they screen, so they turn up when you filter by genre, director or
            cast, and on the <Link href="/genres">genre pages</Link>.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-11",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="EbonyLife Place London"
              url="https://ebonylifeplacelondon.com"
            />
            , a Wandsworth Road home for Black and African culture whose Amani
            Auditorium screens Nollywood, African and diaspora cinema.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Kingston Museum"
              url="https://www.kingstonheritage.org.uk"
            />
            , the borough&apos;s 1904 museum and home of its Eadweard Muybridge
            collection.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-10",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Women and the World International Film Festival"
              url="https://www.iffww.com/"
            />
            , bringing fiction features, documentaries and shorts to London from
            5 to 12 November, alongside panels and masterclasses, with a focus
            this year on the role of women in shaping peace, security and
            defence.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Firmdale Ham Yard Hotel"
              url="https://www.firmdalehotels.com/hotels/ham-yard-hotel"
            />
            , a Soho hotel whose 190-seat theatre hosts festival galas and
            one-off screenings.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added <Link href="/film-clubs/kinoema">Kinoema</Link>, which runs
            relaxed, accessible screenings with discussions and Q&amp;As. Next
            up is Flesh and Fear, an anthology of horror shorts by disabled
            women filmmakers, with Sick Girl Films and Girls in Film at{" "}
            <Venue name="Kiln Theatre" url="https://kilntheatre.com" /> on 31
            October.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-09",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London International Animation Festival"
              url="https://liaf.org.uk/"
            />
            , the UK&rsquo;s largest animation festival, screening independent
            animation from around the world at venues across London from late
            November.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Anomalous Space",
                  url: "https://anomalous.co.uk/space",
                },
                {
                  name: "Peckham Oasis Gallery",
                  url: "https://www.instagram.com/peckhamoasisgallery/",
                },
                {
                  name: "Cafe OTO",
                  url: "https://www.cafeoto.co.uk",
                },
                {
                  name: "Hartfield Hub",
                  url: "https://hartfieldhub.com",
                },
              ]}
            />
            : a hire venue in Georgian townhouses on Pentonville Road, a
            charity-run art space in the railway arches under Peckham Rye
            station, Dalston&rsquo;s home for experimental and improvised music,
            which slips the odd film in among its gigs, and a pair of photo and
            event studios in Wimbledon.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-08",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Turn Up Film Festival"
              url="https://turnupfilmfestival.com/"
            />
            , London&rsquo;s student film festival, screening work by students
            and recent graduates at Regent Street Cinema from 12 to 16 January.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-05",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            The venue filters on the <Link href="/catalogue">catalogue</Link>{" "}
            and <Link href="/planner">planner</Link> can now find what&rsquo;s
            on near any Tube, Overground, Elizabeth line or DLR station, or near
            a venue, as well as near you, so you can plan around where
            you&rsquo;ll be rather than where you are. Pick &ldquo;Near a
            Station…&rdquo;, search for one, and choose how far you&rsquo;ll go:
            half a mile up to three, or Auto, which widens until it finds ten
            venues. &ldquo;Near Me&rdquo; (formerly &ldquo;Venues near
            me&rdquo;) is still one tap, and both remember the place, so the
            filters read &ldquo;Near King&rsquo;s Cross St. Pancras&rdquo; and
            you can change the distance without starting again. Station
            locations come from{" "}
            <Ext href="https://tfl.gov.uk/info-for/open-data-users/">
              TfL Open Data
            </Ext>
            .
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            &ldquo;Playing at&rdquo; on a film&rsquo;s page now follows your
            filters, listing only the venues whose showings appear below it, and
            says how many of the film&rsquo;s venues that is, with a Show all to
            see the rest.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-04",
    changes: [
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from the events listings of{" "}
            <Ext href="https://haringey.gov.uk/events">Haringey</Ext>,{" "}
            <Ext href="https://www.kingston.gov.uk/events">Kingston</Ext> and{" "}
            <Ext href="https://www.southwark.gov.uk/southwark-presents">
              Southwark
            </Ext>{" "}
            councils, and from{" "}
            <Ext href="https://www.lovecamden.org/whats-on">Love Camden</Ext>,
            Camden&rsquo;s culture guide, which between them carry the
            boroughs&rsquo; library screenings and community film nights.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Camden Town Hall",
                  url: "https://spaces.townhall.co.uk",
                },
                {
                  name: "Christ Church Surbiton Hill",
                  url: "https://www.ccsurbiton.org",
                },
                {
                  name: "Hornsey Library",
                  url: "https://haringey.gov.uk/libraries/libraries-haringey/hornsey-library",
                },
                {
                  name: "Kingston Methodist Church",
                  url: "https://www.kingstonmethodist.church",
                },
                {
                  name: "Kingston University Town House",
                  url: "https://www.kingston.ac.uk/aboutkingstonuniversity/location/penrhyn-road/town-house/",
                },
                {
                  name: "Kurdish Community Centre",
                  url: "https://www.facebook.com/KurdishCommunityCentre/",
                },
                {
                  name: "Marcus Garvey Library",
                  url: "https://haringey.gov.uk/libraries/libraries-haringey/marcus-garvey-library",
                },
                {
                  name: "Muswell Hill Library",
                  url: "https://haringey.gov.uk/libraries/libraries-haringey/muswell-hill-library",
                },
                {
                  name: "New Malden Library",
                  url: "https://libraries.kingston.gov.uk/digital-content/libraries/library-branches/new-malden",
                },
                {
                  name: "Nunhead Library",
                  url: "https://www.southwark.gov.uk/culture-and-sport/libraries/find-library/nunhead-library",
                },
                {
                  name: "Tudor Drive Library",
                  url: "https://libraries.kingston.gov.uk/digital-content/libraries/library-branches/tudor-drive",
                },
                {
                  name: "Una Marson Library",
                  url: "https://www.southwark.gov.uk/culture-and-sport/libraries/find-library/una-marson-library",
                },
                {
                  name: "Wood Green Library",
                  url: "https://haringey.gov.uk/libraries/libraries-haringey/wood-green-library",
                },
              ]}
            />
            : public libraries, churches, a community centre, a university
            building and a restored town hall, all found through the new council
            listings.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-10-01",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="Joe Allen" url="https://www.joeallen.co.uk" />,
            the Covent Garden theatreland brasserie, for its Sunday mystery
            movie screenings.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Redesigned the filters on the{" "}
            <Link href="/catalogue">catalogue</Link> and{" "}
            <Link href="/planner">planner</Link>. Dates, venues and event types
            are always in view, and everything that used to be tucked under More
            Event Options now has a row of its own beside them, each saying what
            it&rsquo;s set to, so every filter can be found without opening
            anything. A strip along the top shows every filter narrowing your
            results, including the default date window, and each can be removed
            or jumped to with a tap.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            The search box in the filters now finds filters as well as films.
            Type &ldquo;subs&rdquo;, &ldquo;70mm&rdquo;, &ldquo;horror&rdquo;, a
            director, a film club or a venue and it offers the matching filter
            to pick, while still searching titles as you type.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Signed in, you can now hide the films you&rsquo;ve seen from the{" "}
            <Link href="/catalogue">catalogue</Link> and{" "}
            <Link href="/planner">planner</Link>, with a switch at the top of
            the filters. Film pages still show every showing, since opening a
            film you&rsquo;ve seen means you came for it.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/film-clubs">film clubs</Link> page now leads with
            what&rsquo;s on: a Next up row of each club&rsquo;s next screening,
            then the clubs with films showing, grouped by the kind of club and
            each with a fan of posters from its programme and its next date.
            Clubs with nothing on for now are listed by name at the end.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/festivals">festivals</Link> page now opens with the
            biggest festival on this week (or the next to start) and its films,
            followed by a timeline of the festivals in the coming weeks, then
            what&rsquo;s on this week and what&rsquo;s coming up. The{" "}
            <Link href="/lists">lists</Link> page uses the same poster cards for
            lists with films showing.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-30",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Added rating filters to the <Link href="/catalogue">catalogue</Link>{" "}
            and <Link href="/planner">planner</Link>: set a minimum Letterboxd,
            IMDb or Rotten Tomatoes score under More Event Options to see only
            the films rated above it. The <Link href="/lists">lists</Link> from
            each site now link to everything showing that it rates highly.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Critics&rsquo; Picks on the <Link href="/">home page</Link> is now
            Highly Rated, and it and Marathons &amp; Double Bills each have a
            See all link to everything they&rsquo;re picked from, not just the
            handful that fit in the row.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Film clubs and festivals can now be explored in the{" "}
            <Link href="/catalogue">catalogue</Link> and the{" "}
            <Link href="/planner">planner</Link>. Every{" "}
            <Link href="/film-clubs">film club</Link> and{" "}
            <Link href="/festivals">festival</Link> page has Explore and Plan
            buttons, and the links keep up as new screenings are announced. You
            can also pick clubs and festivals under More Event Options in the
            filters, alongside everything else there.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            On a phone, the summary of your filters at the top of the catalogue
            and planner now uses the full width of the header and runs to two
            lines, so a club, festival or director you&rsquo;ve picked is no
            longer cut off after a couple of words.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-28",
    changes: [
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/window-seat-cinema-club">
              Window Seat Cinema Club
            </Link>
            , which screens world cinema in its original language with English
            subtitles at venues across London. Next up is Amélie at{" "}
            <Venue name="London Film School" url="https://lfs.org.uk" /> on 12
            October.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added the{" "}
            <Link href="/film-clubs/london-australian-film-society">
              London Australian Film Society
            </Link>
            , screening Australian films in London since 1973. Next up is its
            All My Friends double bill at{" "}
            <Venue
              name="Finsbury Park Picturehouse"
              url="https://www.picturehouses.com/cinema/finsbury-park"
            />{" "}
            on 4 October, with a Q&amp;A.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Art Hub Studios",
                  url: "https://www.arthub.org.uk",
                },
                {
                  name: "Central Film School",
                  url: "https://www.centralfilmschool.com",
                },
                {
                  name: "House of Annetta",
                  url: "https://houseofannetta.org",
                },
                {
                  name: "Palestine House",
                  url: "https://palestinehouse.org",
                },
              ]}
            />
            : artist-run studios in New Cross, a film school in a former
            Stockwell music hall, a Spitalfields house exploring land and
            ownership, and a Palestinian cultural hub on High Holborn.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added the{" "}
            <Venue
              name="Southbank Centre"
              url="https://www.southbankcentre.co.uk"
            />
            , whose Royal Festival Hall hosts the London Film Festival&apos;s
            gala screenings.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Armenian Institute",
                  url: "https://www.armenianinstitute.org.uk",
                },
                {
                  name: "Bird House Brewery",
                  url: "https://birdhousebrewing.com",
                },
                {
                  name: "Blondies Brewery",
                  url: "https://blondiesbar.co.uk",
                },
                {
                  name: "Blown Away Studios",
                  url: "https://www.instagram.com/blownawaystudios/",
                },
                {
                  name: "Canada Water Library",
                  url: "https://www.southwark.gov.uk/culture-and-sport/libraries/find-library/canada-water-library",
                },
                {
                  name: "Central Saint Martins",
                  url: "https://www.arts.ac.uk/colleges/central-saint-martins/student-life-at-csm/facilities/platform-theatre",
                },
                {
                  name: "Enfield Town Library",
                  url: "https://www.enfield.gov.uk/services/libraries/library-meeting-rooms-for-hire/enfield-town-library",
                },
                {
                  name: "Gunnersbury Park Museum",
                  url: "https://www.visitgunnersbury.org/museum",
                },
                {
                  name: "Hundred Years Gallery",
                  url: "http://hundredyearsgallery.co.uk",
                },
                {
                  name: "Institute of Advanced Legal Studies",
                  url: "https://ials.sas.ac.uk",
                },
                {
                  name: "Karamel N22",
                  url: "https://www.collage-arts.org/karamel-n22/",
                },
                {
                  name: "Live At St Giles",
                  url: "https://www.liveatstgiles.com/whats-on",
                },
                {
                  name: "London College of Communication",
                  url: "https://www.arts.ac.uk/colleges/london-college-of-communication",
                },
                {
                  name: "Minet Library",
                  url: "https://www.lambeth.gov.uk/libraries-0/minet-library",
                },
                {
                  name: "Moylett's",
                  url: "https://moyletts.co.uk",
                },
                {
                  name: "Nell of Old Drury",
                  url: "https://www.nellofolddrury.co.uk",
                },
                {
                  name: "Osterley Park and House",
                  url: "https://www.nationaltrust.org.uk/visit/london/osterley-park-and-house",
                },
                {
                  name: "SOAS University of London",
                  url: "https://www.soas.ac.uk",
                },
                {
                  name: "St Gabriel's Church Aldersbrook",
                  url: "https://www.stgabrielsaldersbrook.org.uk",
                },
                {
                  name: "Swiss Cottage Library",
                  url: "https://www.camden.gov.uk/swiss-cottage-library",
                },
                {
                  name: "The Natural Philosopher",
                  url: "https://www.naturalphilosopher.co.uk",
                },
                {
                  name: "UCL Garwood Lecture Theatre",
                  url: "https://studentsunionucl.org/whats-on/venue/garwood-lecture-theatre-south-wing",
                },
              ]}
            />
            : pubs, breweries, libraries, universities, galleries, churches, a
            museum and a National Trust estate, all hosting film nights, from
            horror seasons and live silent films to outdoor cinema.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: ({ Festival }) => (
          <>
            The{" "}
            <Festival
              name="BFI London Film Festival"
              url="https://www.bfi.org.uk/london-film-festival"
            />{" "}
            programme now comes straight from the festival, so every screening
            is listed at BFI Southbank, the BFI IMAX, Curzon Soho, Vue West End
            and the Royal Festival Hall, not only at the venues that publish the
            festival themselves.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-27",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Added My Venues. Press My venue on any{" "}
            <Link href="/venues">venue&rsquo;s page</Link> to save it, then pick
            My Venues under Venues in the filters to see only what&rsquo;s on at
            your favourites. They&rsquo;re listed on{" "}
            <Link href="/personalise">Personalise</Link>, with a link to
            everything showing at them.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Phoenix Rising International Film Festival"
              url="https://www.priff.co.uk/"
            />
            , three days of independent short films from 12 to 15 November.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "London Film School",
                  url: "https://lfs.org.uk",
                },
                {
                  name: "Proposition Bethnal Green",
                  url: "https://www.propositionstudios.com",
                },
              ]}
            />
            , the UK&rsquo;s oldest film school and an arts charity&rsquo;s
            studios and galleries on Cambridge Heath Road.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Importing from Letterboxd now brings in your whole watchlist or
            watched list, not just the films showing now. Films that
            aren&rsquo;t showing are looked up on TheMovieDB, and any it
            can&rsquo;t find are listed so you can search for them. Find it
            under Manage lists on <Link href="/personalise">Personalise</Link>.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-26",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Your lists aren&rsquo;t limited to what&rsquo;s showing any more.
            Search for any film under Manage lists on{" "}
            <Link href="/personalise">Personalise</Link> and add it to your
            watchlist, or to the films you&rsquo;ve seen.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/near-me">Near Me</Link> page now starts with your
            locals: the closest cinemas with more than five screenings this
            week, what&rsquo;s on at each next, and the film clubs they host.
            Under them are the home page&rsquo;s critics&rsquo; picks, one-off
            screenings, new additions, double bills and last chances, all
            limited to cinemas near you. A &ldquo;What&rsquo;s on near me
            today&rdquo; button opens the catalogue with that filter already
            set. The map now zooms to your nearest cinemas rather than a
            two-mile circle.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London Palestine Film Festival"
              url="https://www.palestinefilm.org.uk/"
            />
            , which returns to cinemas across London from 13 to 27 November.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-25",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            You can now keep a watchlist and a list of films you&rsquo;ve seen.
            Every film&rsquo;s page has buttons under the poster to add it to
            either, and <Link href="/personalise">Personalise</Link> shows both
            lists split into what&rsquo;s showing now and what isn&rsquo;t.
            Marking a film seen takes it off the watchlist. There&rsquo;s no
            password or sign-up form: enter your email and follow the link it
            sends you, which creates the account the first time.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-24",
    changes: [
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/deptford-cinema">Deptford Cinema</Link>, the
            volunteer-run, not-for-profit community cinema that spent six years
            on Deptford Broadway and now screens as pop-ups, with a monthly
            residency at{" "}
            <Venue name="The Brookmill" url="https://www.thebrookmill.co.uk" />.
            Next up is Daisies there on 27 September.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="UK Jewish Film Festival"
              url="https://ukjewishfilm.org/"
            />
            , whose 30th edition runs across London from 5 to 15 November.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-23",
    changes: [
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://luma.com">Luma</Ext>, the events platform, where
            a lot of London&rsquo;s film clubs put their listings.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Better Space",
                  url: "https://www.betterspace.london",
                },
                {
                  name: "Frequency Coffee Camden Passage",
                  url: "https://frequencycoffee.com",
                },
                {
                  name: "The Exchange NW1",
                  url: "https://exchangenw1.com",
                },
                {
                  name: "The Roof Gardens",
                  url: "https://www.theroofgardens.com",
                },
                {
                  name: "The Trafalgar",
                  url: "https://www.thetrafalgarchelsea.com",
                },
                { name: "triplebond", url: "https://triple-bond.co.uk" },
                { name: "Woolwich Works", url: "https://www.woolwich.works" },
              ]}
            />
            , seven places running film clubs that keep their listings on Luma —
            a Clerkenwell coworking space, an Angel coffee shop, a Marylebone
            studio hub, the Kensington roof gardens, a pub on the King&apos;s
            Road, a wellness club off Marylebone Lane, and the arts centre on
            the Royal Arsenal.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/korean-film-club">Korean Film Club</Link>,
            sharing Korean cinema and the stories of the diaspora, with history
            and culture experts brought in around each film. Their September
            edition is at{" "}
            <Venue name="The Exchange NW1" url="https://exchangenw1.com" /> on
            29 September.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added <Link href="/film-clubs/ai-movie-club">AI Movie Club</Link>,
            free monthly screenings of films about artificial intelligence and
            what it means to be human, each opened by a short talk from a guest
            working in AI. Next up is The Matrix at{" "}
            <Venue
              name="Kensington Central Library"
              url="https://www.rbkc.gov.uk/libraries"
            />{" "}
            on 24 September.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/anti-brainrot-club">
              ANTI-BRAINROT CLUB
            </Link>
            , a London community for getting off your phone and meeting
            like-minded people, whose film nights pair a screening with a
            discussion afterwards. Their next is Parasite at{" "}
            <Venue
              name="Close-Up Film Centre"
              url="https://www.closeupfilmcentre.com"
            />{" "}
            on 10 October.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-21",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            A new <Link href="/planner">planner</Link> for working out what you
            can actually get to. Where the <Link href="/catalogue">films</Link>{" "}
            page asks what&rsquo;s on, the planner takes one day at a time and
            gives each film a row, with all its screening times that day laid
            side by side &mdash; so once you&rsquo;ve narrowed things to a few
            cinemas and a handful of candidates, you can see when each is on
            without opening a page per film. Switch to &ldquo;By time&rdquo; and
            the same day is grouped by the hour things start instead, for when
            you know when you&rsquo;re free and want to see what fits. It uses
            the same filters as the films page, so whatever you&rsquo;ve set on
            one carries across to the other.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            The films page has moved to{" "}
            <Link href="/catalogue">/catalogue</Link>, which sits better beside
            the planner: they&rsquo;re two views of the same listings, one
            browsing everything that&rsquo;s on and one working out a single
            day. Old links to <code>/films</code> still work &mdash; filters and
            all.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Screenings that have already started are now hidden by default
            &mdash; a showing you can&rsquo;t get to is no help deciding what to
            see. If you do want them, &ldquo;Hide past showings&rdquo; in the
            filter panel turns them back on.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The search and filters on the <Link href="/catalogue">films</Link>{" "}
            page now stay at the top as you scroll, so you can refine a search
            from halfway down the grid rather than scrolling back up first. The
            planner&rsquo;s day controls sit in the same spot, so switching
            between the two keeps everything where you left it.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-18",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Films can now be filtered by{" "}
            <Link href="/catalogue">director and cast</Link>. Every name on a
            film&rsquo;s page is a link, so &ldquo;what else has she got
            on?&rdquo; is one click rather than a fresh search, and the filter
            panel has a search box for each. There are deliberately no director
            pages: at any moment about five in six directors have exactly one
            film showing in London, so a page each would mostly be a synopsis
            you can already read on the film&rsquo;s own page.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Searching a name now finds the person rather than shrugging. Type
            &ldquo;Scorsese&rdquo; into the <Link href="/catalogue">films</Link>{" "}
            search and, with no film by that name, the site offers his films
            instead. Where a surname belongs to two different people it offers
            both rather than picking one &mdash; &ldquo;Pacino&rdquo; turns up
            Al and Julie, whoever has more on leading &mdash; and where it
            belongs to twenty-seven, as &ldquo;John&rdquo; does, it offers
            neither, because a name that fits that many people names none of
            them.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Names survive a typo now. &ldquo;Mark Hammill&rdquo; and
            &ldquo;Scorsesee&rdquo; find the person they are one letter from,
            both in the <Link href="/catalogue">films</Link> search and in the
            cast and crew boxes in the filter panel, where a misspelling used to
            answer with nothing at all. Only the closest names are offered, so a
            near-miss is read the same way a correct spelling is: one name is
            that person, two are two people worth choosing between, and a
            surname shared by a crowd is still nobody in particular.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            When a filtered list comes back with only a film or two, a line
            underneath now says what the date range is keeping out &mdash;
            search for Mark Hamill and you get The Wild Robot this week, with
            three more waiting in December. The dates are the easiest filter to
            forget you have set, because everything starts out showing the next
            seven days. It stays out of the way of a full list: this is a note
            about an answer that looks complete and isn&rsquo;t, not a
            suggestion that something has gone wrong.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-17",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Windrush International Caribbean Film Festival"
              url="https://www.instagram.com/windrush_fest"
            />
            , which grew out of the UK&rsquo;s Windrush Caribbean Film Festival
            and this year runs internationally for the first time &mdash; across
            the UK, Canada and Trinidad &amp; Tobago from 24 September to 30
            October, under the banner &ldquo;Changing the Game&rdquo;. The
            London programme is co-presented with Black History Walks and the
            BFI&rsquo;s African Odysseys, opening with a celebration of Sir
            Horace Ov&eacute;.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-16",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added{" "}
            <Festival
              name="Ealing Film Festival"
              url="https://ealingfilmfestival.com"
            />
            , &ldquo;shining a spotlight on emerging filmmaking talent&rdquo;
            with a mission to &ldquo;give the next generation of filmmakers a
            platform and audience, as well as a forum to meet like-minded
            industry professionals&rdquo;. Founded in 2020 by Annemarie
            Flanagan, Alan Granley and Peter Gould, it shows shorts by emerging
            and established filmmakers &mdash; many of them students at
            Ealing&rsquo;s University of West London and MetFilm School &mdash;
            drawn from 458 submissions across more than 40 countries last year.
            This year&rsquo;s festival opens at{" "}
            <Venue name="ActOne Cinema" url="https://actonecinema.co.uk" /> on
            15 October with two Homegrown screenings of &ldquo;stories born and
            bred in West London&rdquo;, ahead of further days at cinemas around
            the borough.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="Folklore" url="https://folklorehoxton.co.uk" />,
            a Hackney Road live music venue on the edge of Hoxton, where the
            film nights are put on by promoters hiring the room.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/witch-of-popcorn">
              The Witch Of Popcorn
            </Link>
            , interactive B-movie nights of &ldquo;gags, games &amp;
            cabaret&rdquo; where host Loose Willis riffs live over the film and
            the audience is there to take part, with special performances,
            trivia and prizes around the screening. Their next night is at{" "}
            <Venue name="Folklore" url="https://folklorehoxton.co.uk" /> on 13
            October.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-14",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added{" "}
            <Festival
              name="Erotic Film Festival London"
              url="https://eroticfilmfestivallondon.com"
            />
            , which is &ldquo;here to showcase bold, beautifully crafted films
            that explore desire, intimacy, and human connection&rdquo; and calls
            itself &ldquo;the beginning of a movement that recognises erotic
            cinema as one of the most vital, under-explored frontiers in
            contemporary cinema&rdquo;. It programmes shorts of 31 minutes or
            less in any genre, &ldquo;from documentary to sci-fi, fantasy to
            kink, animation to experimental&rdquo;, grouped into curated
            programmes and competing for a Film of the Festival award, a Special
            Mention and an Audience Award voted for in the room. The 2026
            edition runs 1 and 2 October, at{" "}
            <Venue
              name="Coldharbour Blue"
              url="https://www.coldharbourblue.com/events"
            />{" "}
            in Loughborough Junction and{" "}
            <Venue name="The Bath House" url="https://thebathhouse.co" /> in
            Hackney Wick, with exhibitions, live performances, talks and
            workshops alongside the films. Neither venue has published its
            October listings yet, so the programme will fill out over the coming
            weeks.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-11",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="The O2" url="https://www.theo2.co.uk" />, the
            Greenwich Peninsula arena, where films turn up as live-to-picture
            events played to a full orchestra.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-10",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue name="The Mall Tavern" url="https://www.themalltavern.com" />
            , a Kensington pub whose downstairs room hosts Midweek Cinema on the
            third Wednesday of every month.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-09",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added the{" "}
            <Festival
              name="London Breeze Film Festival"
              url="https://londonbreezefilmfestival.com"
            />
            , &ldquo;a breath of fresh air on the international film festival
            circuit&rdquo;. Founded in 2016 as the Barnes Film Festival and
            BIFA-qualifying since 2021, it showcases emerging filmmakers and
            award-winning films from the UK and abroad. The eleventh edition
            runs 21 to 25 October, opening with a gala at{" "}
            <Venue
              name="Regent Street Cinema"
              url="https://www.regentstreetcinema.com"
            />
            , spending the weekend at{" "}
            <Venue
              name="The Garden Cinema"
              url="https://www.thegardencinema.co.uk"
            />{" "}
            and closing with the awards at{" "}
            <Venue
              name="Riverside Studios"
              url="https://riversidestudios.co.uk"
            />
            , with industry roundtables and networking sessions running
            alongside the screenings.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-08",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Stockwell Park Community Centre"
              url="https://www.thetrust.org.uk"
            />
            , a charity-run community centre on Aytoun Place in Stockwell with a
            hall for hire, a community café and a media studio, where visiting
            film programmes put on screenings.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Staffordshire St"
              url="https://www.staffordshirest.com"
            />
            , a not-for-profit arts space and artists&apos; studios in Peckham,
            where STST Film Club screens experimental and archival film.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-09-07",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival, Venue }) => (
          <>
            Added the{" "}
            <Festival
              name="London Independent Film Festival"
              url="https://liff.org"
            />
            , founded in 2004 and devoted to &ldquo;first- and second-time
            filmmakers telling amazing stories with limited budgets&rdquo;.
            Unusually it runs twice a year, spring and autumn, both editions at
            the{" "}
            <Venue
              name="Genesis Cinema"
              url="https://www.genesiscinema.co.uk"
            />{" "}
            on Mile End Road. The autumn edition runs 2 to 11 October, with ten
            days of premieres from almost a hundred filmmakers, awards for the
            best low-budget, micro-budget and no-budget features, and industry
            sessions alongside the screenings.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-31",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="The People's Letters Bookshop"
              url="https://peoplesletters.org"
            />
            , a worker-led co-operative bookshop and community space on
            Cambridge Heath Road in Bethnal Green, set up by booksellers who
            unionised at their former shop and rebuilt as a co-op after it
            closed. Its events room runs screenings alongside book launches,
            workshops and book clubs.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-28",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="BFI London Film Festival"
              url="https://www.bfi.org.uk/london-film-festival"
            />
            , the UK&rsquo;s biggest film event &mdash; running every October
            since 1957, when it opened at the newly built National Film Theatre
            with a programme of films already acclaimed elsewhere. The 70th
            edition runs 7 to 18 October, with galas at the Royal Festival Hall,
            the competition programme at BFI Southbank, and screenings at BFI
            IMAX, Curzon Soho, the ICA, the Prince Charles and Vue West End. The
            programme is announced on 2 September, so listings will fill out
            over the coming weeks.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival name="FrightFest" url="https://www.frightfest.co.uk" />,
            &ldquo;the UK&rsquo;s No.1 horror &amp; fantasy film festival&rdquo;
            &mdash; founded in 2000 at the Prince Charles Cinema to give the UK
            an answer to Sitges and Brussels, and now an annual takeover of
            Leicester Square across the August bank holiday weekend. The 27th
            edition runs 27 to 31 August at the ODEON Luxe Leicester Square and
            ODEON Luxe West End, with eighty-two features across five screens.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-26",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="Tibet Film Festival London"
              url="https://www.tibetfilmfestival.org/london"
            />
            , the London edition of what calls itself the only film festival
            featuring contemporary Tibetan cinema — founded in Z&uuml;rich in
            2009, brought here in 2019 by Kunsang Kelden and Dechen Pemba, and
            run by volunteers who have moved it from Deptford Cinema to the
            Genesis, the Rio and beyond. The 2026 edition runs 25 to 27
            September.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-25",
    changes: [
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Link href="/film-clubs/never-watching-movies">
              Never Watching Movies
            </Link>
            , diaspora film curated by Zain Gibson, social media manager at the{" "}
            <Venue name="Rio Cinema" url="https://riocinema.org.uk" /> and one
            of several clubs the Rio&apos;s own staff run out of the building.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-24",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="The South London Film Festival"
              url="https://www.southlondonfilmfest.co.uk/"
            />
            , the not-for-profit that calls itself the official film festival of
            South London and runs at the Ritzy in Brixton from 12 to 27
            September — an official awards showcase, UK premieres and live
            Q&amp;As, programmed from open submissions that are free to enter
            for students.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-23",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Perivale Community Hive",
                  url: "https://perivalehive.co.uk",
                },
                {
                  name: "Shoreditch Library",
                  url: "https://hackney.gov.uk/shoreditch-library/",
                },
                {
                  name: "North Kensington Library",
                  url: "https://www.rbkc.gov.uk/libraries-0/your-local-library/north-kensington-library",
                },
                {
                  name: "Whitton Library",
                  url: "https://www.richmond.gov.uk/whitton_library",
                },
                {
                  name: "Leyton Library",
                  url: "https://www.walthamforest.gov.uk/libraries/local-libraries/leyton-library",
                },
                {
                  name: "Leytonstone Library",
                  url: "https://www.walthamforest.gov.uk/libraries/local-libraries/leytonstone-library",
                },
              ]}
            />
            , six London libraries with a film club going on between the shelves
            — classic films and National Theatre broadcasts in Hoxton, heritage
            month seasons on Ladbroke Grove, a festival of shorts in Whitton,
            kids&apos; clubs either side of Leyton, and Silver Screenings at the
            volunteer-run library Perivale rescued for itself.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="Union Chapel" url="https://unionchapel.org.uk" />
            , the Islington chapel that is a working church, an award-winning
            music venue and a homelessness charity at once, and where the Ocean
            and Banff mountain film festivals pitch up on tour.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Building Centre"
              url="https://www.buildingcentre.co.uk"
            />
            , the built-environment gallery on Store Street, where a new film
            club screens films about architecture and urban life — it opened
            with Tati&apos;s Playtime.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue name="Algha's Plantroom" url="https://www.plantroom.space" />
            , a cultural space on the second floor of Algha Works on Fish
            Island, home to Blackney Wick Film Club and its themed nights of
            film and sound system.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue name="HKUK Kingston Community Centre" url="https://hk.uk" />,
            the old Kingston telephone exchange turned community centre by Hong
            Kongers who had recently moved to the area, screening
            Cantonese-language films with Q&amp;As.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Greener and Cleaner",
                  url: "https://www.greenerandcleaner.co.uk",
                },
                {
                  name: "Morland Community Hall",
                  url: "https://communityhalls.hackney.gov.uk/venues/19-morland-community-hall",
                },
              ]}
            />
            , a sustainability hub tucked into a Bromley shopping centre running
            an environmental film cafe, and a Hackney estate hall where the
            residents run their own film club.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Langthorne Park",
                  url: "https://www.walthamforest.gov.uk/libraries-arts-parks-and-leisure/parks-and-open-spaces/langthorne-park",
                },
                {
                  name: "Stoneydown Park",
                  url: "https://www.walthamforest.gov.uk/libraries-arts-parks-and-leisure/parks-and-open-spaces/our-other-parks",
                },
              ]}
            />
            , two Waltham Forest parks where Stow Film Lounge sets up its
            open-air cinema over the summer — an amphitheatre in Leytonstone
            named after a long-gone Stratford abbey, and Walthamstow&apos;s
            ornamental gardens off Pretoria Avenue.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Alexandra Palace Theatre"
              url="https://www.alexandrapalace.com/theatre/"
            />
            , the Victorian auditorium on the hill in Haringey that spent a
            stint as a cinema, then eighty years shut and quietly decaying,
            before reopening with the decay left on show — films turn up there
            played to a live band.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Ognisko Polskie"
              url="https://www.ogniskopolskie.org.uk"
            />
            , the Polish Hearth Club in South Kensington, open since 1939, whose
            KinoKlub shows recent Polish cinema in the ballroom with dinner
            beforehand.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="The Well Walk Theatre"
              url="https://www.thewellwalktheatre.com"
            />
            , a 50-seat family theatre, bookshop and cafe in Hampstead, where
            the Cine Club runs vintage animation and silent-era films with live
            musical accompaniment.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="The Mildmay Club" url="https://mildmay.club" />,
            the Newington Green members&apos; club that has been radical since
            1888 and on screen ever since — the Krays films, Vera Drake, Made in
            Dagenham — and now shows the occasional film of its own.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-21",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue name="Big Penny Social" url="https://bigpennysocial.co.uk" />
            , the Walthamstow beer hall and events space in the old
            Truman&apos;s Social Club, where Deeper Into Movies puts on family
            screenings and music documentaries.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Bojangles Brasserie",
                  url: "https://wearebojangles.com",
                },
                {
                  name: "Green Alley Studios",
                  url: "https://www.instagram.com/green_alley_studios",
                },
                {
                  name: "Orchard Dry Dock",
                  url: "https://www.goodluckhope.com",
                },
                { name: "Oslo Hackney", url: "https://www.oslohackney.com" },
                {
                  name: "Polish Social and Cultural Association POSK",
                  url: "https://posk.org",
                },
                { name: "The Bedford", url: "https://thebedford.com" },
                {
                  name: "The Cyprus High Commission",
                  url: "http://www.cyprusinuk.com",
                },
                {
                  name: "The Griffin",
                  url: "https://www.griffinwhetstone.pub",
                },
                {
                  name: "Tower Bridge Collective",
                  url: "https://towerbridgecollective.co.uk",
                },
                {
                  name: "Upminster Windmill",
                  url: "https://www.upminsterwindmill.org",
                },
              ]}
            />
            , ten more places whose screenings only ever surface on the
            ticketing platforms — among them a Grade II* smock mill running
            outdoor cinema under its sails, the largest Polish centre in Western
            Europe, a rediscovered dry dock at the mouth of the Lea, and the
            Cyprus High Commission&apos;s nights of Cypriot film in St
            James&apos;s Square.
          </>
        ),
      },
      {
        tag: "New film club",
        body: ({ Venue }) => (
          <>
            Added <Link href="/film-clubs/reel-talk">Reel Talk</Link>, East
            Croydon Cool&apos;s sociable film club for locals who like bold
            movies and big conversations, run in partnership with the{" "}
            <Venue
              name="David Lean Cinema"
              url="https://www.davidleancinema.org.uk"
            />
            . Hosts Pilar Nalwimba and Louis Holder bookend the screening with a
            conversation about the film, and the audience carries it on
            afterwards over drinks — a one-word review board, a postcard collage
            station, and a video rental store where you crack open a tape with a
            stranger and answer the question inside.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            &ldquo;More Than a Screening&rdquo; on the{" "}
            <Link href="/">home page</Link> picks out the nights that are more
            than the film — a Q&amp;A with someone who made it, a silent with a
            live score, a first UK showing. Cinemas only ever mention these in
            passing in a listing&apos;s small print, so they are read out of the
            listings themselves and ranked by how rare they actually are: an
            introduction is worth noticing at a cinema that rarely gives one and
            not at a cinema that always does, and one Q&amp;A among a
            film&apos;s fifty showings is a genuinely different evening.
            Sold-out nights are left out — there is no point pointing at a door
            you can&apos;t get through.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Marathons and double bills now say which{" "}
            <Link href="/collections">collection</Link> they belong to, the way
            a single film always has.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-20",
    changes: [
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="Hong Kong Film Festival UK"
              url="https://www.hkff.uk"
            />
            , the diaspora-led festival of Hong Kong and East and Southeast
            Asian cinema, whose fourth edition runs 25 September to 4 October
            across eleven London venues — its biggest programme yet, with
            seventeen UK premieres alongside restored classics and experimental
            work.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added five more festivals with programmes coming up —{" "}
            <Festival
              name="Kino London Short Film Festival"
              url="https://www.kinoshortfilm.com"
            />
            , a BIFA qualifier built around shorts by emerging filmmakers;{" "}
            <Festival
              name="Fringe! Queer Film & Arts Fest"
              url="https://www.fringefilmfest.com"
            />
            , volunteer-run and free or cheap to get into since 2011;{" "}
            <Festival
              name="The Fighting Spirit Film Festival"
              url="https://www.fightingspiritfilmfestival.com"
            />
            , one of the few festivals anywhere given over to martial arts and
            action cinema;{" "}
            <Festival
              name="Ukrainian Film Festival"
              url="https://uil.org.uk/ukrainian-film-festival/"
            />
            , the Ukrainian Institute London&apos;s yearly run at Curzon Soho;
            and{" "}
            <Festival
              name="Wine Dark Short Film Festival"
              url="https://www.winedark.co.uk/wine-dark-short-film-festival"
            />
            , London&apos;s first festival of shorts made by D/deaf, disabled
            and neurodivergent teams.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/lucilas-film-club">
              Lucila&apos;s Film Club
            </Link>
            , a female-directors-only movie night run by fashion designer Lucila
            Safdie and her best friend June, which started out at the Genesis
            Cinema in east London.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added{" "}
            <Link href="/film-clubs/deeper-into-movies">
              Deeper Into Movies
            </Link>
            , which grew out of Steven T Hanley&apos;s VHS screenings in London
            dive bars into regular nights at The Haggerston and Screen on the
            Green — contemporary cinema and overlooked gems, often with a
            lecture or a live score alongside the film.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            A film&apos;s page now shows its original title too (where that
            differs from the English one) — Amélie shows its original French
            title{" "}
            <em>&ldquo;Le Fabuleux Destin d&apos;Amélie Poulain&rdquo;</em> too
            — along with the language it was made in.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/catalogue">Searching</Link> looks at original titles
            too so you don&apos;t have to reach for whatever it was called in
            English — <em>&ldquo;Fabuleux&rdquo;</em> finds Amélie.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-17",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added <Link href="/film-clubs/taste-film">Taste Film</Link>, an
            immersive dining experience that pairs a tasting menu with a
            screening, each course arriving as its scene does. Founded by former
            Film Studies teacher Amy Fernando, who had the idea watching the
            prison cooking scene in Goodfellas.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-16",
    changes: [
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://www.wegottickets.com">WeGotTickets</Ext>, the
            independent ticket agency.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Poppy's Funerals",
                  url: "https://www.poppysfunerals.co.uk",
                },
                {
                  name: "Raynes Park Community Church",
                  url: "https://www.salvationarmy.org.uk/raynes-park",
                },
                {
                  name: "Ruach City Church",
                  url: "https://www.ruachcitychurch.org",
                },
                {
                  name: "St George's Garrison Church",
                  url: "https://www.stgeorgeswoolwich.org",
                },
                {
                  name: "St Leonard's Church Hall",
                  url: "https://stleonard-streatham.org.uk",
                },
                {
                  name: "The Carpet Shop",
                  url: "https://linktr.ee/thecarpetshoppeckham",
                },
                {
                  name: "The Cavern",
                  url: "http://www.thecavernfreehouse.co.uk",
                },
                {
                  name: "The Leather Bottle",
                  url: "https://www.greeneking.co.uk/pubs/greater-london/leather-bottle",
                },
                {
                  name: "The Man of Kent",
                  url: "https://www.facebook.com/p/The-Man-of-Kent-100068349115605/",
                },
                {
                  name: "The Manor Arms",
                  url: "https://www.themanorarms.com",
                },
              ]}
            />
            , ten more rooms taken over by this year&apos;s Free Film Festivals
            — four pubs and four churches and church halls, plus a railway-arch
            club on Rye Lane and a funeral director in Raynes Park.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "All Saints Kingston",
                  url: "https://allsaintskingston.co.uk",
                },
                {
                  name: "Bethnal Green Nature Reserve",
                  url: "https://bethnalgreennaturereserve.org",
                },
                {
                  name: "The cornerHOUSE Community Arts Centre",
                  url: "https://www.thecornerhouse.org",
                },
                {
                  name: "The Mud Room",
                  url: "https://themudroomlondon.com",
                },
                {
                  name: "The Rookery",
                  url: "https://www.sccoop.org.uk",
                },
                {
                  name: "The White Lion Pub",
                  url: "https://www.whitelionsw16.co.uk",
                },
                {
                  name: "Tooting Bec Lido",
                  url: "https://www.placesleisure.org/centres/tooting-bec-lido/",
                },
                {
                  name: "Waterhouse Hall Theatre",
                  url: "https://winchmorehillurc.co.uk",
                },
                {
                  name: "Watson's General Telegraph",
                  url: "https://www.watsonstelegraph.pub",
                },
                {
                  name: "West Wimbledon Hall",
                  url: "https://www.westwimbledonsociety.org",
                },
              ]}
            />
            , and ten more after that — a volunteer arts centre in Surbiton, a
            community cinema in a Winchmore Hill church hall, and a
            summer&apos;s worth of screenings in a lido, a walled garden, a wild
            churchyard and a doggy daycare.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Lost Souls Pizza",
                  url: "https://lostsoulspizza.com",
                },
                {
                  name: "Love Affair Basement",
                  url: "https://www.loveaffairbasement.co.uk",
                },
                {
                  name: "Oxford House",
                  url: "https://www.oxfordhouse.org.uk",
                },
                {
                  name: "The Common Press Dalston",
                  url: "https://www.commonpress.co.uk",
                },
                {
                  name: "Wheatsheaf Community Hall",
                  url: "https://www.wheatsheafhall.org.uk",
                },
              ]}
            />
            , five more rooms that put films on between everything else they do
            — a vampire-themed pizzeria in Camden, a queer basement bar on
            Hackney Road, a volunteer-run hall in Vauxhall, the settlement house
            Bethnal Green has had since 1884, and a second Common Press in
            Dalston.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: ({ Venue }) => (
          <>
            Now that there are two of them,{" "}
            <Venue
              name="The Common Press Shoreditch"
              url="https://www.commonpress.co.uk"
            />{" "}
            is grouped with its Dalston sibling. Its calendar file is now named
            &quot;commonpress.co.uk-shoreditch&quot; rather than
            &quot;commonpress.co.uk&quot;, so anyone subscribed to the old URL
            will need to resubscribe.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: ({ VenueList }) => (
          <>
            A screening a venue lists itself no longer appears twice when a
            ticketing source turns up the showing.{" "}
            <VenueList
              items={[
                {
                  name: "The Cinema Museum",
                  url: "http://www.cinemamuseum.org.uk",
                },
                {
                  name: "The Horse Hospital",
                  url: "https://www.thehorsehospital.com",
                },
                { name: "Rio Cinema", url: "https://riocinema.org.uk" },
              ]}
            />{" "}
            all had duplicates — Eventbrite, Outsavvy, DICE — and these are now
            matched, preferring linking to the venue&apos;s page.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-15",
    changes: [
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://gel.now">gel</Ext>, a listings site for
            London&apos;s grassroots events — mostly gigs, club nights and
            talks, but with film scattered through it, from one-off screenings
            at cinemas to films put on in bookshops, studios and community
            halls.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Brenchley Gardens Community Centre",
                  url: "https://www.southwark.gov.uk/housing/tenant-homeowner-and-community-groups/tenant-management-organisations-tmos/southwark-tmos#brenchley-gardens-tmc--2",
                },
                {
                  name: "Buchan Tenants and Residents Hall",
                  url: "https://www.instagram.com/buchanhall/",
                },
                {
                  name: "Christ Church Peckham",
                  url: "https://www.christchurchpeckham.org",
                },
                {
                  name: "Cossall Community Hall",
                  url: "https://cossallresidents.wordpress.com",
                },
                { name: "El Chico's", url: "https://www.elchicos.co.uk" },
                {
                  name: "Fortune Green",
                  url: "http://www.fortunegreen.org.uk",
                },
                {
                  name: "Hillside Gardens Park",
                  url: "https://hillsidegardenspark.co.uk",
                },
                {
                  name: "LEX2 Livesey Exchange",
                  url: "https://www.liveseyexchange.com",
                },
                { name: "Love & Dye", url: "https://www.loveanddye.com" },
                { name: "Peckham Palms", url: "https://peckhampalms.com" },
              ]}
            />
            , ten more estate halls, parks, churches and neighbourhood
            businesses lending their rooms to this year&apos;s Free Film
            Festivals — a Mexican restaurant, a hair salon and a Black-owned
            beauty arcade among them.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-13",
    changes: [
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added <Venue name="Ibraaz" url="https://ibraaz.org" />, a Fitzrovia
            arts centre for culture and ideas from the Global Majority, whose
            screenings happen in Minassa, the cinema room in its basement.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the four Free Film Festivals with programmes coming up —{" "}
            <Festival
              name="Peckham & Nunhead Free Film Festival"
              url="https://freefilmfestivals.org/filmfestival/peckham-nunhead/"
            />
            ,{" "}
            <Festival
              name="Streatham Free Film Festival"
              url="https://freefilmfestivals.org/filmfestival/streatham/"
            />
            ,{" "}
            <Festival
              name="Raynes Park Free Film Festival"
              url="https://freefilmfestivals.org/filmfestival/raynes-park/"
            />{" "}
            and{" "}
            <Festival
              name="West Norwood Free Film Festival"
              url="https://freefilmfestivals.org/filmfestival/west-norwood/"
            />
            . Each has its own page gathering that neighbourhood&apos;s
            screenings, wherever in the area they happen to be.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London Latino Film Festival"
              url="https://londonlatinofilmfestival.org.uk/"
            />
            , whose first edition runs 2–6 October with sixty features and
            shorts from across Latin America and its diasporas, spread over
            multiple venues.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            <Link href="/updates">New Listings</Link> is a page per day now,
            rather than one long scroll of everything from the past fortnight.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-12",
    changes: [
      {
        tag: "New source",
        body: () => (
          <>
            Started pulling in screenings from{" "}
            <Ext href="https://freefilmfestivals.org">Free Film Festivals</Ext>,
            the volunteer-run network behind neighbourhood festivals across
            London — every screening free to attend, in whatever hall, park or
            pub will have them.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                { name: "AMP Studios", url: "https://ampstudios.co.uk" },
                {
                  name: "Batch & Co. Coffee",
                  url: "https://powku1.wixsite.com/batchandco",
                },
                {
                  name: "Mountview Academy of Theatre Arts",
                  url: "https://www.mountview.org.uk",
                },
                { name: "Nunhead Cemetery", url: "https://www.fonc.org.uk" },
                {
                  name: "St Matthew's Church",
                  url: "https://www.stmatthewswimbledon.org",
                },
                {
                  name: "Streatham Library",
                  url: "https://www.lambeth.gov.uk/libraries-0/streatham-library",
                },
                {
                  name: "The British Home",
                  url: "https://britishhome.org.uk",
                },
                {
                  name: "The Woodfield Pavilion",
                  url: "https://www.thewoodfield.org",
                },
              ]}
            />
            , a set of South London halls, cafés, libraries and green spaces
            that open up for free film screenings.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: ({ Venue }) => (
          <>
            <Venue
              name="RAF Museum"
              url="https://www.rafmuseum.org.uk/london/"
            />{" "}
            now has its listings read straight from its Propellers &amp; Popcorn
            page, so its open-air screenings on the airfield are now included.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-09",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            A film that has finished its run keeps its page. Until now, once the
            last screening had been and gone the film dropped out of the
            listings entirely and took its page with it, so an old link — or a
            search result, or a bookmark — landed on nothing with a 404. The
            page is still there now, with the poster and details. Where the
            showings used to be it tells you it&apos;s not currently screening
            in London, when it last played, and points you at{" "}
            <Link href="/catalogue">what&apos;s on</Link>. If it comes back, the
            page fills back in with performances.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-08",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Every <Link href="/venues">venue</Link> now has a calendar page,
            showing its whole programme laid out month by month or as an agenda.
            It&apos;s built from the same calendar file you can subscribe to
            from the venue page, so what you see here is exactly what turns up
            in your own calendar app.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Every page now carries the full navigation. There&apos;s also a
            footer on every page listing everywhere you can go, grouped the same
            way the menu is.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The navigation is grouped now, and a few things are renamed to say
            what they actually are. &ldquo;Updates&rdquo; is{" "}
            <Link href="/updates">New Listings</Link>, since it&apos;s new films
            and showings rather than changes to the site — that&apos;s this
            page, which is in the menu now too, along with{" "}
            <Link href="/">Home</Link>. &ldquo;Collections&rdquo; is{" "}
            <Link href="/collections">Franchises &amp; Series</Link>, which is
            what&apos;s on those pages and no longer reads as a synonym for{" "}
            <Link href="/lists">Film Lists</Link>. And
            &ldquo;Accessibility&rdquo; is{" "}
            <Link href="/accessibility">Accessible Screenings</Link> — it lists
            screenings you can go to, not a statement about the website.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            When your <Link href="/catalogue">search or filters</Link> come up
            empty, the page now suggests what would work instead of leaving you
            to guess — each suggestion saying how many results it would give
            you, and applying in one tap. It&apos;ll offer a correction when a
            title looks mistyped, point out when what you typed matches against
            a different value (the venue&apos;s own title for a screening, or a
            note on a performance) and name the filter that&apos;s actually in
            the way (which is usually the date window or a category you&apos;d
            forgotten was narrowed).
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Search suggestions also spot when what you typed is a filter rather
            than a film. Searching &ldquo;70mm&rdquo; offers both 70mm and IMAX
            70mm as formats, with a count each; the same goes for genres, event
            types (like quizzes), and accessibility features (like subtitles).
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-07",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            There are now <Link href="/collections">film collections</Link> —
            franchises like Lord of the Rings, Star Wars and The Godfather, laid
            out in release order so you can see the whole run at once: what you
            can still catch, and what you have already missed. A collection gets
            a page while two or more of its films are on, and a film playing
            inside a double bill or marathon counts too — its poster points at
            the event.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Film pages now say which collection a film belongs to, so one Star
            Wars film points you at the other eight without you going looking
            for them.
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added{" "}
            <Festival
              name="The Shortest Nights Film Festival"
              url="https://www.shortsightedcinema.com/theshortestnightsfestival2026"
            />
            , a BIFA-qualifying weekend of new British short films from Short
            Sighted Cinema.
          </>
        ),
      },
      {
        tag: "New film club",
        body: () => (
          <>
            Added <Link href="/film-clubs/midweek-cinema">Midweek Cinema</Link>,
            who put films on at 7pm from Monday to Thursday in pubs and bars
            around London.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Heathcote & Star"
              url="https://heathcoteandstar.co.uk"
            />
            , a Leytonstone pub whose upstairs Grove Green Room hosts
            screenings.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="Canal Film Club"
              url="https://www.instagram.com/canalfilmclub/"
            />
            , a DIY queer collective running pop-up B-movie screenings and DJ
            parties in a secret woodland by the East London canal.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-04",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            The <Link href="/catalogue">filters</Link> can now hide sold out
            showings. Some venues tell us when a performance has gone, and
            switching this on drops those, so what&apos;s left is what you can
            still get into. It sits alongside &ldquo;Hide past showings&rdquo;,
            since both are asking the same thing — don&apos;t show me screenings
            I can&apos;t go to.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/catalogue">filter panel</Link> is easier to follow
            while you work in it. The count of what your filters match is now
            the biggest thing in it rather than fine print, the summary line
            flashes when it changes so you notice it rewriting itself, the
            collapsed sections say what they do (&ldquo;Show Individual
            Venues&rdquo;) instead of sitting there looking like headings, and
            sharing your filters explains what the copied link actually does —
            showing you the link to copy by hand if the browser blocks the
            clipboard. &ldquo;Venues near me&rdquo; also says so when it finds
            nothing in range, rather than quietly emptying your results.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-02",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            There are now <Link href="/lists">film lists</Link> — the
            great-films lists critics and audiences keep arguing about, matched
            against what is actually screening in London. Ten of them to start:
            the <Link href="/lists/imdb-top-250">IMDb Top 250</Link>,{" "}
            <Link href="/lists/letterboxd-top-500">
              Letterboxd&apos;s Top 500
            </Link>
            ,{" "}
            <Link href="/lists/rt-best-of-all-time">
              Rotten Tomatoes&apos; 300 Best Movies of All Time
            </Link>{" "}
            and its <Link href="/lists/rt-100-percent-club">100% Club</Link>,{" "}
            <Link href="/lists/empire-100-greatest">
              Empire&apos;s 100 Greatest
            </Link>
            , the{" "}
            <Link href="/lists/guardian-100-best-21st-century">
              Guardian&apos;s best of the 21st century
            </Link>
            , and every winner of{" "}
            <Link href="/lists/oscar-best-picture">Best Picture</Link>,{" "}
            <Link href="/lists/oscar-best-international-feature">
              Best International Feature
            </Link>
            , the <Link href="/lists/palme-dor-winners">Palme d&apos;Or</Link>{" "}
            and the <Link href="/lists/golden-lion-winners">Golden Lion</Link>.
            Each page shows only the films you can still go and see, in the
            order they were ranked, and links back to whoever published the
            list.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Film pages now show the lists a film appears on, with its position
            where the list is ranked — so{" "}
            <Link href="/movies/238/the-godfather">The Godfather</Link> tells
            you it is the Rotten Tomatoes number one and an Academy Award winner
            without you going looking.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-08-01",
    changes: [
      {
        tag: "New film club",
        body: () => (
          <>
            Added the{" "}
            <Link href="/film-clubs/waltham-forest-cinema-project">
              Waltham Forest Cinema Project
            </Link>
            , a community campaign to bring an independent cinema to the
            borough.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-31",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            When a film is part of a <Link href="/festivals">festival</Link>,
            the film&apos;s page now says so with a proper card rather than a
            line of small print. The festival&apos;s logo, the dates it runs,
            and how many films and showings are in it, all linking through to
            the festival page.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Search is much less fussy about how you type a title. &ldquo;Pomp
            and Circumstance&rdquo; now finds &ldquo;Pomp &amp;
            Circumstance&rdquo;, &ldquo;The Godfather Part 2&rdquo; finds
            &ldquo;Part II&rdquo;, and &ldquo;101 Dalmatians&rdquo; and
            &ldquo;One Hundred and One Dalmatians&rdquo; each turn up the other.
            Ampersands, roman numerals, spelled-out numbers, fractions like
            8&frac12;, abbreviations like Dr and Doctor, and any stray brackets
            or punctuation sitting in a title are all handled now.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-27",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            There&apos;s now an <Link href="/updates">updates page</Link>,
            showing what&apos;s just landed in the listings — films appearing
            for the first time, extra showings for ones already playing, and
            newly added venues. It&apos;s grouped by each refresh, so you can
            see what changed and exactly when.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            The updates page has an{" "}
            <a href="/updates/feed.xml" target="_blank">
              RSS feed
            </a>
            , if you&apos;d rather hear about new screenings without visiting
            the site. Each entry in the feed matches a section on the page.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            Every refresh of the listings now{" "}
            <a
              href="https://github.com/clusterflick/data-diffed/"
              target="_blank"
            >
              publishes a record of what changed in it
            </a>
            , alongside the listings themselves. That&apos;s what the updates
            page and its feed are built from.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-25",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            <Link href="/formats/imax-70mm">IMAX 70mm</Link> is now tracked as a
            format in its own right, separate from{" "}
            <Link href="/formats/70mm">70mm</Link>. The 15-perf print running
            sideways through the projector is a different beast to a standard
            70mm one, so the two are no longer lumped together — and you can
            filter for either on its own.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/formats">formats page</Link> is now split into what
            a screening is played from and how it&apos;s presented, so it&apos;s
            clearer that an IMAX ticket tells you about the auditorium rather
            than what&apos;s in the projector. Closely related formats also link
            across to each other now, in case you landed on the wrong one.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-19",
    changes: [
      {
        tag: "Under the hood",
        body: ({ Venue }) => (
          <>
            Screenings at{" "}
            <Venue
              name="BFI Southbank"
              url="https://www.bfi.org.uk/bfi-southbank"
            />{" "}
            and <Venue name="BFI IMAX" url="https://www.bfi.org.uk/bfi-imax" />{" "}
            now come through more completely. Malformed links on BFI&apos;s own
            site caused some performances to be dropped. BFI Southbank data is
            now pulled from two of BFI&apos;s listing sources at once; anything
            omitted on one is caught by the other.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-17",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Angel Community Centre",
                  url: "https://www.enfield.gov.uk/services/leisure-and-culture/community-halls/angel-community-centre",
                },
                {
                  name: "Bernie Grant Arts Centre",
                  url: "https://www.berniegrantcentre.co.uk",
                },
                {
                  name: "The Brookmill",
                  url: "https://www.thebrookmill.co.uk",
                },
                {
                  name: "Camouflage Cafe",
                  url: "https://camouflagecafe.co.uk",
                },
                { name: "Conway Hall", url: "https://www.conwayhall.org.uk" },
                { name: "EartH", url: "https://earthackney.co.uk" },
                {
                  name: "Greenford Quay",
                  url: "https://www.greenfordquay.com/events",
                },
                {
                  name: "Harris Institute of Teaching and Leadership",
                  url: "https://www.harrisinstitute.org.uk",
                },
                { name: "Ladbroke Hall", url: "https://ladbrokehall.com" },
              ]}
            />
            .
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-16",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            Jumping into the film catalogue list from a{" "}
            <Link href="/formats">format</Link>,{" "}
            <Link href="/genres">genre</Link> or{" "}
            <Link href="/venues">venue</Link> page now starts from a clean
            slate. Before, a filter picked up on an earlier page could quietly
            stick, so exploring — say — 35mm films just after browsing a single
            venue could leave you staring at an empty list.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The one-tap quick filters — &ldquo;what&apos;s on near me
            today&rdquo;, &ldquo;what&apos;s on this week&rdquo; and &ldquo;show
            me everything&rdquo; — now highlight when the current view matches
            one, so it&apos;s clear at a glance which you&apos;ve got applied.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-14",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Every <Link href="/venues">venue page</Link> now opens with a
            timetable of today&apos;s and tomorrow&apos;s screenings, listed by
            start time like a cinema&apos;s lobby board, so you can see
            what&apos;s on right now without hunting through a grid of posters.
            Venues that have added screenings in the past week also get a
            &ldquo;just added&rdquo; row highlighting what&apos;s new.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            You can now filter by time of day as well as by date — morning,
            afternoon, evening, late, or a specific range you choose. It
            combines with the date filter, so &ldquo;mornings over the next
            week&rdquo; is now a single search.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            Added a quick venue search to the filters, so you can type a
            cinema&apos;s name and toggle it on or off without scrolling the
            full list of London venues.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The side menu now scrolls on shorter screens, so its lower entries
            stay reachable on smaller phones.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-13",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            The <Link href="/venues">venues page</Link> now opens with an
            interactive map of every London cinema. Filtering the list narrows
            the map with it, each pin links through to the venue, and if
            you&apos;ve shared your location a marker shows where you are.
          </>
        ),
      },
      {
        tag: "New feature",
        body: () => (
          <>
            The <Link href="/near-me">near you</Link> page now leads with a map
            of the cinemas within two miles, drawn with 1- and 2-mile distance
            rings around your location so you can see what&apos;s genuinely
            close.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            Each deploy now pings{" "}
            <Ext href="https://www.indexnow.org/">IndexNow</Ext> with the pages
            that changed, so search engines pick up new listings sooner rather
            than waiting to recrawl.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-12",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Added dedicated <Link href="/formats">format pages</Link>, so you
            can browse everything currently showing in a given format — 70mm,
            IMAX, and more — all in one place.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "Bush Theatre",
                  url: "https://www.bushtheatre.co.uk/whats-on/",
                },
                {
                  name: "Instituto Cervantes",
                  url: "https://londres.cervantes.es",
                },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "New source",
        body: ({ Festival }) => (
          <>
            Started pulling in screenings from the{" "}
            <Ext href="https://japanesefilm.club/">Japanese Film Club</Ext> and
            from Col Films Limited (via Ticket Tailor), who programme as part of
            the{" "}
            <Festival
              name="London Colombian Film Festival"
              url="https://www.thelondoncolombianfilmfestival.com"
            />
            .
          </>
        ),
      },
      {
        tag: "New festival",
        body: ({ Festival }) => (
          <>
            Added the{" "}
            <Festival
              name="London Colombian Film Festival"
              url="https://www.thelondoncolombianfilmfestival.com"
            />{" "}
            (LCFF).
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            The <Link href="/film-clubs">film clubs</Link> and{" "}
            <Link href="/festivals">festivals</Link> pages now filter more
            accurately, so each one better reflects what&apos;s actually on.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Reworked the navigation and filter display on the film page so they
            adapt cleanly across phone, tablet, and desktop.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-11",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Clusterflick now records the <strong>format</strong> of each
            screening in its underlying data — including 70mm and IMAX
            presentations — and the site lets you filter films by format.
          </>
        ),
      },
      {
        tag: "New venue",
        body: ({ Venue }) => (
          <>
            Added{" "}
            <Venue
              name="St Mary's Church Walthamstow"
              url="https://www.stmaryswalthamstow.org"
            />
            .
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-10",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "ESEA Community Centre",
                  url: "https://www.eseacommunitycentre.org.uk",
                },
                { name: "La Camionera", url: "https://www.lacamionera.com" },
                { name: "Lordship Hub Co-op", url: "https://lordshiphub.org" },
                { name: "MayDay Rooms", url: "https://maydayrooms.org" },
                { name: "The Showroom", url: "https://theshowroom.org" },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Made searching and filtering on the{" "}
            <Link href="/catalogue">films page</Link> quicker and easier, with
            new convenience filter buttons and better spacing for the search bar
            on mobile.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-09",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "The Antwerp Arms",
                  url: "https://www.antwerparms.co.uk",
                },
                { name: "Centre 151", url: "https://www.centre151.com" },
                {
                  name: "Reference Point",
                  url: "https://www.reference-point.uk",
                },
                {
                  name: "Shapes Lewisham",
                  url: "https://www.shapeslewisham.co.uk",
                },
                { name: "Spanners", url: "https://www.spanners.club" },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Added a &ldquo;Built with Clusterflick&rdquo; section to the{" "}
            <Link href="/about">About page</Link>, highlighting other sites that
            use our open data.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-08",
    changes: [
      {
        tag: "New venue",
        body: ({ VenueList }) => (
          <>
            Added{" "}
            <VenueList
              items={[
                {
                  name: "De Hems Dutch Cafe Bar",
                  url: "https://www.dehemspub.co.uk",
                },
                {
                  name: "The Victoria Dalston",
                  url: "https://www.jaguarshoes.com/pages/the-victoria",
                },
                { name: "The Black Eel", url: "https://www.theblackeel.uk" },
                {
                  name: "The Winchester",
                  url: "https://thewinchesterhighgate.co.uk",
                },
              ]}
            />
            .
          </>
        ),
      },
      {
        tag: "New source",
        body: () => (
          <>
            Added a new Ticket Tailor integration (and fixed its date parsing),
            which brings in a batch of independent film clubs and one-off
            events.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-07",
    changes: [
      {
        tag: "Improvement",
        body: () => (
          <>
            Enhanced the cinema group pages with a grid of film posters for
            what&apos;s showing across the group.
          </>
        ),
      },
      {
        tag: "Under the hood",
        body: () => (
          <>
            A round of website code improvements, including rendering a
            film&apos;s showings without needing JavaScript and standardising on
            a single list-virtualisation library.
          </>
        ),
      },
    ],
  },
  {
    date: "2026-07-06",
    changes: [
      {
        tag: "New feature",
        body: () => (
          <>
            Added <Link href="/genres">genre pages</Link>, so you can browse
            what&apos;s on by genre.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Made film pages faster by virtualising the showings list, keeping
            long lists smooth to scroll.
          </>
        ),
      },
      {
        tag: "Improvement",
        body: () => (
          <>
            Improved the{" "}
            <Link href="/near-me">&ldquo;Venues near me&rdquo;</Link> logic to
            exclude venues that have no upcoming screenings.
          </>
        ),
      },
    ],
  },
];
