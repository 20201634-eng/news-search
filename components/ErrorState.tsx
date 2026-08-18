export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center" role="alert">
      <span className="text-4xl" aria-hidden="true">
        ⚠️
      </span>
      <div className="space-y-1">
        <p className="text-[0.9375rem] leading-[1.4] font-semibold text-text-primary md:text-base">
          문제가 발생했어요
        </p>
        <p className="text-[0.8125rem] leading-[1.5] text-text-secondary md:text-sm">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-primary px-4 py-2 text-sm leading-[1.2] font-semibold text-white hover:opacity-90"
      >
        다시 시도
      </button>
    </div>
  );
}
