"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Game, GameWithStats, LocalUser, Review } from "./types";

const KEY_USER = "gametaste:user:v1";
const KEY_REVIEWS = "gametaste:reviews:v1";

const subscribers = new Set<() => void>();

function emit() {
  for (const fn of subscribers) fn();
}

function subscribe(fn: () => void) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

const isBrowser = typeof window !== "undefined";

function safeRead<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full or disabled
  }
}

function makeId(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

const DEFAULT_USER: LocalUser = {
  id: "u_local",
  nickname: "나",
  taste_tags: [],
  favorite_games: [],
  onboarding_completed: false,
};

export function getUser(): LocalUser {
  return safeRead<LocalUser>(KEY_USER, DEFAULT_USER);
}

export function setUser(updater: LocalUser | ((prev: LocalUser) => LocalUser)) {
  const prev = getUser();
  const next =
    typeof updater === "function"
      ? (updater as (p: LocalUser) => LocalUser)(prev)
      : updater;
  safeWrite(KEY_USER, next);
  emit();
}

export function resetUser() {
  if (!isBrowser) return;
  window.localStorage.removeItem(KEY_USER);
  emit();
}

export function getReviews(): Review[] {
  return safeRead<Review[]>(KEY_REVIEWS, []);
}

type ReviewDraft = {
  game_slug: string;
  text: string;
  recommended_for_tags: string[];
  play_hours: number;
  rating: 1 | 2 | 3 | 4 | 5;
};

export function upsertMyReview(draft: ReviewDraft): Review {
  const me = getUser();
  const all = getReviews();
  const existing = all.find(
    (r) => r.game_slug === draft.game_slug && r.author_id === me.id,
  );
  let nextAll: Review[];
  let saved: Review;
  if (existing) {
    saved = {
      ...existing,
      text: draft.text,
      recommended_for_tags: draft.recommended_for_tags,
      play_hours: draft.play_hours,
      rating: draft.rating,
      created_at: new Date().toISOString(),
    };
    nextAll = all.map((r) => (r.id === existing.id ? saved : r));
  } else {
    saved = {
      id: makeId("rv"),
      game_slug: draft.game_slug,
      text: draft.text,
      recommended_for_tags: draft.recommended_for_tags,
      play_hours: draft.play_hours,
      rating: draft.rating,
      author_id: me.id,
      author_nickname: me.nickname || "나",
      created_at: new Date().toISOString(),
    };
    nextAll = [saved, ...all];
  }
  safeWrite(KEY_REVIEWS, nextAll);
  emit();
  return saved;
}

export function applyMyReviewStats(
  games: GameWithStats[],
  reviews: Review[],
): GameWithStats[] {
  if (reviews.length === 0) return games;
  const map = new Map<string, { count: number; sum: number; latest?: Review }>();
  for (const r of reviews) {
    const cur = map.get(r.game_slug) ?? { count: 0, sum: 0 };
    cur.count += 1;
    cur.sum += r.rating;
    if (!cur.latest || r.created_at > cur.latest.created_at) cur.latest = r;
    map.set(r.game_slug, cur);
  }
  return games.map((g) => {
    const s = map.get(g.slug);
    if (!s) return g;
    return {
      ...g,
      avg_rating: Math.round((s.sum / s.count) * 10) / 10,
      review_count: s.count,
      latest_review_text: s.latest?.text,
    };
  });
}

export function deriveTasteTags(games: Game[]): string[] {
  const counts = new Map<string, number>();
  for (const g of games) {
    for (const t of g.genre_tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([slug]) => slug)
    .slice(0, 6);
}

export function matchScore(gameTags: string[], userTags: string[]): number {
  if (!userTags.length || !gameTags.length) return 0;
  const set = new Set(userTags);
  let hit = 0;
  for (const t of gameTags) if (set.has(t)) hit += 1;
  return Math.round((hit / userTags.length) * 100);
}

export function useUser(): LocalUser {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const value = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(getUser()),
    () => JSON.stringify(DEFAULT_USER),
  );
  if (!hydrated) return DEFAULT_USER;
  return JSON.parse(value) as LocalUser;
}

export function useReviews(): Review[] {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const value = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(getReviews()),
    () => "[]",
  );
  if (!hydrated) return [];
  return JSON.parse(value) as Review[];
}
