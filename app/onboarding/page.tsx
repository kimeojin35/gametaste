"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import GameCover from "@/components/GameCover";
import { getTagLabel } from "@/lib/seed";
import { deriveTasteTags, setUser, useUser } from "@/lib/store";
import { useDiscoverGames } from "@/lib/use-discover-games";

const MIN_PICKS = 3;

export default function OnboardingPage() {
  const router = useRouter();
  const user = useUser();
  const { games, hasMore, loadState, loadingMore, loadMore, page } =
    useDiscoverGames();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(user.favorite_games),
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.genre_tags.some((t) => t.toLowerCase().includes(q)) ||
        g.genre_tags.some((t) => getTagLabel(t).toLowerCase().includes(q)),
    );
  }, [games, query]);

  function toggle(slug: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function complete() {
    if (selected.size < MIN_PICKS) return;
    const slugs = [...selected];
    const selectedGames = games.filter((g) => selected.has(g.slug));
    const tasteTags = deriveTasteTags(selectedGames);
    setUser((prev) => ({
      ...prev,
      favorite_games: slugs,
      taste_tags: tasteTags,
      onboarding_completed: true,
    }));
    router.push("/");
  }

  function skip() {
    setUser((prev) => ({
      ...prev,
      onboarding_completed: false,
    }));
    router.push("/");
  }

  const count = selected.size;
  const canComplete = count >= MIN_PICKS;

  return (
    <div className="space-y-6 pb-24">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">
          좋아하는 게임을 골라주세요
        </h1>
        <p className="text-sm text-muted">
          최소 {MIN_PICKS}개를 선택하면 취향 태그가 자동으로 만들어져요.
        </p>
      </header>

      <input
        type="search"
        className="input"
        placeholder="게임 이름 또는 장르 검색"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loadState === "loading" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="h-40 w-full animate-pulse bg-surface2" />
              <div className="space-y-2 p-3">
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {loadState === "unconfigured" && (
        <div className="card p-8 text-center">
          <div className="text-base font-semibold">RAWG API 키가 필요해요</div>
          <p className="mt-1 text-sm text-muted">
            <code className="text-text">.env.local</code> 에{" "}
            <code className="text-text">RAWG_API_KEY</code> 를 추가하면
            온보딩이 활성화돼요.
          </p>
        </div>
      )}

      {loadState === "error" && (
        <div className="card p-8 text-center">
          <div className="text-base font-semibold">
            게임 목록을 불러오지 못했어요
          </div>
          <p className="mt-1 text-sm text-muted">
            네트워크 상태를 확인하고 잠시 후 다시 시도해주세요.
          </p>
        </div>
      )}

      {loadState === "ok" &&
        (filtered.length === 0 ? (
          <div className="card p-8 text-center">
            <div className="text-base font-semibold">검색 결과가 없어요</div>
            <p className="mt-1 text-sm text-muted">
              검색어를 바꾸거나 더 많은 게임을 불러와 보세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filtered.map((g) => {
              const on = selected.has(g.slug);
              return (
                <button
                  key={g.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(g.slug)}
                  className={`group relative overflow-hidden rounded-xl border bg-surface text-left transition-colors ${
                    on
                      ? "border-accent shadow-soft"
                      : "border-border hover:border-accent/50"
                  }`}
                >
                  <GameCover
                    title={g.title}
                    cover={g.cover}
                    cover_image={g.cover_image}
                    size="md"
                    className="rounded-none"
                  />
                  <div className="space-y-1 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="line-clamp-1 text-sm font-medium">
                        {g.title}
                      </div>
                      <div
                        aria-hidden
                        className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
                          on
                            ? "border-accent bg-accent text-white"
                            : "border-border text-muted"
                        }`}
                      >
                        {on ? "✓" : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {g.genre_tags.slice(0, 2).map((slug) => (
                        <span
                          key={slug}
                          className="rounded bg-surface2 px-1.5 py-0.5 text-[10px] text-muted"
                        >
                          {getTagLabel(slug)}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ))}

      {loadState === "ok" && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <div className="text-xs text-muted">
            {games.length}개 불러옴 · 페이지 {page}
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
      )}

      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-border bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="text-sm">
            <span className="font-semibold">{count}</span>
            <span className="text-muted"> / 최소 {MIN_PICKS}개</span>
            {!canComplete && (
              <span className="ml-2 text-xs text-muted">
                {MIN_PICKS - count}개 더 선택해주세요
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={skip} className="btn !text-xs">
              건너뛰기
            </button>
            <button
              type="button"
              onClick={complete}
              disabled={!canComplete}
              className="btn btn-primary"
            >
              완료
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
