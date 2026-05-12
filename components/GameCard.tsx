import Link from "next/link";
import GameCover from "./GameCover";
import StarRating from "./StarRating";
import type { GameWithStats } from "@/lib/types";
import { getTagLabel } from "@/lib/seed";

export default function GameCard({ game }: { game: GameWithStats }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group card overflow-hidden transition-colors hover:border-accent/60"
    >
      <GameCover
        title={game.title}
        cover={game.cover}
        cover_image={game.cover_image}
        size="md"
      />
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight">
            {game.title}
          </h3>
          {typeof game.match_score === "number" && game.match_score > 0 && (
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">
              매칭 {game.match_score}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <StarRating value={game.avg_rating} size="sm" showNumber />
          <span>·</span>
          <span>리뷰 {game.review_count}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {game.genre_tags.slice(0, 3).map((slug) => (
            <span key={slug} className="chip">
              {getTagLabel(slug)}
            </span>
          ))}
        </div>
        {game.latest_review_text ? (
          <p className="line-clamp-2 pt-1 text-xs text-text/70">
            “{game.latest_review_text}”
          </p>
        ) : (
          <p className="pt-1 text-xs text-muted">아직 리뷰가 없어요</p>
        )}
      </div>
    </Link>
  );
}
