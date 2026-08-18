"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchBar } from "@/components/SearchBar";
import { KeywordChips } from "@/components/KeywordChips";
import { SortTabs } from "@/components/SortTabs";
import { ArticleList } from "@/components/ArticleList";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { useRecentSearches } from "@/lib/useRecentSearches";
import type { NewsSearchResponse, SortOption } from "@/lib/types";

async function fetchNews(
  query: string,
  sort: SortOption,
): Promise<NewsSearchResponse> {
  const params = new URLSearchParams({ query, sort });
  const res = await fetch(`/api/news?${params.toString()}`);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      body?.message ?? "뉴스를 불러오는 중 문제가 발생했습니다.",
    );
  }
  return res.json();
}

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [activeQuery, setActiveQuery] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOption>("sim");
  const { recentSearches, addRecentSearch, clearRecentSearches } =
    useRecentSearches();

  const queryResult = useQuery({
    queryKey: ["news", activeQuery, sort],
    queryFn: () => fetchNews(activeQuery as string, sort),
    enabled: activeQuery !== null,
  });

  function runSearch(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;
    setInputValue(trimmed);
    setActiveQuery(trimmed);
    addRecentSearch(trimmed);
  }

  const state = useMemo(() => {
    if (activeQuery === null) return { status: "idle" as const };
    if (queryResult.isPending || queryResult.isFetching) {
      return { status: "loading" as const };
    }
    if (queryResult.isError) {
      return {
        status: "error" as const,
        message: (queryResult.error as Error).message,
      };
    }
    if (queryResult.data) {
      return queryResult.data.items.length === 0
        ? { status: "empty" as const }
        : { status: "success" as const, data: queryResult.data };
    }
    return { status: "idle" as const };
  }, [
    activeQuery,
    queryResult.isPending,
    queryResult.isFetching,
    queryResult.isError,
    queryResult.data,
    queryResult.error,
  ]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 md:gap-8 md:px-8">
      <header>
        <h1 className="text-xl leading-[1.3] font-bold text-text-primary md:text-2xl">
          뉴스 검색
        </h1>
      </header>

      <div className="flex flex-col gap-3">
        <SearchBar
          value={inputValue}
          onChange={setInputValue}
          onSubmit={runSearch}
          recentSearches={recentSearches}
          onSelectRecent={runSearch}
          onClearRecent={clearRecentSearches}
        />
        <KeywordChips
          onSelect={runSearch}
          activeKeyword={activeQuery ?? undefined}
        />
      </div>

      {activeQuery !== null && (
        <div className="flex items-center justify-between">
          <SortTabs value={sort} onChange={setSort} />
          {state.status === "success" && (
            <span className="text-xs leading-[1.3] text-text-secondary">
              전체 {state.data.total.toLocaleString()}건
            </span>
          )}
        </div>
      )}

      <section aria-live="polite">
        {state.status === "idle" && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="text-[0.9375rem] leading-[1.4] text-text-secondary md:text-base">
              키워드를 검색하거나 인기 키워드를 선택해보세요
            </p>
          </div>
        )}
        {state.status === "loading" && <LoadingState />}
        {state.status === "error" && (
          <ErrorState
            message={state.message}
            onRetry={() => queryResult.refetch()}
          />
        )}
        {state.status === "empty" && (
          <EmptyState onSelectKeyword={runSearch} />
        )}
        {state.status === "success" && (
          <ArticleList articles={state.data.items} />
        )}
      </section>
    </main>
  );
}
