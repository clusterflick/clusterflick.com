/**
 * The release history of the two published datasets, as the data status page
 * (/datasets/status/) shows it. Pure, so the page can summarise the log at
 * build time and the browser can redo the date-dependent parts against today:
 * a page built days ago must not go on saying the latest release was today.
 *
 * Days are London days, because that's the day a release's tag names and the
 * day the people reading this live in.
 */

import {
  getLondonMinutesOfDay,
  timestampToLondonDateString,
} from "@clusterflick/catalogue/utils/format-date";

export type DatasetKey = "data" | "calendar";

/** One row of clusterflick/data-analysed's release log */
export interface ReleaseLogRow {
  dataset: DatasetKey;
  repository: string;
  tag: string;
  publishedAt: string;
}

export interface ReleaseRef {
  tag: string;
  publishedAt: string;
}

export interface DatasetHistory {
  key: DatasetKey;
  label: string;
  repository: string;
  first: ReleaseRef;
  latest: ReleaseRef;
  total: number;
  /** Releases per London day (YYYY-MM-DD), days with none left out */
  days: Record<string, number>;
}

export interface TimeOfDay {
  /** How many days back the distribution covers */
  windowDays: number;
  /** The dataset it is drawn from */
  dataset: DatasetKey;
  /** Releases in each London hour of the day, 0–23 */
  hours: number[];
  releases: number;
  /** Minutes past midnight, London: the day's first release, median and 90th percentile */
  firstOfDay: { median: number; p90: number } | null;
  /** Median minutes from a data release to the calendar release built from it */
  calendarLag: number | null;
}

export interface ReleaseStatus {
  builtAt: string;
  datasets: DatasetHistory[];
  timeOfDay: TimeOfDay;
}

/** Past this, the page says the data has stopped updating rather than look healthy. */
export const STALE_AFTER_HOURS = 36;
export const RECENT_DAYS = 90;

/**
 * The day the datasets are counted as releasing daily from. The first
 * releases, on 9 and 10 February 2025, were followed by five days without one
 * while the process was being settled, so how reliably the datasets release
 * is measured from the week after. The history before it is still shown.
 */
export const DAILY_SINCE = "2025-02-16";

/** The day a dataset's daily record starts: DAILY_SINCE, or its first release if later */
export function getDailySince(firstRelease: string): string {
  const first = getLondonDay(new Date(firstRelease));
  return first > DAILY_SINCE ? first : DAILY_SINCE;
}

/**
 * A share of days as a percentage to one decimal place, "98.1%". Never 100%
 * while a day was missed, which rounding would otherwise claim.
 */
export function formatShare(part: number, whole: number): string {
  if (!whole) return "0%";
  const share = Math.round((part / whole) * 1000) / 10;
  const shown = part < whole ? Math.min(share, 99.9) : share;
  return `${shown.toLocaleString("en-GB", { maximumFractionDigits: 1 })}%`;
}

export const DATASET_LABELS: Record<DatasetKey, string> = {
  data: "Data files",
  calendar: "Calendar feeds",
};

function getLondonParts(date: Date) {
  return {
    day: timestampToLondonDateString(date.getTime()),
    minutes: getLondonMinutesOfDay(date.getTime()),
  };
}

/** The London day a moment falls on, as YYYY-MM-DD */
export function getLondonDay(date: Date): string {
  return timestampToLondonDateString(date.getTime());
}

/**
 * A day key (YYYY-MM-DD) as a moment to format, for a date formatter that
 * needs one. Midday UTC, so it falls on the same calendar day in any time
 * zone within twelve hours of UTC, London's included; midnight would roll
 * back a day anywhere behind UTC. Only the date is ever shown.
 */
export function dayToDate(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}

