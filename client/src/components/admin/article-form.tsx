import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { setAuthHeader } from "@/lib/auth";
import type { Article, InsertArticle } from "@shared/schema";

interface ArticleFormProps {
  article?: Article;
  onSuccess: () => void;
}

const categories = ["Politik", "Ekonomi", "Teknologi", "Olahraga", "Hiburan", "Dunia", "Trending"];

export default function ArticleForm({ article, onSuccess }: ArticleFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: article?.title || "",
    content: article?.content || "",
    excerpt: article?.excerpt || "",
    category: article?.category || "Politik",
    imageUrl: article?.imageUrl || "",
    source: article?.source || "",
    readTime: article?.readTime || 5,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const method = article ? "PUT" : "POST";
      const url = article ? `/api/articles/${article.id}` : "/api/articles";
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...setAuthHeader(),
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast({
          title: "Berhasil!",
          description: `Artikel berhasil ${article ? "diperbarui" : "ditambahkan"}.`,
        });
        onSuccess();
      } else {
        const error = await response.json();
        throw new Error(error.message || "Terjadi kesalahan");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{article ? "Edit Artikel" : "Tambah Artikel Baru"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Judul Artikel</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Masukkan judul artikel"
                required
              />
            </div>
            <div>
              <Label htmlFor="category">Kategori</Label>
              <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="excerpt">Ringkasan</Label>
            <Textarea
              id="excerpt"
              value={formData.excerpt}
              onChange={(e) => handleChange("excerpt", e.target.value)}
              placeholder="Masukkan ringkasan artikel"
              rows={3}
              required
            />
          </div>

          <div>
            <Label htmlFor="content">Konten Artikel</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => handleChange("content", e.target.value)}
              placeholder="Masukkan konten lengkap artikel"
              rows={8}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="imageUrl">URL Gambar</Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => handleChange("imageUrl", e.target.value)}
                placeholder="https://example.com/image.jpg"
                required
              />
            </div>
            <div>
              <Label htmlFor="source">Sumber</Label>
              <Input
                id="source"
                value={formData.source}
                onChange={(e) => handleChange("source", e.target.value)}
                placeholder="Nama sumber berita"
                required
              />
            </div>
            <div>
              <Label htmlFor="readTime">Waktu Baca (menit)</Label>
              <Input
                id="readTime"
                type="number"
                min="1"
                max="60"
                value={formData.readTime}
                onChange={(e) => handleChange("readTime", parseInt(e.target.value) || 5)}
                required
              />
            </div>
          </div>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Memproses..." : article ? "Perbarui Artikel" : "Tambah Artikel"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
