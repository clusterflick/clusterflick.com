import type { Genre, Person } from "@clusterflick/catalogue/types";
import type { DepartedMovie } from "@/utils/get-departed-data";
import type { DepartedSuggestions } from "@/utils/get-departed-suggestions";
import { FilterId } from "@clusterflick/catalogue/filters/types";
import { getPeopleFilterUrl } from "@/utils/get-person-filter-url";
import { getCollectionUrl } from "@/utils/get-collection-url";
import {
  formatDayAndDate,
  formatDuration,
  formatDateLong,
} from "@clusterflick/catalogue/utils/format-date";
import {
  getMovieUrl,
  SHOW_ALL_HASH,
} from "@clusterflick/catalogue/utils/get-movie-url";
import PageHeader from "@/components/page-header";
import HeroSection from "@/components/hero-section";
import clsx from "clsx";
import OutlineHeading from "@/components/outline-heading";
import { isLongTitle } from "@/utils/is-long-title";
import MoviePoster from "@/components/movie-poster";
import ContentSection from "@/components/content-section";
import EmptyState from "@/components/empty-state";
import PosterRow from "@/components/poster-row";
import { ButtonLink, ButtonAnchor } from "@/components/button";
import { PlayIcon } from "@/components/icons";
import UserListButtons from "@/components/user-list-buttons";
import GenresList from "./components/genres-list";
import CastCrewSection from "./components/cast-crew-section";
import { collectFilmDetails } from "@/lib/user-lists/film-details";
import styles from "./page.module.css";

type DepartedContentProps = {
  movie: DepartedMovie;
  genres: Record<string, Genre>;
  people: Record<string, Person>;
  /** What's on that a reader who came for this film might want instead. */
  suggestions: DepartedSuggestions;
  /** When the data was generated, which is as close to "now" as a static page gets. */
  buildTime: number;
};

/** Subtitled with the next date, since these can be weeks away. */
const toPosterItems = (films: DepartedSuggestions["events"]) =>
  films.map(({ movie, nextTime }) => ({
    movie,
    subtitle: `Next on ${formatDayAndDate(nextTime)}`,
  }));

/**
 * The page for a film that has finished its run.
 *
 * Built from the live movie page's own sections and stylesheet, so it is that
 * page with the showings removed rather than a different kind of page. The one
 * thing it says for itself goes where the showings would be, which is where a
 * reader arriving from an old link is already looking.
 *
 * The live page's "Appears on" list pills are left off deliberately, not
 * missing: telling someone that a film they cannot watch is in the top 300
 * helps nobody, and the lists cut the same way round — their pages only draw
 * from what is showing.
 */
