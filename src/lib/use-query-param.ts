"use client";

import { useCallback, useSyncExternalStore } from "react";

const QUERY_EVENT = "shaids-query-change";

function subscribeQueryChange(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener(QUERY_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(QUERY_EVENT, callback);
  };
}

function getSearchSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function getServerSearchSnapshot(): string {
  return "";
}

/**
 * Reads and updates a URL query parameter without `useSearchParams()` so
 * statically prerendered Next.js pages never require a `<Suspense>` boundary.
 * Survives F5 refresh, stays bookmarkable, and preserves sibling query params.
 */
export function useQueryParam(key: string): [string | null, (value: string | null) => void] {
  const search = useSyncExternalStore(
    subscribeQueryChange,
    getSearchSnapshot,
    getServerSearchSnapshot
  );

  const rawValue = search ? new URLSearchParams(search).get(key) : null;

  const setValue = useCallback(
    (next: string | null) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (next === null || next === "") {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, next);
      }
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextUrl === currentUrl) return;
      window.history.replaceState(window.history.state, "", nextUrl);
      window.dispatchEvent(new Event(QUERY_EVENT));
    },
    [key]
  );

  return [rawValue, setValue];
}
