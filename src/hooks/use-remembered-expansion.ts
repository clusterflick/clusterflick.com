"use client";

import { useEffect, useLayoutEffect, useState } from "react";

/**
 * A "Show all" that stays open across a trip to a film page and Back.
 *
 * A client-side Back renders the page afresh, so every list opens collapsed
 * again, while the browser puts the scroll position back where it was on the
 * expanded page: the reader lands further down than they left, past whatever
 * the collapsed lists no longer hold. Like the poster rows' horizontal
 * positions (`PosterScroller`), what was open is noted on the way out — any
 * link followed while a list is open — and handed back once on return.
 */
const STORAGE_KEY = "clusterflick-expanded-lists";

interface SavedExpansion {
  path: string;
  keys: string[];
}

/** The lists open on this page right now, by key. */
const openKeys = new Set<string>();

function readSaved(): SavedExpansion | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedExpansion) : null;
  } catch {
    return null;
  }
}

/** Every open list on the page, not just one: several may be open. */
function saveOpenKeys(event: MouseEvent) {
  if (!(event.target as Element | null)?.closest?.("a")) return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        path: window.location.pathname,
        keys: [...openKeys],
      } satisfies SavedExpansion),
    );
  } catch {
    // Ignore - UX optimisation only
  }
}

/** Read once and cleared per list, so only the return trip restores it. */
function takeSaved(key: string): boolean {
  const saved = readSaved();
  if (!saved) return false;
  try {
    if (saved.path !== window.location.pathname) {
      sessionStorage.removeItem(STORAGE_KEY);
      return false;
    }
    if (!saved.keys.includes(key)) return false;
    saved.keys = saved.keys.filter((candidate) => candidate !== key);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

/**
 * `useState(false)` for a list's expanded flag, remembered for the return trip
 * when given a `key` unique on the page. Without one it is plain state.
 */
export function useRememberedExpansion(key?: string) {
  const [expanded, setExpanded] = useState(false);

  // Before paint, so the list doesn't flash collapsed first, and the page is
  // its expanded height again for the restored scroll position to mean what
  // it did. Not during the first render: on a full page load that would
  // differ from the server's HTML.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: session storage is read after mount so hydration matches the server
    if (key && takeSaved(key)) setExpanded(true);
  }, [key]);

  useEffect(() => {
    if (!key || !expanded) return;
    openKeys.add(key);
    // Capture phase, so it runs before the link navigates. Each open list
    // adds one; they all write the same set.
    document.addEventListener("click", saveOpenKeys, true);
    return () => {
      openKeys.delete(key);
      document.removeEventListener("click", saveOpenKeys, true);
    };
  }, [key, expanded]);

  return [expanded, setExpanded] as const;
}
