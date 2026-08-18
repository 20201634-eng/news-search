import { ArticleCard } from "./ArticleCard";
import type { NewsArticle } from "@/lib/types";

export function ArticleList({ articles }: { articles: NewsArticle[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
      {articles.map((article, index) => (
        <li key={`${article.link}-${index}`}>
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}
