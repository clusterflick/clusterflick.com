"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { getShowingThisWeek } from "@/lib/user-profile/showing-this-week";
import clsx from "clsx";
import StandardPageLayout from "@/components/standard-page-layout";
import VenueCard from "@/components/venue-card";
import ContentSection from "@/components/content-section";
import EmptyState from "@/components/empty-state";
import PosterStack, { type PosterStackItem } from "@/components/poster-stack";
import PosterTile, {
  PosterTileList,
  RemovedPosterTile,
} from "@/components/poster-tile";
import HeadlineCard, {
  RemovedHeadlineCard,
  type HeadlineCardTone,
} from "@/components/headline-card";
import CardDeck from "@/components/card-deck";
import {
  formatWatchlistAtVenue,
  getWatchlistAtVenues,
} from "@/utils/get-watchlist-at-venues";
import LoadingIndicator from "@/components/loading-indicator";
import VenueMapDialog, {
  type VenueMapDialogVenue,
} from "@/components/venue-map-dialog";
import CardGrid from "@/components/card-grid";
import LinkCard, { CardContent } from "@/components/link-card";
import Button, { ButtonLink } from "@/components/button";
import {
  BookmarkIcon,
  ChevronDownIcon,
  CloseIcon,
  EyeIcon,
  ChartIcon,
  MapPinIcon,
  StarIcon,
} from "@/components/icons";
import { REQUIRES_RECENT_LOGIN, useUserContext } from "@/state/user-context";
import { useCinemaData } from "@/state/cinema-data-context";
import {
  collectFilmDetails,
  EMPTY_FILM_DETAILS,
} from "@/lib/user-lists/film-details";
import { getMovieUrl } from "@clusterflick/catalogue/utils/get-movie-url";
import { getVenueUrl } from "@clusterflick/catalogue/utils/get-venue-url";
// Direct from the module: the filters barrel would bundle the whole engine.
import { getMoviesFilterUrl } from "@clusterflick/catalogue/filters/modules/movies";
import { OPEN_FILTERS_HASH } from "@/hooks/use-open-filters-hash";
import { getWatchlistHighlights } from "@/utils/get-watchlist-highlights";
import {
  formatRelativeDay,
  formatShowingTime,
} from "@clusterflick/catalogue/utils/format-date";
import ListManagement from "./list-management";
import Divider from "@/components/divider";
import FilmSearch, { FILM_SEARCH_INPUT_ID } from "./film-search";
import SeenStats, { type MovieListProgressItem } from "./seen-stats";
import ComingSoon from "./coming-soon";
import { useAssistantAccess } from "@/hooks/use-assistant-access";
import AssistantAccess from "@/components/assistant-access";
import { ASSISTANT_PANEL_HASH } from "@/lib/assistant-access";
import {
  LetterboxdSyncSummary,
  useLetterboxdSync,
  type LetterboxdSyncState,
} from "./letterboxd-sync";
import { ImdbSyncSummary, useImdbSync, type ImdbSyncState } from "./imdb-sync";
import {
  EmailAlertsSummary,
  useEmailAlerts,
  type EmailAlertsState,
} from "./email-alerts";
import SignInForm, { describeError, getErrorCode } from "./sign-in-form";
import {
  ProfileWithdrawnNotice,
  PublicProfileSummary,
  usePublicProfile,
  type PublicProfileState,
} from "./public-profile";
import type { MoviePerformance } from "@clusterflick/catalogue/types";
import {
  UserListId,
  type FavouriteVenueEntry,
  type FavouriteVenues,
  type UserListEntry,
  type UserLists,
} from "@/lib/user-lists";
import styles from "./page.module.css";

const LIST_TITLES: Record<UserListId, string> = {
  [UserListId.Watchlist]: "Watchlist",
  [UserListId.Seen]: "Seen",
};

interface DiscoveryLink {
  key: string;
  href: string;
  label: string;
  detail: string;
}

/** Where to find films to add, offered while the watchlist is empty. */
const FILM_DISCOVERY_LINKS: DiscoveryLink[] = [
  {
    key: "lists",
    href: "/lists",
    label: "Film Lists",
    detail: "Classics and award winners from the big lists, showing in London",
  },
  {
    key: "festivals",
    href: "/festivals",
    label: "Festivals",
    detail:
      "Film festivals running across London, from the big names to the niche",
  },
  {
    key: "film-clubs",
    href: "/film-clubs",
    label: "Film Clubs",
    detail:
      "Screenings put on by London's film clubs, in venues across the city",
  },
  {
    key: "near-me",
    href: "/near-me",
    label: "Near Me",
    detail: "Cinemas, film clubs and festivals close to wherever you are",
  },
];

/** Where to find venues to add, offered while My Venues is empty. */
const VENUE_DISCOVERY_LINKS: DiscoveryLink[] = [
  {
    key: "venues",
    href: "/venues",
    label: "All Venues",
    detail: "Every cinema and screening venue in London, from A to Z",
  },
  {
    key: "near-me",
    href: "/near-me",
    label: "Near Me",
    detail: "The cinemas closest to wherever you are",
  },
  {
    key: "london-cinemas",
    href: "/london-cinemas",
    label: "London Cinemas",
    detail: "Cinemas across London, borough by borough",
  },
  {
    key: "cinema-groups",
    href: "/cinema-groups",
    label: "Cinema Groups",
    detail: "The chains and groups, and every venue in each",
  },
];