/** A day key moved by whole days. Day keys carry no time, so UTC arithmetic is exact. */
export function addDays(day: string, count: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** The last `count` days up to and including `today`, oldest first, with their release counts. */
export function getRecentDays(
  days: Record<string, number>,
  today: string,
  count: number = RECENT_DAYS,
): Array<{ day: string; releases: number }> {
  return Array.from({ length: count }, (_, index) => {
    const day = addDays(today, index - count + 1);
    return { day, releases: days[day] ?? 0 };
  });
}

/**
 * Runs of consecutive days with at least one release. The current run may end
 * yesterday: today's first release is often still hours away, and a streak
 * shouldn't read as broken every morning until it lands.
 */
export function getStreaks(
  days: Record<string, number>,
  today: string,
): { current: number; longest: number } {
  const sorted = Object.keys(days)
    .filter((day) => days[day] > 0)
    .sort();

  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  let current = 0;
  let day = days[today] ? today : addDays(today, -1);
  while (days[day]) {
    current += 1;
    day = addDays(day, -1);
  }

  return { current, longest };
}

/** Days from one day key to another, counting neither end */
function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}

/**
 * The days a dataset has been releasing, from its first release to today,
 * and how many of them had one. Today counts only once its first release has
 * landed, as the streak does, so the morning doesn't read as a missed day.
 */
export function getReleaseDays(
  days: Record<string, number>,
  first: string,
  today: string,
): { withRelease: number; total: number } {
  const end = days[today] ? today : addDays(today, -1);
  const total = Math.max(0, daysBetween(first, end) + 1);
  const withRelease = Object.keys(days).filter(
    (day) => days[day] > 0 && day >= first && day <= end,
  ).length;
  return { withRelease, total };
}

/**
 * Every run of days without a release, oldest first, from the first release
 * up to yesterday. Today isn't over, so it is never a missed day.
 */
export function getMissedDays(
  days: Record<string, number>,
  first: string,
  today: string,
): Array<{ start: string; end: string; length: number }> {
  const gaps: Array<{ start: string; end: string; length: number }> = [];
  for (let day = first; day < today; day = addDays(day, 1)) {
    if (days[day]) continue;
    const last = gaps.at(-1);
    if (last && addDays(last.end, 1) === day) {
      last.end = day;
      last.length += 1;
    } else {
      gaps.push({ start: day, end: day, length: 1 });
    }
  }
  return gaps;
}

/**
 * The day the current run of days with at least `minimum` releases began,
 * counted back from yesterday (today isn't over), or null with no such run.
 */
export function getRunOfAtLeast(
  days: Record<string, number>,
  today: string,
  minimum: number,
): { since: string; length: number } | null {
  let length = 0;
  let day = addDays(today, -1);
  while ((days[day] ?? 0) >= minimum) {
    length += 1;
    day = addDays(day, -1);
  }
  return length ? { since: addDays(day, 1), length } : null;
}

/**
 * How long from one day to another in years and months, or days under a
 * month: "1 year and 10 months", "3 months", "12 days". Whole calendar
 * months, so 9 February to 8 April is one month.
 */
export function formatSpan(from: string, to: string): string {
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
  const [toYear, toMonth, toDay] = to.split("-").map(Number);
  let months = (toYear - fromYear) * 12 + (toMonth - fromMonth);
  if (toDay < fromDay) months -= 1;

  const plural = (count: number, unit: string) =>
    `${count} ${unit}${count === 1 ? "" : "s"}`;
  if (months < 1) return plural(Math.max(0, daysBetween(from, to)), "day");

  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (!years) return plural(rest, "month");
  if (!rest) return plural(years, "year");
  return `${plural(years, "year")} and ${plural(rest, "month")}`;
}

/** Whole hours since a moment, never negative */
export function getHoursSince(publishedAt: string, now: Date): number {
  return Math.max(
    0,
    Math.floor((now.getTime() - new Date(publishedAt).getTime()) / 3_600_000),
  );
}

