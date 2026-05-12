"use client";

import { useMemo, useState } from "react";
import GameCard from "@/components/GameCard";
import OnboardingBanner from "@/components/OnboardingBanner";
import TagFilterBar from "@/components/TagFilterBar";
import {
  applyMyReviewStats,
  matchScore,
  useReviews,
  useUser,
} from "@/lib/store";
import { useDiscoverGames } from "@/lib/use-discover-games";
import type { Game, GameWithStats } from "@/lib/types";
import { getTagLabel } from "@/lib/seed";

type PlatformFilter = "all" | "desktop" | "mobile";

const PLATFORM_LABEL: Record<PlatformFilter, string> = {
  all: "전체",
  desktop: "데스크탑",
  mobile: "모바일",
};

const DESKTOP_TAGS = new Set(["PC", "macOS", "Apple Macintosh", "Linux"]);
const MOBILE_TAGS = new Set(["Android", "iOS", "Mobile"]);

function isDesktop(g: Game): boolean {
  return g.platform_tags.some((t) => DESKTOP_TAGS.has(t));
}
function isMobile(g: Game): boolean {
  return g.platform_tags.some((t) => MOBILE_TAGS.has(t));
}

export default function HomeFeedPage() {
  const user = useUser();
  const reviews = useReviews();
  const { games, hasMore, loadState, loadingMore, loadMore, page } =
    useDiscoverGames();
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [platform, setPlatform] = useState<PlatformFilter>("all");

  const enriched = useMemo(
    () => applyMyReviewStats(games, reviews),
    [games, reviews],
  );

  const ranked: GameWithStats[] = useMemo(() => {
    if (!user.onboarding_completed || user.taste_tags.length === 0) {
      return [...enriched].sort(
        (a, b) =>
          b.review_count - a.review_count ||
          b.avg_rating - a.avg_rating ||
          a.title.localeCompare(b.title),
      );
    }
    const scored = enriched.map((g) => ({
      ...g,
      match_score: matchScore(g.genre_tags, user.taste_tags),
    }));
    return scored.sort(
      (a, b) =>
        (b.match_score ?? 0) - (a.match_score ?? 0) ||
        b.review_count - a.review_count ||
        b.avg_rating - a.avg_rating,
    );
  }, [user.onboarding_completed, user.taste_tags, enriched]);

  const visible = useMemo(() => {
    let list = ranked;
    if (platform === "desktop") list = list.filter(isDesktop);
    else if (platform === "mobile") list = list.filter(isMobile);
    if (activeTags.size > 0) {
      list = list.filter((g) => {
        const tags = new Set(g.genre_tags);
        for (const a of activeTags) if (!tags.has(a)) return false;
        return true;
      });
    }
    return list;
  }, [ranked, activeTags, platform]);

  function toggleTag(slug: string) {
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const filterTags = user.onboarding_completed
    ? user.taste_tags
    : Array.from(new Set(ranked.flatMap((g) => g.genre_tags))).slice(0, 10);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {user.onboarding_completed
              ? "오늘 밤, 이건 어때요?"
              : "지금 뜨는 게임"}
          </h1>
          <p className="text-sm text-muted">
            {user.onboarding_completed
              ? "취향 매칭이 높은 순서로 보여드려요"
              : "취향 설정을 마치면 매칭 점수로 정렬됩니다"}
          </p>
        </div>
        <div role="tablist" aria-label="플랫폼" className="flex gap-1">
          {(Object.keys(PLATFORM_LABEL) as PlatformFilter[]).map((p) => (
            <button
              key={p}
              role="tab"
              aria-selected={platform === p}
              onClick={() => setPlatform(p)}
              className={`chip ${
                platform === p ? "chip-active" : "hover:border-accent/40"
              }`}
            >
              {PLATFORM_LABEL[p]}
            </button>
          ))}
        </div>
      </header>

      {!user.onboarding_completed && loadState === "ok" && (
        <OnboardingBanner />
      )}

      {loadState === "unconfigured" && (
        <div className="card p-6 text-center">
          <div className="text-base font-semibold">
            RAWG API 키가 설정되지 않았어요
          </div>
          <p className="mt-1 text-sm text-muted">
            <code className="text-text">.env.local</code> 에{" "}
            <code className="text-text">RAWG_API_KEY</code> 를 추가한 뒤 dev
            서버를 재시작해주세요.
          </p>
        </div>
      )}
      {loadState === "error" && (
        <div className="card p-6 text-center">
          <div className="text-base font-semibold">
            게임을 불러오지 못했어요
          </div>
          <p className="mt-1 text-sm text-muted">
            네트워크 상태를 확인하고 새로고침해주세요.
          </p>
        </div>
      )}

      {loadState === "ok" && filterTags.length > 0 && (
        <TagFilterBar
          available={filterTags}
          active={activeTags}
          onToggle={toggleTag}
          onClear={() => setActiveTags(new Set())}
        />
      )}

      {loadState === "ok" &&
        user.onboarding_completed &&
        user.taste_tags.length > 0 && (
          <div className="card p-4">
            <div className="text-xs uppercase tracking-widest text-muted">
              내 취향 태그
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user.taste_tags.map((slug) => (
                <span key={slug} className="chip chip-active">
                  {getTagLabel(slug)}
                </span>
              ))}
            </div>
          </div>
        )}

      {loadState === "loading" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="h-40 w-full animate-pulse bg-surface2" />
              <div className="space-y-2 p-4">
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface2" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-surface2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {loadState === "ok" && (
        <>
          {visible.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="text-base font-semibold">
                매칭되는 게임이 없어요
              </div>
              <p className="mt-1 text-sm text-muted">
                필터를 줄이거나 태그 조합을 바꿔보세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((g) => (
                <GameCard key={g.slug} game={g} />
              ))}
            </div>
          )}

          <div className="flex flex-col items-center gap-2 pt-2">
            <div className="text-xs text-muted">
              {visible.length}개 표시 · 페이지 {page}
            </div>
            {hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="btn"
              >
                {loadingMore ? "불러오는 중…" : "더 보기"}
              </button>
            ) : (
              games.length > 0 && (
                <div className="text-xs text-muted">끝까지 봤어요</div>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}
