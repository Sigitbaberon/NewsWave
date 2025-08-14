import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ArticleCard from "@/components/news/article-card";
import { Button } from "@/components/ui/button";
import type { Article } from "@shared/schema";
import { useState } from "react";

const categoryIcons = {
  Politik: "🏛️",
  Ekonomi: "📈",
  Teknologi: "💻",
  Olahraga: "⚽",
  Hiburan: "🎬",
  Dunia: "🌍",
  Trending: "🔥",
};

export default function Category() {
  const { category } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const articlesPerPage = 12;

  const { data: articles, isLoading, error } = useQuery<Article[]>({
    queryKey: ["/api/articles/category", category, currentPage],
    queryFn: () => {
      const params = new URLSearchParams({
        limit: articlesPerPage.toString(),
        offset: ((currentPage - 1) * articlesPerPage).toString(),
      });
      return fetch(`/api/articles/category/${category}?${params}`).then(res => res.json());
    },
  });

  const loadMoreArticles = () => {
    setCurrentPage(prev => prev + 1);
  };

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Kategori Tidak Valid</h1>
            <Link href="/">
              <Button>Kembali ke Beranda</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link href="/">
          <Button variant="ghost" className="mb-6 p-0 h-auto hover:bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Button>
        </Link>

        {/* Category Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-4xl">
              {categoryIcons[category as keyof typeof categoryIcons] || "📰"}
            </span>
            <h1 className="text-4xl font-bold">Berita {category}</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            {articles ? `${articles.length} artikel ditemukan` : "Memuat artikel..."}
          </p>
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden animate-pulse">
                <div className="w-full h-48 bg-gray-200 dark:bg-gray-700"></div>
                <div className="p-4">
                  <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="w-full h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="w-full h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Terjadi kesalahan saat memuat artikel.</p>
          </div>
        ) : articles?.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📰</div>
            <h2 className="text-2xl font-bold mb-2">Belum Ada Artikel</h2>
            <p className="text-gray-500 dark:text-gray-400">
              Belum ada artikel dalam kategori {category}. Silakan cek kategori lain.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {articles?.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {/* Load More Button */}
            {articles && articles.length >= articlesPerPage && (
              <div className="text-center">
                <Button 
                  onClick={loadMoreArticles}
                  className="px-6 py-3 bg-news-blue hover:bg-blue-700 text-white font-semibold"
                >
                  Muat Lebih Banyak Artikel
                </Button>
              </div>
            )}
          </>
        )}

        {/* Advertisement Section */}
        <section className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6 mt-8 text-center">
          <div className="text-gray-500 dark:text-gray-400 text-sm mb-2">Advertisement</div>
          <div className="bg-white dark:bg-dark-card rounded-lg p-8 border-2 border-dashed border-gray-300 dark:border-gray-600">
            <div className="text-gray-400 text-lg">
              <div className="text-4xl mb-4">📢</div>
              <p>Google AdSense Slot</p>
              <p className="text-sm mt-2">Iklan akan ditampilkan di sini</p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
