import { NextRequest, NextResponse } from "next/server";
import { NaverApiError, searchNews } from "@/lib/naverApi";
import type { SortOption } from "@/lib/types";

const DISPLAY_PER_PAGE = 30;

function isSortOption(value: string | null): value is SortOption {
  return value === "sim" || value === "date";
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("query")?.trim();
  const sortParam = searchParams.get("sort");
  const pageParam = Number(searchParams.get("page") ?? "1");

  if (!query) {
    return NextResponse.json(
      { message: "검색어를 입력해주세요." },
      { status: 400 },
    );
  }

  const sort: SortOption = isSortOption(sortParam) ? sortParam : "sim";
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const start = (page - 1) * DISPLAY_PER_PAGE + 1;

  try {
    const result = await searchNews({
      query,
      sort,
      start,
      display: DISPLAY_PER_PAGE,
    });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof NaverApiError) {
      if (error.status === 429) {
        return NextResponse.json(
          { message: "요청이 많아 잠시 후 다시 시도해주세요." },
          { status: 429 },
        );
      }
      return NextResponse.json(
        { message: "뉴스를 불러오는 중 문제가 발생했습니다." },
        { status: error.status >= 500 ? 502 : error.status },
      );
    }

    console.error("알 수 없는 뉴스 검색 오류:", error);
    return NextResponse.json(
      { message: "뉴스를 불러오는 중 문제가 발생했습니다." },
      { status: 500 },
    );
  }
}