/**
 * The "Built with Clusterflick" card from the About page, minus the logo: none
 * of these sections has an icon of its own.
 */
function DiscoveryLinks({ links }: { links: DiscoveryLink[] }) {
  return (
    <CardGrid size="lg" className={styles.discovery}>
      {links.map((link) => (
        <LinkCard key={link.key} href={link.href} variant="social">
          <CardContent>
            <strong>{link.label}</strong>
            <span className={styles.discoveryText}>{link.detail}</span>
          </CardContent>
        </LinkCard>
      ))}
    </CardGrid>
  );
}

/**
 * An empty list: its own neon icon beside "Nothing here yet", then how to fill
 * it. In the lane the full lists sit in, so it reads as a place waiting to be
 * filled rather than a stray paragraph.
 */
function EmptyList({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className={styles.emptyLane}>
      <Image
        src={icon}
        alt=""
        width={96}
        height={96}
        className={styles.emptyIcon}
      />
      <div className={styles.emptyBody}>
        <p className={styles.emptyTitle}>Nothing here yet</p>
        {children}
      </div>
    </div>
  );
}

/**
 * A button named in running text, with the icon it carries elsewhere on the
 * site, so the reader knows it when they see it.
 */
function ControlName({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <strong className={styles.controlName}>
      {icon}
      {children}
    </strong>
  );
}

/**
 * The key a film sorts by. A film still in the dataset has the pipeline's
 * `normalizedTitle`, which /catalogue and /planner sort by too; one that has
 * left it has only its snapshot, so this folds that the same way the build's
 * `simplifySorting` does. Each group is drawn wholly from one or the other.
 */
/** "Siobhán's", "James's": a name as the owner of something. */
function possessive(name: string) {
  return `${name}'s`;
}

function getSortTitle(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/^the /, "")
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * "Tomorrow, 20:30". A note is read to decide whether to book, so it names the
 * day plainly where it can. The venue goes on a line of its own.
 */
function formatShowing(time: number) {
  return `${formatRelativeDay(time, Date.now())}, ${formatShowingTime(time)}`;
}

const STORE_NOTE = (
  <>
    Your email address, so we can send you sign-in links; the films and venues
    you add to your lists, with details of those films (such as genres,
    directors and runtime) for your Seen stats; any features we&apos;ve switched
    on for your account; your public profile if you set one up (its handle,
    name, links, favourite films and which sections it shows); your email alerts
    if you switch them on (what they&apos;re for, when each was checked and what
    was sent); and the AI assistants you connect, with what each can see.
    Nothing else. We never sell your data. We never share your data beyond the
    services the site runs on. You can delete your account, and everything in
    it, from this page at any time.
  </>
);

/** On a line of its own under the note, where it's found at a glance. */
const STORE_NOTE_LINK = <Link href="/privacy">How we handle your data</Link>;

export default function PersonalisePageContent({
  venueImagePaths = {},
  movieLists = [],
}: {
  /** Venue id → logo, from the build (`getVenueImagePaths`). */
  venueImagePaths?: Record<string, string>;
  /** The film lists, for progress through them in the Seen stats. */
  movieLists?: MovieListProgressItem[];
}) {
  const { status } = useUserContext();

  // Signed in, the page is mostly poster grids, so it takes the full width
  // rather than the 1000px column, which fits only four posters across.
  return (
    <StandardPageLayout
      title="Personalise"
      subtitle="Keep track of the films you want to see, where you like to see them, and the ones you've already seen."
      afterContent={
        status === "signed-in" ? (
          <SignedIn venueImagePaths={venueImagePaths} movieLists={movieLists} />
        ) : undefined
      }
    >
      {status === "unavailable" ? (
        <EmptyState
          icon={{
            src: "/images/icons/neon-projector.svg",
            width: 120,
            height: 120,
          }}
          title="Not available yet"
          message="Personalisation isn't switched on in this build."
        />
      ) : status === "checking" ? (
        <LoadingIndicator message="Checking whether you're signed in…" />
      ) : status === "signed-in" ? null : (
        <SignedOut />
      )}
    </StandardPageLayout>
  );
}

function SignedOut() {
  return (
    <>
      <ul className={styles.features}>
        <li className={styles.feature}>
          <BookmarkIcon size={28} className={styles.featureIcon} />
          <h2 className={styles.featureTitle}>Build a watchlist</h2>
          <p className={styles.featureText}>
            Save the films you want to see, and spot at a glance which of them
            are showing now.
          </p>
        </li>
        <li className={styles.feature}>
          <EyeIcon size={28} className={styles.featureIcon} />
          <h2 className={styles.featureTitle}>Log what you&apos;ve seen</h2>
          <p className={styles.featureText}>
            Mark films as seen, and they come off your watchlist.
          </p>
        </li>
        <li className={styles.feature}>
          <ChartIcon size={28} className={styles.featureIcon} />
          <h2 className={styles.featureTitle}>See your film stats</h2>
          <p className={styles.featureText}>
            Your hours watched, top directors and genres, and progress through
            film lists.
          </p>
        </li>
      </ul>
      <SignInForm />
      <WhatWeStore />
    </>
  );
}

