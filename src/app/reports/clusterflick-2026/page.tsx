import type { Metadata } from "next";
import Link from "next/link";
import StandardPageLayout from "@/components/standard-page-layout";
import ContentSection from "@/components/content-section";
import { ButtonLink } from "@/components/button";
import { CLUSTERFLICK_2026 as DATA } from "@/data/reports/clusterflick-2026";
import { formatReportDate } from "../format-report-date";
import styles from "./page.module.css";

const HARDWARE_POST =
  "https://dev.to/alistairjcbrown/outgrowing-the-raspberry-pi-cluster-3nji";
const SCRAPING_POST =
  "https://dev.to/alistairjcbrown/is-it-ok-to-scrape-working-out-where-i-stand-2go4";

const URL = "https://clusterflick.com/reports/clusterflick-2026";

const venueMultiple = DATA.venues.end / DATA.venues.start;
const period = `${formatReportDate(DATA.from)} to ${formatReportDate(DATA.to)}`;

const title = "Clusterflick in 2026";
const description = `In 2026 Clusterflick went from ${DATA.venues.start} venues to ${DATA.venues.end}, got a new site, accounts, a planner and an assistant that knows what's on. Here's what changed.`;

export const metadata: Metadata = {
  title: `${title} — The Year in Review`,
  description,
  alternates: { canonical: "/reports/clusterflick-2026" },
  openGraph: {
    type: "article",
    title: `${title} | Clusterflick`,
    description,
    url: URL,
    siteName: "Clusterflick",
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Clusterflick`,
    description,
    creator: "@clusterflick",
  },
};

export default function Clusterflick2026Report() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Report",
      headline: title,
      description,
      url: URL,
      temporalCoverage: `${DATA.from}/${DATA.to}`,
      publisher: { "@type": "Organization", name: "Clusterflick" },
      license: "https://creativecommons.org/licenses/by/4.0/",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://clusterflick.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Reports",
          item: "https://clusterflick.com/reports",
        },
        { "@type": "ListItem", position: 3, name: title, item: URL },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StandardPageLayout
        title={title}
        subtitle={`A Clusterflick report · ${period}`}
        backUrl="/reports"
        backText="All reports"
      >
        <div className={styles.lead}>
          <p>
            Clusterflick set out to list every film showing in London, in one
            place. On 1 January we followed {DATA.venues.start} venues, nearly
            all of them cinemas. By the end of the year we followed{" "}
            {DATA.venues.end}: cinemas, but also pubs, libraries, churches,
            galleries, universities and community centres. This is what else
            changed.
          </p>
        </div>

        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt>
              Venues, up from {DATA.venues.start} in January:{" "}
              {Math.floor(venueMultiple)}x growth
            </dt>
            <dd>{DATA.venues.end}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Festivals with a page of their own</dt>
            <dd>{DATA.festivals}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Film clubs with a page of their own</dt>
            <dd>{DATA.filmClubs}</dd>
          </div>
          <div className={styles.stat}>
            <dt>Sites built on our open data</dt>
            <dd>{DATA.sitesUsingData}+</dd>
          </div>
        </dl>

        <p className={styles.callout}>
          <strong>Are we missing your venue, festival or club?</strong>{" "}
          <a href="mailto:hello@clusterflick.com?subject=Missing%20from%20Clusterflick">
            Let us know
          </a>
          .
        </p>

        <ContentSection title="A new site">
          <p className={styles.body}>
            The site was rebuilt in February. Every venue got a page with its
            programme and a calendar you can subscribe to, later joined by a map
            and a timetable, and every London borough got a page of what&apos;s
            on there. Over the year came pages for{" "}
            <Link href="/festivals">festivals</Link>,{" "}
            <Link href="/film-clubs">film clubs</Link>,{" "}
            <Link href="/cinema-groups">cinema chains</Link>,{" "}
            <Link href="/genres">genres</Link>,{" "}
            <Link href="/formats/35mm">formats like 35mm</Link> and{" "}
            <Link href="/accessibility">accessible screenings</Link>, and a{" "}
            <Link href="/near-me">Near Me</Link> page for what&apos;s on around
            you.
          </p>
          <p className={styles.body}>
            Film pages now show ratings from Letterboxd, IMDb, Rotten Tomatoes
            and Metacritic, Bechdel test results, a film&apos;s original title
            when it differs, and the festival or club a screening is part of.
          </p>
        </ContentSection>

        <ContentSection title="A home page that picks for you">
          <p className={styles.body}>
            The home page leads with this week&apos;s picks: a few films worth
            knowing about, each with a reason, a time and a place. Below them
            are rows for the week, including{" "}
            <strong>More than a screening</strong> (Q&amp;As, live scores,
            introductions and premieres), last chances to see a film, and the
            most highly rated films showing.
          </p>
          <ButtonLink href="/">See this week&apos;s picks</ButtonLink>
        </ContentSection>

        <ContentSection title="The planner">
          <p className={styles.body}>
            The <Link href="/planner">planner</Link> answers a simpler question
            than the catalogue: what could I see on a given day? It lays out one
            day at a time, every film with its screenings in a row, using the
            same filters as the rest of the site.
          </p>
          <ButtonLink href="/planner">Plan a day</ButtonLink>
        </ContentSection>

        <ContentSection title="Filters that find what you're after">
          <p className={styles.body}>
            The filters were rebuilt in October. You can now search by director
            or cast, set a minimum rating, pick venues on a map or near a Tube
            station, keep to a festival or film club, find screenings with a
            Q&amp;A or a live score, and hide films you&apos;ve already seen.
            When a search finds nothing, the site suggests the change that would
            find something.
          </p>
          <ButtonLink href="/catalogue">Browse every film</ButtonLink>
        </ContentSection>

        <ContentSection title="Film lists">
          <p className={styles.body}>
            <Link href="/lists">{DATA.filmLists} film lists</Link>, from the
            Palme d&apos;Or and Best Picture winners to the IMDb Top 250 and
            Letterboxd Top 500, show which of their films are on a big screen in
            London right now. Sign in and each one shows how far through it you
            are.
          </p>
        </ContentSection>

        <ContentSection title="Accounts">
          <p className={styles.body}>
            Since September you can sign in to keep a watchlist and a list of
            what you&apos;ve seen, mark your favourite venues, and see films
            from your watchlist highlighted across the site. You can import your
            lists from Letterboxd or IMDb, and export them for Letterboxd. Every
            account now has a public profile to share, with your lists,
            favourites and film stats.
          </p>
          <ButtonLink href="/personalise">Set up your lists</ButtonLink>
        </ContentSection>

        <ContentSection title="Ask your AI assistant">
          <p className={styles.body}>
            Clusterflick now connects to Claude, ChatGPT and other AI assistants
            (through an MCP server), so you can ask what&apos;s on in your own
            words: &ldquo;anything from my watchlist near Old Street on
            Saturday?&rdquo; It reads the same listings as the site and, if you
            let it, your lists too.
          </p>
          <ButtonLink href="/assistant">Connect an assistant</ButtonLink>
        </ContentSection>

        <ContentSection title="What's new, every day">
          <p className={styles.body}>
            The <Link href="/updates">updates</Link> pages show what each
            day&apos;s listings added: new films, new screenings and new venues.
            There&apos;s an <a href="/updates/feed.xml">RSS feed</a> to follow
            them, and when you&apos;re signed in, each day shows what it meant
            for your watchlist.
          </p>
        </ContentSection>

        <ContentSection title="Reports">
          <p className={styles.body}>
            We started publishing <Link href="/reports">reports</Link>: dated,
            citable findings from the listings.{" "}
            <Link href="/reports/lewisham-2026">
              Lewisham&apos;s year without a cinema
            </Link>{" "}
            was picked up by the Lewisham Letter.{" "}
            <Link href="/reports/london-cinemas-2026">
              London&apos;s cinemas in 2026
            </Link>{" "}
            looks at who shows what, and{" "}
            <Link href="/reports/christmas-films-2026">
              What makes a Christmas film?
            </Link>{" "}
            asks where Die Hard fits.
          </p>
        </ContentSection>

        <ContentSection title="Better data, and open to everyone">
          <p className={styles.body}>
            Each screening now says more about itself: accessibility features
            like audio description, subtitles, relaxed and{" "}
            <Link href="/accessibility/dog-friendly">dog friendly</Link>{" "}
            screenings; the format, from <Link href="/formats/imax">IMAX</Link>{" "}
            to <Link href="/formats/70mm">70mm</Link>; and the occasion, such as
            a Q&amp;A, an introduction or a live score. Venue pages have begun
            to describe the building too: step-free access, wheelchair spaces
            and facilities, with every fact linked to where it came from.
          </p>
          <p className={styles.body}>
            In September the listings were published under{" "}
            <Link href="/data-licence">CC BY 4.0</Link>, free for anyone to use
            with credit. They&apos;re at fixed addresses on the{" "}
            <Link href="/datasets">datasets page</Link>, with a{" "}
            <Link href="/datasets/status">status page</Link> showing how
            reliably they&apos;ve been released. {DATA.sitesUsingData}+ sites
            are{" "}
            <Link href="/about#built-with-clusterflick">
              built on them so far
            </Link>
            .
          </p>
        </ContentSection>

        <ContentSection title="Every film showing in London">
          <p className={styles.body}>
            The venue count grew from {DATA.venues.start} to {DATA.venues.end}{" "}
            because we went looking beyond cinemas. We now read{" "}
            {DATA.sources.end} ticketing and listings platforms, up from{" "}
            {DATA.sources.start}, along with council event listings, so a
            screening in a pub back room or a church hall turns up beside the
            multiplexes. How we collect them is set out on the{" "}
            <Link href="/bot">bot page</Link> and in{" "}
            <Link href="/reports/data-sources-2026">
              where Clusterflick&apos;s data comes from
            </Link>
            .
          </p>
          <ButtonLink href="/venues">See every venue</ButtonLink>
        </ContentSection>

        <ContentSection title="Behind the scenes">
          <p className={styles.body}>
            The listings are collected twice a day. This year the Raspberry Pi
            cluster that did it was replaced by two dedicated servers on a
            connection of their own, which are faster and have room to spare.
            There&apos;s a{" "}
            <a href={HARDWARE_POST} target="_blank" rel="noopener noreferrer">
              write-up of the move
            </a>
            , and of{" "}
            <a href={SCRAPING_POST} target="_blank" rel="noopener noreferrer">
              where Clusterflick stands on scraping
            </a>
            .
          </p>
        </ContentSection>

        <p className={styles.callout}>
          <strong>Follow along</strong> on{" "}
          <a
            href="https://www.instagram.com/clusterflick_/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>{" "}
          and{" "}
          <a
            href="https://x.com/clusterflick"
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          .
        </p>

        <ContentSection title="How we counted">
          <ul className={styles.method}>
            <li>
              <strong>Venues.</strong> The venues in our pipeline on 1 January
              and on 31 December, including those whose screenings come only
              from a ticketing platform. Venues that closed during the year and
              were removed aren&apos;t counted.
            </li>
            <li>
              <strong>Festivals and film clubs.</strong> The ones with a page on
              the site at the end of the year. Neither had pages at the start of
              it.
            </li>
            <li>
              <strong>Everything else</strong> is in the{" "}
              <Link href="/changelog">changelog</Link>, day by day.
            </li>
          </ul>
        </ContentSection>
      </StandardPageLayout>
    </>
  );
}
