import Link from "next/link";
import PosterTile from "@/components/poster-tile";
import { pluralise, summariseRelease } from "@/utils/get-updates";
import type { UpdateFilm, UpdateRelease } from "@/utils/get-updates";
import { formatShowingTime } from "@clusterflick/catalogue/utils/format-date";
import VenueList from "./venue-list";
import CappedList from "./capped-list";
import WatchlistTag from "./watchlist-tag";
import styles from "./updates.module.css";

/**
 * How much of a run opens on the page before the reader asks for the rest.
 *
 * A season announcement can add over a hundred films in one run, which is worth
 * a page of its own only if the reader wants it. Two rows of posters on desktop
 * is enough to see what kind of run this was, and a busy day carries two or
 * three runs, each opening this much. Showings are sorted by how many were
 * added, so the ten shown are the big rollouts and what waits behind the
 * button is the tail of single showings.
 */
const INITIAL_FILMS = 12;
const INITIAL_SHOWINGS = 10;

/**
 * Venues collapse to a count past the first so a season announcement of thirty
 * films stays scannable rather than filling the page with venue lists.
 */
function FilmTile({ film }: { film: UpdateFilm }) {
  const venueLabel =
    film.venues.length === 1
      ? film.venues[0].name
      : pluralise(film.venues.length, "venue");

  return (
    <PosterTile
      title={film.title}
      posterPath={film.posterPath}
      includedMovies={film.includedMovies}
      href={film.href ?? undefined}
      details={[venueLabel, pluralise(film.performanceCount, "screening")]}
      movieId={film.movieId ?? undefined}
    />
  );
}

/**
 * One pipeline run, headed with its time and anchored at its release tag.
 *
 * Shared by the index — which shows the latest day — and the dated pages, so a
 * run reads identically wherever it is met, and the anchor the feed links to
 * resolves on whichever page happens to be carrying it.
 *
 * Headed by the time alone: the day is already the heading above it, on both
 * pages, and repeating the full date in large outlined type on every run was
 * most of what made a busy day feel heavy. `headingLevel` is 3 on the index,
 * where the day is an h2 under the page's h1, and 2 on a day's own page.
 */
export default function ReleaseSection({
  release,
  headingLevel = 2,
}: {
  release: UpdateRelease;
  headingLevel?: 2 | 3;
}) {
  const published = new Date(release.asOf);
  const Heading = `h${headingLevel}` as const;
  const SectionHeading = `h${headingLevel + 1}` as "h3" | "h4";

  return (
    <li id={release.tag} className={styles.release}>
      <div className={styles.releaseHeader}>
        <Heading className={styles.releaseHeading}>
          <span className={styles.visuallyHidden}>Updated at </span>
          <time dateTime={release.asOf}>
            {formatShowingTime(published.getTime())}
          </time>
        </Heading>
        <p className={styles.releaseSummary}>{summariseRelease(release)}</p>
      </div>

      {release.newVenues.length > 0 && (
        <section className={styles.section}>
          <SectionHeading className={styles.sectionHeading}>
            {release.newVenues.length === 1 ? "New venue" : "New venues"}
          </SectionHeading>
          <p className={styles.prose}>
            <VenueList venues={release.newVenues} condense={false} />
          </p>
        </section>
      )}

      {release.newFilms.length > 0 && (
        <section className={styles.section}>
          <SectionHeading className={styles.sectionHeading}>
            {pluralise(release.newFilms.length, "new film")}
          </SectionHeading>
          <CappedList
            layout="tiles"
            rememberAs={`${release.tag}:films`}
            initialCount={INITIAL_FILMS}
            showAllLabel={`Show all ${pluralise(release.newFilms.length, "new film")}`}
            items={release.newFilms.map((film) => (
              <FilmTile key={film.key} film={film} />
            ))}
          />
        </section>
      )}

      {release.moreShowings.length > 0 && (
        <section className={styles.section}>
          <SectionHeading className={styles.sectionHeading}>
            More screenings
          </SectionHeading>
          <CappedList
            className={styles.showings}
            rememberAs={`${release.tag}:showings`}
            initialCount={INITIAL_SHOWINGS}
            showAllLabel={`Show all ${pluralise(release.moreShowings.length, "film")}`}
            items={release.moreShowings.map((film) => (
              <li key={film.key} className={styles.showing}>
                {film.href ? (
                  <Link href={film.href}>{film.title}</Link>
                ) : (
                  film.title
                )}
                {film.movieId && <WatchlistTag movieId={film.movieId} />}
                {" — "}
                {pluralise(film.performanceCount, "new screening")}
                {" at "}
                {/* One venue names itself; more than one leads with the count,
                    so the reach is clear before the list */}
                {film.venues.length > 1 && (
                  <>{pluralise(film.venues.length, "venue")}: </>
                )}
                <VenueList venues={film.venues} className={styles.venueLinks} />
              </li>
            ))}
          />
        </section>
      )}
    </li>
  );
}