export default function DepartedContent({
  movie,
  genres,
  people,
  suggestions,
  buildTime,
}: DepartedContentProps) {
  const { events, collection, director } = suggestions;
  const directorNames = (director?.ids ?? []).flatMap(
    (id) => people[id]?.name ?? [],
  );
  // `lastPerformance` is the latest performance we ever had *listed*, not the
  // last one that happened, so it can sit in the future — a film whose match
  // was lost, or whose remaining screenings were cancelled, keeps the date of a
  // screening that never came. "Last screened" is nonsense for those, so it
  // goes unsaid rather than said wrongly.
  const lastScreened =
    movie.lastPerformance && movie.lastPerformance <= buildTime
      ? movie.lastPerformance
      : undefined;
  return (
    <main id="main-content" className={styles.page}>
      <PageHeader backUrl="/catalogue" backText="Back to film list" />

      <HeroSection
        backgroundImage={
          movie.posterPath
            ? `https://image.tmdb.org/t/p/w500${movie.posterPath}`
            : "/images/light-circles.jpg"
        }
        backgroundImageAlt={`${movie.title} backdrop`}
        contentClassName={styles.heroContent}
      >
        <div className={styles.posterSection}>
          <MoviePoster
            posterPath={movie.posterPath}
            title={movie.title}
            size="large"
          />
          <UserListButtons
            movie={movie}
            details={collectFilmDetails([movie], people)}
          />
        </div>

        <div className={styles.mainInfo}>
          <OutlineHeading
            className={clsx(
              styles.title,
              isLongTitle(movie.title) && styles.longTitle,
            )}
          >
            {movie.title}
          </OutlineHeading>

          <div className={styles.metadata}>
            {!!movie.year && <span>{movie.year}</span>}
            {!!movie.classification && (
              <span className={styles.classification}>
                {movie.classification}
              </span>
            )}
            {!!movie.duration && <span>{formatDuration(movie.duration)}</span>}
          </div>

          {/* No showings to draw categories from, and none to draw: a departed
              film is always a TMDB match, so every genre here is a real one. */}
          <GenresList
            genreIds={movie.genres || []}
            genres={genres}
            showings={{}}
            action={
              movie.youtubeTrailer ? (
                <ButtonAnchor
                  href={`https://www.youtube.com/watch?v=${movie.youtubeTrailer}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.trailerButton}
                  variant="secondary"
                  size="md"
                >
                  <PlayIcon size={18} />
                  Watch Trailer
                </ButtonAnchor>
              ) : undefined
            }
          />

          {movie.overview && (
            <p className={styles.overview}>{movie.overview}</p>
          )}

          <CastCrewSection
            directors={movie.directors}
            actors={movie.actors}
            people={people}
          />
        </div>
      </HeroSection>

      <div className={styles.detailsContainer}>
        <ContentSection
          title="Screenings"
          icon={{
            src: "/images/icons/neon-ticket.svg",
            width: 58,
            height: 33,
          }}
        >
          {/* On inside a double bill or marathon, which is a listing of its own:
              the film can be seen, just not by itself. Certain, since the event
              names it by id, so it comes before the title-only guess below.

              Otherwise, a listing under this film's title is still on, but we could not
              confirm it is the same film — so the page offers it rather than
              flatly stating nothing is showing, which would be wrong whenever
              a match was lost rather than a run ending. */}
          {events.length > 0 ? (
            <EmptyState
              icon={{
                src: "/images/icons/neon-ticket.svg",
                width: 120,
                height: 80,
              }}
              message="Showing as part of a multi-film event"
              hint={`Not currently screening on its own. Next on ${formatDateLong(events[0].nextTime)}.`}
              actions={
                <>
                  {events.map(({ movie: event }) => (
                    // Every showing, as the event may be weeks beyond the
                    // reader's date filter.
                    <ButtonLink
                      key={event.id}
                      href={`${getMovieUrl(event)}${SHOW_ALL_HASH}`}
                    >
                      See “{event.title}”
                    </ButtonLink>
                  ))}
                </>
              }
            />
          ) : movie.stillListedAs ? (
            <EmptyState
              icon={{
                src: "/images/icons/neon-ticket-ripped.svg",
                width: 120,
                height: 80,
              }}
              message="This film may still be showing"
              hint={`A listing for “${movie.stillListedAs.title}” is on, but we couldn’t confirm it’s the same film.`}
              actions={
                <>
                  <ButtonLink href={getMovieUrl(movie.stillListedAs)}>
                    Were you looking for “{movie.stillListedAs.title}”?
                  </ButtonLink>
                  <ButtonLink href="/catalogue" variant="secondary">
                    See what else is showing
                  </ButtonLink>
                </>
              }
            />
          ) : (
            <EmptyState
              icon={{
                src: "/images/icons/neon-ticket-ripped.svg",
                width: 120,
                height: 80,
              }}
              message="Not currently screening in London"
              hint={
                lastScreened
                  ? `Last screened ${formatDateLong(lastScreened)}`
                  : undefined
              }
              actions={
                <ButtonLink href="/catalogue">
                  See what else is showing in London
                </ButtonLink>
              }
            />
          )}
        </ContentSection>

        {/* Every showing here too: the rows look past the reader's dates. */}
        {collection && (
          <PosterRow
            title={`Now showing: ${collection.name} collection`}
            movies={toPosterItems(collection.films)}
            seeAllHref={getCollectionUrl(collection)}
            showAll
          />
        )}
        {director && (
          <PosterRow
            title={
              directorNames.length === 1
                ? `Now showing by ${directorNames[0]}`
                : "Now showing by the same directors"
            }
            movies={toPosterItems(director.films)}
            seeAllHref={getPeopleFilterUrl(FilterId.Directors, director.ids)}
            showAll
          />
        )}
      </div>
    </main>
  );
}
