"use client";

const DEFAULT_KEYWORDS = ["속보", "경제", "IT", "스포츠"];

export function KeywordChips({
  onSelect,
  activeKeyword,
  keywords = DEFAULT_KEYWORDS,
}: {
  onSelect: (keyword: string) => void;
  activeKeyword?: string;
  keywords?: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="인기 키워드">
      {keywords.map((keyword) => {
        const active = keyword === activeKeyword;
        return (
          <button
            key={keyword}
            type="button"
            role="listitem"
            onClick={() => onSelect(keyword)}
            className={`rounded-full border px-4 py-1.5 text-[0.8125rem] leading-[1.2] font-medium transition-colors ${
              active
                ? "border-accent bg-accent text-white"
                : "border-border text-text-secondary hover:border-accent hover:bg-accent hover:text-white"
            }`}
          >
            {keyword}
          </button>
        );
      })}
    </div>
  );
}
