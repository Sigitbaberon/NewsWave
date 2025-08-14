import { Link } from "wouter";
import { Clock, Eye } from "lucide-react";
import type { Article } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface ArticleCardProps {
  article: Article;
}

function getCategoryClass(category: string) {
  const classes = {
    Politik: "category-politik",
    Ekonomi: "category-ekonomi",
    Teknologi: "category-teknologi",
    Olahraga: "category-olahraga",
    Hiburan: "category-hiburan",
    Dunia: "category-dunia",
    Trending: "category-trending",
  };
  return classes[category as keyof typeof classes] || "bg-gray-100 text-gray-800";
}

export default function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link href={`/article/${article.slug}`}>
      <article className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group">
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getCategoryClass(article.category)}`}>
              {article.category}
            </span>
            <span className="text-gray-500 dark:text-gray-400 text-xs">
              {formatDistanceToNow(new Date(article.createdAt), { 
                addSuffix: true, 
                locale: id 
              })}
            </span>
          </div>
          <h3 className="text-lg font-bold leading-tight mb-2 group-hover:text-news-blue transition-colors duration-200 line-clamp-2">
            {article.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-3">
            {article.excerpt}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{article.source}</span>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{article.readTime} menit baca</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="w-3 h-3" />
                <span>{article.viewCount}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
