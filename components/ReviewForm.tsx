"use client";

import { useState } from "react";
import StarRating from "./StarRating";
import { RECOMMENDED_FOR_TAG_OPTIONS } from "@/lib/types";
import type { Review } from "@/lib/types";
import { upsertMyReview } from "@/lib/store";

type Props = {
  gameSlug: string;
  existing?: Review;
  onClose: () => void;
};

const MAX_TEXT = 80;

export default function ReviewForm({ gameSlug, existing, onClose }: Props) {
  const [text, setText] = useState(existing?.text ?? "");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(
    existing?.rating ?? 5,
  );
  const [hours, setHours] = useState<string>(
    existing ? String(existing.play_hours) : "",
  );
  const [recTags, setRecTags] = useState<string[]>(
    existing?.recommended_for_tags ?? [],
  );

  const trimmed = text.trim();
  const hoursNum = Number(hours);
  const hoursValid =
    hours !== "" && Number.isFinite(hoursNum) && hoursNum >= 0 && hoursNum <= 9999;
  const valid = trimmed.length > 0 && trimmed.length <= MAX_TEXT && hoursValid;

  function toggleTag(tag: string) {
    setRecTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    upsertMyReview({
      game_slug: gameSlug,
      text: trimmed,
      recommended_for_tags: recTags,
      play_hours: hoursNum,
      rating,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="card flex max-h-[90dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto p-5 shadow-soft"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {existing ? "내 리뷰 수정" : "한줄 리뷰 작성"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-muted hover:text-text"
            aria-label="닫기"
          >
            닫기
          </button>
        </div>

        <div className="space-y-1">
          <label className="label">한줄 리뷰 (필수)</label>
          <textarea
            className="input min-h-[72px] resize-none"
            placeholder="이 게임을 한 문장으로 표현하면?"
            value={text}
            maxLength={MAX_TEXT}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex justify-between text-[10px] text-muted">
            <span>최대 {MAX_TEXT}자</span>
            <span>
              {trimmed.length}/{MAX_TEXT}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <label className="label">별점 (필수)</label>
          <StarRating value={rating} onChange={setRating} size="md" />
        </div>

        <div className="space-y-1">
          <label className="label">플레이 시간 (시간, 필수)</label>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            className="input"
            placeholder="예: 25"
            value={hours}
            onChange={(e) => setHours(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </div>

        <div className="space-y-1">
          <label className="label">이런 사람에게 추천 (선택)</label>
          <div className="flex flex-wrap gap-1.5">
            {RECOMMENDED_FOR_TAG_OPTIONS.map((tag) => {
              const on = recTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`chip ${on ? "chip-active" : "hover:border-accent/40"}`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn">
            취소
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!valid}
          >
            {existing ? "수정 저장" : "리뷰 등록"}
          </button>
        </div>
      </form>
    </div>
  );
}
