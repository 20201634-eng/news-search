export interface NewsArticle {
  title: string;
  description: string;
  link: string;
  originallink: string;
  pubDate: string; // ISO 문자열로 가공
  source?: string;
}

export interface NewsSearchResponse {
  items: NewsArticle[];
  total: number;
  query: string;
  sort: "sim" | "date";
}

export type NewsRequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: NewsSearchResponse }
  | { status: "empty" }
  | { status: "error"; message: string };

export type SortOption = "sim" | "date";
