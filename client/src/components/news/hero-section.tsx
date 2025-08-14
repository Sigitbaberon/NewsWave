import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Clock, Eye, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Article } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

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

export default function HeroSection() {
  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    queryFn: () => fetch("/api/articles?limit=5").then(res => res.json()),
  });

  if (isLoading || !articles?.length) {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden animate-pulse">
          <div className="w-full h-80 bg-gray-200 dark:bg-gray-700"></div>
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
            <div className="w-full h-8 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
            <div className="w-full h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden animate-pulse">
              <div className="w-full h-40 bg-gray-200 dark:bg-gray-700"></div>
              <div className="p-4">
                <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="w-full h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const [mainArticle, ...secondaryArticles] = articles;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Main Story */}
      <Link href={`/article/${mainArticle.slug}`}>
        <article className="lg:col-span-2 bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer group">
          <img
            src={mainArticle.imageUrl}
            alt={mainArticle.title}
            className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-3">
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getCategoryClass(mainArticle.category)}`}>
                {mainArticle.category}
              </span>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                {formatDistanceToNow(new Date(mainArticle.createdAt), { 
                  addSuffix: true, 
                  locale: id 
                })}
              </span>
            </div>
            <h2 className="text-3xl font-bold mb-3 leading-tight group-hover:text-news-blue transition-colors duration-200">
              {mainArticle.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
              {mainArticle.excerpt}
            </p>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">{mainArticle.source}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">•</span>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">{mainArticle.readTime} menit baca</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3 text-gray-500" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">{mainArticle.viewCount}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Share2 className="w-4 h-4 text-gray-500" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Bookmark className="w-4 h-4 text-gray-500" />
                </Button>
              </div>
            </div>
          </div>
        </article>
      </Link>
      
      {/* Secondary Stories */}
      <div className="space-y-6">
        {secondaryArticles.slice(0, 2).map((article) => (
          <Link key={article.id} href={`/article/${article.slug}`}>
            <article className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer group">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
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
                <h3 className="text-lg font-bold leading-tight group-hover:text-news-blue transition-colors duration-200 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mt-2 line-clamp-3">
                  {article.excerpt}
                </p>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </section>
  );
}
