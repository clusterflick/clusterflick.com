/**
 * Reports are dated snapshots, written to be cited: what the listings show,
 * or how we gather them.
 * Each one's numbers live beside it in this directory and are never
 * recomputed at build time: a report says what was true when it was written.
 */
export type Report = {
  id: string;
  title: string;
  description: string;
  /** Date the report's data runs to, as YYYY-MM-DD. */
  asOf: string;
  /** Boroughs the report is about, so their pages can link to it. */
  boroughSlugs?: string[];
};

export const REPORTS: Report[] = [
  {
    id: "clusterflick-2026",
    title: "Clusterflick in 2026",
    description:
      "What changed on Clusterflick this year: more than three times as many venues, a new site, accounts, a planner, and an assistant that knows what's on.",
    asOf: "2026-12-31",
  },
  {
    id: "christmas-films-2026",
    title: "What makes a Christmas film?",
    description:
      "Two Christmases of London cinema listings, and what they say about Die Hard.",
    asOf: "2026-12-24",
  },
  {
    id: "london-cinemas-2026",
    title: "London's cinemas in 2026: who shows what",
    description:
      "The most adventurous programmes, films on film, the oldest films on screen, films from around the world and accessible screenings.",
    asOf: "2026-11-30",
  },
  {
    id: "lewisham-2026",
    title: "Lewisham's year without a cinema",
    description:
      "In 2026 so far, Lewisham has had 103 film screenings: as many as Westminster has by 3:00pm on a typical day.",
    asOf: "2026-10-31",
    boroughSlugs: ["lewisham"],
  },
  {
    id: "data-sources-2026",
    title: "Where Clusterflick's data comes from",
    description:
      "Every place we fetch listings and film data from, how we fetch it, and what each site's robots.txt and terms ask.",
    asOf: "2026-10-30",
  },
];

export function getReportUrl(report: Pick<Report, "id">): string {
  return `/reports/${report.id}`;
}
