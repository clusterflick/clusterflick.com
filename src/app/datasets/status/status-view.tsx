"use client";

import { useMemo } from "react";
import { useNow } from "@/hooks/use-now";
import ContentSection from "@/components/content-section";
import ReleaseDayBars from "@/components/release-day-bars";
import ReleaseFreshness from "@/components/release-freshness";
import HourHistogram from "@/components/hour-histogram";
import {
  formatDateLong,
  minutesToTimeString,
} from "@clusterflick/catalogue/utils/format-date";
import {
  formatShare,
  dayToDate,
  formatSpan,
  getDailySince,
  getLondonDay,
  getMissedDays,
  getRecentDays,
  getReleaseDays,
  getRunOfAtLeast,
  getStreaks,
  type ReleaseStatus,
} from "@/utils/release-status";
import DataPageLinks from "../data-page-links";
import styles from "./page.module.css";

interface StatusViewProps {
  status: ReleaseStatus;
  /** Off in stories, which have no published data to read */
  latestUrl?: string | null;
}

const number = (value: number) => value.toLocaleString("en-GB");
const days = (value: number) =>
  `${number(value)} ${value === 1 ? "day" : "days"}`;

const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const dayDate = (day: string) => shortDate.format(dayToDate(day));

/** "21 May 2025", or "11–15 Feb 2025" for a run of days */
function formatGap({ start, end }: { start: string; end: string }) {
  return start === end
    ? dayDate(start)
    : shortDate.formatRange(dayToDate(start), dayToDate(end));
}

/**
 * A run shorter than this of days with two or more releases isn't worth
 * saying: it would read as a promise the next quiet day breaks.
 */
const MIN_TWICE_DAILY_RUN = 14;

/**
 * The page's opening: how fresh the data is, the history in one line, and the
 * way to the other two data pages. Nothing here depends on today beyond what
 * ReleaseFreshness works out for itself, so it stands apart from the sections
 * below and the page can centre it above them.
 */
export function StatusSummary({ status, latestUrl }: StatusViewProps) {
  const today = getLondonDay(useNow(status.builtAt));
  const newest = status.datasets
    .map(({ latest }) => latest)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  // The data files: the calendar feeds are built from them
  const data = status.datasets.find(({ key }) => key === "data")!;
  const since = getDailySince(data.first.publishedAt);
  const releaseDays = getReleaseDays(data.days, since, today);

  return (
    <div className={styles.summary}>
      <ReleaseFreshness
        latest={newest}
        builtAt={status.builtAt}
        latestUrl={latestUrl}
      />

      <p className={styles.lede}>
        Releasing daily since{" "}
        <strong>{formatDateLong(dayToDate(since))}</strong>,{" "}
        {formatSpan(since, today)} ago.
        <span className={styles.ledeLine}>
          New data published on{" "}
          <strong>
            {formatShare(releaseDays.withRelease, releaseDays.total)}
          </strong>{" "}
          of days.
        </span>
      </p>
      <div className={styles.intro}>
        <p>
          This is the release history of the two datasets Clusterflick publishes
          for reuse. What&apos;s in them, how to use them and the terms
          they&apos;re published under each have a page of their own.
        </p>
        <DataPageLinks current="status" />
      </div>
    </div>
  );
}

/**
 * Everything that depends on today is worked out here, in the browser, against
 * the reader's clock: the static HTML is drawn as of the build, then redrawn
 * as of now. If the pipeline stops, the build stops with it, and a page that
 * only knew its build date would show an unbroken streak and a full row of
 * green for as long as anyone looked at it. Redrawn, the missing days appear
 * as missing and the streak ends.
 */
