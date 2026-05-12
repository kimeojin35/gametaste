import StarRating from "./StarRating";
import type { Review } from "@/lib/types";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "방금 전";
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}일 전`;
  const month = Math.floor(day / 30);
  return `${month}개월 전`;
}

export default function ReviewItem({
  review,
  highlight = false,
}: {
  review: Review;
  highlight?: boolean;
}) {
  return (
    <article
      className={`card space-y-2 p-4 ${
        highlight ? "border-accent/60 bg-accent/5" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface2 text-xs font-semibold">
            {review.author_nickname.slice(0, 1)}
          </div>
          <div className="text-sm font-medium">
            {review.author_nickname}
            {highlight && (
              <span className="ml-1 text-[10px] text-accent">내 리뷰</span>
            )}
          </div>
        </div>
        <StarRating value={review.rating} size="sm" />
      </div>
      <p className="text-sm leading-relaxed text-text">{review.text}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span>플레이 {review.play_hours}h</span>
        <span aria-hidden>·</span>
        <span>{timeAgo(review.created_at)}</span>
      </div>
      {review.recommended_for_tags.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {review.recommended_for_tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
