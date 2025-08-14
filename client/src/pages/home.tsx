import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import BreakingNews from "@/components/news/breaking-news";
import HeroSection from "@/components/news/hero-section";
import ArticleCard from "@/components/news/article-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Grid3X3, List } from "lucide-react";
import type { Article } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const articlesPerPage = 12;

  // Get search query from URL
  const searchParams = new URLSearchParams(window.location.search);
  const searchQuery = searchParams.get("search") || "";

  const { data: articles, isLoading, error } = useQuery<Article[]>({
    queryKey: ["/api/articles", selectedCategory, searchQuery, currentPage],
    queryFn: () => {
      const params = new URLSearchParams({
        limit: articlesPerPage.toString(),
        offset: ((currentPage - 1) * articlesPerPage).toString(),
      });
      
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      
      if (searchQuery) {
        params.append("search", searchQuery);
      }
      
      return fetch(`/api/articles?${params}`).then(res => res.json());
    },
  });

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const loadMoreArticles = () => {
    setCurrentPage(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <BreakingNews />
        
        {!searchQuery && <HeroSection />}
        
        {searchQuery && (
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Hasil Pencarian untuk "{searchQuery}"</h2>
            <p className="text-gray-600 dark:text-gray-400">
              {articles ? `Ditemukan ${articles.length} artikel` : "Mencari..."}
            </p>
          </div>
        )}
        
        {/* Latest News Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {searchQuery ? "Hasil Pencarian" : "Berita Terbaru"}
            </h2>
            <div className="flex items-center space-x-3">
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kategori</SelectItem>
                  <SelectItem value="Politik">Politik</SelectItem>
                  <SelectItem value="Ekonomi">Ekonomi</SelectItem>
                  <SelectItem value="Teknologi">Teknologi</SelectItem>
                  <SelectItem value="Olahraga">Olahraga</SelectItem>
                  <SelectItem value="Hiburan">Hiburan</SelectItem>
                  <SelectItem value="Dunia">Dunia</SelectItem>
                  <SelectItem value="Trending">Trending</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex items-center space-x-1 bg-white dark:bg-dark-card border border-gray-300 dark:border-gray-600 rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  className={`h-8 w-8 ${viewMode === "grid" ? "text-news-blue" : "text-gray-400"}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode("list")}
                  className={`h-8 w-8 ${viewMode === "list" ? "text-news-blue" : "text-gray-400"}`}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
          
          {/* News Grid */}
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
              <p className="text-gray-500 dark:text-gray-400">
                {searchQuery ? "Tidak ada artikel yang ditemukan." : "Belum ada artikel."}
              </p>
            </div>
          ) : (
            <>
              <div className={`grid gap-6 ${
                viewMode === "grid" 
                  ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                  : "grid-cols-1"
              }`}>
                {articles?.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
              
              {/* Load More Button */}
              {articles && articles.length >= articlesPerPage && (
                <div className="text-center mt-8">
                  <Button 
                    onClick={loadMoreArticles}
                    className="px-6 py-3 bg-news-blue hover:bg-blue-700 text-white font-semibold"
                  >
                    Muat Lebih Banyak Berita
                  </Button>
                </div>
              )}
            </>
          )}
        </section>
        
        {/* Advertisement Section */}
        <section className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6 mb-8 text-center">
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