export default function StatusView({
  status,
}: Pick<StatusViewProps, "status">) {
  const today = getLondonDay(useNow(status.builtAt));

  const datasets = useMemo(
    () =>
      status.datasets.map((dataset) => {
        const since = getDailySince(dataset.first.publishedAt);
        return {
          ...dataset,
          streaks: getStreaks(dataset.days, today),
          recent: getRecentDays(dataset.days, today),
          since,
          releaseDays: getReleaseDays(dataset.days, since, today),
          missed: getMissedDays(dataset.days, since, today),
          twiceDaily: getRunOfAtLeast(dataset.days, today, 2),
        };
      }),
    [status.datasets, today],
  );

  const { timeOfDay } = status;

  return (
    <>
      {datasets.map((dataset) => (
        <ContentSection
          key={dataset.key}
          title={dataset.label}
          intro={
            <>
              Released to{" "}
              <a
                href={`https://github.com/${dataset.repository}/releases`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {dataset.repository}
              </a>
              , first on {formatDateLong(dataset.first.publishedAt)}
              {dataset.since > getLondonDay(new Date(dataset.first.publishedAt))
                ? ` and daily from ${formatDateLong(dayToDate(dataset.since))}`
                : ""}
              .
            </>
          }
        >
          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>Releases</dt>
              <dd>{number(dataset.total)}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Current streak</dt>
              <dd>{days(dataset.streaks.current)}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Longest streak</dt>
              <dd>{days(dataset.streaks.longest)}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Days with a release</dt>
              <dd>
                {formatShare(
                  dataset.releaseDays.withRelease,
                  dataset.releaseDays.total,
                )}
              </dd>
            </div>
          </dl>
          <details className={styles.note}>
            <summary>
              {number(dataset.releaseDays.withRelease)} of{" "}
              {days(dataset.releaseDays.total)} since {dayDate(dataset.since)}{" "}
              had a release
            </summary>
            {dataset.missed.length > 0 && (
              <p>
                {(() => {
                  const missed = dataset.missed.reduce(
                    (sum, { length }) => sum + length,
                    0,
                  );
                  return missed === 1
                    ? "The one without was "
                    : `The ${number(missed)} without were `;
                })()}
                {dataset.missed.map((gap, index) => (
                  <span key={gap.start}>
                    {index > 0 &&
                      (index === dataset.missed.length - 1 ? " and " : ", ")}
                    <span className={styles.gap}>{formatGap(gap)}</span>
                  </span>
                ))}
                .
              </p>
            )}
            {dataset.twiceDaily &&
              dataset.twiceDaily.length >= MIN_TWICE_DAILY_RUN && (
                <p>
                  There have been at least two releases a day since{" "}
                  {formatDateLong(dayToDate(dataset.twiceDaily.since))}.
                </p>
              )}
            <p>
              A streak counts consecutive days with at least one release, and
              carries on through today until its first release lands.
            </p>
          </details>
          <ReleaseDayBars days={dataset.recent} label={dataset.label} />
        </ContentSection>
      ))}

      <ContentSection
        title="When releases land"
        intro={`Data file releases by the hour they were published, over the last ${timeOfDay.windowDays} days, in London time (BST in summer, GMT in winter).`}
      >
        <HourHistogram
          hours={timeOfDay.hours}
          unit="releases"
          label={`Data file releases by hour of the day, last ${timeOfDay.windowDays} days`}
        />
        <ul className={styles.facts}>
          {timeOfDay.firstOfDay && (
            <li>
              The first release of the day landed by{" "}
              <strong>{minutesToTimeString(timeOfDay.firstOfDay.p90)}</strong>{" "}
              on nine days in ten, and typically around{" "}
              <strong>
                {minutesToTimeString(timeOfDay.firstOfDay.median)}
              </strong>
              .
            </li>
          )}
          {timeOfDay.calendarLag !== null && (
            <li>
              The calendar feeds are built from each data release, and followed
              it by a median of <strong>{timeOfDay.calendarLag} minutes</strong>
              .
            </li>
          )}
          <li>
            These are the times each release was published on GitHub. The copies
            under <code>/datasets/</code> on this site are updated when the site
            next deploys, after the release.
          </li>
        </ul>
      </ContentSection>
    </>
  );
}
