export function LoadingState() {
  return (
    <div role="status" aria-label="뉴스를 불러오는 중입니다">
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <li
            key={index}
            className="relative h-[132px] overflow-hidden rounded-xl border border-border bg-surface p-4"
          >
            <div className="space-y-2">
              <div className="h-4 w-4/5 rounded bg-border" />
              <div className="h-4 w-3/5 rounded bg-border" />
              <div className="h-3 w-full rounded bg-border" />
              <div className="h-3 w-2/3 rounded bg-border" />
            </div>
            <div className="animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </li>
        ))}
      </ul>
    </div>
  );
}
