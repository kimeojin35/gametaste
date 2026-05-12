import { NextResponse } from "next/server";
import {
  fetchRawgGameBySlug,
  rawgToGame,
  RAWG_KEY_MISSING,
} from "@/lib/rawg";
import type { Game } from "@/lib/types";

export type SingleGameApiResponse =
  | { game: Game }
  | { error: "not_found" | "unconfigured" | "rawg_failed"; message?: string };

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  if (!slug) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  try {
    const r = await fetchRawgGameBySlug(slug);
    if (!r) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(
      { game: rawgToGame(r) } satisfies SingleGameApiResponse,
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
        },
      },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    if (message === RAWG_KEY_MISSING) {
      return NextResponse.json(
        { error: "unconfigured", message },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "rawg_failed", message },
      { status: 502 },
    );
  }
}
