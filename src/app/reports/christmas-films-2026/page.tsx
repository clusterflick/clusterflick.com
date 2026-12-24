import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StandardPageLayout from "@/components/standard-page-layout";
import ContentSection from "@/components/content-section";
import PosterTile, { PosterTileList } from "@/components/poster-tile";
import RankedBarChart from "@/components/ranked-bar-chart";
import StatsBand from "@/components/stats-band";
import { CHRISTMAS_FILMS_2026 as DATA } from "@/data/reports/christmas-films-2026";
import { FilterId } from "@clusterflick/catalogue/filters/types";
import {
  apply,
  getPermissiveState,
} from "@clusterflick/catalogue/filters/manager";
import {
  SHOW_ALL_HASH,
  getMovieUrl,
} from "@clusterflick/catalogue/utils/get-movie-url";
import { VENUE_GROUPS } from "@/data/venue-groups";
import { getVenueGroupUrl } from "@/utils/get-venue-group-url";
import { getStaticData } from "@/utils/get-static-data";
import { formatReportDate } from "../format-report-date";
import FestivePopcorn from "./festive-popcorn";
import styles from "./page.module.css";

type Film = {
  title: string;
  movieId: string;
  year: number;
  screenings: number;
  inSeason: number;
  tagged: boolean;
  posterPath: string | null;
};

const films: readonly Film[] = DATA.christmasFilms;
const taggedButYearRound: readonly Film[] = DATA.taggedButYearRound;

const fmt = (n: number) => n.toLocaleString("en-GB");
const share = (part: number, whole: number) => (part / whole) * 100;
const percent = (n: number) => `${Math.round(n)}%`;
const period = `${formatReportDate(DATA.from)} to ${formatReportDate(DATA.to)}`;

/** Rounds down, so 380 of 381 never reads as all of them. */
const seasonShare = (film: Film) =>
  Math.floor(share(film.inSeason, film.screenings));

const find = (list: readonly Film[], movieId: string) => {
  const film = list.find((f) => f.movieId === movieId);
  if (!film) throw new Error(`The report's copy names a missing film`);
  return film;
};
const dieHard = find(films, "562");
const shining = find(films, "694");
const nightmare = find(films, "9479");
const bridgetJones = find(taggedButYearRound, "634");
const philosophersStone = find(taggedButYearRound, "671");

const odeon = VENUE_GROUPS.find((g) => g.slug === "odeon")!;

const untagged = films.filter((f) => !f.tagged);
const taggedCount = films.length - untagged.length;

/** "65% of them, against 28% of year-round films", for one trait. */
const compare = (trait: keyof typeof DATA.traits) => {
  const counts = DATA.traits[trait];
  return `${percent(share(counts.christmas, films.length))} of them, against ${percent(share(counts.yearRound, DATA.yearRoundFilms))} of year-round films`;
};
const dayShare = (date: keyof typeof DATA.days) =>
  share(DATA.days[date].christmasFilms, DATA.days[date].all);

const title = "What Makes a Christmas Film?";
const description = `Is Die Hard a Christmas film? ${fmt(dieHard.inSeason)} of its ${fmt(dieHard.screenings)} London screenings were in the run-up to Christmas. A Clusterflick report on what two Christmases of cinema listings say.`;

