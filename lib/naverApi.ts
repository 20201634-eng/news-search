import type { NewsArticle, NewsSearchResponse, SortOption } from "./types";

const NAVER_NEWS_ENDPOINT = "https://naverapihub.apigw.ntruss.com/search/v1/news";

export class NaverApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "NaverApiError";
    this.status = status;
  }
}

interface NaverNewsItem {
  title: string;
  originallink: string;
  link: string;
  description: string;
  pubDate: string;
}

interface NaverNewsApiResponse {
  total: number;
  start: number;
  display: number;
  items: NaverNewsItem[];
}

const HTML_ENTITIES: Record<string, string> = {
  "&quot;": '"',
  "&apos;": "'",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&#39;": "'",
};

function cleanText(raw: string): string {
  const withoutTags = raw.replace(/<\/?b>/g, "");
  return withoutTags.replace(
    /&quot;|&apos;|&amp;|&lt;|&gt;|&#39;/g,
    (entity) => HTML_ENTITIES[entity] ?? entity,
  );
}

function normalizePubDate(raw: string): string {
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString();
}

function extractSource(originallink: string): string | undefined {
  try {
    const hostname = new URL(originallink).hostname.replace(/^www\./, "");
    return hostname || undefined;
  } catch {
    return undefined;
  }
}

function mapArticle(item: NaverNewsItem): NewsArticle {
  return {
    title: cleanText(item.title),
    description: cleanText(item.description),
    link: item.link,
    originallink: item.originallink,
    pubDate: normalizePubDate(item.pubDate),
    source: extractSource(item.originallink || item.link),
  };
}

export async function searchNews(params: {
  query: string;
  sort: SortOption;
  start?: number;
  display?: number;
}): Promise<NewsSearchResponse> {
  const apiKeyId = process.env.NCP_APIGW_API_KEY_ID;
  const apiKey = process.env.NCP_APIGW_API_KEY;

  if (!apiKeyId || !apiKey) {
    console.error(
      "NCP_APIGW_API_KEY_ID / NCP_APIGW_API_KEY 환경변수가 설정되지 않았습니다.",
    );
    throw new NaverApiError("서버 설정 오류", 500);
  }

  const url = new URL(NAVER_NEWS_ENDPOINT);
  url.searchParams.set("query", params.query);
  url.searchParams.set("sort", params.sort);
  url.searchParams.set("start", String(params.start ?? 1));
  url.searchParams.set("display", String(params.display ?? 30));
  url.searchParams.set("format", "json");

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        "X-NCP-APIGW-API-KEY-ID": apiKeyId,
        "X-NCP-APIGW-API-KEY": apiKey,
      },
      cache: "no-store",
    });
  } catch (error) {
    console.error("네이버 뉴스 API 네트워크 오류:", error);
    throw new NaverApiError("네트워크 오류", 502);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(
      `네이버 뉴스 API 오류 (status: ${response.status}):`,
      body,
    );
    throw new NaverApiError("네이버 뉴스 API 오류", response.status);
  }

  const data: NaverNewsApiResponse = await response.json();

  return {
    items: data.items.map(mapArticle),
    total: data.total,
    query: params.query,
    sort: params.sort,
  };
}