function SignedIn({
  venueImagePaths,
  movieLists,
}: {
  venueImagePaths: Record<string, string>;
  movieLists: MovieListProgressItem[];
}) {
  const { lists, favouriteVenues } = useUserContext();
  // Off by default, and for each visit: editing is occasional, and buttons
  // under every poster read as the page's main business.
  const [showEditing, setShowEditing] = useState(false);
  // One panel at a time: both open below the toolbar, and two stacked would
  // push the lists a screen down. A link here with #assistant
  // opens the AI assistant panel; this only renders once signed in, on the
  // client, so reading the address here can't mismatch the static HTML.
  const [panel, setPanel] = useState<AccountPanel | null>(() =>
    window.location.hash === `#${ASSISTANT_PANEL_HASH}` ? "assistant" : null,
  );
  const filmSearchRef = useRef<HTMLElement>(null);
  const publicProfile = usePublicProfile();
  const assistantAccess = useAssistantAccess() === true;
  const emailAlerts = useEmailAlerts();
  const letterboxdSync = useLetterboxdSync();
  const imdbSync = useImdbSync();

  // The empty watchlist's "search for a film" takes the reader to the search
  // above it.
  const openFilmSearch = () => {
    filmSearchRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    document
      .getElementById(FILM_SEARCH_INPUT_ID)
      ?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.wide}>
      <AccountBar
        panel={panel}
        onPanelChange={setPanel}
        showEditing={showEditing}
        onShowEditingChange={setShowEditing}
        publicProfile={publicProfile?.granted ? publicProfile : null}
        emailAlerts={emailAlerts?.granted ? emailAlerts : null}
        letterboxdSync={letterboxdSync?.granted ? letterboxdSync : null}
        imdbSync={imdbSync?.granted ? imdbSync : null}
        assistantAccess={assistantAccess}
      />
      <ComingSoon />
      {publicProfile &&
        !publicProfile.granted &&
        publicProfile.profile?.public && (
          <ProfileWithdrawnNotice
            profile={publicProfile.profile}
            onSaved={publicProfile.onSaved}
          />
        )}
      {/* At the top: they're what a reader with a long Seen list comes back
          for, and the lists below are long. */}
      {lists && (
        <>
          <SeenStats seen={lists[UserListId.Seen]} movieLists={movieLists} />
          <Divider />
        </>
      )}
      {/* The head of the lists, the tool that fills them. */}
      <FilmSearch ref={filmSearchRef} />
      {lists ? (
        <>
          <UserListSection
            listId={UserListId.Watchlist}
            lists={lists}
            showEditing={showEditing}
            onOpenFilmSearch={openFilmSearch}
          />
          {favouriteVenues && (
            <FavouriteVenuesSection
              favouriteVenues={favouriteVenues}
              showEditing={showEditing}
              venueImagePaths={venueImagePaths}
            />
          )}
          <UserListSection
            listId={UserListId.Seen}
            lists={lists}
            showEditing={showEditing}
          />
        </>
      ) : (
        <LoadingIndicator message="Loading your lists…" />
      )}
    </div>
  );
}

type AccountPanel =
  | "lists"
  | "profile"
  | "alerts"
  | "letterboxd"
  | "imdb"
  | "assistant"
  | "account";

function AccountBar({
  panel,
  onPanelChange,
  showEditing,
  onShowEditingChange,
  publicProfile,
  emailAlerts,
  letterboxdSync,
  imdbSync,
  assistantAccess,
}: {
  panel: AccountPanel | null;
  onPanelChange: (panel: AccountPanel | null) => void;
  showEditing: boolean;
  onShowEditingChange: (show: boolean) => void;
  /** Only for a reader with the capability: everyone else sees no panel. */
  publicProfile: PublicProfileState | null;
  /** Only for a reader with `emailAlerts`: everyone else sees no panel. */
  emailAlerts: EmailAlertsState | null;
  /** Only for a reader with `letterboxdSync`: everyone else sees no panel. */
  letterboxdSync: LetterboxdSyncState | null;
  /** Only for a reader with `imdbSync`: everyone else sees no panel. */
  imdbSync: ImdbSyncState | null;
  /** Whether the reader has `assistantAccess`: nobody else sees its panel. */
  assistantAccess: boolean;
}) {
  const { email, signOut } = useUserContext();

  const toggle = (next: AccountPanel) =>
    onPanelChange(panel === next ? null : next);

  const panelToggle = (id: AccountPanel, label: string) => (
    <Button
      variant="link"
      className={clsx(
        styles.toolbarToggle,
        panel === id && styles.toolbarToggleOpen,
      )}
      onClick={() => toggle(id)}
      aria-expanded={panel === id}
      aria-controls={`personalise-${id}`}
    >
      {label}
      <ChevronDownIcon size={14} aria-hidden="true" />
    </Button>
  );

  return (
    <div className={styles.card}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          {panelToggle("lists", "Manage lists")}
          {publicProfile && panelToggle("profile", "Public profile")}
          {emailAlerts && panelToggle("alerts", "Email alerts")}
          {letterboxdSync && panelToggle("letterboxd", "Letterboxd sync")}
          {imdbSync && panelToggle("imdb", "IMDb sync")}
          {assistantAccess && panelToggle("assistant", "AI assistant")}
          {panelToggle("account", "Manage account")}
        </div>
        <div className={clsx(styles.toolbarGroup, styles.toolbarAccount)}>
          <p className={styles.signedInAs}>
            Signed in as <strong>{email}</strong>
          </p>
          <Button variant="link" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </div>
      <div id="personalise-lists" hidden={panel !== "lists"}>
        {panel === "lists" && (
          <ListManagement
            showEditing={showEditing}
            onShowEditingChange={onShowEditingChange}
          />
        )}
      </div>
      {publicProfile && (
        <div id="personalise-profile" hidden={panel !== "profile"}>
          {panel === "profile" && (
            <PublicProfileSummary profile={publicProfile.profile} />
          )}
        </div>
      )}
      {emailAlerts && (
        <div id="personalise-alerts" hidden={panel !== "alerts"}>
          {panel === "alerts" && (
            <EmailAlertsSummary
              settings={emailAlerts.settings}
              saved={emailAlerts.saved}
              ledger={emailAlerts.ledger}
            />
          )}
        </div>
      )}
      {letterboxdSync && (
        <div id="personalise-letterboxd" hidden={panel !== "letterboxd"}>
          {panel === "letterboxd" && (
            <LetterboxdSyncSummary
              link={letterboxdSync.link}
              ledger={letterboxdSync.ledger}
              onLinkChange={letterboxdSync.onLinkChange}
            />
          )}
        </div>
      )}
      {imdbSync && (
        <div id="personalise-imdb" hidden={panel !== "imdb"}>
          {panel === "imdb" && (
            <ImdbSyncSummary
              link={imdbSync.link}
              ledger={imdbSync.ledger}
              onLinkChange={imdbSync.onLinkChange}
            />
          )}
        </div>
      )}
      {assistantAccess && (
        <div id="personalise-assistant" hidden={panel !== "assistant"}>
          {panel === "assistant" && (
            <AssistantAccess className={styles.assistantPanel} />
          )}
        </div>
      )}
      <div id="personalise-account" hidden={panel !== "account"}>
        {panel === "account" && <AccountManagement />}
      </div>
    </div>
  );
}

