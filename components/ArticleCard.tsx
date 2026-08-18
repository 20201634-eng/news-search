import { formatPubDate } from "@/lib/format";
import type { NewsArticle } from "@/lib/types";

export function ArticleCard({ article }: { article: NewsArticle }) {
  const href = article.originallink || article.link;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-full flex-col gap-2 rounded-xl border border-border bg-surface p-4 transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <h3 className="text-base leading-[1.4] font-semibold text-text-primary md:text-[1.0625rem]">
        {article.title}
      </h3>
      <p className="line-clamp-2 text-[0.8125rem] leading-[1.5] text-text-secondary md:text-sm">
        {article.description}
      </p>
      <div className="mt-auto flex items-center gap-2 pt-1 text-xs leading-[1.3] text-text-secondary">
        {article.source && <span>{article.source}</span>}
        {article.source && <span aria-hidden="true">·</span>}
        <span>{formatPubDate(article.pubDate)}</span>
      </div>
    </a>
  );
}
