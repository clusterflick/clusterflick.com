"use client";

import { Fragment, useRef, useState, type ChangeEvent } from "react";
import Button from "@/components/button";
import Switch from "@/components/switch";
import { useUserContext } from "@/state/user-context";
import { useCinemaData } from "@/state/cinema-data-context";
import { getMovieUrl } from "@clusterflick/catalogue/utils/get-movie-url";
import {
  toUserListEntry,
  UserListId,
  type UserListEntry,
} from "@/lib/user-lists";
import {
  formatLetterboxdCsv,
  getTitleYearKey,
  LetterboxdCsvError,
  matchLetterboxdRows,
  parseLetterboxdCsv,
  type LetterboxdRow,
} from "@/lib/user-lists/letterboxd-csv";
import { parseImdbCsv, type ImdbCsv } from "@/lib/user-lists/imdb-csv";
import {
  estimateLookupMinutes,
  lookUpDetailsOnTmdb,
  lookUpRowsOnTmdb,
} from "@/lib/user-lists/tmdb-lookup";
import {
  collectFilmDetails,
  isTmdbId as isTmdbFilmId,
  type FilmDetailsData,
} from "@/lib/user-lists/film-details";
import styles from "./page.module.css";

const LIST_NAMES: Record<UserListId, string> = {
  [UserListId.Watchlist]: "Watchlist",
  [UserListId.Seen]: "Seen",
};

/** The file in Letterboxd's export zip that holds each list. */
const LETTERBOXD_FILES: Record<UserListId, string> = {
  [UserListId.Watchlist]: "watchlist.csv",
  [UserListId.Seen]: "watched.csv",
};

/** Where an imported file came from, as the review names it. */
type ImportSource = "Letterboxd" | "IMDb";

/** The IMDb page whose export holds each list. */
const IMDB_EXPORTS: Record<UserListId, string> = {
  [UserListId.Watchlist]: "your watchlist",
  [UserListId.Seen]: "your ratings",
};

/** Titles listed in an import's review before the rest become "and N more". */
const REVIEW_TITLE_LIMIT = 12;

type ImportReviewState = {
  listId: UserListId;
  fileName: string;
  source: ImportSource;
  /** Films the file names. */
  total: number;
  /** Films not already on the list, whether showing or not. */
  entries: Record<string, UserListEntry>;
  /** How many of `entries` are showing now. */
  showing: number;
  /** Named by the file but on the list already. */
  alreadyListed: number;
  /** Films TheMovieDB has no match for. */
  missing: LetterboxdRow[];
  /** Rows that aren't films (IMDb lists hold series and episodes too). */
  skipped: ImdbCsv["skipped"];
  /** Every film in `entries`' details, saved with them. */
  details: FilmDetailsData;
};

type ImportState =
  | { step: "idle" }
  | {
      step: "looking-up";
      /**
       * Finding the films that aren't showing, then fetching their genres and
       * credits — each a pass over TheMovieDB.
       */
      phase: "match" | "details";
      listId: UserListId;
      fileName: string;
      /** Films being looked up on TheMovieDB, and how many are done. */
      total: number;
      done: number;
    }
  | ({ step: "review" | "importing" } & ImportReviewState)
  | { step: "done"; listId: UserListId; count: number }
  | { step: "error"; message: string };

function plural(count: number, noun: string, nouns = `${noun}s`) {
  return `${count.toLocaleString("en-GB")} ${count === 1 ? noun : nouns}`;
}

/**
 * The films an import would add. Those showing link to their pages, in a new
 * tab so checking one doesn't lose the review — which lives only in this
 * page's state. The rest have no page to link to.
 */
