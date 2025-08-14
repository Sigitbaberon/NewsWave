import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { ArrowLeft, Clock, Eye, Share2, Bookmark, Calendar } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ArticleCard from "@/components/news/article-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";
import { id } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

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

export default function ArticleDetail() {
  const { slug } = useParams();
  const { toast } = useToast();

  const { data: article, isLoading, error } = useQuery<Article>({
    queryKey: ["/api/articles", slug],
    queryFn: () => fetch(`/api/articles/${slug}`).then(res => {
      if (!res.ok) throw new Error('Article not found');
      return res.json();
    }),
  });

  const { data: relatedArticles } = useQuery<Article[]>({
    queryKey: ["/api/articles/category", article?.category],
    queryFn: () => 
      fetch(`/api/articles/category/${article?.category}?limit=4`).then(res => res.json()),
    enabled: !!article?.category,
  });

  const handleShare = async () => {
    if (navigator.share && article) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href,
        });
      } catch (error) {
        // Fallback to copying URL
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link disalin!",
          description: "Link artikel berhasil disalin ke clipboard.",
        });
      }
    } else if (article) {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link disalin!",
        description: "Link artikel berhasil disalin ke clipboard.",
      });
    }
  };

  const handleBookmark = () => {
    toast({
      title: "Artikel disimpan!",
      description: "Artikel berhasil ditambahkan ke bookmark.",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="w-24 h-8 bg-gray-200 dark:bg-gray-700 rounded mb-6"></div>
              <div className="w-3/4 h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
              <div className="w-full h-80 bg-gray-200 dark:bg-gray-700 rounded mb-6"></div>
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Artikel Tidak Ditemukan</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Artikel yang Anda cari tidak ditemukan atau telah dihapus.
            </p>
            <Link href="/">
              <Button>Kembali ke Beranda</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const filteredRelatedArticles = relatedArticles?.filter(a => a.id !== article.id) || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" className="mb-6 p-0 h-auto hover:bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Beranda
            </Button>
          </Link>

          {/* Article Header */}
          <article className="bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden mb-8">
            <div className="p-8">
              {/* Category and Meta */}
              <div className="flex items-center space-x-4 mb-4">
                <Badge className={getCategoryClass(article.category)}>
                  {article.category}
                </Badge>
                <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(article.createdAt), "d MMMM yyyy", { locale: id })}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{article.readTime} menit baca</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{article.viewCount} views</span>
                  </div>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-4xl font-bold leading-tight mb-4 text-gray-900 dark:text-gray-100">
                {article.title}
              </h1>

              {/* Source and Actions */}
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Sumber: <span className="font-semibold">{article.source}</span>
                  <span className="mx-2">•</span>
                  {formatDistanceToNow(new Date(article.createdAt), { 
                    addSuffix: true, 
                    locale: id 
                  })}
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Bagikan
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleBookmark}>
                    <Bookmark className="w-4 h-4 mr-2" />
                    Simpan
                  </Button>
                </div>
              </div>

              {/* Featured Image */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-96 object-cover rounded-lg mb-6"
              />

              {/* Excerpt */}
              <div className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-6 font-medium">
                {article.excerpt}
              </div>

              {/* Content */}
              <div className="prose prose-lg dark:prose-invert max-w-none">
                {article.content.split('\n').map((paragraph, index) => (
                  paragraph.trim() && (
                    <p key={index} className="mb-4 leading-relaxed">
                      {paragraph}
                    </p>
                  )
                ))}
              </div>
            </div>
          </article>

          {/* Advertisement */}
          <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6 mb-8 text-center">
            <div className="text-gray-500 dark:text-gray-400 text-sm mb-2">Advertisement</div>
            <div className="bg-white dark:bg-dark-card rounded-lg p-8 border-2 border-dashed border-gray-300 dark:border-gray-600">
              <div className="text-gray-400 text-lg">
                <div className="text-4xl mb-4">📢</div>
                <p>Google AdSense Slot</p>
                <p className="text-sm mt-2">Iklan akan ditampilkan di sini</p>
              </div>
            </div>
          </div>

          {/* Related Articles */}
          {filteredRelatedArticles.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-6">Artikel Terkait</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredRelatedArticles.slice(0, 4).map((relatedArticle) => (
                  <ArticleCard key={relatedArticle.id} article={relatedArticle} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
