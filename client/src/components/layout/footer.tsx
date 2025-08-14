import { useState } from "react";
import { Link } from "wouter";
import { Newspaper, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast({
        title: "Terima kasih!",
        description: "Anda berhasil berlangganan newsletter.",
      });
      setEmail("");
    }
  };

  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-news-blue to-news-red rounded-lg flex items-center justify-center">
                <Newspaper className="text-white w-4 h-4" />
              </div>
              <h3 className="text-xl font-bold">BeritaNusantara</h3>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">
              Portal berita terpercaya Indonesia yang menyajikan informasi terkini dan akurat dari berbagai bidang.
            </p>
            <div className="flex items-center space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors duration-200">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Kategori</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/category/Politik" className="text-gray-300 hover:text-white transition-colors duration-200">Politik</Link></li>
              <li><Link href="/category/Ekonomi" className="text-gray-300 hover:text-white transition-colors duration-200">Ekonomi</Link></li>
              <li><Link href="/category/Teknologi" className="text-gray-300 hover:text-white transition-colors duration-200">Teknologi</Link></li>
              <li><Link href="/category/Olahraga" className="text-gray-300 hover:text-white transition-colors duration-200">Olahraga</Link></li>
              <li><Link href="/category/Hiburan" className="text-gray-300 hover:text-white transition-colors duration-200">Hiburan</Link></li>
            </ul>
          </div>
          
          {/* Company */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Perusahaan</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Tentang Kami</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Kontak</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Karir</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Kebijakan Privasi</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors duration-200">Syarat & Ketentuan</a></li>
            </ul>
          </div>
          
          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Newsletter</h4>
            <p className="text-gray-300 text-sm mb-4">Dapatkan berita terbaru langsung di email Anda</p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-3">
              <Input
                type="email"
                placeholder="Email Anda"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                required
              />
              <Button type="submit" className="w-full bg-news-blue hover:bg-blue-700 text-white font-semibold">
                Berlangganan
              </Button>
            </form>
          </div>
        </div>
        
        <div className="border-t border-gray-800 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; 2024 BeritaNusantara. Hak cipta dilindungi undang-undang.</p>
        </div>
      </div>
    </footer>
  );
}
