export type TasteTag = {
  slug: string;
  label: string;
};

export type GameSource = "rawg";

export type PlatformCategory = "desktop" | "mobile";

export type Game = {
  slug: string;
  title: string;
  cover: { from: string; to: string };
  cover_image?: string | null;
  genre_tags: string[];
  platform_tags: string[];
  short_intro: string;
  source?: GameSource;
  external_url?: string;
  released?: string | null;
};

export type Review = {
  id: string;
  game_slug: string;
  text: string;
  recommended_for_tags: string[];
  play_hours: number;
  rating: 1 | 2 | 3 | 4 | 5;
  author_id: string;
  author_nickname: string;
  created_at: string;
};

export type LocalUser = {
  id: string;
  nickname: string;
  taste_tags: string[];
  favorite_games: string[];
  onboarding_completed: boolean;
};

export type GameWithStats = Game & {
  avg_rating: number;
  review_count: number;
  latest_review_text?: string;
  match_score?: number;
};

export type GamesApiResponse =
  | {
      source: "rawg";
      platform: PlatformCategory;
      page: number;
      has_more: boolean;
      games: GameWithStats[];
    }
  | {
      source: "unconfigured" | "error";
      platform: PlatformCategory;
      page: number;
      has_more: false;
      games: [];
      message: string;
    };

export const RECOMMENDED_FOR_TAG_OPTIONS = [
  "탐험 좋아하는 사람",
  "스토리 깊이 즐기는 사람",
  "도전 욕구 강한 사람",
  "느긋하게 힐링하고 싶은 사람",
  "친구와 함께 하는 사람",
  "짧은 시간 즐기고 싶은 사람",
  "분위기 음미하고 싶은 사람",
  "전략적인 사고 좋아하는 사람",
] as const;
