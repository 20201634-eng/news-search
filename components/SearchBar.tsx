"use client";

import { FormEvent, useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  recentSearches: string[];
  onSelectRecent: (query: string) => void;
  onClearRecent: () => void;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  recentSearches,
  onSelectRecent,
  onClearRecent,
}: SearchBarProps) {
  const [showRecent, setShowRecent] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    setShowRecent(false);
    onSubmit(trimmed);
  }

  function handleSelectRecent(query: string) {
    setShowRecent(false);
    onSelectRecent(query);
  }

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor="news-search-input" className="sr-only">
          뉴스 검색어
        </label>
        <input
          id="news-search-input"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setShowRecent(true)}
          onBlur={() => setTimeout(() => setShowRecent(false), 150)}
          placeholder="궁금한 키워드를 검색해보세요"
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-base leading-[1.4] text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
        />
        <button
          type="submit"
          aria-label="검색"
          className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-opacity hover:opacity-90"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path
              d="M20 20L16.65 16.65"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </form>

      {showRecent && recentSearches.length > 0 && (
        <div className="absolute top-full right-0 left-0 z-10 mt-2 rounded-xl border border-border bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs leading-[1.3] text-text-secondary">
              최근 검색어
            </span>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={onClearRecent}
              className="text-xs leading-[1.3] text-text-secondary underline"
            >
              전체 삭제
            </button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelectRecent(item)}
                  className="rounded-full border border-border px-3 py-1 text-[0.8125rem] leading-[1.2] text-text-secondary hover:border-primary hover:text-primary"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
