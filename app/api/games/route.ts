import { NextResponse, type NextRequest } from "next/server";
import {
  fetchRawgGames,
  rawgToGame,
  RAWG_KEY_MISSING,
} from "@/lib/rawg";
import type {
  GameWithStats,
  GamesApiResponse,
  PlatformCategory,
} from "@/lib/types";

const PAGE_SIZE = 12;

function isPlatform(value: unknown): value is PlatformCategory {
  return value === "desktop" || value === "mobile";
}

export async function GET(req: NextRequest) {
  const platform = req.nextUrl.searchParams.get("platform");
  if (!isPlatform(platform)) {
    return NextResponse.json(
      { error: "platform must be 'desktop' or 'mobile'" },
      { status: 400 },
    );
  }
  const pageRaw = req.nextUrl.searchParams.get("page");
  const page = Math.max(1, Math.floor(Number(pageRaw)) || 1);

  try {
    const result = await fetchRawgGames(platform, page, PAGE_SIZE);
    const games: GameWithStats[] = result.results.map((r) => ({
      ...rawgToGame(r),
      avg_rating: r.rating ?? 0,
      review_count: 0,
    }));
    const body: GamesApiResponse = {
      source: "rawg",
      platform,
      page,
      has_more: result.next !== null,
      games,
    };
    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    if (message === RAWG_KEY_MISSING) {
      const body: GamesApiResponse = {
        source: "unconfigured",
        platform,
        page,
        has_more: false,
        games: [],
        message: "RAWG_API_KEY 가 설정되지 않았어요.",
      };
      return NextResponse.json(body, { status: 503 });
    }
    const body: GamesApiResponse = {
      source: "error",
      platform,
      page,
      has_more: false,
      games: [],
      message,
    };
    return NextResponse.json(body, { status: 502 });
  }
}
