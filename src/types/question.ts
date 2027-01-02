export type CardTheme = "wood" | "mai" | "dao" | "crimson";
export type QuestionVisibility = "PUBLIC" | "PRIVATE";

export interface PublicQuestion {
  id: string;
  content: string;
  cardTheme: CardTheme;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
  isOwnPrivate?: boolean;
}

export interface AdminQuestion extends PublicQuestion {
  authorName: string;
  visibility: QuestionVisibility;
  isHidden: boolean;
  updatedAt: string;
}

export interface AdminStats {
  total: number;
  publicCount: number;
  privateCount: number;
  unansweredCount: number;
  answeredCount: number;
  hiddenCount: number;
}

export type AdminFilter =
  | "all"
  | "public"
  | "private"
  | "unanswered"
  | "answered"
  | "hidden";
