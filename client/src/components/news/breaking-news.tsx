import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import type { Article } from "@shared/schema";

export default function BreakingNews() {
  const { data: breakingNews, isLoading } = useQuery<Article>({
    queryKey: ["/api/articles/breaking"],
  });

  if (isLoading || !breakingNews) {
    return null;
  }

  return (
    <Link href={`/article/${breakingNews.slug}`}>
      <div className="bg-news-red text-white px-4 py-2 rounded-lg mb-6 flex items-center space-x-3 cursor-pointer hover:bg-red-700 transition-colors duration-200">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 animate-pulse" />
          <span className="font-bold text-sm uppercase tracking-wide">Breaking News</span>
        </div>
        <div className="text-sm line-clamp-1">
          {breakingNews.title}
        </div>
      </div>
    </Link>
  );
}