export const metadata: Metadata = {
  title: `${title} What London's Cinemas Show`,
  description,
  alternates: { canonical: "/reports/christmas-films-2026" },
  openGraph: {
    type: "article",
    title: `${title} | Clusterflick`,
    description,
    url: "https://clusterflick.com/reports/christmas-films-2026",
    siteName: "Clusterflick",
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Clusterflick`,
    description,
    creator: "@clusterflick",
  },
};

export default async function ChristmasFilms2026Report() {
  // Only a film that can still be seen gets a link, as on the film lists.
  const { movies } = await getStaticData();
  const showing = apply(movies, {
    ...getPermissiveState(),
    [FilterId.HideFinished]: true,
  });
  const showingUrl = (film: Film) => {
    const movie = showing[film.movieId];
    return movie && `${getMovieUrl(movie)}${SHOW_ALL_HASH}`;
  };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Report",
      headline: title,
      description,
      url: "https://clusterflick.com/reports/christmas-films-2026",
      temporalCoverage: `${DATA.from}/${DATA.to}`,
      spatialCoverage: { "@type": "Place", name: "London" },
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
        {
          "@type": "ListItem",
          position: 3,
          name: title,
          item: "https://clusterflick.com/reports/christmas-films-2026",
        },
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
        subtitle={`A Clusterflick report · Data from ${period}`}
        backUrl="/reports"
        backText="All reports"
      >
        <div className={styles.lead}>
          <p>
            Every December, people argue about whether Die Hard is a Christmas
            film. We don&apos;t have an opinion, but we do have the listings.
            Clusterflick collects what London&apos;s cinemas show, and we report
            that data. So rather than ask what a Christmas film is, we looked at
            which films cinemas only show at Christmas.
          </p>
          <p>
            From {period}, Die Hard had {fmt(dieHard.screenings)} screenings in
            London. {fmt(dieHard.inSeason)} of them were between 15 November and
            Boxing Day. The other one was on 27 December.
          </p>
          <p>
            <strong>So going by the data, Die Hard is a Christmas film.</strong>{" "}
            <span aria-hidden="true">🎄</span>
          </p>
        </div>

        <div className={styles.band}>
          <StatsBand
            label="Christmas films in numbers"
            items={[
              {
                id: "die-hard",
                value: dieHard.inSeason,
                label: "Die Hard at Christmas",
                detail: `of its ${fmt(dieHard.screenings)} London screenings`,
                highlight: true,
              },
              {
                id: "films",
                value: films.length,
                label: "Christmas films",
                detail: "by when cinemas show them",
                href: "#the-films",
              },
              {
                id: "tagged",
                value: taggedCount,
                label: "Tagged Christmas",
                detail: `of those ${films.length}, on TheMovieDB`,
                href: "#disagreements",
              },
            ]}
          />
        </div>

        <ContentSection
          id="the-films"
          title="The Christmas films"
          intro={`If the time of year made no difference, about ${percent(share(DATA.seasonScreenings, DATA.filmScreenings))} of a film's screenings would fall between 15 November and Boxing Day. We counted a film as a Christmas film if at least 85% did and it was shown at both Christmases. These ${films.length} qualify, most screened first.`}
        >
          <PosterTileList>
            {films.map((film) => (
              <PosterTile
                key={film.movieId}
                title={film.title}
                posterPath={film.posterPath ?? undefined}
                href={showingUrl(film)}
                details={[
                  `${seasonShare(film)}% at Christmas`,
                  `${fmt(film.inSeason)} of ${fmt(film.screenings)} screenings`,
                  String(film.year),
                ]}
              />
            ))}
          </PosterTileList>
          <p className={styles.body}>
            The Nightmare Before Christmas only just makes it, at{" "}
            {seasonShare(nightmare)}%. Most of its other screenings were in
            early November, before our season starts. Four were in October, so
            on these numbers it isn&apos;t a Halloween film.
          </p>
        </ContentSection>

        <ContentSection
          id="ingredients"
          title="What they have in common"
          intro={`We compared the ${films.length} with ${fmt(DATA.yearRoundFilms)} films that cinemas show all year round.`}
        >
          <ul className={styles.recipe}>
            <li>
              <span className={styles.icon} aria-hidden="true">
                🎄
              </span>
              <div>
                {" "}
                <strong>Christmas</strong> {taggedCount} of the {films.length}{" "}
                have Christmas or Santa Claus among their TheMovieDB keywords.
                Of the {fmt(DATA.yearRoundFilms)} year-round films,{" "}
                {DATA.traits.tagged.yearRound} do.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                😂
              </span>
              <div>
                {" "}
                <strong>Jokes</strong> {compare("comedy")}, are comedies.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                🧸
              </span>
              <div>
                {" "}
                <strong>Something for the family</strong> {compare("family")},
                are family films.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                ✨
              </span>
              <div>
                {" "}
                <strong>A bit of magic</strong> {compare("fantasy")}, are
                fantasy.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                💘
              </span>
              <div>
                {" "}
                <strong>Not necessarily romance</strong> {compare("romance")},
                are romances.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                🎅
              </span>
              <div>
                {" "}
                <strong>Santa is optional</strong> {DATA.traits.santa.christmas}{" "}
                of the {films.length} have Santa Claus as a keyword, and{" "}
                {DATA.traits.snow.christmas} of the {films.length} have snow.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                📅
              </span>
              <div>
                {" "}
                <strong>So is a Christmas release</strong>{" "}
                {films.length - DATA.traits.releasedOctToDec.christmas} of the{" "}
                {films.length} first came out between January and September. Die
                Hard was a July film.
              </div>
            </li>
            <li>
              <span className={styles.icon} aria-hidden="true">
                ⭐
              </span>
              <div>
                {" "}
                <strong>They aren&apos;t rated any higher</strong> Their median
                TheMovieDB rating is {DATA.medianRating.christmas.toFixed(1)}{" "}
                out of 10, against {DATA.medianRating.yearRound.toFixed(1)} for
                year-round films.
              </div>
            </li>
          </ul>
        </ContentSection>

        <ContentSection
          id="disagreements"
          title="Where the data disagrees"
          intro={`${taggedButYearRound.length} films have a Christmas tag on TheMovieDB but fall short of 85%.`}
        >
          <RankedBarChart
            caption="Share of screenings between 15 November and Boxing Day"
            labelHeading="Film"
            valueHeading="Share of screenings at Christmas"
            formatValue={percent}
            wrapLabels
            items={taggedButYearRound.map((film) => ({
              key: film.movieId,
              label: `${film.title} (${film.year})`,
              value: share(film.inSeason, film.screenings),
            }))}
          />
          <p className={styles.body}>
            The ones at the top are near misses.{" "}
            <Link href={getVenueGroupUrl(odeon)}>ODEON</Link> shows The Snowman
            and the Snowdog from the start of November into the new year, so a
            quarter of its screenings fall outside our season. Edward
            Scissorhands, Fanny and Alexander and Dial Code Santa Claus had 12
            screenings or fewer each, so one or two dates decide it.
          </p>
          <p className={styles.body}>
            Bridget Jones&apos;s Diary has its Christmas jumper, but only{" "}
            {bridgetJones.inSeason} of its {fmt(bridgetJones.screenings)}{" "}
            screenings were at Christmas. Harry Potter and the
            Philosopher&apos;s Stone had {fmt(philosophersStone.screenings)}{" "}
            screenings and none of them were.
          </p>
          <p className={styles.body}>
            It works the other way too. {untagged.length} of our {films.length}{" "}
            have no Christmas tag: Bell, Book and Candle, Kiss Kiss Bang Bang
            and The Shining. {fmt(shining.inSeason)} of The Shining&apos;s{" "}
            {fmt(shining.screenings)} screenings were at Christmas, nearly all
            of them in December 2025, when it was back in cinemas for its 45th
            anniversary. This December it had one. It meets the rule, so
            it&apos;s on the list.
          </p>
        </ContentSection>

        <ContentSection title="When Christmas ends">
          <p className={styles.body}>
            On Christmas Eve 2025, the {films.length} films made up{" "}
            {percent(dayShare("2025-12-24"))} of London&apos;s film screenings.
            By Boxing Day it was {dayShare("2025-12-26").toFixed(1)}%. This
            Christmas Eve it was {percent(dayShare("2026-12-24"))}.
          </p>
          <div className={styles.signOff}>
            <p>
              That&apos;s what the listings say. Merry Christmas from
              Clusterflick{" "}
              <Image
                src="/images/icon.svg"
                alt=""
                width={24}
                height={24}
                className={styles.signOffIcon}
              />
            </p>
            <FestivePopcorn />
          </div>
        </ContentSection>

        <ContentSection title="How we counted">
          <ul className={styles.method}>
            <li>
              <strong>What counts.</strong> A film screening is one listed with
              a date and time: a film, a shorts programme, a double bill or a TV
              screening. A film named in a double bill or marathon counts as
              screened. There were {fmt(DATA.filmScreenings)} in all.
            </li>
            <li>
              <strong>What actually screened.</strong> Clusterflick&apos;s
              listings only look ahead, so we rebuilt the period from the copies
              we save every day: each screening is counted once, from the last
              copy before it happened. A screening cancelled before then
              isn&apos;t counted.
            </li>
            <li>
              <strong>What makes the list.</strong> A film released by 2024,
              with at least five screenings between 15 November and 26 December,
              those being at least 85% of all its screenings, and some in both
              2025 and 2026. That leaves out films shown in only one of the two
              years, such as Santa Claus: The Movie and Happiest Season.
            </li>
            <li>
              <strong>Why 15 November.</strong> It keeps the list to Christmas
              films. Starting on 1 November would add The Snowman and the
              Snowdog, but also Back to the Future, Rocky, V for Vendetta and
              Mission: Impossible – Ghost Protocol.
            </li>
            <li>
              <strong>Why released by 2024.</strong> A newer film hasn&apos;t
              been out long enough to show a habit. Without that rule the list
              gains one film, Pillion, which opened in November 2025.
            </li>
            <li>
              <strong>The 85% is our choice.</strong> Set it anywhere from 75%
              to 95% and the list runs from 43 films to 34. Die Hard is on all
              of them.
            </li>
            <li>
              <strong>Year-round films</strong> are those released by 2024 with
              at least five screenings, fewer than half of them in the season,
              where we hold TheMovieDB&apos;s details.
            </li>
            <li>
              <strong>Keywords, genres and ratings</strong> are
              TheMovieDB&apos;s, as they were on {formatReportDate(DATA.to)}.
              Its keywords are added by its users, so a missing one doesn&apos;t
              prove a film has no snow in it.
            </li>
            <li>
              <strong>Clusterflick grew over the period.</strong> We follow more
              venues now than in 2025, so one year&apos;s count shouldn&apos;t
              be compared with the other&apos;s.
            </li>
            <li>
              <strong>Using these numbers.</strong> They&apos;re free to use
              with credit, under CC BY 4.0 like the data behind them: see our{" "}
              <Link href="/data-licence">data licence</Link>. Please credit
              Clusterflick and link to this page.
            </li>
          </ul>
        </ContentSection>
      </StandardPageLayout>
    </>
  );
}
