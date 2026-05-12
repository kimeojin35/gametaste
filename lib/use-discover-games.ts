"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameWithStats, GamesApiResponse } from "./types";

export type DiscoverLoadState = "loading" | "ok" | "unconfigured" | "error";

type FetchPageResult =
  | { state: "ok"; games: GameWithStats[]; hasMore: boolean }
  | { state: "unconfigured" | "error" };

async function fetchPage(page: number): Promise<FetchPageResult> {
  try {
    const [d, m] = await Promise.all([
      fetch(`/api/games?platform=desktop&page=${page}`),
      fetch(`/api/games?platform=mobile&page=${page}`),
    ]);
    const [bd, bm] = (await Promise.all([d.json(), m.json()])) as [
      GamesApiResponse,
      GamesApiResponse,
    ];
    if (bd.source === "unconfigured" || bm.source === "unconfigured") {
      return { state: "unconfigured" };
    }
    if (bd.source === "error" || bm.source === "error") {
      return { state: "error" };
    }
    const seen = new Set<string>();
    const merged: GameWithStats[] = [];
    for (const g of [...bd.games, ...bm.games]) {
      if (seen.has(g.slug)) continue;
      seen.add(g.slug);
      merged.push(g);
    }
    return {
      state: "ok",
      games: merged,
      hasMore: bd.has_more || bm.has_more,
    };
  } catch {
    return { state: "error" };
  }
}

export function useDiscoverGames() {
  const [games, setGames] = useState<GameWithStats[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadState, setLoadState] = useState<DiscoverLoadState>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    let cancelled = false;
    fetchPage(1).then((result) => {
      if (cancelled) return;
      if (result.state === "ok") {
        setGames(result.games);
        setPage(1);
        setHasMore(result.hasMore);
        setLoadState("ok");
      } else {
        setLoadState(result.state);
        setHasMore(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || loadState !== "ok") return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const result = await fetchPage(next);
      if (result.state !== "ok") {
        setHasMore(false);
        return;
      }
      setGames((prev) => {
        const seen = new Set(prev.map((g) => g.slug));
        const merged = [...prev];
        for (const g of result.games) {
          if (seen.has(g.slug)) continue;
          seen.add(g.slug);
          merged.push(g);
        }
        return merged;
      });
      setPage(next);
      setHasMore(result.hasMore);
    } finally {
      setLoadingMore(false);
    }
  }, [page, hasMore, loadingMore, loadState]);

  return { games, page, hasMore, loadState, loadingMore, loadMore };
}
