import { KeywordChips } from "./KeywordChips";

export function EmptyState({
  onSelectKeyword,
}: {
  onSelectKeyword: (keyword: string) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <span className="text-4xl" aria-hidden="true">
        🔍
      </span>
      <div className="space-y-1">
        <p className="text-[0.9375rem] leading-[1.4] font-semibold text-text-primary md:text-base">
          일치하는 뉴스가 없어요
        </p>
        <p className="text-[0.8125rem] leading-[1.5] text-text-secondary md:text-sm">
          다른 키워드로 다시 검색해보세요
        </p>
      </div>
      <KeywordChips onSelect={onSelectKeyword} />
    </div>
  );
}
