import type { TasteTag } from "./types";

// RAWG 장르 슬러그를 그대로 키로 사용한다. RAWG GET /api/genres 응답 기준.
export const TASTE_TAG_CATALOG: TasteTag[] = [
  { slug: "action", label: "액션" },
  { slug: "indie", label: "인디" },
  { slug: "adventure", label: "어드벤처" },
  { slug: "role-playing-games-rpg", label: "RPG" },
  { slug: "shooter", label: "슈팅" },
  { slug: "strategy", label: "전략" },
  { slug: "simulation", label: "시뮬레이션" },
  { slug: "puzzle", label: "퍼즐" },
  { slug: "platformer", label: "플랫포머" },
  { slug: "casual", label: "캐주얼" },
  { slug: "arcade", label: "아케이드" },
  { slug: "racing", label: "레이싱" },
  { slug: "sports", label: "스포츠" },
  { slug: "fighting", label: "격투" },
  { slug: "family", label: "패밀리" },
  { slug: "card", label: "카드" },
  { slug: "board-games", label: "보드게임" },
  { slug: "educational", label: "교육" },
  { slug: "massively-multiplayer", label: "MMO" },
];

const TAG_LABEL_BY_SLUG = new Map(
  TASTE_TAG_CATALOG.map((t) => [t.slug, t.label]),
);

export function getTagLabel(slug: string): string {
  return TAG_LABEL_BY_SLUG.get(slug) ?? slug;
}

export function getTagBySlug(slug: string): TasteTag | undefined {
  return TASTE_TAG_CATALOG.find((t) => t.slug === slug);
}