/** "3 hours" or "2 days", or with `asAgo`, "3 hours ago". */
export function formatHours(hours: number, asAgo = false): string {
  if (hours < 1) return asAgo ? "less than an hour ago" : "less than an hour";
  const span =
    hours < 48
      ? `${hours} ${hours === 1 ? "hour" : "hours"}`
      : `${Math.floor(hours / 24)} days`;
  return asAgo ? `${span} ago` : span;
}

function median(sorted: number[]): number {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

function percentile(sorted: number[], fraction: number): number {
  return sorted[
    Math.min(sorted.length - 1, Math.ceil(sorted.length * fraction) - 1)
  ];
}

/**
 * When in the day releases land, over the last `windowDays`: the data files,
 * since the calendar feeds are built from each data release and follow it by a
 * few minutes (given as `calendarLag` instead of as a second, near-identical
 * series).
 */
export function getTimeOfDay(
  rows: ReleaseLogRow[],
  now: Date,
  windowDays: number = RECENT_DAYS,
): TimeOfDay {
  const since = addDays(getLondonDay(now), -windowDays + 1);
  const recent = rows
    .map((row) => ({ row, ...getLondonParts(new Date(row.publishedAt)) }))
    .filter(({ day }) => day >= since);
  const data = recent.filter(({ row }) => row.dataset === "data");

  const hours = Array.from({ length: 24 }, () => 0);
  const firstByDay = new Map<string, number>();
  for (const { day, minutes } of data) {
    hours[Math.floor(minutes / 60)] += 1;
    firstByDay.set(day, Math.min(firstByDay.get(day) ?? Infinity, minutes));
  }
  const firsts = [...firstByDay.values()].sort((a, b) => a - b);

  // Each calendar release against the data release before it
  const dataTimes = data
    .map(({ row }) => new Date(row.publishedAt).getTime())
    .sort((a, b) => a - b);
  const lags: number[] = [];
  for (const { row } of recent) {
    if (row.dataset !== "calendar") continue;
    const time = new Date(row.publishedAt).getTime();
    const before = dataTimes.filter((dataTime) => dataTime <= time).at(-1);
    if (before !== undefined) lags.push((time - before) / 60_000);
  }
  lags.sort((a, b) => a - b);

  return {
    windowDays,
    dataset: "data",
    hours,
    releases: data.length,
    firstOfDay: firsts.length
      ? { median: median(firsts), p90: percentile(firsts, 0.9) }
      : null,
    calendarLag: lags.length ? Math.round(median(lags)) : null,
  };
}

/**
 * Folds the release log into what the status page shows. `current` is the
 * releases the site was just built from (index.json's): the log is dispatched
 * at the same moment as the build, so it can be a release behind the data the
 * site is serving, and the page shouldn't be.
 */
export function summariseReleases(
  rows: ReleaseLogRow[],
  current: Partial<Record<DatasetKey, ReleaseLogRow | null>>,
  now: Date,
): ReleaseStatus {
  const all = [...rows];
  for (const row of Object.values(current)) {
    if (
      row &&
      !all.some(
        (logged) => logged.dataset === row.dataset && logged.tag === row.tag,
      )
    ) {
      all.push(row);
    }
  }
  all.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));

  const datasets = (Object.keys(DATASET_LABELS) as DatasetKey[]).map((key) => {
    const releases = all.filter((row) => row.dataset === key);
    if (releases.length === 0) {
      throw new Error(`The release log has no releases of ${key}`);
    }
    const days: Record<string, number> = {};
    for (const { publishedAt } of releases) {
      const day = getLondonDay(new Date(publishedAt));
      days[day] = (days[day] ?? 0) + 1;
    }
    const ref = ({ tag, publishedAt }: ReleaseLogRow) => ({ tag, publishedAt });
    return {
      key,
      label: DATASET_LABELS[key],
      repository: releases[0].repository,
      first: ref(releases[0]),
      latest: ref(releases[releases.length - 1]),
      total: releases.length,
      days,
    };
  });

  return {
    builtAt: now.toISOString(),
    datasets,
    timeOfDay: getTimeOfDay(all, now),
  };
}
