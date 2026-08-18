"use client";

import type { SortOption } from "@/lib/types";

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: "sim", label: "정확도순" },
  { value: "date", label: "최신순" },
];

export function SortTabs({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (sort: SortOption) => void;
}) {
  return (
    <div className="flex gap-1" role="tablist" aria-label="정렬 방식">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`min-h-[44px] min-w-[44px] rounded-lg px-3 text-[0.8125rem] leading-[1.2] font-medium transition-colors md:text-sm ${
              active
                ? "bg-primary text-white"
                : "text-text-secondary hover:bg-surface"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
