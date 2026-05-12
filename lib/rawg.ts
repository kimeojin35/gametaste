import "server-only";
import type { Game, PlatformCategory } from "./types";

export type { PlatformCategory };

const RAWG_BASE = "https://api.rawg.io/api";

export type RawgGame = {
  id: number;
  slug: string;
  name: string;
  background_image: string | null;
  rating: number;
  ratings_count: number;
  released: string | null;
  description_raw?: string;
  genres?: Array<{ slug: string; name: string }>;
  parent_platforms?: Array<{ platform: { slug: string; name: string } }>;
};

const PARENT_PLATFORM_IDS: Record<PlatformCategory, string> = {
  desktop: "1",
  mobile: "4,8",
};

export const RAWG_KEY_MISSING = "RAWG_API_KEY_MISSING";

const FALLBACK_COVER: Game["cover"] = { from: "#2a2e44", to: "#15171f" };

export function rawgToGame(r: RawgGame): Game {
  const genre_tags = (r.genres ?? []).map((g) => g.slug);
  const platform_tags = (r.parent_platforms ?? []).map((p) => p.platform.name);
  const intro = r.description_raw
    ? r.description_raw.split(/\n+/)[0].slice(0, 140)
    : r.released
      ? `${r.released.slice(0, 4)} 출시`
      : "";

  return {
    slug: r.slug,
    title: r.name,
    cover: FALLBACK_COVER,
    cover_image: r.background_image,
    genre_tags,
    platform_tags,
    short_intro: intro,
    source: "rawg",
    external_url: `https://rawg.io/games/${r.slug}`,
    released: r.released,
  };
}

export type RawgPage = {
  count: number;
  next: string | null;
  results: RawgGame[];
};

export async function fetchRawgGames(
  category: PlatformCategory,
  page = 1,
  pageSize = 12,
): Promise<RawgPage> {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error(RAWG_KEY_MISSING);

  const url = new URL(`${RAWG_BASE}/games`);
  url.searchParams.set("key", key);
  url.searchParams.set("parent_platforms", PARENT_PLATFORM_IDS[category]);
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));
  url.searchParams.set("ordering", "-added");

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`RAWG_HTTP_${res.status}`);
  const data = (await res.json()) as {
    count?: number;
    next?: string | null;
    results?: RawgGame[];
  };
  return {
    count: data.count ?? 0,
    next: data.next ?? null,
    results: data.results ?? [],
  };
}

export async function fetchRawgGameBySlug(slug: string): Promise<RawgGame | null> {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error(RAWG_KEY_MISSING);

  const url = new URL(`${RAWG_BASE}/games/${encodeURIComponent(slug)}`);
  url.searchParams.set("key", key);

  const res = await fetch(url.toString(), {
    next: { revalidate: 3600 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`RAWG_HTTP_${res.status}`);
  return (await res.json()) as RawgGame;
}
