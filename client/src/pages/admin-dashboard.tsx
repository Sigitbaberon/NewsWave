import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Shield, Newspaper, Users, Eye, Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import ArticleForm from "@/components/admin/article-form";
import ArticleTable from "@/components/admin/article-table";
import type { Article } from "@shared/schema";

interface Stats {
  totalNews: number;
  dailyVisitors: string;
  totalViews: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      toast({
        title: "Akses Ditolak",
        description: "Anda tidak memiliki akses ke halaman ini.",
        variant: "destructive",
      });
      setLocation("/admin-secret-dashboard");
    }
  }, [user, authLoading, setLocation, toast]);

  // Fetch articles for management
  const { data: articles, isLoading: articlesLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    queryFn: () => fetch("/api/articles?limit=100").then(res => res.json()),
    enabled: !!user && user.role === "admin",
  });

  // Mock stats - in a real app, these would come from analytics APIs
  const stats: Stats = {
    totalNews: articles?.length || 0,
    dailyVisitors: "15,234",
    totalViews: "1.2M",
  };

  const deleteArticleMutation = useMutation({
    mutationFn: (articleId: string) => {
      const token = localStorage.getItem("token");
      return fetch(`/api/articles/${articleId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Berhasil!",
        description: "Artikel berhasil dihapus.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Gagal menghapus artikel.",
        variant: "destructive",
      });
    },
  });

  const handleAddArticle = () => {
    setEditingArticle(null);
    setActiveTab("add-article");
  };

  const handleEditArticle = (article: Article) => {
    setEditingArticle(article);
    setActiveTab("add-article");
  };

  const handleDeleteArticle = (articleId: string) => {
    deleteArticleMutation.mutate(articleId);
  };

  const handleFormSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
    setActiveTab("manage-articles");
    setEditingArticle(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLocation("/admin-secret-dashboard");
    toast({
      title: "Logout berhasil",
      description: "Anda telah keluar dari dashboard admin.",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-news-blue mx-auto mb-4"></div>
          <p>Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      {/* Header */}
      <header className="bg-white dark:bg-dark-card shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-news-blue to-news-red rounded-lg flex items-center justify-center">
                <Shield className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-news-blue dark:text-blue-400">Admin Dashboard</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Selamat datang, {user.username}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => setLocation("/")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali ke Website
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Newspaper className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Berita</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalNews}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Pengunjung Hari Ini</p>
                  <p className="text-2xl font-bold text-green-600">{stats.dailyVisitors}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Views</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.totalViews}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between mb-6">
            <TabsList className="grid w-auto grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="manage-articles">Kelola Artikel</TabsTrigger>
              <TabsTrigger value="add-article">
                {editingArticle ? "Edit Artikel" : "Tambah Artikel"}
              </TabsTrigger>
            </TabsList>
            
            {activeTab === "manage-articles" && (
              <Button onClick={handleAddArticle} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Artikel Baru
              </Button>
            )}
          </div>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Dashboard Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Statistik Website</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total artikel yang dipublikasikan</p>
                        <p className="text-lg font-semibold">{stats.totalNews} artikel</p>
                      </div>
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Kategori dengan artikel terbanyak</p>
                        <p className="text-lg font-semibold">
                          {articles && articles.length > 0 
                            ? Object.entries(
                                articles.reduce((acc: Record<string, number>, article) => {
                                  acc[article.category] = (acc[article.category] || 0) + 1;
                                  return acc;
                                }, {})
                              ).sort(([,a], [,b]) => b - a)[0]?.[0] || "Tidak ada"
                            : "Belum ada artikel"
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3">Artikel Terbaru</h3>
                    <div className="space-y-2">
                      {articles?.slice(0, 5).map((article) => (
                        <div key={article.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div>
                            <p className="font-medium line-clamp-1">{article.title}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{article.category}</p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditArticle(article)}
                          >
                            Edit
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="manage-articles">
            <Card>
              <CardHeader>
                <CardTitle>Kelola Artikel</CardTitle>
              </CardHeader>
              <CardContent>
                {articlesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-news-blue mx-auto mb-4"></div>
                    <p>Memuat artikel...</p>
                  </div>
                ) : articles && articles.length > 0 ? (
                  <ArticleTable
                    articles={articles}
                    onEdit={handleEditArticle}
                    onDelete={handleDeleteArticle}
                  />
                ) : (
                  <div className="text-center py-8">
                    <Newspaper className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Belum ada artikel yang dipublikasikan.</p>
                    <Button onClick={handleAddArticle} className="mt-4">
                      Tambah Artikel Pertama
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="add-article">
            <ArticleForm
              article={editingArticle || undefined}
              onSuccess={handleFormSuccess}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