function ReviewTitles({
  films,
}: {
  films: { id: string; title: string; href?: string }[];
}) {
  const shown = films.slice(0, REVIEW_TITLE_LIMIT);
  const rest = films.length - shown.length;
  return (
    <p className={styles.importTitles}>
      {shown.map((film, index) => (
        <Fragment key={film.id}>
          {index > 0 && ", "}
          {film.href ? (
            <a href={film.href} target="_blank" rel="noopener noreferrer">
              {film.title}
            </a>
          ) : (
            film.title
          )}
        </Fragment>
      ))}
      {rest > 0 && ` and ${rest.toLocaleString("en-GB")} more`}
    </p>
  );
}

function downloadCsv(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Revoked on the next turn, once the download has taken its copy.
  setTimeout(() => URL.revokeObjectURL(url));
}

/**
 * Whether the lists show their editing buttons (Remove, and Seen it on the
 * watchlist), importing from Letterboxd or IMDb, and exporting to Letterboxd.
 * Tucked under the account bar: all of it is occasional. Adding a film is not, so its search
 * sits in the open below the bar (`FilmSearch`).
 */
export default function ListManagement({
  showEditing,
  onShowEditingChange,
}: {
  showEditing: boolean;
  onShowEditingChange: (show: boolean) => void;
}) {
  return (
    <div className={styles.management}>
      <section className={styles.managementSection}>
        <h3 className={styles.managementTitle}>Editing</h3>
        <Switch
          id="personalise-show-editing"
          label="Show editing buttons on your lists"
          checked={showEditing}
          onChange={onShowEditingChange}
          className={styles.editingSwitch}
        />
      </section>
      <ImportSection />
      <ExportSection />
    </div>
  );
}

