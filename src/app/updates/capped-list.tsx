"use client";

import type { ReactNode } from "react";
import clsx from "clsx";
import Button from "@/components/button";
import { useRememberedExpansion } from "@/hooks/use-remembered-expansion";
import { PosterTileList } from "@/components/poster-tile";
import styles from "./updates.module.css";

/**
 * Shows the first `initialCount` entries of a list until asked for the rest.
 *
 * Entries arrive already rendered rather than as data, because the things being
 * capped are poster tiles built from server components. Slicing them here keeps
 * the overflow out of the DOM — a run announcing a whole season contributed
 * over a hundred tiles, several thousand elements, to a page that opens on the
 * first two rows of them — while the entries themselves stay in the payload, so
 * revealing the rest needs no fetch and loses nothing.
 *
 * A grid of tiles opens on fewer on a phone (`PHONE_TILES`): the twelve that
 * make two rows across a desktop are six rows of two there, which put a whole
 * screen of posters above the next run. The phone cap is CSS rather than a
 * smaller slice, since the static HTML can't know the reader's width; the
 * tiles it hides are already in the DOM, and its button only shows on a
 * phone when the desktop cap leaves nothing hidden.
 *
 * As with the venue lists, there is no way back: once a reader has asked to see
 * everything, hiding it again only takes away what they asked for. Nor does
 * a trip to a film page and Back close it: given a `rememberAs`, an open list
 * opens again on return (`useRememberedExpansion`), so the restored scroll
 * position lands on the film the reader left from.
 */
/** Tiles shown on a phone before the button. Matches `.phoneCapped` in
 *  updates.module.css, which can't read it: `nth-child` takes no variables. */
const PHONE_TILES = 6;

export default function CappedList({
  items,
  initialCount,
  showAllLabel,
  layout,
  className,
  rememberAs,
}: {
  items: ReactNode[];
  initialCount: number;
  /** e.g. "Show all 109 new films" */
  showAllLabel: string;
  /** "tiles" for a grid of `PosterTile`s; otherwise a plain list. */
  layout?: "tiles";
  className?: string;
  /** Unique on the page, to keep the list open across a Back. */
  rememberAs?: string;
}) {
  const [showAll, setShowAll] = useRememberedExpansion(rememberAs);

  // Collapsing to hide a single entry costs a click and saves nothing, so the
  // toggle only appears once it hides at least two.
  const isCollapsed = !showAll && items.length > initialCount + 1;
  const visible = isCollapsed ? items.slice(0, initialCount) : items;
  const isPhoneCollapsed =
    layout === "tiles" && !showAll && items.length > PHONE_TILES + 1;

  return (
    <>
      {layout === "tiles" ? (
        <PosterTileList
          className={clsx(isPhoneCollapsed && styles.phoneCapped)}
        >
          {visible}
        </PosterTileList>
      ) : (
        <ul className={className}>{visible}</ul>
      )}
      {(isCollapsed || isPhoneCollapsed) && (
        // Outlined rather than a link: it sits between a poster grid and a
        // section of blue title links, where a bare link read as one more
        // entry in the list rather than the way to open the rest of it.
        <div
          className={clsx(
            styles.showMore,
            !isCollapsed && styles.showMorePhoneOnly,
          )}
        >
          <Button variant="secondary" onClick={() => setShowAll(true)}>
            {showAllLabel}
          </Button>
        </div>
      )}
    </>
  );
}
