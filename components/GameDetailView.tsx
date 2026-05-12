"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import GameCover from "./GameCover";
import StarRating from "./StarRating";
import ReviewItem from "./ReviewItem";
import ReviewForm from "./ReviewForm";
import { useReviews, useUser } from "@/lib/store";
import { getTagLabel } from "@/lib/seed";
import type { Game } from "@/lib/types";

export default function GameDetailView({ game }: { game: Game }) {
  const user = useUser();
  const allReviews = useReviews();
  const [showForm, setShowForm] = useState(false);

  const reviews = useMemo(
    () =>
      allReviews
        .filter((r) => r.game_slug === game.slug)
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime(),
        ),
    [allReviews, game.slug],
  );

  const myReview = reviews.find((r) => r.author_id === user.id);
  const otherReviews = reviews.filter((r) => r.author_id !== user.id);
  const orderedReviews = myReview ? [myReview, ...otherReviews] : reviews;

  const avg =
    reviews.length === 0
      ? 0
      : Math.round(
          (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10,
        ) / 10;

  const recTagSummary = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of reviews)
      for (const t of r.recommended_for_tags)
        map.set(t, (map.get(t) ?? 0) + 1);
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5);
  }, [reviews]);

  return (
    <div className="space-y-6">
      <div className="text-xs">
        <Link href="/" className="text-muted hover:text-text">
          ← 홈으로
        </Link>
      </div>

      <section className="grid gap-5 sm:grid-cols-[280px,1fr]">
        <GameCover
          title={game.title}
          cover={game.cover}
          cover_image={game.cover_image}
          size="lg"
        />
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {game.title}
            </h1>
            {game.source === "rawg" && (
              <span className="chip border-accent2/40 text-accent2">
                RAWG
              </span>
            )}
          </div>
          {game.short_intro && (
            <p className="text-sm text-muted">{game.short_intro}</p>
          )}
          <div className="flex items-center gap-3">
            <StarRating value={avg} size="md" showNumber />
            <span className="text-sm text-muted">
              · 한줄 리뷰 {reviews.length}개
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {game.genre_tags.map((slug) => (
              <span key={slug} className="chip">
                {getTagLabel(slug)}
              </span>
            ))}
            {game.platform_tags.map((p) => (
              <span
                key={p}
                className="rounded bg-surface2 px-2 py-1 text-[10px] text-muted"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="btn btn-primary"
            >
              {myReview ? "내 리뷰 수정" : "한줄 리뷰 작성"}
            </button>
            {game.external_url && (
              <a
                href={game.external_url}
                target="_blank"
                rel="noreferrer"
                className="btn !text-xs"
              >
                RAWG에서 보기 ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {recTagSummary.length > 0 && (
        <section className="card p-4">
          <div className="text-xs uppercase tracking-widest text-muted">
            이런 사람에게 추천
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {recTagSummary.map(([tag, n]) => (
              <span key={tag} className="chip">
                {tag} <span className="text-muted">·{n}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">한줄 리뷰</h2>
          <span className="text-xs text-muted">{reviews.length}개</span>
        </div>
        {orderedReviews.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 p-10 text-center">
            <div className="text-base font-semibold">아직 리뷰가 없어요</div>
            <p className="text-sm text-muted">
              첫 리뷰를 남겨보세요. 한 문장이면 충분해요.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="btn btn-primary"
            >
              첫 리뷰 작성
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orderedReviews.map((r) => (
              <ReviewItem
                key={r.id}
                review={r}
                highlight={r.author_id === user.id}
              />
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <ReviewForm
          gameSlug={game.slug}
          existing={myReview}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
