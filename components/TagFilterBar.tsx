"use client";

import { TASTE_TAG_CATALOG, getTagLabel } from "@/lib/seed";

type Props = {
  available: string[];
  active: Set<string>;
  onToggle: (slug: string) => void;
  onClear: () => void;
};

export default function TagFilterBar({
  available,
  active,
  onToggle,
  onClear,
}: Props) {
  const ordered = TASTE_TAG_CATALOG.filter((t) => available.includes(t.slug));
  if (!ordered.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ordered.map((t) => {
        const on = active.has(t.slug);
        return (
          <button
            key={t.slug}
            type="button"
            onClick={() => onToggle(t.slug)}
            className={`chip ${on ? "chip-active" : "hover:border-accent/40"}`}
          >
            {getTagLabel(t.slug)}
          </button>
        );
      })}
      {active.size > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-muted underline-offset-2 hover:text-text hover:underline"
        >
          필터 해제
        </button>
      )}
    </div>
  );
}