function ImportSection() {
  const { lists, importToList, getIdToken } = useUserContext();
  const { movies, metaData, hasAttemptedLoad, isLoading, error } =
    useCinemaData();
  const [state, setState] = useState<ImportState>({ step: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef<UserListId>(UserListId.Watchlist);
  const lookupRef = useRef<AbortController | null>(null);
  // Matching starts with what's showing, so it waits for the data.
  const ready =
    !!lists && !!metaData && hasAttemptedLoad && !isLoading && !error;

  const choose = (listId: UserListId) => {
    targetRef.current = listId;
    inputRef.current?.click();
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared, so choosing the same file again still fires a change.
    event.target.value = "";
    if (!file || !lists || !metaData) return;
    const listId = targetRef.current;
    const listed = lists[listId];

    // An IMDb export is told apart by its `Const` column; anything else is
    // read as Letterboxd's.
    let rows: LetterboxdRow[];
    let source: ImportSource;
    let skipped: ImdbCsv["skipped"] = [];
    try {
      const text = await file.text();
      const imdb = parseImdbCsv(text);
      if (imdb) {
        source = "IMDb";
        rows = imdb.rows;
        skipped = imdb.skipped;
      } else {
        source = "Letterboxd";
        rows = parseLetterboxdCsv(text);
      }
    } catch (caught) {
      setState({
        step: "error",
        message:
          caught instanceof LetterboxdCsvError
            ? `${file.name} doesn't look like a Letterboxd or IMDb export — it has no Name or Title column.`
            : `We couldn't read ${file.name}.`,
      });
      return;
    }

    // Films showing now resolve against the dataset. The rest go to
    // TheMovieDB, except those already on the list by title and year, which
    // would only be looked up to be skipped.
    const { matched, unmatched } = matchLetterboxdRows(
      rows,
      Object.values(movies),
    );
    const listedKeys = new Set(
      Object.values(listed).map((entry) =>
        getTitleYearKey(entry.title, entry.year),
      ),
    );
    const toLookUp = unmatched.filter(
      (row) => !listedKeys.has(getTitleYearKey(row.title, row.year)),
    );

    const entries: Record<string, UserListEntry> = {};
    const alreadyListedIds = new Set<string>();
    const add = (id: string, entry: UserListEntry) => {
      if (id in listed) {
        alreadyListedIds.add(id);
        return;
      }
      // Two titles can find one film; it's kept at its earliest date.
      const existing = entries[id];
      if (!existing || existing.addedAt > entry.addedAt) entries[id] = entry;
    };
    for (const [id, entry] of Object.entries(matched)) add(id, entry);

    let missing: LetterboxdRow[] = [];
    let details: FilmDetailsData;
    const controller = new AbortController();
    lookupRef.current = controller;
    const onProgress = (done: number) =>
      setState((current) =>
        current.step === "looking-up" ? { ...current, done } : current,
      );
    try {
      if (toLookUp.length > 0) {
        setState({
          step: "looking-up",
          phase: "match",
          listId,
          fileName: file.name,
          total: toLookUp.length,
          done: 0,
        });
        const lookup = await lookUpRowsOnTmdb(toLookUp, {
          getIdToken,
          signal: controller.signal,
          onProgress,
        });
        // Inside the import handler, after an await, not during render.
        // eslint-disable-next-line react-hooks/purity
        const now = Date.now();
        for (const { row, film } of lookup.found) {
          // A film TMDB found that the dataset has after all is the
          // dataset's, as its page would add it.
          add(film.id, {
            ...toUserListEntry(movies[film.id] ?? film),
            addedAt: row.date ?? now,
          });
        }
        missing = lookup.missing;
      }

      // Every film is added with its details: from the dataset for those
      // showing, from TheMovieDB for the rest — before the review, so
      // confirming it saves them together.
      const ids = Object.keys(entries);
      const showingIds = ids.filter((id) => movies[id]);
      const notShowingIds = ids.filter((id) => !movies[id]);
      details = collectFilmDetails(
        showingIds.map((id) => movies[id]),
        metaData.people,
      );
      if (notShowingIds.length > 0) {
        setState({
          step: "looking-up",
          phase: "details",
          listId,
          fileName: file.name,
          total: notShowingIds.length,
          done: 0,
        });
        const fromTmdb = await lookUpDetailsOnTmdb(notShowingIds, {
          getIdToken,
          signal: controller.signal,
          onProgress,
        });
        details = {
          films: { ...details.films, ...fromTmdb.films },
          people: { ...details.people, ...fromTmdb.people },
        };
      }
    } catch {
      if (controller.signal.aborted) return;
      setState({
        step: "error",
        message:
          "We couldn't reach TheMovieDB to look up the films that aren't showing, so nothing has been added. Please try again later.",
      });
      return;
    } finally {
      lookupRef.current = null;
    }

    setState({
      step: "review",
      listId,
      fileName: file.name,
      source,
      total: rows.length,
      entries,
      showing: Object.keys(entries).filter((id) => movies[id]).length,
      alreadyListed:
        alreadyListedIds.size + (unmatched.length - toLookUp.length),
      missing,
      skipped,
      details,
    });
  };

  const onCancelLookup = () => {
    lookupRef.current?.abort();
    setState({ step: "idle" });
  };

  const onConfirm = async () => {
    if (state.step !== "review") return;
    setState({ ...state, step: "importing" });
    try {
      const added = await importToList(
        state.listId,
        state.entries,
        state.details,
      );
      setState({ step: "done", listId: state.listId, count: added.length });
    } catch {
      setState({
        step: "error",
        message: "Something went wrong saving those films. Please try again.",
      });
    }
  };

  const reviewing = state.step === "review" || state.step === "importing";
  const busy = reviewing || state.step === "looking-up";

  // The review is a sibling of the section rather than inside it, so it can
  // take the panel's full width below import and export — a long file's
  // titles run to many lines in half of it.
  return (
    <>
      <section className={styles.managementSection}>
        <h3 className={styles.managementTitle}>
          Import from Letterboxd or IMDb
        </h3>
        <p className={styles.managementText}>
          In Letterboxd, export your data from{" "}
          <a
            href="https://letterboxd.com/settings/data/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Settings → Data
          </a>{" "}
          and unzip it. Add{" "}
          <code>{LETTERBOXD_FILES[UserListId.Watchlist]}</code> to your
          Watchlist and <code>{LETTERBOXD_FILES[UserListId.Seen]}</code> to
          Seen.
        </p>
        <p className={styles.managementText}>
          In IMDb, export {IMDB_EXPORTS[UserListId.Watchlist]} to add to your
          Watchlist and {IMDB_EXPORTS[UserListId.Seen]} to add to Seen. TV
          series and episodes are left out.
        </p>
        <p className={styles.managementText}>
          Films that aren&apos;t showing are looked up on TheMovieDB, which
          takes about a minute for every 200.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={onFile}
        />
        <div className={styles.managementActions}>
          {[UserListId.Watchlist, UserListId.Seen].map((listId) => (
            <Button
              key={listId}
              variant="secondary"
              size="sm"
              disabled={!ready || busy}
              onClick={() => choose(listId)}
            >
              Import to {LIST_NAMES[listId]}
            </Button>
          ))}
        </div>
        {state.step === "done" && (
          <p className={styles.managementStatus} role="status">
            {state.count === 0
              ? "Nothing new to add."
              : `Added ${plural(state.count, "film")} to your ${LIST_NAMES[state.listId]}.`}
          </p>
        )}
        {state.step === "error" && (
          <p className={styles.error} role="alert">
            {state.message}
          </p>
        )}
      </section>
      {state.step === "looking-up" && (
        <ImportProgress state={state} onCancel={onCancelLookup} />
      )}
      {reviewing && (
        <ImportReview
          state={state}
          onConfirm={onConfirm}
          onCancel={() => setState({ step: "idle" })}
        />
      )}
    </>
  );
}

/**
 * Where a long lookup has got to. It's paced to the Worker's rate limit, so a
 * big file takes minutes, and says so.
 */
function ImportProgress({
  state,
  onCancel,
}: {
  state: Extract<ImportState, { step: "looking-up" }>;
  onCancel: () => void;
}) {
  const minutes = estimateLookupMinutes(state.total - state.done);
  return (
    <div className={styles.importReview}>
      <p className={styles.managementText} role="status">
        {state.phase === "match"
          ? "Looking up"
          : "Fetching genres and credits for"}{" "}
        {plural(state.total, "film")} that{" "}
        {state.total === 1 ? "isn't" : "aren't"} showing on TheMovieDB:{" "}
        {state.done.toLocaleString("en-GB")} done, about{" "}
        {plural(minutes, "minute")} to go. Keep this page open.
      </p>
      <progress
        className={styles.importProgress}
        value={state.done}
        max={state.total}
        aria-label="Films looked up"
      />
      <div className={styles.managementActions}>
        <Button variant="link" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function ImportReview({
  state,
  onConfirm,
  onCancel,
}: {
  state: Extract<ImportState, { step: "review" | "importing" }>;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { lists } = useUserContext();
  const { movies } = useCinemaData();
  const titles = Object.entries(state.entries)
    .map(([id, entry]) => ({
      id,
      title: entry.title,
      href: movies[id] ? getMovieUrl({ id, title: entry.title }) : undefined,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
  const listName = LIST_NAMES[state.listId];
  // Marking seen takes a film off the watchlist, and a bulk import shouldn't
  // do that unannounced.
  const leavingWatchlist =
    state.listId === UserListId.Seen && lists
      ? Object.keys(state.entries).filter(
          (id) => id in lists[UserListId.Watchlist],
        ).length
      : 0;

  const count = titles.length;
  const already = state.alreadyListed;
  // Said only when some are, and without "of them" for a single film.
  const showingNote =
    state.showing === 0
      ? ""
      : count === 1
        ? ", and it's showing now"
        : `, ${state.showing.toLocaleString("en-GB")} of them showing now`;
  // An IMDb list of nothing but series has no films to speak of.
  const summary =
    state.total === 0
      ? `${state.fileName} has no films in it.`
      : [
          `${state.fileName} lists ${plural(state.total, "film")}${already > 0 ? `, ${already.toLocaleString("en-GB")} of them already on your ${listName}` : ""}.`,
          count > 0
            ? `${plural(count, "film")} ${count === 1 ? "isn't" : "aren't"} on ${already > 0 ? "it" : `your ${listName}`} yet${showingNote}:`
            : already === 0
              ? "We couldn't find any of them."
              : "",
        ]
          .filter(Boolean)
          .join(" ");

  return (
    <div className={styles.importReview}>
      <p className={styles.managementText}>{summary}</p>
      {count > 0 && <ReviewTitles films={titles} />}
      {state.missing.length > 0 && (
        <details className={styles.importMissing}>
          <summary>
            We couldn&apos;t find {plural(state.missing.length, "film")} on
            TheMovieDB
          </summary>
          <p className={styles.importTitles}>
            {state.missing
              .map(({ title, year }) => (year ? `${title} (${year})` : title))
              .join(", ")}
          </p>
          <p className={styles.managementText}>
            Try searching for {state.missing.length === 1 ? "it" : "them"} under
            Add a film: the title may differ from {state.source}&apos;s.
          </p>
        </details>
      )}
      {state.skipped.length > 0 && (
        <details className={styles.importMissing}>
          <summary>
            {plural(
              state.skipped.length,
              "TV series or episode",
              "TV series or episodes",
            )}{" "}
            left out
          </summary>
          <p className={styles.importTitles}>
            {state.skipped.map(({ title }) => title).join(", ")}
          </p>
        </details>
      )}
      {leavingWatchlist > 0 && (
        <p className={styles.managementText}>
          {plural(leavingWatchlist, "film")} will come off your Watchlist, as
          marking a film seen does.
        </p>
      )}
      <div className={styles.managementActions}>
        {count > 0 ? (
          <>
            <Button
              size="sm"
              onClick={onConfirm}
              disabled={state.step === "importing"}
            >
              {state.step === "importing"
                ? "Adding…"
                : `Add ${plural(count, "film")} to ${listName}`}
            </Button>
            <Button
              variant="link"
              onClick={onCancel}
              disabled={state.step === "importing"}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="secondary" size="sm" onClick={onCancel}>
            OK
          </Button>
        )}
      </div>
    </div>
  );
}

function ExportSection() {
  const { lists } = useUserContext();
  const { movies } = useCinemaData();

  const onExport = (listId: UserListId) => {
    if (!lists) return;
    // An unmatched film's id is the pipeline's own, not TheMovieDB's. For a
    // film that has left the dataset only the id's shape can tell.
    const isTmdbId = (id: string) =>
      isTmdbFilmId(id) && !movies[id]?.isUnmatched;
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(
      `clusterflick-${listId}-${date}.csv`,
      formatLetterboxdCsv(lists[listId], isTmdbId),
    );
  };

  return (
    <section className={styles.managementSection}>
      <h3 className={styles.managementTitle}>Export from Clusterflick</h3>
      <p className={styles.managementText}>
        A CSV of each list, in the format{" "}
        <a
          href="https://letterboxd.com/import/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Letterboxd imports
        </a>
        , which can come back in here too. IMDb has no way to import a list, so
        there is nothing to export to it.
      </p>
      <div className={styles.managementActions}>
        {[UserListId.Watchlist, UserListId.Seen].map((listId) => {
          const count = lists ? Object.keys(lists[listId]).length : 0;
          return (
            <Button
              key={listId}
              variant="secondary"
              size="sm"
              disabled={count === 0}
              onClick={() => onExport(listId)}
            >
              Download {LIST_NAMES[listId]} ({count.toLocaleString("en-GB")})
            </Button>
          );
        })}
      </div>
    </section>
  );
}
