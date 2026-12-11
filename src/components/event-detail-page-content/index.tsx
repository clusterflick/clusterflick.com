import { type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import type { AccessibilityFeature } from "@clusterflick/catalogue/types";
import {
  ACCESSIBILITY_LABELS,
  ACCESSIBILITY_EMOJIS,
} from "@clusterflick/catalogue/utils/accessibility-labels";
import { getAccessibilityFeatureUrl } from "@/utils/get-accessibility-feature-url";
import StandardPageLayout from "@/components/standard-page-layout";
import DetailPageHero from "@/components/detail-page-hero";
import ColumnsLayout from "@/components/columns-layout";
import ContentSection from "@/components/content-section";
import Divider from "@/components/divider";
import FilmPosterGrid, {
  type FilmPosterGridMovie,
} from "@/components/film-poster-grid";
import VenueCard from "@/components/venue-card";
import LinkedList from "@/components/linked-list";
import CanonicalRedirect from "@/components/canonical-redirect";
import { ButtonLink } from "@/components/button";
import styles from "./event-detail-page-content.module.css";

export type EventVenueItem = {
  id: string;
  name: string;
  href: string;
  type: string;
  imagePath: string | null;
  filmCount: number;
  performanceCount: number;
};

export type AccessibilityStat = {
  feature: AccessibilityFeature;
  filmCount: number;
  performanceCount: number;
};

export interface EventDetailPageContentProps {
  name: string;
  url: string;
  imagePath: string | null;
  movieCount: number;
  performanceCount: number;
  /**
   * The dataset's `generatedAt`, to date the hero's count ("Updated 05:20,
   * Wed 18 Nov"). Given by the hub pages, whose count is the point of the page.
   */
  updatedAt?: string;
  /**
   * When the programme last screened, for the hero to show when it has nothing
   * on. See `DetailPageHeroProps.lastPerformance`, and
   * `getProgrammeLastPerformance` for where the clubs' and festivals' comes from.
   */
  lastPerformance?: number;
  backUrl: string;
  backText: string;
  gridMovies: FilmPosterGridMovie[];
  gridMoviesTruncated?: boolean;
  Blurb: ComponentType | null;
  isAlias: boolean;
  canonicalUrl: string;
  venues: EventVenueItem[];
  /** Heading for the cinemas section. Defaults to `Cinemas`. */
  cinemasSectionTitle?: string;
  accessibilityStats?: AccessibilityStat[];
  /** Heading for the films grid. Defaults to `Films at {name}`. */
  filmsSectionTitle?: string;
  /** Href for the "explore" link below the films grid. Defaults to `/catalogue`. */
  filmsExploreHref?: string;
  /** Label for the "explore" link below the films grid. */
  filmsExploreLabel?: string;
  /**
   * Query string (no leading `?`) appended to each poster's movie link so the
   * movie page opens pre-filtered to this programme's performances (e.g. a
   * format). When set, the "show all" hash is omitted so the filter applies.
   */
  movieUrlParams?: string;
  /**
   * Links opening the catalogue and planner filtered to this programme, drawn
   * as a pair of buttons under the hero title and again under the films grid. A filter rather than a list of
   * today's films, so the pages they open follow the programme as it changes.
   */
  browseLinks?: { catalogueHref: string; plannerHref: string };
  /** Background image for the hero. Defaults to the decorative light circles. */
  heroBackgroundImage?: string;
  /** Alt text for a custom hero background image. */
  heroBackgroundImageAlt?: string;
  /** Content rendered inside the hero, below the title (e.g. an about blurb).
   *  Fills the hero so a photographic backdrop reads without a forced height. */
  heroChildren?: ReactNode;
  /**
   * Content rendered full-width directly below the films grid, for a section
   * that belongs with the films rather than beside them — a collection's
   * remaining, not-currently-showing instalments, say.
   */
  afterFilmsChildren?: ReactNode;
  /**
   * How the cinemas/accessibility block is laid out:
   * - "sidebar" (default): alongside the "About" blurb in a two-column layout.
   * - "grid": full-width below the hero (use when the blurb is in the hero).
   */
  venuesLayout?: "sidebar" | "grid";
  /**
   * Where the cinemas/accessibility block sits relative to the films grid.
   * Defaults to "before-films". Use "after-films" when the films themselves are
   * the point of the page and the venues are supporting detail — a collection,
   * where a reader arrives wanting to know which instalments they can see.
   * Only meaningful with `venuesLayout="grid"`.
   */
  secondaryContentPlacement?: "before-films" | "after-films";
}

function BrowseLinks({
  catalogueHref,
  plannerHref,
  className,
}: {
  catalogueHref: string;
  plannerHref: string;
  className: string;
}) {
  return (
    <div className={className}>
      <ButtonLink href={catalogueHref} size="sm">
        Explore in the catalogue
      </ButtonLink>
      <ButtonLink href={plannerHref} variant="secondary" size="sm">
        Plan in the planner
      </ButtonLink>
    </div>
  );
}

/**
 * Shared detail page layout for curated film programmes (festivals, film clubs, etc.).
 * Renders the hero, optional about blurb + cinemas sidebar, and the film grid.
 *
 * **When to use:**
 * - Detail pages for festivals, film clubs, or any named film programme.
 *
 * **When NOT to use:**
 * - Venue detail pages — those have their own layout.
 * - Movie detail pages.
 */
export default function EventDetailPageContent({
  name,
  url,
  imagePath,
  movieCount,
  performanceCount,
  updatedAt,
  lastPerformance,
  backUrl,
  backText,
  gridMovies,
  gridMoviesTruncated,
  Blurb,
  isAlias,
  canonicalUrl,
  venues,
  cinemasSectionTitle = "Cinemas",
  accessibilityStats = [],
  filmsSectionTitle,
  filmsExploreHref = "/catalogue",
  filmsExploreLabel = "Or start exploring all films",
  movieUrlParams,
  browseLinks,
  heroBackgroundImage,
  heroBackgroundImageAlt,
  heroChildren,
  afterFilmsChildren,
  venuesLayout = "sidebar",
  secondaryContentPlacement = "before-films",
}: EventDetailPageContentProps) {
  const cinemasSection =
    venues.length > 0 ? (
      <ContentSection
        title={cinemasSectionTitle}
        as="h2"
        className={venuesLayout === "grid" ? styles.gridCinemas : undefined}
      >
        <div className={styles.venueGrid}>
          {venues.map((venue) => (
            <VenueCard
              key={venue.id}
              href={venue.href}
              name={venue.name}
              type={venue.type}
              imagePath={venue.imagePath}
              filmCount={venue.filmCount}
              performanceCount={venue.performanceCount}
            />
          ))}
        </div>
      </ContentSection>
    ) : null;

  const accessibilitySection =
    accessibilityStats.length > 0 ? (
      <ContentSection
        title="Accessibility"
        as="h2"
        className={styles.accessibilitySection}
        intro={
          <Link href="/accessibility">
            Learn more about accessible screenings
          </Link>
        }
      >
        <LinkedList
          items={accessibilityStats.map(({ feature, filmCount }) => ({
            key: feature,
            href: getAccessibilityFeatureUrl(feature),
            label: `${ACCESSIBILITY_EMOJIS[feature]} ${ACCESSIBILITY_LABELS[feature]}`,
            detail: `${filmCount} ${filmCount === 1 ? "film" : "films"}`,
          }))}
        />
      </ContentSection>
    ) : null;

  const hasSecondaryContent =
    Boolean(Blurb) || Boolean(cinemasSection) || Boolean(accessibilitySection);

  // Secondary content rendered inside the constrained content wrapper, between
  // the hero and the films grid. Null when there's nothing to show (in which
  // case StandardPageLayout omits the wrapper and its divider entirely).
  const middleContent =
    venuesLayout === "grid"
      ? (cinemasSection || accessibilitySection) && (
          <>
            {cinemasSection}
            {accessibilitySection}
          </>
        )
      : hasSecondaryContent && (
          <ColumnsLayout
            main={
              Blurb ? (
                <ContentSection title="About" as="h2">
                  <div className={styles.blurb}>
                    <Blurb />
                  </div>
                </ContentSection>
              ) : null
            }
            sidebar={
              cinemasSection || accessibilitySection ? (
                <>
                  {cinemasSection}
                  {accessibilitySection}
                </>
              ) : null
            }
          />
        );

  // "after-films" moves the whole block below the grid, where it sits in the
  // full-width section rather than the constrained wrapper — so it only makes
  // sense for the grid layout, which is already full-width.
  const showMiddleContentFirst =
    secondaryContentPlacement === "before-films" || venuesLayout !== "grid";

  return (
    <>
      {isAlias && <CanonicalRedirect canonicalUrl={canonicalUrl} />}
      <StandardPageLayout
        backUrl={backUrl}
        backText={backText}
        hero={
          <DetailPageHero
            name={name}
            imagePath={imagePath}
            url={url}
            movieCount={movieCount}
            performanceCount={performanceCount}
            lastPerformance={lastPerformance}
            updatedAt={updatedAt}
            backgroundImage={heroBackgroundImage}
            backgroundImageAlt={heroBackgroundImageAlt}
          >
            {heroChildren}
            {browseLinks && (
              <BrowseLinks {...browseLinks} className={styles.browseLinks} />
            )}
          </DetailPageHero>
        }
        afterContent={
          <>
            {showMiddleContentFirst && middleContent && <Divider />}
            <div className={styles.filmsSection}>
              <ContentSection
                title={filmsSectionTitle ?? `Films at ${name}`}
                as="h2"
                className={styles.films}
              >
                <FilmPosterGrid
                  movies={gridMovies}
                  truncated={gridMoviesTruncated}
                  exploreHref={filmsExploreHref}
                  exploreLabel={filmsExploreLabel}
                  movieUrlParams={movieUrlParams}
                  showAll={!movieUrlParams}
                />
                {/* Repeated under the grid, so a reader who has scrolled
                    through the films has somewhere to go without heading
                    back up to the hero. */}
                {browseLinks && (
                  <BrowseLinks
                    {...browseLinks}
                    className={styles.browseLinksAfterFilms}
                  />
                )}
              </ContentSection>
              {afterFilmsChildren}
              {!showMiddleContentFirst && middleContent && (
                // The films section is full-bleed, but this block belongs in
                // the same constrained column StandardPageLayout gives its
                // children — without it the accessibility list runs the whole
                // width of the page.
                <div className={styles.afterFilmsContent}>{middleContent}</div>
              )}
            </div>
          </>
        }
      >
        {(showMiddleContentFirst && middleContent) || null}
      </StandardPageLayout>
    </>
  );
}
