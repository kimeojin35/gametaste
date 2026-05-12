import { notFound } from "next/navigation";
import GameDetailView from "@/components/GameDetailView";
import {
  fetchRawgGameBySlug,
  rawgToGame,
  RAWG_KEY_MISSING,
} from "@/lib/rawg";
import type { Game } from "@/lib/types";

async function loadGame(slug: string): Promise<Game | null> {
  try {
    const r = await fetchRawgGameBySlug(slug);
    return r ? rawgToGame(r) : null;
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    if (message === RAWG_KEY_MISSING) return null;
    return null;
  }
}

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = await loadGame(slug);
  if (!game) notFound();
  return <GameDetailView game={game} />;
}
