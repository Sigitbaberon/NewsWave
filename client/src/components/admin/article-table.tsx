import { useState } from "react";
import { Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { setAuthHeader } from "@/lib/auth";
import type { Article } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface ArticleTableProps {
  articles: Article[];
  onEdit: (article: Article) => void;
  onDelete: (articleId: string) => void;
}

function getCategoryVariant(category: string) {
  const variants = {
    Politik: "default",
    Ekonomi: "secondary",
    Teknologi: "outline",
    Olahraga: "destructive",
    Hiburan: "default",
    Dunia: "secondary",
    Trending: "outline",
  };
  return variants[category as keyof typeof variants] || "default";
}

export default function ArticleTable({ articles, onEdit, onDelete }: ArticleTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleDelete = async (articleId: string) => {
    setDeletingId(articleId);
    try {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: "DELETE",
        headers: setAuthHeader(),
      });

      if (response.ok) {
        toast({
          title: "Berhasil!",
          description: "Artikel berhasil dihapus.",
        });
        onDelete(articleId);
      } else {
        throw new Error("Gagal menghapus artikel");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat menghapus artikel",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Tanggal</TableHead>
            <TableHead>Views</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {articles.map((article) => (
            <TableRow key={article.id}>
              <TableCell className="max-w-xs">
                <div className="truncate font-medium">{article.title}</div>
                <div className="text-sm text-gray-500 truncate">{article.source}</div>
              </TableCell>
              <TableCell>
                <Badge variant={getCategoryVariant(article.category) as any}>
                  {article.category}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {formatDistanceToNow(new Date(article.createdAt), { 
                    addSuffix: true, 
                    locale: id 
                  })}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span className="text-sm">{article.viewCount}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(article)}
                    className="h-8 w-8"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        disabled={deletingId === article.id}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Artikel</AlertDialogTitle>
                        <AlertDialogDescription>
                          Apakah Anda yakin ingin menghapus artikel "{article.title}"? 
                          Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(article.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