/** Opened from the account bar: what's kept, and how to get rid of it. */
function AccountManagement() {
  const { deleteAccount } = useUserContext();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const onDelete = async () => {
    setDeleteError(null);
    try {
      await deleteAccount();
    } catch (error) {
      setDeleteError(
        getErrorCode(error) === REQUIRES_RECENT_LOGIN
          ? "Your lists have been deleted. To delete your account too, sign out, sign in again with a fresh link, and delete it from here."
          : describeError(error),
      );
    }
  };

  return (
    <div className={clsx(styles.management, styles.accountManagement)}>
      <section className={styles.managementSection}>
        <h3 className={styles.managementTitle}>What we store</h3>
        <p className={styles.managementText}>{STORE_NOTE}</p>
        <p className={styles.managementText}>{STORE_NOTE_LINK}</p>
      </section>
      <section className={styles.managementSection}>
        <h3 className={styles.managementTitle}>Delete account</h3>
        <p className={styles.managementText}>
          Deletes your account, every list in it and your public profile, and
          disconnects any AI assistants you&apos;ve connected. This can&apos;t
          be undone.
        </p>
        <div className={styles.managementActions}>
          {confirmingDelete ? (
            <>
              <span className={styles.confirmText}>
                Delete your account and lists?
              </span>
              <Button size="sm" onClick={onDelete}>
                Delete
              </Button>
              <Button variant="link" onClick={() => setConfirmingDelete(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete account
            </Button>
          )}
        </div>
        {deleteError && (
          <p className={styles.error} role="alert">
            {deleteError}
          </p>
        )}
      </section>
    </div>
  );
}

/**
 * A film taken off a list while its undo is on offer. `seen` is set when it
 * was marked seen rather than removed: its Seen entry from before, or `null`
 * if it wasn't on Seen, for the undo to put back.
 */
type Removal = { entry: UserListEntry; seen?: UserListEntry | null };

/**
 * One of a reader's lists. Also a public profile's (`/profile-shell`), read
 * only: `publicView` keeps the editing away and speaks about the reader
 * rather than to them.
 */
export function UserListSection({
  listId,
  lists,
  showEditing,
  onOpenFilmSearch,
  publicView = false,
  ownerName,
}: {
  listId: UserListId;
  lists: UserLists;
  /** Editing buttons are hidden until asked for, from the account bar. */
  showEditing: boolean;
  /** Takes the reader to the film search, from the empty watchlist. */
  onOpenFilmSearch?: () => void;
  /** Someone else's list, on their public profile. */
  publicView?: boolean;
  /**
   * Whose list it is, on their public profile: the watchlist's buttons and
   * the line on what's showing speak of them by name.
   */
  ownerName?: string;
}) {
  const { addToList, removeFromList, restoreToList } = useUserContext();
  const { movies, metaData, hasAttemptedLoad, isLoading, error } =
    useCinemaData();
  // Held while their undo is on offer, so each keeps its place in the grid
  // rather than the films after it closing up under the pointer.
  const [removed, setRemoved] = useState<Record<string, Removal>>({});
  // Fixed for the visit: the page isn't left open long enough for "ending
  // soon" to drift, and a moving value would defeat the occasion cache.
  const [now] = useState(() => Date.now());
  const title = LIST_TITLES[listId];
  const listed = lists[listId];
  const entries = Object.entries({
    ...Object.fromEntries(
      Object.entries(removed).map(([id, { entry }]) => [id, entry]),
    ),
    ...listed,
  })
    .map(([id, entry]) => ({
      id,
      entry,
      removal: id in listed ? undefined : removed[id],
      sortTitle: movies[id]?.normalizedTitle ?? getSortTitle(entry.title),
    }))
    .sort((a, b) => a.sortTitle.localeCompare(b.sortTitle));
  const listedCount = Object.keys(listed).length;

  // Only the watchlist is news: nobody needs telling a film they've seen is
  // ending. Removed films are included so an undo keeps its group. The
  // dataset-wide occasion pass is cached, so this is cheap to redo.
  const highlights = getWatchlistHighlights(
    movies,
    listId === UserListId.Watchlist ? entries.map(({ id }) => id) : [],
    now,
  );

  const forget = (id: string) =>
    setRemoved((current) => {
      const rest = { ...current };
      delete rest[id];
      return rest;
    });

  const onRemove = (id: string, entry: UserListEntry) => {
    setRemoved((current) => ({ ...current, [id]: { entry } }));
    // A failed write puts the film back in the list, so the placeholder goes.
    removeFromList(listId, id).catch(() => forget(id));
  };

  // Marking seen takes the film off the watchlist, as on its own page, so it
  // leaves the same placeholder a removal does.
  const onMarkSeen = (id: string, entry: UserListEntry) => {
    // A film seen before (on the watchlist again for a rewatch) gets a new
    // entry, so the old one is kept for the undo to put back.
    const seen = lists[UserListId.Seen][id] ?? null;
    setRemoved((current) => ({ ...current, [id]: { entry, seen } }));
    // As its page would add it, while it's still in the dataset. The film is
    // already listed, so it has its details from when it was added; the
    // dataset's copy is passed when there is one, and nothing otherwise.
    const movie = movies[id];
    addToList(
      UserListId.Seen,
      movie ?? { id, ...entry },
      movie && metaData
        ? collectFilmDetails([movie], metaData.people)
        : EMPTY_FILM_DETAILS,
    ).catch(() => forget(id));
  };

  const onUndo = (id: string, { entry, seen }: Removal) => {
    forget(id);
    restoreToList(
      listId,
      id,
      entry,
      seen === undefined ? undefined : { [UserListId.Seen]: seen },
    ).catch((error) => console.error("Failed to restore list entry", error));
  };

  if (entries.length === 0) {
    return (
      <ContentSection title={title}>
        {publicView ? (
          <p className={styles.publicEmpty}>Nothing here yet.</p>
        ) : listId === UserListId.Watchlist ? (
          <EmptyList icon="/images/icons/neon-ticket.svg">
            <p className={styles.emptyLine}>
              Press{" "}
              <ControlName icon={<BookmarkIcon size={16} />}>
                Want to see
              </ControlName>{" "}
              on any film&apos;s page to save it.
            </p>
            <p className={styles.emptyLine}>
              Or{" "}
              <button
                type="button"
                className={styles.inlineButton}
                onClick={onOpenFilmSearch}
              >
                search for a film
              </button>
              , showing or not.
            </p>
            <p className={styles.emptyLead}>Looking for somewhere to start?</p>
            <DiscoveryLinks links={FILM_DISCOVERY_LINKS} />
          </EmptyList>
        ) : (
          <EmptyList icon="/images/icons/neon-3d-glasses.svg">
            <p className={styles.emptyLine}>
              Press{" "}
              <ControlName icon={<EyeIcon size={16} />}>Seen it</ControlName> on
              a film&apos;s page once you&apos;ve watched it.
            </p>
          </EmptyList>
        )}
      </ContentSection>
    );
  }

  const describeShowing = (id: string, performance: MoviePerformance) => {
    const venueId = movies[id]?.showings[performance.showingId]?.venueId;
    const venueName = venueId ? metaData?.venues[venueId]?.name : undefined;
    return { eyebrow: formatShowing(performance.time), detail: venueName };
  };

  const removalMessage = (removal: Removal) =>
    removal.seen === undefined
      ? `Removed from ${title}`
      : `Moved to ${LIST_TITLES[UserListId.Seen]}`;

  const editButtons = (id: string, entry: UserListEntry) =>
    showEditing && (
      <div className={styles.editButtons}>
        {listId === UserListId.Watchlist && (
          <button
            type="button"
            className={styles.markSeen}
            onClick={() => onMarkSeen(id, entry)}
            aria-label={`Mark ${entry.title} as seen`}
          >
            <EyeIcon size={14} />
            Seen it
          </button>
        )}
        <button
          type="button"
          className={styles.remove}
          onClick={() => onRemove(id, entry)}
          aria-label={`Remove ${entry.title} from ${title}`}
        >
          <CloseIcon size={14} />
          Remove
        </button>
      </div>
    );

  const toTile = (
    { id, entry, removal }: (typeof entries)[number],
    showing: boolean,
  ) => {
    if (removal) {
      return (
        <RemovedPosterTile
          key={id}
          title={entry.title}
          message={removalMessage(removal)}
          onUndo={() => onUndo(id, removal)}
          onExpire={() => forget(id)}
        />
      );
    }
    return (
      <PosterTile
        key={id}
        title={entry.title}
        // The snapshot is all a film that's left the dataset has; one that's
        // still in it may have gained a poster since it was added.
        posterPath={movies[id]?.posterPath ?? entry.posterPath}
        // An event (a marathon, a double bill) has no poster of its own and is
        // drawn as a stack of its films' posters.
        includedMovies={movies[id]?.includedMovies}
        // Unlinked when not showing: whether its departed page still exists is
        // only known at build time, and a dead link is worse than none.
        href={showing ? getMovieUrl({ id, title: entry.title }) : undefined}
        details={entry.year ? [entry.year] : undefined}
        action={editButtons(id, entry)}
      />
    );
  };

  const count = <span className={styles.count}>{listedCount}</span>;

  // Every id on the list, not just the ones showing now: the link is a
  // snapshot that can be bookmarked or shared, and a film that has finished its
  // run can come back. The filter keeps ids it can't resolve for that reason.
  const listedIds = Object.keys(listed);
  const action =
    listId === UserListId.Watchlist && listedIds.length > 0 ? (
      <div className={styles.listActions}>
        <ButtonLink
          href={getMoviesFilterUrl("/catalogue", listedIds)}
          size="sm"
        >
          {ownerName
            ? `Explore ${possessive(ownerName)} watchlist`
            : "Explore watchlist"}
        </ButtonLink>
        <ButtonLink
          href={getMoviesFilterUrl("/planner", listedIds)}
          variant="secondary"
          size="sm"
        >
          {ownerName
            ? `Plan from ${possessive(ownerName)} watchlist`
            : "Plan watchlist"}
        </ButtonLink>
      </div>
    ) : undefined;

  // On someone's profile, what a visitor can go and see with them: the
  // watchlist's films with a showing to book this week, and the planner on
  // just those. A reader's own page has its highlights for this.
  const showingThisWeek =
    publicView && ownerName && listId === UserListId.Watchlist
      ? getShowingThisWeek(movies, listedIds, now)
      : [];
  const showingThisWeekLine =
    showingThisWeek.length > 0 ? (
      <>
        {showingThisWeek.length === 1
          ? `1 film ${ownerName} wants to see is showing this week.`
          : `${showingThisWeek.length} films ${ownerName} wants to see are showing this week.`}{" "}
        <Link href={getMoviesFilterUrl("/planner", showingThisWeek)}>
          {showingThisWeek.length === 1 ? "Plan it" : "Plan them"}
        </Link>
      </>
    ) : undefined;

  // What a closed stack draws for a group: the same films, in the same order,
  // as the tiles it opens into.
  const toStackItems = (group: typeof entries): PosterStackItem[] =>
    group.map(({ id, entry }) => ({
      id,
      title: entry.title,
      posterPath: movies[id]?.posterPath ?? entry.posterPath,
      includedMovies: movies[id]?.includedMovies,
    }));

  if (!hasAttemptedLoad || isLoading) {
    return (
      <ContentSection title={title} titleBadge={count} action={action}>
        <LoadingIndicator message="Checking what's showing…" size="sm" />
      </ContentSection>
    );
  }

  // Without the data there's no telling what's showing, so everything is
  // listed and linked as it is — the grid doesn't prune on an error either.
  if (error) {
    return (
      <ContentSection title={title} titleBadge={count} action={action}>
        <PosterStack
          items={toStackItems(entries)}
          label={title}
          expandWhen={showEditing}
        >
          <div className={styles.lane}>
            <PosterTileList>
              {entries.map((entry) => toTile(entry, true))}
            </PosterTileList>
          </div>
        </PosterStack>
      </ContentSection>
    );
  }

  // Seen is one list, showing or not: what matters is having seen it, and a
  // film that's showing still reads as one by being linked. Long, and rarely
  // the reason for a visit, so it opens as a stack. Opened by the editing
  // buttons, which a stack would hide.
  if (listId === UserListId.Seen) {
    return (
      <ContentSection title={title} titleBadge={count} action={action}>
        <PosterStack
          items={toStackItems(entries)}
          label={title}
          expandWhen={showEditing}
        >
          <div className={styles.lane}>
            <PosterTileList>
              {entries.map((entry) => toTile(entry, !!movies[entry.id]))}
            </PosterTileList>
          </div>
        </PosterStack>
      </ContentSection>
    );
  }

  type Highlighted = {
    item: (typeof entries)[number];
    performance: MoviePerformance;
    lead: string;
    tone: HeadlineCardTone;
  };
  // One row, soonest first: the order to book them in. A film is in it once
  // at most — an ending run is a final screening even with a Q&A on its last
  // night — and either takes it out of Showing now.
  const finalShowing = (id: string) => highlights.get(id)?.finalShowing;
  const occasion = (id: string) => highlights.get(id)?.occasion;
  const highlighted = entries
    .flatMap((item): Highlighted[] => {
      if (!movies[item.id]) return [];
      const final = finalShowing(item.id);
      if (final) {
        return [
          {
            item,
            performance: final,
            lead: "Final screening",
            tone: "yellow",
          },
        ];
      }
      const found = occasion(item.id);
      return found
        ? [
            {
              item,
              performance: found.performance,
              lead: found.label,
              tone: "pink",
            },
          ]
        : [];
    })
    .sort((a, b) => a.performance.time - b.performance.time);
  const showing = entries.filter(
    ({ id }) => movies[id] && !finalShowing(id) && !occasion(id),
  );
  const notShowing = entries.filter(({ id }) => !movies[id]);

  return (
    <ContentSection
      title={title}
      titleBadge={count}
      action={action}
      intro={showingThisWeekLine}
    >
      {highlighted.length > 0 && (
        // Wide cards in a grid, the first rows in full and the rest a deck:
        // every card shown can be read whole, and the deck says how many more.
        // Opened by the editing buttons, which a deck would hide.
        <section>
          <h3 className={styles.groupTitle}>Don&apos;t miss</h3>
          <CardDeck
            label="Don't miss"
            noun={["film", "films"]}
            minColumnWidth={320}
            minOpen={3}
            expandWhen={showEditing}
          >
            {highlighted.map(({ item, performance, lead, tone }) => {
              const { id, entry, removal } = item;
              if (removal) {
                return (
                  <RemovedHeadlineCard
                    key={id}
                    fluid
                    title={entry.title}
                    message={removalMessage(removal)}
                    onUndo={() => onUndo(id, removal)}
                    onExpire={() => forget(id)}
                  />
                );
              }
              return (
                <HeadlineCard
                  key={id}
                  fluid
                  id={id}
                  href={getMovieUrl({ id, title: entry.title })}
                  title={entry.title}
                  posterPath={movies[id]?.posterPath ?? entry.posterPath}
                  includedMovies={movies[id]?.includedMovies}
                  lead={lead}
                  tone={tone}
                  headingLevel="h4"
                  // Every film here is on the list already.
                  showMarkers={false}
                  {...describeShowing(id, performance)}
                  action={editButtons(id, entry)}
                />
              );
            })}
          </CardDeck>
        </section>
      )}
      {/* Each a stack once it is longer than a row: the news is above, and
          these are the films to come back to. Opened by the editing buttons,
          which a stack would hide. */}
      {showing.length > 0 && (
        <>
          <h3 className={styles.groupTitle}>Showing now</h3>
          <PosterStack
            items={toStackItems(showing)}
            label="Showing now"
            expandWhen={showEditing}
          >
            <div className={styles.lane}>
              <PosterTileList>
                {showing.map((entry) => toTile(entry, true))}
              </PosterTileList>
            </div>
          </PosterStack>
        </>
      )}
      {notShowing.length > 0 && (
        // Unlinked, with nowhere to book. Open from the start when it's all
        // the list holds, so a watchlist of departed films doesn't look empty.
        <>
          <h3 className={styles.groupTitle}>Not showing</h3>
          <PosterStack
            items={toStackItems(notShowing)}
            label="Not showing"
            defaultExpanded={showing.length === 0 && highlighted.length === 0}
            expandWhen={showEditing}
          >
            <div className={styles.lane}>
              <PosterTileList>
                {notShowing.map((entry) => toTile(entry, false))}
              </PosterTileList>
            </div>
          </PosterStack>
        </>
      )}
    </ContentSection>
  );
}

/**
 * "My Venues": the venues behind the filter overlay's My Venues pill, as the
 * venue cards the cinema-group and borough pages use: logo, type and what's on.
 */
/**
 * "My Venues". Also a public profile's, read only, as `UserListSection`.
 */
export function FavouriteVenuesSection({
  favouriteVenues,
  showEditing,
  venueImagePaths,
  publicView = false,
}: {
  favouriteVenues: FavouriteVenues;
  showEditing: boolean;
  venueImagePaths: Record<string, string>;
  /** Someone else's venues, on their public profile. */
  publicView?: boolean;
}) {
  const { addFavouriteVenue, removeFavouriteVenue, lists } = useUserContext();
  const { movies, metaData } = useCinemaData();
  // Fixed for the visit, as the watchlist's "now" is.
  const [now] = useState(() => Date.now());
  // What from the reader's watchlist each venue has on this week. Their own
  // page only: on a profile it would show a watchlist the owner may have kept
  // private.
  const watchlistAtVenues = publicView
    ? new Map<string, string[]>()
    : getWatchlistAtVenues(
        movies,
        Object.keys(lists?.[UserListId.Watchlist] ?? {}),
        now,
      );
  // Kept in place with an Undo until the reader leaves, rather than on a
  // timer like a film's: a greyed-out card is no trouble to leave behind.
  const [removed, setRemoved] = useState<Record<string, FavouriteVenueEntry>>(
    {},
  );
  const [isMapOpen, setIsMapOpen] = useState(false);

  // Films and showings per venue, as the venue cards elsewhere count them.
  const venueCounts = new Map<
    string,
    { films: number; performances: number }
  >();
  for (const movie of Object.values(movies)) {
    const seen = new Set<string>();
    for (const performance of movie.performances) {
      const venueId = movie.showings[performance.showingId]?.venueId;
      if (!venueId) continue;
      const counts = venueCounts.get(venueId) ?? { films: 0, performances: 0 };
      counts.performances++;
      if (!seen.has(venueId)) {
        seen.add(venueId);
        counts.films++;
      }
      venueCounts.set(venueId, counts);
    }
  }

  const entries = Object.entries({ ...removed, ...favouriteVenues })
    .map(([id, entry]) => ({
      id,
      // The dataset's name where it has one: a venue can be renamed.
      name: metaData?.venues[id]?.name ?? entry.name,
      entry,
      isRemoved: !(id in favouriteVenues),
      isKnown: metaData?.venues[id] !== undefined,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const count = Object.keys(favouriteVenues).length;
  const knownIds = Object.keys(favouriteVenues).filter(
    (id) => metaData?.venues[id] !== undefined,
  );
  // Only what the dataset knows: a venue that has left it has no location.
  const mapVenues: VenueMapDialogVenue[] = knownIds.map((id) => {
    const venue = metaData!.venues[id];
    return {
      id,
      name: venue.name,
      href: getVenueUrl(venue),
      type: venue.type,
      lat: venue.geo.lat,
      lon: venue.geo.lon,
      filmCount: venueCounts.get(id)?.films ?? 0,
    };
  });

  const forget = (id: string) =>
    setRemoved((current) => {
      const rest = { ...current };
      delete rest[id];
      return rest;
    });

  const onRemove = (id: string, entry: FavouriteVenueEntry) => {
    setRemoved((current) => ({ ...current, [id]: entry }));
    removeFavouriteVenue(id).catch(() => forget(id));
  };

  const onUndo = (id: string, name: string) => {
    forget(id);
    addFavouriteVenue({ id, name }).catch((error) =>
      console.error("Failed to restore venue", error),
    );
  };

  const title = publicView ? "Favourite Venues" : "My Venues";

  if (entries.length === 0) {
    if (publicView) {
      return (
        <ContentSection title={title}>
          <p className={styles.publicEmpty}>Nothing here yet.</p>
        </ContentSection>
      );
    }
    return (
      <ContentSection title={title}>
        <EmptyList icon="/images/icons/neon-projector.svg">
          <p className={styles.emptyLine}>
            Press{" "}
            <ControlName icon={<StarIcon size={16} />}>My venue</ControlName> on
            a venue&apos;s page to add it.
          </p>
          <p className={styles.emptyLine}>
            Then use <strong>My Venues</strong> in the{" "}
            <Link href={`/catalogue#${OPEN_FILTERS_HASH}`}>filters</Link> to see
            only what&apos;s on at your favourites.
          </p>
          <p className={styles.emptyLead}>Looking for somewhere to start?</p>
          <DiscoveryLinks links={VENUE_DISCOVERY_LINKS} />
        </EmptyList>
      </ContentSection>
    );
  }

  return (
    <ContentSection
      title={title}
      titleBadge={<span className={styles.count}>{count}</span>}
      action={
        knownIds.length > 0 ? (
          <div className={styles.listActions}>
            <ButtonLink
              href={`/catalogue?venues=${knownIds.map(encodeURIComponent).join(",")}`}
              size="sm"
            >
              {publicView
                ? "What's on at these venues"
                : "What's on at my venues"}
            </ButtonLink>
            <Button
              variant="secondary"
              size="sm"
              className={styles.mapButton}
              onClick={() => setIsMapOpen(true)}
            >
              <MapPinIcon size={16} />
              See on a map
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className={styles.lane}>
        {/* The deck keeps a long list from filling a phone. Opened by the
            editing buttons, which it would hide. */}
        <CardDeck
          label={title}
          noun={["venue", "venues"]}
          minColumnWidth={300}
          minOpen={4}
          expandWhen={showEditing}
        >
          {entries.map(({ id, name, entry, isRemoved, isKnown }) => {
            const counts = venueCounts.get(id);
            return (
              <VenueCard
                key={id}
                // A venue that has left the dataset has no page to link to.
                href={isKnown && !isRemoved ? getVenueUrl({ name }) : undefined}
                name={name}
                type={metaData?.venues[id]?.type}
                imagePath={venueImagePaths[id] ?? null}
                filmCount={isKnown ? (counts?.films ?? 0) : undefined}
                performanceCount={
                  isKnown ? (counts?.performances ?? 0) : undefined
                }
                detail={isKnown ? undefined : "No longer listed"}
                watchlistNote={formatWatchlistAtVenue(
                  (watchlistAtVenues.get(id) ?? []).map(
                    (movieId) => movies[movieId].title,
                  ),
                )}
                muted={isRemoved}
                action={
                  isRemoved ? (
                    <button
                      type="button"
                      className={clsx(styles.remove, styles.venueRemove)}
                      onClick={() => onUndo(id, entry.name)}
                      aria-label={`Undo removing ${name} from My Venues`}
                    >
                      Undo
                    </button>
                  ) : (
                    showEditing && (
                      <button
                        type="button"
                        className={clsx(styles.remove, styles.venueRemove)}
                        onClick={() => onRemove(id, entry)}
                        aria-label={`Remove ${name} from My Venues`}
                      >
                        <CloseIcon size={14} />
                        Remove
                      </button>
                    )
                  )
                }
              />
            );
          })}
        </CardDeck>
      </div>
      {isMapOpen && (
        <VenueMapDialog
          title={title}
          summary={`${mapVenues.length} ${mapVenues.length === 1 ? "venue" : "venues"}`}
          venues={mapVenues}
          onClose={() => setIsMapOpen(false)}
        />
      )}
    </ContentSection>
  );
}

function WhatWeStore() {
  return (
    <aside className={styles.storeNote}>
      <h2 className={styles.storeNoteTitle}>What we store</h2>
      <p>{STORE_NOTE}</p>
      <p>{STORE_NOTE_LINK}</p>
    </aside>
  );
}
